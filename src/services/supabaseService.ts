import { supabase, isSupabaseConfigured } from './supabase';
import type { SafeHaven, CommunityAlert, SafetyReviewInput, GuardianTip } from '../types';
import { INITIAL_SAFE_HAVENS, INITIAL_ALERTS, INITIAL_TIPS } from './mockData';

// 1. Carrega os Pontos de Apoio (Farmácias 24h, Postos, Parceiros)
export async function loadSafeHavens(): Promise<SafeHaven[]> {
  if (!isSupabaseConfigured || !supabase) {
    const local = localStorage.getItem('rs_safe_havens');
    return local ? JSON.parse(local) : INITIAL_SAFE_HAVENS;
  }

  try {
    const { data, error } = await supabase
      .from('safe_havens')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return INITIAL_SAFE_HAVENS;
    }

    return data.map((item) => ({
      id: item.id,
      name: item.name,
      type: item.type,
      coords: { lat: item.latitude, lng: item.longitude },
      address: item.address,
      openHours: item.open_hours,
      isVerified: item.is_verified,
      phone: item.phone,
      description: item.description
    }));
  } catch {
    return INITIAL_SAFE_HAVENS;
  }
}

// 2. Carrega Alertas da Comunidade Ativos (Postes apagados, relatos de assédio)
export async function loadCommunityAlerts(): Promise<CommunityAlert[]> {
  if (!isSupabaseConfigured || !supabase) {
    const local = localStorage.getItem('rs_alerts');
    return local ? JSON.parse(local) : INITIAL_ALERTS;
  }

  try {
    const { data, error } = await supabase
      .from('community_alerts')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return INITIAL_ALERTS;
    }

    return data.map((item) => ({
      id: item.id,
      type: item.type,
      title: item.title,
      streetName: item.street_name,
      coords: { lat: item.latitude, lng: item.longitude },
      description: item.description || '',
      createdAt: new Date(item.created_at).toLocaleDateString('pt-BR'),
      upvotes: item.upvotes || 1,
      isActive: item.is_active
    }));
  } catch {
    return INITIAL_ALERTS;
  }
}

// 3. Carrega Dicas do Mural de Guardiãs (Recados e Alertas Situacionais)
export async function loadGuardianTips(): Promise<GuardianTip[]> {
  if (!isSupabaseConfigured || !supabase) {
    const local = localStorage.getItem('rs_tips');
    return local ? JSON.parse(local) : INITIAL_TIPS;
  }

  try {
    const { data, error } = await supabase
      .from('guardian_tips')
      .select('*')
      .order('created_at', { ascending: false });

    if (error || !data || data.length === 0) {
      return INITIAL_TIPS;
    }

    return data.map((item) => ({
      id: item.id,
      authorName: item.author_name || 'Guardiã da Rede',
      authorLevel: item.author_level || 'Guardiã Nível 1',
      streetName: item.street_name,
      coords: { lat: item.latitude, lng: item.longitude },
      tags: Array.isArray(item.tags) ? item.tags : [],
      message: item.message,
      createdAt: new Date(item.created_at).toLocaleDateString('pt-BR'),
      thanksCount: item.thanks_count || 0,
      isUrgent: item.is_urgent || false
    }));
  } catch {
    return INITIAL_TIPS;
  }
}

// 4. Salva a Avaliação / Recado da Guardiã (Alimenta o Mural e o Banco)
export async function sendStreetReview(
  review: SafetyReviewInput,
  authorName = 'Você (Guardiã)',
  authorLevel = 'Guardiã Nível 1'
): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      const { error } = await supabase.from('guardian_tips').insert([
        {
          author_name: authorName,
          author_level: authorLevel,
          street_name: review.streetName,
          latitude: review.coords.lat,
          longitude: review.coords.lng,
          tags: review.tags,
          message: review.message || (review.feltSafe ? 'Trecho tranquilo e seguro.' : 'Atenção redobrada neste trecho.'),
          felt_safe: review.feltSafe,
          thanks_count: 0,
          is_urgent: Boolean(review.alertType)
        }
      ]);
      if (error) console.warn('Erro ao salvar dica no Supabase:', error.message);
    } catch (err) {
      console.warn('Falha na conexão com Supabase:', err);
    }
  }

  // Se a usuária reportou um alerta urgente, grava também na tabela de alertas comunitários
  if (review.alertType) {
    await sendCommunityAlert({
      id: `alert-${Date.now()}`,
      type: review.alertType,
      title: review.message || 'Ponto de atenção reportado',
      streetName: review.streetName,
      coords: review.coords,
      description: review.message || 'Relato recente enviado por usuária.',
      createdAt: 'Agora mesmo',
      upvotes: 1,
      isActive: true
    });
  }

  return true;
}

// 5. Salva um Alerta Urgente da Comunidade
export async function sendCommunityAlert(alert: CommunityAlert): Promise<boolean> {
  if (isSupabaseConfigured && supabase) {
    try {
      await supabase.from('community_alerts').insert([
        {
          type: alert.type,
          title: alert.title,
          street_name: alert.streetName,
          latitude: alert.coords.lat,
          longitude: alert.coords.lng,
          description: alert.description,
          is_active: true
        }
      ]);
    } catch (err) {
      console.warn('Falha ao enviar alerta para o Supabase:', err);
    }
  }
  return true;
}

// 6. Canal Realtime (WebSocket do Supabase): Notifica quando alguém publica um alerta na cidade
export function subscribeToRealtimeAlerts(onNewAlert: (alert: CommunityAlert) => void) {
  if (!isSupabaseConfigured || !supabase) return () => { };

  const channel = supabase
    .channel('public:community_alerts')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'community_alerts' },
      (payload) => {
        const item = payload.new;
        onNewAlert({
          id: item.id,
          type: item.type,
          title: item.title,
          streetName: item.street_name,
          coords: { lat: item.latitude, lng: item.longitude },
          description: item.description || '',
          createdAt: 'Agora mesmo',
          upvotes: 1,
          isActive: true
        });
      }
    )
    .subscribe();

  return () => {
    if (supabase) {
      supabase.removeChannel(channel);
    }
  };
}

// 7. Canal Realtime para Dicas do Mural (Chegam em tempo real sem precisar dar reload)
export function subscribeToRealtimeTips(onNewTip: (tip: GuardianTip) => void) {
  if (!isSupabaseConfigured || !supabase) return () => { };

  const channel = supabase
    .channel('public:guardian_tips')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'guardian_tips' },
      (payload) => {
        const item = payload.new;
        onNewTip({
          id: item.id,
          authorName: item.author_name || 'Guardiã da Rede',
          authorLevel: item.author_level || 'Guardiã Nível 1',
          streetName: item.street_name,
          coords: { lat: item.latitude, lng: item.longitude },
          tags: Array.isArray(item.tags) ? item.tags : [],
          message: item.message,
          createdAt: 'Agora mesmo',
          thanksCount: item.thanks_count || 0,
          isUrgent: item.is_urgent || false
        });
      }
    )
    .subscribe();

  return () => {
    if (supabase) {
      supabase.removeChannel(channel);
    }
  };
}
