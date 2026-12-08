import { supabase, isSupabaseConfigured, ensureAnonymousIdentity } from './supabase';
import type { SafeHaven, CommunityAlert, SafetyReviewInput, GuardianTip } from '../types';
import { sanitizeInput, validateCoordinates, rateLimiter } from './securityShield';

function requireCloud() {
  if (!isSupabaseConfigured || !supabase) throw new Error('O mural precisa de uma conexão Supabase configurada.');
  return supabase;
}

const legacyExampleTips = new Set([
  'Meninas, desçam pela calçada da esquerda! O prédio comercial do nº 1380 tem segurança de pé na calçada até 01h. A calçada da direita tá escura por causa dos tapumes da obra.',
  'A padaria da esquina fica aberta até 00h e os atendentes são super acolhedores. Se sentir que alguém está atrás de você no metrô, entra direto lá e pede pra esperar o Uber.',
  'Não cortem por essa travessa depois das 22h! Apagaram 3 postes de luz e não tem ninguém na rua. Prefiram dar a volta pela Consolação que é 3 minutos a mais mas é movimentada.',
  'Passei às 23h voltando do metrô. Calçada super clara, vários porteiros na rua e a padaria ainda estava aberta. Me senti 100% segura.',
  'Dica de ouro: andem pelo lado esquerdo da rua! Tem mais luz dos prédios e o café 24h tem mesas na calçada. Não vão pelo lado do terreno baldio.',
  'Passei apressada agora pouco. O trecho perto das árvores grandes tá bem escuro e não passa quase ninguém. Se puderem, deem a volta pela Alameda Santos.'
]);
const legacyExampleAlerts = new Set(['3 postes de luz apagados após a esquina', 'Rua sem movimento após as 22h', 'Postes apagados há 3 dias', 'Relato de importunação/homens encarando']);
const legacyExampleHavens = new Set([
  'Droga Raia 24 Horas', 'Drogasil 24 Horas', 'Posto Ipiranga Am/Pm 24h', 'Base PM - Praça do Ciclista',
  'Droga Raia 24h - Brigadeiro',
  'Posto Ipiranga 24h & Loja AmPm',
  '1º Batalhão Polícia Militar Paulista',
  'Café & Livraria 24h Suporte Lilás'
]);

export async function loadSafeHavens(): Promise<SafeHaven[]> {
  const client = requireCloud();
  const { data, error } = await client.from('safe_havens').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).filter((item) => !legacyExampleHavens.has(item.name)).map((item) => ({ id: item.id, name: item.name, type: item.type, coords: { lat: item.latitude, lng: item.longitude }, address: item.address, openHours: item.open_hours, isVerified: Boolean(item.is_verified && item.verified_at), verifiedAt: item.verified_at || undefined, sourceName: item.source_name || undefined, sourceUrl: item.source_url || undefined, phone: item.phone, description: item.description }));
}

export async function loadCommunityAlerts(): Promise<CommunityAlert[]> {
  const client = requireCloud();
  const { data, error } = await client.from('community_alerts').select('*').eq('is_active', true).order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).filter((item) => !legacyExampleAlerts.has(item.title)).map((item) => ({ id: item.id, type: item.type, title: item.title, streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, description: item.description || '', createdAt: item.created_at, upvotes: item.upvotes || 0, isActive: item.is_active }));
}

export async function loadGuardianTips(): Promise<GuardianTip[]> {
  const client = requireCloud();
  const { data, error } = await client.from('guardian_tips').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).filter((item) => !legacyExampleTips.has(item.message)).map((item) => ({ id: item.id, authorName: item.author_name || 'Usuária', authorLevel: '', streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, tags: Array.isArray(item.tags) ? item.tags : [], message: item.message, createdAt: item.created_at, thanksCount: item.thanks_count || 0, feltSafe: item.felt_safe, isUrgent: item.is_urgent || false }));
}

export async function sendStreetReview(review: SafetyReviewInput, authorName = 'Usuária'): Promise<GuardianTip> {
  const client = requireCloud();
  await ensureAnonymousIdentity();
  const rateCheck = rateLimiter.canSubmit();
  if (!rateCheck.allowed) throw new Error(rateCheck.reason || 'Aguarde antes de enviar outro relato.');
  if (!validateCoordinates(review.coords.lat, review.coords.lng)) throw new Error('Coordenadas geográficas inválidas.');
  const message = sanitizeInput(review.message, 500);
  const street = sanitizeInput(review.streetName, 150);
  if (!message.isValid || !street.isValid) throw new Error('Revise o texto do relato e tente novamente.');
  if (!street.sanitizedText) throw new Error('Informe a rua ou o ponto do relato.');
  const content = message.sanitizedText || (review.feltSafe ? 'Relato sem comentário escrito.' : 'A usuária informou que não se sentiu segura neste trecho.');
  const { data, error } = await client.rpc('submit_guardian_tip', {
    p_street_name: street.sanitizedText,
    p_latitude: review.coords.lat,
    p_longitude: review.coords.lng,
    p_tags: review.tags.map((tag) => sanitizeInput(tag, 50).sanitizedText),
    p_message: content,
    p_felt_safe: review.feltSafe,
    p_alert_type: review.alertType || null
  });
  if (error) throw error;
  rateLimiter.recordSubmission();
  const row = Array.isArray(data) ? data[0] : data;
  return { id: row.id, authorName: row.author_name || authorName, authorLevel: '', streetName: row.street_name, coords: { lat: row.latitude, lng: row.longitude }, tags: row.tags || [], message: row.message, createdAt: row.created_at, thanksCount: row.thanks_count || 0, feltSafe: row.felt_safe, isUrgent: row.is_urgent || false };
}

export function subscribeToRealtimeAlerts(onNewAlert: (alert: CommunityAlert) => void) {
  const client = requireCloud();
  const channel = client.channel('community-alerts').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'community_alerts' }, ({ new: item }) => {
    if (legacyExampleAlerts.has(item.title)) return;
    onNewAlert({ id: item.id, type: item.type, title: item.title, streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, description: item.description || '', createdAt: item.created_at, upvotes: item.upvotes || 0, isActive: item.is_active });
  }).subscribe();
  return () => { void client.removeChannel(channel); };
}

export function subscribeToRealtimeTips(onNewTip: (tip: GuardianTip) => void) {
  const client = requireCloud();
  const channel = client.channel('guardian-tips').on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'guardian_tips' }, ({ new: item }) => {
    if (legacyExampleTips.has(item.message)) return;
    onNewTip({ id: item.id, authorName: item.author_name || 'Usuária', authorLevel: '', streetName: item.street_name, coords: { lat: item.latitude, lng: item.longitude }, tags: Array.isArray(item.tags) ? item.tags : [], message: item.message, createdAt: item.created_at, thanksCount: item.thanks_count || 0, feltSafe: item.felt_safe, isUrgent: item.is_urgent || false });
  }).subscribe();
  return () => { void client.removeChannel(channel); };
}

export async function thankGuardianTip(tipId: string): Promise<number> {
  const client = requireCloud();
  await ensureAnonymousIdentity();
  const { data, error } = await client.rpc('thank_guardian_tip', { tip_id: tipId });
  if (error) throw error;
  return data as number;
}

export type CommunityReportReason = 'false_information' | 'personal_information' | 'abuse' | 'outdated' | 'other';

export async function reportCommunityContent(contentType: 'tip' | 'alert', contentId: string, reason: CommunityReportReason): Promise<boolean> {
  const client = requireCloud();
  await ensureAnonymousIdentity();
  const { data, error } = await client.rpc('report_community_content', {
    p_content_type: contentType,
    p_content_id: contentId,
    p_reason: reason
  });
  if (error) throw new Error('Não foi possível registrar a denúncia. Confira se o SQL atualizado foi aplicado.');
  return Boolean(data);
}

export async function deleteMyAppData(): Promise<number> {
  const client = requireCloud();
  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) throw sessionError;
  if (!sessionData.session?.user) return 0;
  const { data, error } = await client.rpc('delete_my_app_data');
  if (error) throw new Error('Não foi possível apagar seus dados. Aplique a seção 11 do SQL atualizado no Supabase.');
  await client.auth.signOut({ scope: 'local' });
  return Number(data || 0);
}
