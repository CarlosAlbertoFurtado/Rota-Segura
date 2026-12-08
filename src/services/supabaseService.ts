import { supabase, isSupabaseConfigured } from './supabase';
import type { SafeHaven, CommunityAlert, SafetyReviewInput, GuardianTip } from '../types';
import { sanitizeInput, validateCoordinates, rateLimiter } from './securityShield';

function requireCloud() {
  if (!isSupabaseConfigured || !supabase) throw new Error('O mural precisa de uma conexão Supabase configurada.');
  return supabase;
}

export async function loadSafeHavens(): Promise<SafeHaven[]> {
  const client = requireCloud();
  const { data, error } = await client.from('safe_havens').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((item) => ({ id: item.id, name: item.name, type: item.type, coords: { lat: item.latitude, lng: item.longitude }, address: item.address, openHours: item.open_hours, isVerified: item.is_verified, phone: item.phone, description: item.description }));
}

export async function loadCommunityAlerts(): Promise<CommunityAlert[]> {
  const client = requireCloud();
  const { data, error } = await client.from('community_alerts').select('*').eq('is_active', true).order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((item) => ({ id: item.id, type: item.type, title: item.title, streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, description: item.description || '', createdAt: item.created_at, upvotes: item.upvotes || 0, isActive: item.is_active }));
}

export async function loadGuardianTips(): Promise<GuardianTip[]> {
  const client = requireCloud();
  const { data, error } = await client.from('guardian_tips').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map((item) => ({ id: item.id, authorName: item.author_name || 'Usuária', authorLevel: '', streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, tags: Array.isArray(item.tags) ? item.tags : [], message: item.message, createdAt: item.created_at, thanksCount: item.thanks_count || 0, feltSafe: item.felt_safe, isUrgent: item.is_urgent || false }));
}

export async function sendStreetReview(review: SafetyReviewInput, authorName = 'Usuária'): Promise<GuardianTip> {
  const client = requireCloud();
  const rateCheck = rateLimiter.canSubmit();
  if (!rateCheck.allowed) throw new Error(rateCheck.reason || 'Aguarde antes de enviar outro relato.');
  if (!validateCoordinates(review.coords.lat, review.coords.lng)) throw new Error('Coordenadas geográficas inválidas.');
  const message = sanitizeInput(review.message, 500);
  const street = sanitizeInput(review.streetName, 150);
  if (!message.isValid || !street.isValid) throw new Error('Revise o texto do relato e tente novamente.');
  if (!street.sanitizedText) throw new Error('Informe a rua ou o ponto do relato.');
  const content = message.sanitizedText || (review.feltSafe ? 'Relato sem comentário escrito.' : 'A usuária informou que não se sentiu segura neste trecho.');
  const { data, error } = await client.from('guardian_tips').insert({
    author_name: authorName,
    street_name: street.sanitizedText,
    latitude: review.coords.lat,
    longitude: review.coords.lng,
    tags: review.tags.map((tag) => sanitizeInput(tag, 50).sanitizedText),
    message: content,
    felt_safe: review.feltSafe,
    thanks_count: 0,
    is_urgent: Boolean(review.alertType)
  }).select('*').single();
  if (error) throw error;
  rateLimiter.recordSubmission();
  if (review.alertType) {
    const alertResult = await client.from('community_alerts').insert({ type: review.alertType, title: content.slice(0, 120), street_name: street.sanitizedText, latitude: review.coords.lat, longitude: review.coords.lng, description: content, is_active: true });
    if (alertResult.error) throw new Error('O relato foi salvo, mas o alerta não foi publicado. Tente enviar o alerta novamente.');
  }
  return { id: data.id, authorName: data.author_name || 'Usuária', authorLevel: '', streetName: data.street_name, coords: { lat: data.latitude, lng: data.longitude }, tags: data.tags || [], message: data.message, createdAt: data.created_at, thanksCount: data.thanks_count || 0, feltSafe: data.felt_safe, isUrgent: data.is_urgent || false };
}

export function subscribeToRealtimeAlerts(onNewAlert: (alert: CommunityAlert) => void) {
  const client = requireCloud();
  const channel = client.channel('community-alerts').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_alerts' }, ({ new: item }) => {
    onNewAlert({ id: item.id, type: item.type, title: item.title, streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, description: item.description || '', createdAt: item.created_at, upvotes: item.upvotes || 0, isActive: item.is_active });
  }).subscribe();
  return () => { void client.removeChannel(channel); };
}

export function subscribeToRealtimeTips(onNewTip: (tip: GuardianTip) => void) {
  const client = requireCloud();
  const channel = client.channel('guardian-tips').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'guardian_tips' }, ({ new: item }) => {
    onNewTip({ id: item.id, authorName: item.author_name || 'Usuária', authorLevel: '', streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, tags: Array.isArray(item.tags) ? item.tags : [], message: item.message, createdAt: item.created_at, thanksCount: item.thanks_count || 0, feltSafe: item.felt_safe, isUrgent: item.is_urgent || false });
  }).subscribe();
  return () => { void client.removeChannel(channel); };
}

export async function thankGuardianTip(tipId: string): Promise<number> {
  const client = requireCloud();
  const { data, error } = await client.rpc('thank_guardian_tip', { tip_id: tipId });
  if (error) throw error;
  return data as number;
}
