import type { RouteOption, RouteInstruction, LocationPoint, SafeHaven, CommunityAlert, GuardianTip, Coordinates } from '../types';
import { getRouteSegmentKeysFromCoordinates, type RouteSegmentSignal, type RouteTimeBand } from './routeSignals';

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

interface OsrmRouteResponse {
  routes?: Array<{ geometry?: { coordinates?: [number, number][] }; distance?: number; duration?: number; legs?: Array<{ steps?: Array<{ name?: string; distance?: number; maneuver?: { type?: string; modifier?: string; exit?: number; location?: [number, number] } }> }> }>;
}

function describeManeuver(type = '', modifier = '', roadName = '', exit?: number): string {
  const road = roadName ? ` para ${roadName}` : '';
  const direction: Record<string, string> = { left: 'à esquerda', right: 'à direita', 'slight left': 'levemente à esquerda', 'slight right': 'levemente à direita', 'sharp left': 'acentuadamente à esquerda', 'sharp right': 'acentuadamente à direita', uturn: 'faça o retorno' };
  if (type === 'depart') return roadName ? `Comece pela ${roadName}.` : 'Comece pelo trajeto destacado no mapa.';
  if (type === 'arrive') return 'Você está chegando ao destino.';
  if (type === 'roundabout' || type === 'rotary') return `Na rotatória, pegue a ${exit || 'próxima'} saída${road}.`;
  if (type === 'turn' || type === 'end of road' || type === 'fork') return `Vire ${direction[modifier] || 'na direção indicada'}${road}.`;
  if (type === 'new name' || type === 'continue' || type === 'merge') return roadName ? `Continue pela ${roadName}.` : 'Continue pelo trajeto destacado.';
  return roadName ? `Siga pela ${roadName}.` : 'Continue pelo trajeto destacado.';
}

export function resolveTurnModifier(
  coordinates: [number, number][],
  maneuverLocation: [number, number],
  reportedModifier = ''
): string {
  if (coordinates.length < 3 || !['left', 'right', 'slight left', 'slight right', 'sharp left', 'sharp right'].includes(reportedModifier)) return reportedModifier;
  const [targetLng, targetLat] = maneuverLocation;
  let nearestIndex = 0;
  let nearestDistance = Infinity;
  coordinates.forEach(([lat, lng], index) => {
    const distance = calculateDistanceKm({ lat, lng }, { lat: targetLat, lng: targetLng });
    if (distance < nearestDistance) { nearestDistance = distance; nearestIndex = index; }
  });
  if (nearestIndex === 0 || nearestIndex === coordinates.length - 1) return reportedModifier;

  const [beforeIndex, afterIndex] = [Math.max(0, nearestIndex - 2), Math.min(coordinates.length - 1, nearestIndex + 2)];
  const [beforeLat, beforeLng] = coordinates[beforeIndex];
  const [pivotLat, pivotLng] = coordinates[nearestIndex];
  const [afterLat, afterLng] = coordinates[afterIndex];
  const scale = Math.cos(pivotLat * Math.PI / 180);
  const incomingX = (pivotLng - beforeLng) * scale;
  const incomingY = pivotLat - beforeLat;
  const outgoingX = (afterLng - pivotLng) * scale;
  const outgoingY = afterLat - pivotLat;
  const cross = incomingX * outgoingY - incomingY * outgoingX;
  const dot = incomingX * outgoingX + incomingY * outgoingY;
  const angle = Math.atan2(cross, dot) * 180 / Math.PI;
  if (Math.abs(angle) < 25 || Math.abs(angle) > 170) return reportedModifier;

  const geometricDirection = angle > 0 ? 'left' : 'right';
  const reportedDirection = reportedModifier.includes('left') ? 'left' : 'right';
  if (geometricDirection === reportedDirection) return reportedModifier;
  const intensity = Math.abs(angle) < 45 ? 'slight ' : Math.abs(angle) > 120 ? 'sharp ' : '';
  return `${intensity}${geometricDirection}`;
}

async function fetchWalkingRoutes(origin: Coordinates, destination: Coordinates): Promise<Array<{ coordinates: [number, number][]; distanceKm: number; durationMinutes: number; instructions: RouteInstruction[] }>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const path = `${origin.lng},${origin.lat};${destination.lng},${destination.lat}`;
    const url = `https://routing.openstreetmap.de/routed-foot/route/v1/driving/${path}?overview=full&geometries=geojson&alternatives=3&steps=true`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error(`O serviço de rotas respondeu ${response.status}.`);
    const data = await response.json() as OsrmRouteResponse;
    const routes = (data.routes || []).flatMap((route) => {
      const coords = route.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2 || typeof route.distance !== 'number' || typeof route.duration !== 'number') return [];
      const coordinates = coords.map(([lng, lat]) => [lat, lng] as [number, number]);
      const instructions = (route.legs || []).flatMap(leg => leg.steps || []).flatMap(step => {
        const [lng, lat] = step.maneuver?.location || [];
        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
        const coordinate = { lat: Number(lat), lng: Number(lng) };
        let routeIndex = 0;
        let closestDistance = Infinity;
        coordinates.forEach(([pointLat, pointLng], index) => {
          const distance = calculateDistanceKm(coordinate, { lat: pointLat, lng: pointLng });
          if (distance < closestDistance) { closestDistance = distance; routeIndex = index; }
        });
        const type = step.maneuver?.type || '';
        const modifier = ['turn', 'end of road', 'fork'].includes(type)
          ? resolveTurnModifier(coordinates, step.maneuver?.location as [number, number], step.maneuver?.modifier)
          : step.maneuver?.modifier;
        return [{ instruction: describeManeuver(type, modifier, step.name, step.maneuver?.exit), coordinate, routeIndex, distanceMeters: Math.round(step.distance || 0) }];
      });
      return [{ coordinates, distanceKm: route.distance / 1000, durationMinutes: Math.max(1, Math.round(route.duration / 60)), instructions }];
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
  tips: GuardianTip[] = [],
  routeSignals: RouteSegmentSignal[] = [],
  timeBand: RouteTimeBand = 'night'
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
    const candidateSegmentKeys = new Set(getRouteSegmentKeysFromCoordinates(candidate.coordinates));
    const candidateSignals = routeSignals.filter(signal => signal.timeBand === timeBand && candidateSegmentKeys.has(signal.segmentKey));
    const collectivePreference = candidateSignals.length
      ? candidateSignals.reduce((sum, signal) => sum + signal.repeatCount / signal.tripCount, 0) / candidateSignals.length
      : null;
    const recentlyVerifiedHavens = nearbyHavens.filter(haven => {
      if (!haven.isVerified || !haven.verifiedAt) return false;
      const checkedAt = Date.parse(haven.verifiedAt);
      return Number.isFinite(checkedAt) && now - checkedAt <= 90 * 24 * 60 * 60 * 1000;
    });
    const supportEvidence = Math.min(1.5, recentlyVerifiedHavens.length * 0.5);
    // Community preference and recently checked support locations are modest signals, never a safety guarantee.
    const communityScore = -alertRisk + tipEvidence + supportEvidence + (collectivePreference === null ? 0 : (collectivePreference - 0.5) * 4);
    const warnings = [...nearbyAlerts.map((a) => `${a.streetName}: ${a.title}`), ...nearbyTips.filter((t) => t.feltSafe === false || t.isUrgent || /sem luz|escuro|desert|breu|assed|seguid|suspeit|perigo|atencao/i.test(t.tags.join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, ''))).map((t) => `${t.streetName}: ${t.message}`)];
    if (collectivePreference !== null && collectivePreference < 0.35) warnings.push('Baixa preferência relatada em trechos com amostra coletiva; isso não comprova risco.');
    return { candidate, nearbyAlerts, nearbyHavens, nearbyTips, communityScore, warnings, candidateSignals, collectivePreference, recentlyVerifiedHavens };
  });

  // Compare only routes the walking router actually returned. No score is inferred when the community has no evidence.
  evaluated.sort((a, b) => b.communityScore - a.communityScore || a.candidate.durationMinutes - b.candidate.durationMinutes);
  const remaining = evaluated.slice(1);
  const fastestRemaining = remaining.length > 0
    ? [...remaining].sort((a, b) => a.candidate.durationMinutes - b.candidate.durationMinutes)[0]
    : null;

  return evaluated.map((item, index) => {
    const tier = index === 0 ? 'safest' : item === fastestRemaining ? 'fastest' : 'balanced';
    const routeName = tier === 'safest' ? item.collectivePreference === null ? 'Menos sinais de risco reportados' : 'Maior preferência relatada' : tier === 'fastest' ? 'Mais rápida' : 'Alternativa';
    const evidenceCount = item.nearbyAlerts.length + item.nearbyTips.length;
    const collectiveDescription = item.collectivePreference === null ? '' : `${item.candidateSignals.length} trecho(s) com amostra coletiva; ${Math.round(item.collectivePreference * 100)}% fariam novamente (preferência, não garantia de segurança).`;
    return {
      id: `route-${index}`,
      tier,
      title: routeName,
      subtitle: [evidenceCount ? `${item.nearbyAlerts.length} alerta(s), ${item.nearbyTips.length} relato(s) próximos` : 'Sem relatos próximos; segurança não verificada', collectiveDescription].filter(Boolean).join(' · '),
      distanceKm: Number(item.candidate.distanceKm.toFixed(1)),
      durationMinutes: item.candidate.durationMinutes,
      safetyScore: Math.round(item.communityScore),
      lightingScore: 0,
      crowdScore: 0,
      safeHavensCount: item.nearbyHavens.length,
      alertsCount: item.nearbyAlerts.length + item.nearbyTips.filter((t) => t.feltSafe === false || t.isUrgent).length,
      coordinates: item.candidate.coordinates,
      instructions: item.candidate.instructions,
      color: tier === 'safest' ? '#0D9488' : tier === 'balanced' ? '#F59E0B' : '#E11D48',
      summaryHighlights: [...(evidenceCount ? [`${item.nearbyAlerts.length} alerta(s) e ${item.nearbyTips.length} relato(s) da comunidade`] : ['Nenhum relato próximo; isso não confirma que a via seja segura']), ...(item.recentlyVerifiedHavens.length ? [`${item.recentlyVerifiedHavens.length} ponto(s) conferidos recentemente; confirme se estão abertos`] : []), ...(collectiveDescription ? [collectiveDescription] : [])],
      warnings: item.warnings
    };
  });
}

interface PhotonResponse {
  features?: Array<{
    geometry?: { coordinates?: [number, number] };
    properties?: Record<string, string | undefined>;
  }>;
}

interface ArcGisGeocodeResponse {
  candidates?: Array<{
    address?: string;
    location?: { x?: number; y?: number };
    score?: number;
  }>;
}

async function searchWithPhoton(cleanQuery: string): Promise<LocationPoint[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(
      `https://photon.komoot.io/api/?q=${encodeURIComponent(`${cleanQuery} Brasil`)}&limit=5`,
      { signal: controller.signal }
    );
    if (!response.ok) return [];
    const data = await response.json() as PhotonResponse;
    return (data.features || []).flatMap((feature, idx) => {
      const [lng, lat] = feature.geometry?.coordinates || [];
      const place = feature.properties || {};
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return [];
      const street = [place.street, place.housenumber].filter(Boolean).join(' ');
      const name = place.name || street || place.city || place.district || 'Local encontrado';
      const address = [street, place.district, place.city, place.state, place.country].filter(Boolean).join(', ');
      return [{ id: `photon-${idx}-${Date.now()}`, name, address, coords: { lat: Number(lat), lng: Number(lng) } }];
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

async function searchWithArcGis(cleanQuery: string): Promise<LocationPoint[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);
  try {
    const url = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(cleanQuery)}&countryCode=BRA&f=json&maxLocations=5`;
    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) return [];
    const data = await response.json() as ArcGisGeocodeResponse;
    return (data.candidates || []).flatMap((item, idx) => {
      const lat = item.location?.y;
      const lng = item.location?.x;
      if (!item.address || !Number.isFinite(lat) || !Number.isFinite(lng)) return [];
      const name = item.address.split(',')[0].trim();
      return [{ id: `arcgis-${idx}-${Date.now()}`, name, address: item.address, coords: { lat: Number(lat), lng: Number(lng) } }];
    });
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

export async function searchAddress(query: string): Promise<LocationPoint[]> {
  const cleanQuery = query.trim().replace(/\s+/g, ' ');
  if (cleanQuery.length < 3) return [];

  // 1. Tenta Photon (rápido para autocomplete)
  const photonResults = await searchWithPhoton(cleanQuery);
  if (photonResults.length > 0) return photonResults;

  // 2. Fallback automático para ArcGIS (alta precisão para números de rua no Brasil)
  const arcgisResults = await searchWithArcGis(cleanQuery);
  if (arcgisResults.length > 0) return arcgisResults;

  // 3. Retorna lista vazia sem quebrar se ambos não encontrarem o endereço
  return [];
}
