import { ensureAnonymousIdentity, isSupabaseConfigured, supabase } from './supabase';
import type { RouteOption } from '../types';

export interface RouteSegmentSignal {
  segmentKey: string;
  timeBand: string;
  tripCount: number;
  repeatCount: number;
}

export type RouteTimeBand = 'morning' | 'afternoon' | 'evening' | 'night';

export function getSegmentKey(lat: number, lng: number): string {
  return `${Math.floor(lat / 0.002)}:${Math.floor(lng / 0.002)}`;
}

export function getRouteTimeBand(date: Date): RouteTimeBand {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'morning';
  if (hour >= 12 && hour < 18) return 'afternoon';
  if (hour >= 18 && hour < 22) return 'evening';
  return 'night';
}

// Cells are about 200 m across in latitude. Exact coordinates and GPS samples
// are never sent to this feature.
export function getRouteSegmentKeys(route: RouteOption): string[] {
  return getRouteSegmentKeysFromCoordinates(route.coordinates);
}

export function getRouteSegmentKeysFromCoordinates(coordinates: [number, number][]): string[] {
  if (!coordinates.length) return [];
  const stride = Math.max(1, Math.ceil(coordinates.length / 180));
  const sampled = coordinates.filter((_, index) => index % stride === 0);
  const last = coordinates[coordinates.length - 1];
  if (sampled[sampled.length - 1] !== last) sampled.push(last);

  const keys = [...new Set(sampled.map(([lat, lng]) => getSegmentKey(lat, lng)))];
  // Do not publish the first or last cells, which are most likely to reveal a home or destination.
  if (keys.length <= 2) return [];
  return keys.slice(1, -1).slice(0, 200);
}

function requireSupabase() {
  if (!isSupabaseConfigured || !supabase) throw new Error('O mapa coletivo precisa de uma conexão Supabase.');
  return supabase;
}

export async function loadRouteSegmentSignals(): Promise<RouteSegmentSignal[]> {
  const { data, error } = await requireSupabase().rpc('get_route_segment_signals');
  if (error) throw error;
  return (data || []).map((row: { segment_key: string; time_band: string; trip_count: number; repeat_count: number }) => ({
    segmentKey: row.segment_key,
    timeBand: row.time_band,
    tripCount: Number(row.trip_count),
    repeatCount: Number(row.repeat_count)
  }));
}

export async function submitRouteSignal(route: RouteOption, timeBand: RouteTimeBand, wouldRepeat: boolean): Promise<void> {
  await ensureAnonymousIdentity();
  const segmentKeys = getRouteSegmentKeys(route);
  if (!segmentKeys.length) throw new Error('Não foi possível preparar os trechos desta rota.');
  const { error } = await requireSupabase().rpc('submit_route_segment_feedback', {
    p_vote_id: crypto.randomUUID(),
    p_segment_keys: segmentKeys,
    p_time_band: timeBand,
    p_would_repeat: wouldRepeat
  });
  if (error) throw new Error('Não foi possível registrar sua contribuição. Confira se o SQL atualizado foi aplicado no Supabase.');
}
