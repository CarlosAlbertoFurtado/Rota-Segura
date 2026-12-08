import { createClient } from '@supabase/supabase-js';

// Variáveis de ambiente configuráveis (opcionais para o MVP inicial)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey)
  : null;

export async function ensureAnonymousIdentity(): Promise<string> {
  if (!supabase) throw new Error('Configure a conexão com o Supabase para publicar contribuições.');
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) throw new Error('Não consegui validar sua sessão anônima. Tente novamente.');
  if (sessionData.session?.user) return sessionData.session.user.id;
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error || !data.user) throw new Error('Ative “Anonymous Sign-Ins” em Supabase → Authentication → Providers para permitir contribuições sem cadastro por e-mail.');
  return data.user.id;
}
