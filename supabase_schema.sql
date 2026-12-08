-- ==============================================================================
-- SCHEMA DO SUPABASE: ROTA SEGURA (100% GRATUITO - CUSTO ZERO)
-- Instruções:
-- 1. Acesse https://database.new ou https://supabase.com e crie uma conta grátis.
-- 2. Crie um novo projeto (ex: "rota-segura-prod").
-- 3. No menu lateral esquerdo, clique no ícone "SQL Editor".
-- 4. Cole TODO este script abaixo e clique no botão verde "RUN" (Executar).
-- ==============================================================================

-- 1. Habilitar extensão de UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Tabela de Pontos de Apoio (Farmácias 24h, postos, policiais, comércios parceiros)
CREATE TABLE IF NOT EXISTS public.safe_havens (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type VARCHAR(50) NOT NULL CHECK (type IN ('pharmacy_24h', 'gas_station', 'police', 'verified_partner', 'metro')),
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    address TEXT NOT NULL,
    open_hours VARCHAR(100) DEFAULT '24 Horas',
    is_verified BOOLEAN DEFAULT true,
    phone VARCHAR(50),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Tabela de Alertas Comunitários da Rede (Postes apagados, relatos de perigo)
CREATE TABLE IF NOT EXISTS public.community_alerts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    type VARCHAR(50) NOT NULL CHECK (type IN ('poor_lighting', 'deserted', 'harassment', 'followed', 'suspicious')),
    title VARCHAR(255) NOT NULL,
    street_name VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    description TEXT,
    upvotes INTEGER DEFAULT 1,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 4. Tabela do Mural de Guardiãs & Dicas Situacionais (O coração da sororidade)
CREATE TABLE IF NOT EXISTS public.guardian_tips (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    author_name VARCHAR(100) DEFAULT 'Guardiã da Rede',
    author_level VARCHAR(50) DEFAULT 'Guardiã Nível 2',
    street_name VARCHAR(255) NOT NULL,
    latitude DOUBLE PRECISION NOT NULL,
    longitude DOUBLE PRECISION NOT NULL,
    tags TEXT[] NOT NULL DEFAULT '{}',
    message TEXT NOT NULL,
    felt_safe BOOLEAN DEFAULT true,
    thanks_count INTEGER DEFAULT 0,
    is_urgent BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 5. Perfis e Gamificação das Guardiãs
CREATE TABLE IF NOT EXISTS public.guardian_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    display_name VARCHAR(100) NOT NULL,
    level VARCHAR(50) DEFAULT 'Guardiã Iniciante',
    score INTEGER DEFAULT 50,
    reviews_count INTEGER DEFAULT 0,
    women_helped_count INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 6. Índices para buscas rápidas por proximidade no mapa
CREATE INDEX IF NOT EXISTS idx_safe_havens_coords ON public.safe_havens (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_alerts_coords ON public.community_alerts (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_guardian_tips_coords ON public.guardian_tips (latitude, longitude);

-- 7. Acesso do mural: leitura pública; gravação pública com limites no banco.
ALTER TABLE public.safe_havens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Leitura pública de pontos de apoio" ON public.safe_havens;
DROP POLICY IF EXISTS "Leitura pública de alertas ativos" ON public.community_alerts;
DROP POLICY IF EXISTS "Leitura pública do mural de guardiãs" ON public.guardian_tips;
DROP POLICY IF EXISTS "Inserção pública de alertas" ON public.community_alerts;
DROP POLICY IF EXISTS "Inserção pública de dicas do mural" ON public.guardian_tips;
DROP POLICY IF EXISTS "Atualização de agradecimentos do mural" ON public.guardian_tips;
DROP POLICY IF EXISTS "Inserção limitada de alertas" ON public.community_alerts;
DROP POLICY IF EXISTS "Inserção limitada de relatos" ON public.guardian_tips;

-- Remove apenas as linhas de demonstração cadastradas pela versão antiga do script.
DELETE FROM public.safe_havens WHERE name IN ('Droga Raia 24h - Brigadeiro', 'Posto Ipiranga 24h & Loja AmPm', '1º Batalhão Polícia Militar Paulista', 'Café & Livraria 24h Suporte Lilás');
DELETE FROM public.community_alerts WHERE title IN ('3 postes de luz apagados após a esquina', 'Rua sem movimento após as 22h');
DELETE FROM public.guardian_tips WHERE message IN (
  'Passei às 23h voltando do metrô. Calçada super clara, vários porteiros na rua e a padaria ainda estava aberta. Me senti 100% segura.',
  'Dica de ouro: andem pelo lado esquerdo da rua! Tem mais luz dos prédios e o café 24h tem mesas na calçada. Não vão pelo lado do terreno baldio.',
  'Passei apressada agora pouco. O trecho perto das árvores grandes tá bem escuro e não passa quase ninguém. Se puderem, deem a volta pela Alameda Santos.'
);

CREATE POLICY "Leitura pública de pontos de apoio" ON public.safe_havens FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Leitura pública de alertas ativos" ON public.community_alerts FOR SELECT TO anon, authenticated USING (is_active = true);
CREATE POLICY "Leitura pública do mural de guardiãs" ON public.guardian_tips FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Inserção limitada de alertas" ON public.community_alerts FOR INSERT TO anon, authenticated WITH CHECK (
  length(trim(title)) BETWEEN 1 AND 255 AND length(trim(street_name)) BETWEEN 1 AND 255
  AND latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180
);
CREATE POLICY "Inserção limitada de relatos" ON public.guardian_tips FOR INSERT TO anon, authenticated WITH CHECK (
  length(trim(street_name)) BETWEEN 1 AND 255 AND length(trim(message)) BETWEEN 1 AND 2000
  AND latitude BETWEEN -90 AND 90 AND longitude BETWEEN -180 AND 180
);
GRANT SELECT ON public.safe_havens, public.community_alerts, public.guardian_tips TO anon, authenticated;
GRANT INSERT ON public.community_alerts, public.guardian_tips TO anon, authenticated;

-- Impede clientes públicos de sobrescrever contagens; RPCs fazem incrementos atômicos.
REVOKE UPDATE ON public.guardian_tips, public.community_alerts FROM anon, authenticated;
CREATE OR REPLACE FUNCTION public.thank_guardian_tip(tip_id uuid)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.guardian_tips SET thanks_count = thanks_count + 1 WHERE id = tip_id RETURNING thanks_count;
$$;
REVOKE ALL ON FUNCTION public.thank_guardian_tip(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.thank_guardian_tip(uuid) TO anon, authenticated;

-- 8. Habilitar Realtime (WebSocket ao vivo para todas as usuárias receberem na hora)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'community_alerts') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.community_alerts;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM pg_publication_tables WHERE pubname = 'supabase_realtime' AND schemaname = 'public' AND tablename = 'guardian_tips') THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.guardian_tips;
  END IF;
END $$;

-- 9. Sinais coletivos voluntários de preferência por trecho (não são um selo de segurança).
-- Armazena apenas células aproximadas (~200 m), faixa horária e resposta Sim/Não;
-- não recebe coordenadas GPS, identidade, origem, destino ou histórico de posição.
CREATE TABLE IF NOT EXISTS public.route_segment_feedback (
  vote_id UUID NOT NULL,
  segment_key TEXT NOT NULL CHECK (segment_key ~ '^-?[0-9]{1,5}:-?[0-9]{1,5}$'),
  time_band TEXT NOT NULL CHECK (time_band IN ('morning', 'afternoon', 'evening', 'night')),
  would_repeat BOOLEAN NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (vote_id, segment_key)
);
ALTER TABLE public.route_segment_feedback ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.route_segment_feedback FROM PUBLIC, anon, authenticated;
CREATE INDEX IF NOT EXISTS idx_route_segment_feedback_recent
  ON public.route_segment_feedback (time_band, segment_key, created_at);

CREATE OR REPLACE FUNCTION public.submit_route_segment_feedback(
  p_vote_id UUID, p_segment_keys TEXT[], p_time_band TEXT, p_would_repeat BOOLEAN
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_vote_id IS NULL OR p_would_repeat IS NULL
     OR p_time_band IS NULL OR p_time_band NOT IN ('morning', 'afternoon', 'evening', 'night')
     OR p_segment_keys IS NULL OR cardinality(p_segment_keys) < 1 OR cardinality(p_segment_keys) > 200
     OR EXISTS (SELECT 1 FROM unnest(p_segment_keys) AS k WHERE k !~ '^-?[0-9]{1,5}:-?[0-9]{1,5}$') THEN
    RAISE EXCEPTION 'Invalid route feedback';
  END IF;

  DELETE FROM public.route_segment_feedback WHERE created_at < now() - interval '90 days';
  INSERT INTO public.route_segment_feedback (vote_id, segment_key, time_band, would_repeat)
  SELECT p_vote_id, segment_key, p_time_band, p_would_repeat
  FROM (SELECT DISTINCT unnest(p_segment_keys) AS segment_key) AS segments
  ON CONFLICT (vote_id, segment_key) DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_route_segment_feedback(UUID, TEXT[], TEXT, BOOLEAN) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_route_segment_feedback(UUID, TEXT[], TEXT, BOOLEAN) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_route_segment_signals()
RETURNS TABLE (segment_key TEXT, time_band TEXT, trip_count BIGINT, repeat_count BIGINT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  SELECT f.segment_key, f.time_band, count(DISTINCT f.vote_id),
         count(DISTINCT f.vote_id) FILTER (WHERE f.would_repeat)
  FROM public.route_segment_feedback AS f
  WHERE f.created_at >= now() - interval '90 days'
  GROUP BY f.segment_key, f.time_band
  HAVING count(DISTINCT f.vote_id) >= 20;
$$;
REVOKE ALL ON FUNCTION public.get_route_segment_signals() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_route_segment_signals() TO anon, authenticated;
