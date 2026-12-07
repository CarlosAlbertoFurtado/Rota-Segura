import type {
  RouteOption,
  LocationPoint,
  SafeHaven,
  CommunityAlert,
  GuardianTip,
  Coordinates
} from '../types';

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

function minDistanceToRouteKm(point: Coordinates, routeCoords: [number, number][]): number {
  let minKm = Infinity;
  for (let i = 0; i < routeCoords.length; i++) {
    const d = calculateDistanceKm(point, { lat: routeCoords[i][0], lng: routeCoords[i][1] });
    if (d < minKm) minKm = d;
  }
  return minKm;
}

interface CandidatePath {
  coordinates: [number, number][];
  distanceKm: number;
  durationMinutes: number;
  isRealStreetPath: boolean;
}

async function fetchRealFootRoutes(
  origin: Coordinates,
  destination: Coordinates
): Promise<CandidatePath[] | null> {
  if (typeof fetch === 'undefined') return null;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4500);

    const url = `https://router.project-osrm.org/route/v1/foot/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=full&geometries=geojson&alternatives=3&steps=false`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) return null;
    const data = await res.json();
    if (!data?.routes || !Array.isArray(data.routes) || data.routes.length === 0) return null;

    return data.routes.slice(0, 3).map((r: { geometry: { coordinates: [number, number][] }; distance: number; duration: number }) => ({
      coordinates: r.geometry.coordinates.map(([lng, lat]) => [lat, lng] as [number, number]),
      distanceKm: Number((r.distance / 1000).toFixed(2)),
      durationMinutes: Math.max(2, Math.round(r.distance / 1000 / 4.5 * 60)),
      isRealStreetPath: true
    }));
  } catch {
    return null;
  }
}

function buildFallbackCandidates(origin: Coordinates, destination: Coordinates): CandidatePath[] {
  const directDist = calculateDistanceKm(origin, destination) || 1.0;
  const walkingSpeed = 4.5;
  const baseMinutes = Math.max(4, Math.round((directDist / walkingSpeed) * 60));

  const oLat = origin.lat;
  const oLng = origin.lng;
  const dLat = destination.lat;
  const dLng = destination.lng;
  const midLat = (oLat + dLat) / 2;
  const midLng = (oLng + dLng) / 2;

  const safeMidLat = midLat + 0.0035;
  const safeMidLng = midLng - 0.0025;
  const fastMidLat = midLat - 0.0028;
  const fastMidLng = midLng + 0.0022;

  return [
    {
      coordinates: [
        [oLat, oLng],
        [oLat + (safeMidLat - oLat) * 0.4, oLng - 0.001],
        [safeMidLat, safeMidLng],
        [dLat - (dLat - safeMidLat) * 0.4, dLng - 0.0015],
        [dLat, dLng]
      ],
      distanceKm: Number((directDist * 1.2).toFixed(1)),
      durationMinutes: baseMinutes + 3,
      isRealStreetPath: false
    },
    {
      coordinates: [
        [oLat, oLng],
        [midLat, midLng],
        [dLat, dLng]
      ],
      distanceKm: Number((directDist * 1.05).toFixed(1)),
      durationMinutes: baseMinutes + 1,
      isRealStreetPath: false
    },
    {
      coordinates: [
        [oLat, oLng],
        [fastMidLat, fastMidLng],
        [dLat, dLng]
      ],
      distanceKm: Number(directDist.toFixed(1)),
      durationMinutes: baseMinutes,
      isRealStreetPath: false
    }
  ];
}

// Calcula rotas reais de pedestre e classifica pelo histórico real da comunidade (alertas, relatos e apoios 24h)
export async function calculateSafetyRoutes(
  origin: LocationPoint,
  destination: LocationPoint,
  safeHavens: SafeHaven[],
  alerts: CommunityAlert[],
  tips: GuardianTip[] = []
): Promise<RouteOption[]> {
  let candidates = await fetchRealFootRoutes(origin.coords, destination.coords);

  if (!candidates || candidates.length === 0) {
    candidates = buildFallbackCandidates(origin.coords, destination.coords);
  }

  // Se o OSRM retornou apenas 1 ou 2 rotas alternativas, gera variações paralelas para comparação
  if (candidates.length < 3) {
    const fallbacks = buildFallbackCandidates(origin.coords, destination.coords);
    while (candidates.length < 3) {
      candidates.push(fallbacks[candidates.length]);
    }
  }

  const activeAlerts = alerts.filter((a) => a.isActive);

  // Avalia cada rota candidata com base nos relatos e alertas reais próximos ao trajeto
  const evaluated = candidates.map((cand, idx) => {
    const nearbyAlerts = activeAlerts.filter(
      (alert) => minDistanceToRouteKm(alert.coords, cand.coordinates) <= 0.28
    );
    const nearbyHavens = safeHavens.filter(
      (haven) => minDistanceToRouteKm(haven.coords, cand.coordinates) <= 0.35
    );
    const nearbyPositiveTips = tips.filter(
      (tip) => !tip.isUrgent && minDistanceToRouteKm(tip.coords, cand.coordinates) <= 0.35
    );
    const nearbyUrgentTips = tips.filter(
      (tip) => tip.isUrgent && minDistanceToRouteKm(tip.coords, cand.coordinates) <= 0.28
    );

    // Pontuação orientada pelas usuárias:
    // Base 82 + bônus por pontos 24h e relatos positivos - penalidade severa por alertas próximos
    const havenBonus = Math.min(10, nearbyHavens.length * 4);
    const tipBonus = Math.min(8, nearbyPositiveTips.length * 3);
    const alertPenalty =
      nearbyAlerts.reduce((acc, a) => {
        const weight = a.type === 'harassment' || a.type === 'followed' ? 24 : 16;
        return acc + weight + Math.min(6, (a.upvotes || 1) - 1);
      }, 0) +
      nearbyUrgentTips.length * 10;

    // Pequena diferenciação determinística caso duas rotas tenham exatamente a mesma vizinhança
    const tieBreaker = idx === 0 ? 2 : idx === 1 ? 0 : -2;
    const rawScore = 82 + havenBonus + tipBonus - alertPenalty + tieBreaker;
    const safetyScore = Math.max(18, Math.min(99, Math.round(rawScore)));

    const warnings: string[] = [
      ...nearbyAlerts.map((a) => `${a.streetName}: ${a.title}`),
      ...nearbyUrgentTips.map((t) => `${t.streetName}: ${t.message}`)
    ];

    const summaryHighlights: string[] = [];
    if (nearbyHavens.length > 0) {
      summaryHighlights.push(`${nearbyHavens.length} ponto(s) de apoio 24h próximo(s) ao trajeto`);
    }
    if (nearbyPositiveTips.length > 0) {
      summaryHighlights.push(`${nearbyPositiveTips.length} relato(s) positivo(s) da comunidade neste trecho`);
    }
    if (nearbyAlerts.length === 0) {
      summaryHighlights.push('Sem alertas ativos reportados pela comunidade neste caminho');
    }

    return {
      cand,
      safetyScore,
      nearbyAlertsCount: nearbyAlerts.length + nearbyUrgentTips.length,
      nearbyHavensCount: nearbyHavens.length,
      nearbyPositiveTipsCount: nearbyPositiveTips.length,
      warnings,
      summaryHighlights
    };
  });

  // Ordena da MAIS SEGURA (maior pontuação comunitária) para a de maior risco
  evaluated.sort((a, b) => b.safetyScore - a.safetyScore);

  const tiers: Array<'safest' | 'balanced' | 'fastest'> = ['safest', 'balanced', 'fastest'];

  return evaluated.slice(0, 3).map((item, idx) => {
    const tier = tiers[idx];
    const isSafest = tier === 'safest';
    const isBalanced = tier === 'balanced';

    const title = isSafest
      ? 'Rota Mais Segura (Recomendada)'
      : isBalanced
        ? 'Caminho Alternativo'
        : 'Trajeto com Mais Alertas';

    const subtitle =
      item.warnings.length > 0
        ? `Atenção: ${item.warnings[0]}`
        : item.nearbyPositiveTipsCount > 0 || item.nearbyHavensCount > 0
          ? `${item.nearbyPositiveTipsCount} relato(s) positivos • ${item.nearbyHavensCount} apoio(s) 24h`
          : item.cand.isRealStreetPath
            ? 'Trajeto real por vias de pedestres sem alertas ativos'
            : 'Trajeto sem alertas ativos na região';

    return {
      id: `route-${tier}`,
      tier,
      title,
      subtitle,
      distanceKm: Number(item.cand.distanceKm.toFixed(1)),
      durationMinutes: item.cand.durationMinutes,
      safetyScore: item.safetyScore,
      lightingScore: Math.min(99, item.safetyScore + (isSafest ? 2 : 0)),
      crowdScore: Math.min(98, item.safetyScore - 2 + item.nearbyHavensCount * 2),
      safeHavensCount: item.nearbyHavensCount,
      alertsCount: item.nearbyAlertsCount,
      coordinates: item.cand.coordinates,
      color: isSafest ? '#0D9488' : isBalanced ? '#F59E0B' : '#E11D48',
      summaryHighlights: item.summaryHighlights,
      warnings: item.warnings
    };
  });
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
