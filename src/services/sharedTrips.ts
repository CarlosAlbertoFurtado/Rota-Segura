import type { LocationPoint, RouteOption, Coordinates } from '../types';
import { ensureAnonymousIdentity, isSupabaseConfigured, supabase } from './supabase';

export interface SharedTripTokens {
  viewerToken: string;
  ownerToken: string;
}

export interface SharedTripSnapshot {
  status: 'active' | 'stale' | 'completed' | 'expired';
  originName: string;
  destinationName: string;
  destination: Coordinates;
  route: RouteOption;
  currentLocation: Coordinates;
  lastLocationAt: string;
  createdAt: string;
}

function requireCloud() {
  if (!isSupabaseConfigured || !supabase) throw new Error('A conexão segura para compartilhar a caminhada não está configurada.');
  return supabase;
}

export async function createSharedTrip(route: RouteOption, origin: LocationPoint, destination: LocationPoint, currentLocation: Coordinates): Promise<SharedTripTokens> {
  await ensureAnonymousIdentity();
  const tokens = { viewerToken: crypto.randomUUID(), ownerToken: crypto.randomUUID() };
  const { error } = await requireCloud().rpc('create_shared_trip', {
    p_viewer_token: tokens.viewerToken,
    p_owner_token: tokens.ownerToken,
    p_origin_name: origin.name,
    p_destination_name: destination.name,
    p_destination_lat: destination.coords.lat,
    p_destination_lng: destination.coords.lng,
    p_route_title: route.title,
    p_route_distance_km: route.distanceKm,
    p_route_eta_minutes: route.durationMinutes,
    p_route_geometry: route.coordinates,
    p_alerts_count: route.alertsCount,
    p_current_lat: currentLocation.lat,
    p_current_lng: currentLocation.lng
  });
  if (error) throw new Error('Não foi possível criar o link. Aplique a seção de acompanhamento compartilhado do SQL atualizado no Supabase.');
  return tokens;
}

export async function updateSharedTripLocation(ownerToken: string, currentLocation: Coordinates): Promise<void> {
  await ensureAnonymousIdentity();
  const { error } = await requireCloud().rpc('update_shared_trip_location', {
    p_owner_token: ownerToken,
    p_current_lat: currentLocation.lat,
    p_current_lng: currentLocation.lng
  });
  if (error) throw error;
}

export async function endSharedTrip(ownerToken: string): Promise<void> {
  await ensureAnonymousIdentity();
  const { error } = await requireCloud().rpc('end_shared_trip', { p_owner_token: ownerToken });
  if (error) throw error;
}

export async function loadSharedTrip(viewerToken: string): Promise<SharedTripSnapshot | null> {
  const { data, error } = await requireCloud().rpc('get_shared_trip', { p_viewer_token: viewerToken });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : data;
  if (!row) return null;
  const routeCoordinates = Array.isArray(row.route_geometry) ? row.route_geometry : [];
  return {
    status: row.status,
    originName: row.origin_name,
    destinationName: row.destination_name,
    destination: { lat: Number(row.destination_lat), lng: Number(row.destination_lng) },
    route: {
      id: 'shared-trip', tier: 'safest', title: row.route_title, subtitle: 'Traçado planejado; não é um selo de segurança.',
      distanceKm: Number(row.route_distance_km), durationMinutes: Number(row.route_eta_minutes), safetyScore: 0,
      lightingScore: 0, crowdScore: 0, safeHavensCount: 0, alertsCount: Number(row.alerts_count),
      coordinates: routeCoordinates.map((point: [number, number]) => [Number(point[0]), Number(point[1])] as [number, number]),
      summaryHighlights: [], warnings: [], color: '#0D9488'
    },
    currentLocation: { lat: Number(row.current_lat), lng: Number(row.current_lng) },
    lastLocationAt: row.last_location_at,
    createdAt: row.created_at
  };
}
