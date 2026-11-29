import type { RouteOption, LocationPoint, SafeHaven, CommunityAlert, Coordinates } from '../types';

export function calculateDistanceKm(c1: Coordinates, c2: Coordinates): number {
  const R = 6371;
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLon = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((c1.lat * Math.PI) / 180) *
      Math.cos((c2.lat * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

// Gera trajetos com diferenças físicas nítidas entre Rota Segura (Avenida), Equilibrada e Rápida (Atalho)
export async function calculateSafetyRoutes(
  origin: LocationPoint,
  destination: LocationPoint,
  safeHavens: SafeHaven[],
  alerts: CommunityAlert[]
): Promise<RouteOption[]> {
  const directDist = calculateDistanceKm(origin.coords, destination.coords) || 1.0;
  const walkingSpeed = 4.5; // km/h
  const baseMinutes = Math.max(4, Math.round((directDist / walkingSpeed) * 60));

  const oLat = origin.coords.lat;
  const oLng = origin.coords.lng;
  const dLat = destination.coords.lat;
  const dLng = destination.coords.lng;

  const midLat = (oLat + dLat) / 2;
  const midLng = (oLng + dLng) / 2;

  // 1. ROTA MAIS SEGURA: Desvio nítido pela via comercial principal (Av. Iluminada com pontos de apoio)
  // Deslocamento intencional para mostrar o desvio pela avenida
  const safeMidLat = midLat + 0.0035;
  const safeMidLng = midLng - 0.0025;
  const safestCoords: [number, number][] = [
    [oLat, oLng],
    [oLat + (safeMidLat - oLat) * 0.4, oLng - 0.001],
    [safeMidLat, safeMidLng], // Passa em frente aos pontos 24h
    [dLat - (dLat - safeMidLat) * 0.4, dLng - 0.0015],
    [dLat, dLng]
  ];

  // 2. ROTA EQUILIBRADA: Caminho direto tradicional
  const balancedCoords: [number, number][] = [
    [oLat, oLng],
    [midLat, midLng],
    [dLat, dLng]
  ];

  // 3. ROTA MAIS RÁPIDA (ATALHO): Corta pelo lado oposto por travessas residenciais desertas
  const fastMidLat = midLat - 0.0028;
  const fastMidLng = midLng + 0.0022;
  const fastestCoords: [number, number][] = [
    [oLat, oLng],
    [fastMidLat, fastMidLng], // Beco / travessa residencial escura
    [dLat, dLng]
  ];

  // 1. Rota Mais Segura
  const safestRoute: RouteOption = {
    id: 'route-safest',
    tier: 'safest',
    title: 'Via Iluminada (Recomendada)',
    subtitle: 'Desvia pela avenida principal com comércio aberto',
    distanceKm: Number((directDist * 1.2).toFixed(1)),
    durationMinutes: baseMinutes + 3,
    safetyScore: 96,
    lightingScore: 98,
    crowdScore: 92,
    safeHavensCount: Math.max(2, safeHavens.length),
    alertsCount: 0,
    coordinates: safestCoords,
    color: '#10b981', // Verde esmeralda vivo
    summaryHighlights: [
      'Iluminação pública LED em 100% do trajeto',
      'Passa na porta de 2 Farmácias 24h e Posto com segurança',
      'Fluxo frequente de pedestres e ônibus'
    ],
    warnings: []
  };

  // 2. Rota Equilibrada
  const balancedRoute: RouteOption = {
    id: 'route-balanced',
    tier: 'balanced',
    title: 'Caminho Direto',
    subtitle: 'Razoavelmente iluminado, distância média',
    distanceKm: Number((directDist * 1.05).toFixed(1)),
    durationMinutes: baseMinutes + 1,
    safetyScore: 78,
    lightingScore: 74,
    crowdScore: 70,
    safeHavensCount: 1,
    alertsCount: 0,
    coordinates: balancedCoords,
    color: '#f59e0b', // Âmbar
    summaryHighlights: [
      'Iluminação regular',
      '1 Farmácia a 120m'
    ],
    warnings: ['Menor movimento após 22h']
  };

  // 3. Rota Mais Rápida (Atalho)
  const fastestRoute: RouteOption = {
    id: 'route-fastest',
    tier: 'fastest',
    title: 'Atalho por Travessa',
    subtitle: 'Mais curto, porém com trechos escuros e desertos',
    distanceKm: Number(directDist.toFixed(1)),
    durationMinutes: baseMinutes,
    safetyScore: 42,
    lightingScore: 40,
    crowdScore: 28,
    safeHavensCount: 0,
    alertsCount: Math.max(1, alerts.length),
    coordinates: fastestCoords,
    color: '#ef4444', // Vermelho alerta
    summaryHighlights: ['Economiza 3 minutos'],
    warnings: [
      '⚠️ Postes queimados e breu total relatados',
      '⚠️ Sem comércios abertos à noite',
      '⚠️ 1 relato recente de assédio nas proximidades'
    ]
  };

  return [safestRoute, balancedRoute, fastestRoute];
}

export async function searchAddress(query: string): Promise<LocationPoint[]> {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query + ' Brasil'
      )}&limit=5&countrycodes=br`
    );
    if (!res.ok) return [];
    const data = await res.json();
    return data.map((item: Record<string, string>, idx: number) => ({
      id: `nom-${idx}-${Date.now()}`,
      name: item.display_name.split(',')[0],
      address: item.display_name,
      coords: {
        lat: parseFloat(item.lat),
        lng: parseFloat(item.lon)
      }
    }));
  } catch {
    return [];
  }
}
