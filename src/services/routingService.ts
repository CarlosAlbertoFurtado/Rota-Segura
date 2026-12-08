import type { RouteOption, LocationPoint, SafeHaven, CommunityAlert, GuardianTip, Coordinates } from '../types';

export function calculateDistanceKm(c1: Coordinates, c2: Coordinates): number {
  const R = 6371;
  const dLat = ((c2.lat - c1.lat) * Math.PI) / 180;
  const dLon = ((c2.lng - c1.lng) * Math.PI) / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos((c1.lat * Math.PI) / 180) * Math.cos((c2.lat * Math.PI) / 180) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function minDistanceToRouteKm(point: Coordinates, route: [number, number][]): number {
  return route.reduce((min, [lat, lng]) => Math.min(min, calculateDistanceKm(point, { lat, lng })), Infinity);
}

interface ValhallaRouteResponse {
  routes?: Array<{ geometry?: { coordinates?: [number, number][] }; distance?: number; duration?: number }>;
}

async function fetchWalkingRoutes(origin: Coordinates, destination: Coordinates): Promise<Array<{ coordinates: [number, number][]; distanceKm: number; durationMinutes: number }>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch('https://valhalla1.openstreetmap.de/route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        locations: [
          { lat: origin.lat, lon: origin.lng, type: 'break' },
          { lat: destination.lat, lon: destination.lng, type: 'break' }
        ],
        costing: 'pedestrian',
        alternates: 2,
        format: 'osrm',
        shape_format: 'geojson',
        directions_type: 'none'
      })
    });
    if (!response.ok) throw new Error(`O serviço de rotas respondeu ${response.status}.`);
    const data = await response.json() as ValhallaRouteResponse;
    const routes = (data.routes || []).flatMap((route) => {
      const coords = route.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2 || typeof route.distance !== 'number' || typeof route.duration !== 'number') return [];
      return [{ coordinates: coords.map(([lng, lat]) => [lat, lng] as [number, number]), distanceKm: route.distance / 1000, durationMinutes: Math.max(1, Math.round(route.duration / 60)) }];
    });
    if (!routes.length) throw new Error('Não foi possível encontrar uma rota pedestre entre esses pontos.');
    return routes;
  } finally {
    clearTimeout(timeout);
  }
}

export async function calculateSafetyRoutes(
  origin: LocationPoint,
  destination: LocationPoint,
  safeHavens: SafeHaven[],
  alerts: CommunityAlert[],
  tips: GuardianTip[] = []
): Promise<RouteOption[]> {
  const candidates = await fetchWalkingRoutes(origin.coords, destination.coords);
  const now = Date.now();
  const evaluated = candidates.map((candidate) => {
    const nearbyAlerts = alerts.filter((a) => a.isActive && minDistanceToRouteKm(a.coords, candidate.coordinates) <= 0.28);
    const nearbyHavens = safeHavens.filter((h) => minDistanceToRouteKm(h.coords, candidate.coordinates) <= 0.35);
    const nearbyTips = tips.filter((tip) => minDistanceToRouteKm(tip.coords, candidate.coordinates) <= 0.35);
    const freshness = (createdAt: string) => {
      const age = now - Date.parse(createdAt);
      if (!Number.isFinite(age) || age < 0) return 0.5;
      return age <= 24 * 60 * 60 * 1000 ? 1 : age <= 7 * 24 * 60 * 60 * 1000 ? 0.65 : age <= 30 * 24 * 60 * 60 * 1000 ? 0.3 : 0.1;
    };
    const alertRisk = nearbyAlerts.reduce((sum, alert) => sum + (alert.type === 'harassment' || alert.type === 'followed' ? 4 : 2) * freshness(alert.createdAt), 0);
    const tipEvidence = nearbyTips.reduce((sum, tip) => {
      const tags = tip.tags.join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
      const negativeTag = /sem luz|escuro|desert|breu|assed|seguid|suspeit|perigo|atencao/.test(tags);
      const positiveTag = /iluminad|aberto|vigia|movimentad|apoio/.test(tags);
      const sentiment = tip.feltSafe === false || tip.isUrgent || negativeTag ? -2 : tip.feltSafe === true || positiveTag ? 1 : 0;
      return sum + sentiment * freshness(tip.createdAt);
    }, 0);
    const communityScore = -alertRisk + tipEvidence;
    const warnings = [...nearbyAlerts.map((a) => `${a.streetName}: ${a.title}`), ...nearbyTips.filter((t) => t.feltSafe === false || t.isUrgent || /sem luz|escuro|desert|breu|assed|seguid|suspeit|perigo|atencao/i.test(t.tags.join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).map((t) => `${t.streetName}: ${t.message}`)];
    return { candidate, nearbyAlerts, nearbyHavens, nearbyTips, communityScore, warnings };
  });

  // Compare only routes the walking router actually returned. No score is inferred when the community has no evidence.
  evaluated.sort((a, b) => b.communityScore - a.communityScore || a.candidate.durationMinutes - b.candidate.durationMinutes);
  const quickest = new Set([...evaluated].sort((a, b) => a.candidate.durationMinutes - b.candidate.durationMinutes).slice(0, Math.ceil(evaluated.length / 2)));
  return evaluated.map((item, index) => {
    const tier = index === 0 ? 'safest' : quickest.has(item) ? 'fastest' : 'balanced';
    const routeName = tier === 'safest' ? 'Menos sinais de risco reportados' : tier === 'fastest' ? 'Mais rápida' : 'Alternativa';
    const evidenceCount = item.nearbyAlerts.length + item.nearbyTips.length;
    return {
      id: `route-${index}`,
      tier,
      title: routeName,
      subtitle: evidenceCount ? `${item.nearbyAlerts.length} alerta(s), ${item.nearbyTips.length} relato(s) próximos` : 'Sem relatos da comunidade próximos; segurança não verificada',
      distanceKm: Number(item.candidate.distanceKm.toFixed(1)),
      durationMinutes: item.candidate.durationMinutes,
      safetyScore: Math.round(item.communityScore),
      lightingScore: 0,
      crowdScore: 0,
      safeHavensCount: item.nearbyHavens.length,
      alertsCount: item.nearbyAlerts.length + item.nearbyTips.filter((t) => t.feltSafe === false || t.isUrgent).length,
      coordinates: item.candidate.coordinates,
      color: tier === 'safest' ? '#0D9488' : tier === 'balanced' ? '#F59E0B' : '#E11D48',
      summaryHighlights: evidenceCount ? [`${item.nearbyAlerts.length} alerta(s) e ${item.nearbyTips.length} relato(s) da comunidade`] : ['Nenhum relato próximo; isso não confirma que a via seja segura'],
      warnings: item.warnings
    };
  });
}

export async function searchAddress(query: string): Promise<LocationPoint[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query + ' Brasil')}&limit=5&countrycodes=br`, { signal: controller.signal });
    if (!response.ok) return [];
    const data = await response.json();
    return data.map((item: Record<string, string>, idx: number) => ({ id: `nom-${idx}-${Date.now()}`, name: item.display_name.split(',')[0], address: item.display_name, coords: { lat: Number(item.lat), lng: Number(item.lon) } }));
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}
