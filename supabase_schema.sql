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

-- 10. Acompanhamento compartilhado temporário (link como chave de acesso).
-- O token do visualizador nunca pode atualizar ou encerrar a caminhada; o token
-- de controle fica apenas no aparelho de quem iniciou o compartilhamento.
CREATE TABLE IF NOT EXISTS public.shared_trips (
  viewer_token UUID PRIMARY KEY,
  owner_token UUID NOT NULL UNIQUE,
  origin_name TEXT NOT NULL,
  destination_name TEXT NOT NULL,
  destination_lat DOUBLE PRECISION NOT NULL,
  destination_lng DOUBLE PRECISION NOT NULL,
  route_title TEXT NOT NULL,
  route_distance_km DOUBLE PRECISION NOT NULL,
  route_eta_minutes INTEGER NOT NULL,
  route_geometry JSONB NOT NULL,
  alerts_count INTEGER NOT NULL DEFAULT 0,
  current_lat DOUBLE PRECISION NOT NULL,
  current_lng DOUBLE PRECISION NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'completed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  last_location_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '12 hours'
);
ALTER TABLE public.shared_trips ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.shared_trips FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.create_shared_trip(
  p_viewer_token UUID, p_owner_token UUID, p_origin_name TEXT, p_destination_name TEXT,
  p_destination_lat DOUBLE PRECISION, p_destination_lng DOUBLE PRECISION, p_route_title TEXT,
  p_route_distance_km DOUBLE PRECISION, p_route_eta_minutes INTEGER, p_route_geometry JSONB,
  p_alerts_count INTEGER, p_current_lat DOUBLE PRECISION, p_current_lng DOUBLE PRECISION
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF p_viewer_token IS NULL OR p_owner_token IS NULL OR p_viewer_token = p_owner_token
     OR length(trim(p_origin_name)) NOT BETWEEN 1 AND 120 OR length(trim(p_destination_name)) NOT BETWEEN 1 AND 120
     OR p_destination_lat NOT BETWEEN -90 AND 90 OR p_destination_lng NOT BETWEEN -180 AND 180
     OR p_current_lat NOT BETWEEN -90 AND 90 OR p_current_lng NOT BETWEEN -180 AND 180
     OR p_route_distance_km NOT BETWEEN 0 AND 500 OR p_route_eta_minutes NOT BETWEEN 1 AND 1000
     OR jsonb_typeof(p_route_geometry) <> 'array' OR jsonb_array_length(p_route_geometry) NOT BETWEEN 2 AND 5000 THEN
    RAISE EXCEPTION 'Invalid shared trip';
  END IF;
  DELETE FROM public.shared_trips WHERE expires_at <= now();
  INSERT INTO public.shared_trips (
    viewer_token, owner_token, origin_name, destination_name, destination_lat, destination_lng,
    route_title, route_distance_km, route_eta_minutes, route_geometry, alerts_count, current_lat, current_lng
  ) VALUES (
    p_viewer_token, p_owner_token, trim(p_origin_name), trim(p_destination_name), p_destination_lat, p_destination_lng,
    left(trim(p_route_title), 120), p_route_distance_km, p_route_eta_minutes, p_route_geometry,
    greatest(0, least(coalesce(p_alerts_count, 0), 999)), p_current_lat, p_current_lng
  );
END;
$$;
REVOKE ALL ON FUNCTION public.create_shared_trip(UUID, UUID, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, DOUBLE PRECISION, INTEGER, JSONB, INTEGER, DOUBLE PRECISION, DOUBLE PRECISION) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_shared_trip(UUID, UUID, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, DOUBLE PRECISION, INTEGER, JSONB, INTEGER, DOUBLE PRECISION, DOUBLE PRECISION) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.update_shared_trip_location(p_owner_token UUID, p_current_lat DOUBLE PRECISION, p_current_lng DOUBLE PRECISION)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE updated_count INTEGER;
BEGIN
  IF p_current_lat NOT BETWEEN -90 AND 90 OR p_current_lng NOT BETWEEN -180 AND 180 THEN RAISE EXCEPTION 'Invalid coordinates'; END IF;
  UPDATE public.shared_trips SET current_lat = p_current_lat, current_lng = p_current_lng, last_location_at = now()
  WHERE owner_token = p_owner_token AND status = 'active' AND expires_at > now();
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.update_shared_trip_location(UUID, DOUBLE PRECISION, DOUBLE PRECISION) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.update_shared_trip_location(UUID, DOUBLE PRECISION, DOUBLE PRECISION) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.end_shared_trip(p_owner_token UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE updated_count INTEGER;
BEGIN
  UPDATE public.shared_trips SET status = 'completed', expires_at = least(expires_at, now() + interval '1 hour')
  WHERE owner_token = p_owner_token AND status = 'active';
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.end_shared_trip(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.end_shared_trip(UUID) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_shared_trip(p_viewer_token UUID)
RETURNS TABLE (
  status TEXT, origin_name TEXT, destination_name TEXT, destination_lat DOUBLE PRECISION, destination_lng DOUBLE PRECISION,
  route_title TEXT, route_distance_km DOUBLE PRECISION, route_eta_minutes INTEGER, route_geometry JSONB,
  alerts_count INTEGER, current_lat DOUBLE PRECISION, current_lng DOUBLE PRECISION, last_location_at TIMESTAMPTZ, created_at TIMESTAMPTZ
) LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  DELETE FROM public.shared_trips WHERE expires_at <= now();
  RETURN QUERY SELECT
    CASE WHEN t.status = 'completed' THEN 'completed' WHEN t.last_location_at < now() - interval '2 minutes' THEN 'stale' ELSE 'active' END,
    t.origin_name, t.destination_name, t.destination_lat, t.destination_lng, t.route_title, t.route_distance_km,
    t.route_eta_minutes, t.route_geometry, t.alerts_count, t.current_lat, t.current_lng, t.last_location_at, t.created_at
  FROM public.shared_trips AS t WHERE t.viewer_token = p_viewer_token AND t.expires_at > now();
END;
$$;
REVOKE ALL ON FUNCTION public.get_shared_trip(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_shared_trip(UUID) TO anon, authenticated;

-- 11. Qualidade dos relatos, controle por identidade anônima e revisão de denúncias.
-- Ative Anonymous Sign-Ins em Authentication → Providers no painel do Supabase.
-- Apaga registros de demonstração que versões antigas chegaram a gravar no banco.
DELETE FROM public.safe_havens WHERE name IN ('Droga Raia 24 Horas', 'Drogasil 24 Horas', 'Posto Ipiranga Am/Pm 24h', 'Base PM - Praça do Ciclista');
DELETE FROM public.community_alerts WHERE title IN ('Postes apagados há 3 dias', 'Relato de importunação/homens encarando');
DELETE FROM public.guardian_tips WHERE message IN (
  'Meninas, desçam pela calçada da esquerda! O prédio comercial do nº 1380 tem segurança de pé na calçada até 01h. A calçada da direita tá escura por causa dos tapumes da obra.',
  'A padaria da esquina fica aberta até 00h e os atendentes são super acolhedores. Se sentir que alguém está atrás de você no metrô, entra direto lá e pede pra esperar o Uber.',
  'Não cortem por essa travessa depois das 22h! Apagaram 3 postes de luz e não tem ninguém na rua. Prefiram dar a volta pela Consolação que é 3 minutos a mais mas é movimentada.'
);
ALTER TABLE public.safe_havens ADD COLUMN IF NOT EXISTS source_name TEXT;
ALTER TABLE public.safe_havens ADD COLUMN IF NOT EXISTS source_url TEXT;
ALTER TABLE public.safe_havens ADD COLUMN IF NOT EXISTS verified_at TIMESTAMPTZ;
ALTER TABLE public.safe_havens ADD COLUMN IF NOT EXISTS last_checked_at TIMESTAMPTZ;
ALTER TABLE public.safe_havens ALTER COLUMN is_verified SET DEFAULT false;
UPDATE public.safe_havens SET is_verified = false WHERE verified_at IS NULL;

ALTER TABLE public.community_alerts ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'published' CHECK (moderation_status IN ('published', 'hidden'));
ALTER TABLE public.community_alerts ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '72 hours';
ALTER TABLE public.community_alerts ADD COLUMN IF NOT EXISTS author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
UPDATE public.community_alerts SET expires_at = created_at + interval '72 hours' WHERE expires_at IS NULL;
ALTER TABLE public.guardian_tips ADD COLUMN IF NOT EXISTS moderation_status TEXT NOT NULL DEFAULT 'published' CHECK (moderation_status IN ('published', 'hidden'));
ALTER TABLE public.guardian_tips ADD COLUMN IF NOT EXISTS expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '30 days';
ALTER TABLE public.guardian_tips ADD COLUMN IF NOT EXISTS author_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
UPDATE public.guardian_tips SET expires_at = created_at + interval '30 days' WHERE expires_at IS NULL;

DROP POLICY IF EXISTS "Leitura pública de alertas ativos" ON public.community_alerts;
DROP POLICY IF EXISTS "Leitura pública do mural de guardiãs" ON public.guardian_tips;
DROP POLICY IF EXISTS "Inserção limitada de alertas" ON public.community_alerts;
DROP POLICY IF EXISTS "Inserção limitada de relatos" ON public.guardian_tips;
CREATE POLICY "Leitura pública de alertas ativos" ON public.community_alerts FOR SELECT TO anon, authenticated
  USING (is_active = true AND moderation_status = 'published' AND expires_at > now());
CREATE POLICY "Leitura pública do mural de guardiãs" ON public.guardian_tips FOR SELECT TO anon, authenticated
  USING (moderation_status = 'published' AND expires_at > now());
REVOKE INSERT ON public.community_alerts, public.guardian_tips FROM anon, authenticated;
GRANT SELECT ON public.community_alerts, public.guardian_tips TO anon, authenticated;

CREATE TABLE IF NOT EXISTS public.community_submission_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.community_submission_log ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.community_submission_log FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.submit_guardian_tip(
  p_street_name TEXT, p_latitude DOUBLE PRECISION, p_longitude DOUBLE PRECISION,
  p_tags TEXT[], p_message TEXT, p_felt_safe BOOLEAN, p_alert_type TEXT DEFAULT NULL
) RETURNS public.guardian_tips LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE current_user_id UUID := auth.uid(); tip public.guardian_tips; recent_count INTEGER;
BEGIN
  IF current_user_id IS NULL THEN RAISE EXCEPTION 'Anonymous sign-in required'; END IF;
  IF length(trim(p_street_name)) NOT BETWEEN 1 AND 150 OR length(trim(p_message)) NOT BETWEEN 1 AND 500
     OR p_latitude NOT BETWEEN -90 AND 90 OR p_longitude NOT BETWEEN -180 AND 180 OR p_felt_safe IS NULL
     OR coalesce(cardinality(p_tags), 0) > 10
     OR (p_alert_type IS NOT NULL AND p_alert_type NOT IN ('poor_lighting', 'deserted', 'harassment', 'followed', 'suspicious')) THEN
    RAISE EXCEPTION 'Invalid community report';
  END IF;
  DELETE FROM public.community_submission_log WHERE created_at < now() - interval '1 day';
  SELECT count(*) INTO recent_count FROM public.community_submission_log
    WHERE user_id = current_user_id AND created_at > now() - interval '1 hour';
  IF recent_count >= 5 THEN RAISE EXCEPTION 'Limite de cinco relatos por hora atingido.'; END IF;
  INSERT INTO public.community_submission_log (user_id) VALUES (current_user_id);
  INSERT INTO public.guardian_tips (author_id, author_name, street_name, latitude, longitude, tags, message, felt_safe, thanks_count, is_urgent)
  VALUES (current_user_id, 'Usuária', trim(p_street_name), p_latitude, p_longitude, coalesce(p_tags, '{}'), trim(p_message), p_felt_safe, 0, p_alert_type IS NOT NULL)
  RETURNING * INTO tip;
  IF p_alert_type IS NOT NULL THEN
    INSERT INTO public.community_alerts (author_id, type, title, street_name, latitude, longitude, description, is_active)
    VALUES (current_user_id, p_alert_type, left(trim(p_message), 120), trim(p_street_name), p_latitude, p_longitude, trim(p_message), true);
  END IF;
  RETURN tip;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_guardian_tip(TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT[], TEXT, BOOLEAN, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_guardian_tip(TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT[], TEXT, BOOLEAN, TEXT) TO authenticated;

CREATE TABLE IF NOT EXISTS public.guardian_tip_thanks (
  tip_id UUID NOT NULL REFERENCES public.guardian_tips(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (tip_id, user_id)
);
ALTER TABLE public.guardian_tip_thanks ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.guardian_tip_thanks FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.thank_guardian_tip(tip_id UUID)
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE current_user_id UUID := auth.uid(); inserted_count INTEGER; current_count INTEGER;
BEGIN
  IF current_user_id IS NULL THEN RAISE EXCEPTION 'Anonymous sign-in required'; END IF;
  INSERT INTO public.guardian_tip_thanks (tip_id, user_id) VALUES (tip_id, current_user_id) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS inserted_count = ROW_COUNT;
  IF inserted_count = 1 THEN
    UPDATE public.guardian_tips SET thanks_count = thanks_count + 1 WHERE id = tip_id RETURNING thanks_count INTO current_count;
  ELSE
    SELECT thanks_count INTO current_count FROM public.guardian_tips WHERE id = tip_id;
  END IF;
  IF current_count IS NULL THEN RAISE EXCEPTION 'Relato não encontrado'; END IF;
  RETURN current_count;
END;
$$;
REVOKE ALL ON FUNCTION public.thank_guardian_tip(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.thank_guardian_tip(UUID) TO authenticated;

CREATE TABLE IF NOT EXISTS public.community_content_reports (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  content_type TEXT NOT NULL CHECK (content_type IN ('tip', 'alert')),
  content_id UUID NOT NULL,
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (reason IN ('false_information', 'personal_information', 'abuse', 'outdated', 'other')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (content_type, content_id, reporter_id)
);
ALTER TABLE public.community_content_reports ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.community_content_reports FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.community_content_reports TO service_role;
CREATE OR REPLACE FUNCTION public.report_community_content(p_content_type TEXT, p_content_id UUID, p_reason TEXT)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE current_user_id UUID := auth.uid(); inserted_count INTEGER;
BEGIN
  IF current_user_id IS NULL THEN RAISE EXCEPTION 'Anonymous sign-in required'; END IF;
  IF p_content_type NOT IN ('tip', 'alert') OR p_content_id IS NULL OR p_reason NOT IN ('false_information', 'personal_information', 'abuse', 'outdated', 'other') THEN
    RAISE EXCEPTION 'Invalid content report';
  END IF;
  IF p_content_type = 'tip' AND NOT EXISTS (SELECT 1 FROM public.guardian_tips WHERE id = p_content_id) THEN RAISE EXCEPTION 'Content not found'; END IF;
  IF p_content_type = 'alert' AND NOT EXISTS (SELECT 1 FROM public.community_alerts WHERE id = p_content_id) THEN RAISE EXCEPTION 'Content not found'; END IF;
  INSERT INTO public.community_content_reports (content_type, content_id, reporter_id, reason)
  VALUES (p_content_type, p_content_id, current_user_id, p_reason) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS inserted_count = ROW_COUNT;
  RETURN inserted_count = 1;
END;
$$;
REVOKE ALL ON FUNCTION public.report_community_content(TEXT, UUID, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.report_community_content(TEXT, UUID, TEXT) TO authenticated;

-- Contas anônimas: um voto por conta/trecho/faixa/dia; o mapa só conta identidades anônimas distintas.
ALTER TABLE public.route_segment_feedback ADD COLUMN IF NOT EXISTS contributor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.route_segment_feedback ADD COLUMN IF NOT EXISTS contribution_day DATE NOT NULL DEFAULT (timezone('utc'::text, now()))::date;
CREATE UNIQUE INDEX IF NOT EXISTS idx_route_signal_one_vote_per_day
  ON public.route_segment_feedback (contributor_id, segment_key, time_band, contribution_day) WHERE contributor_id IS NOT NULL;
CREATE OR REPLACE FUNCTION public.submit_route_segment_feedback(
  p_vote_id UUID, p_segment_keys TEXT[], p_time_band TEXT, p_would_repeat BOOLEAN
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE current_user_id UUID := auth.uid();
BEGIN
  IF current_user_id IS NULL THEN RAISE EXCEPTION 'Anonymous sign-in required'; END IF;
  IF p_vote_id IS NULL OR p_would_repeat IS NULL
     OR p_time_band IS NULL OR p_time_band NOT IN ('morning', 'afternoon', 'evening', 'night')
     OR p_segment_keys IS NULL OR cardinality(p_segment_keys) < 1 OR cardinality(p_segment_keys) > 200
     OR EXISTS (SELECT 1 FROM unnest(p_segment_keys) AS k WHERE k !~ '^-?[0-9]{1,5}:-?[0-9]{1,5}$') THEN
    RAISE EXCEPTION 'Invalid route feedback';
  END IF;
  DELETE FROM public.route_segment_feedback WHERE created_at < now() - interval '90 days';
  INSERT INTO public.route_segment_feedback (vote_id, contributor_id, segment_key, time_band, would_repeat)
  SELECT p_vote_id, current_user_id, segment_key, p_time_band, p_would_repeat
  FROM (SELECT DISTINCT unnest(p_segment_keys) AS segment_key) AS segments
  ON CONFLICT DO NOTHING;
END;
$$;
REVOKE ALL ON FUNCTION public.submit_route_segment_feedback(UUID, TEXT[], TEXT, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_route_segment_feedback(UUID, TEXT[], TEXT, BOOLEAN) TO authenticated;

CREATE OR REPLACE FUNCTION public.get_route_segment_signals()
RETURNS TABLE (segment_key TEXT, time_band TEXT, trip_count BIGINT, repeat_count BIGINT)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp AS $$
  WITH latest_vote AS (
    SELECT DISTINCT ON (f.contributor_id, f.segment_key, f.time_band)
      f.contributor_id, f.segment_key, f.time_band, f.would_repeat
    FROM public.route_segment_feedback AS f
    WHERE f.created_at >= now() - interval '90 days' AND f.contributor_id IS NOT NULL
    ORDER BY f.contributor_id, f.segment_key, f.time_band, f.created_at DESC
  )
  SELECT v.segment_key, v.time_band, count(*), count(*) FILTER (WHERE v.would_repeat)
  FROM latest_vote AS v
  GROUP BY v.segment_key, v.time_band
  HAVING count(*) >= 20;
$$;

-- Vínculos de caminhada só podem ser criados/atualizados/encerrados pelo dono da sessão anônima.
ALTER TABLE public.shared_trips ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE CASCADE;
CREATE OR REPLACE FUNCTION public.create_shared_trip(
  p_viewer_token UUID, p_owner_token UUID, p_origin_name TEXT, p_destination_name TEXT,
  p_destination_lat DOUBLE PRECISION, p_destination_lng DOUBLE PRECISION, p_route_title TEXT,
  p_route_distance_km DOUBLE PRECISION, p_route_eta_minutes INTEGER, p_route_geometry JSONB,
  p_alerts_count INTEGER, p_current_lat DOUBLE PRECISION, p_current_lng DOUBLE PRECISION
) RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Anonymous sign-in required'; END IF;
  IF p_viewer_token IS NULL OR p_owner_token IS NULL OR p_viewer_token = p_owner_token
     OR length(trim(p_origin_name)) NOT BETWEEN 1 AND 120 OR length(trim(p_destination_name)) NOT BETWEEN 1 AND 120
     OR p_destination_lat NOT BETWEEN -90 AND 90 OR p_destination_lng NOT BETWEEN -180 AND 180
     OR p_current_lat NOT BETWEEN -90 AND 90 OR p_current_lng NOT BETWEEN -180 AND 180
     OR p_route_distance_km NOT BETWEEN 0 AND 500 OR p_route_eta_minutes NOT BETWEEN 1 AND 1000
     OR jsonb_typeof(p_route_geometry) <> 'array' OR jsonb_array_length(p_route_geometry) NOT BETWEEN 2 AND 5000 THEN
    RAISE EXCEPTION 'Invalid shared trip';
  END IF;
  DELETE FROM public.shared_trips WHERE expires_at <= now();
  INSERT INTO public.shared_trips (
    viewer_token, owner_token, created_by, origin_name, destination_name, destination_lat, destination_lng,
    route_title, route_distance_km, route_eta_minutes, route_geometry, alerts_count, current_lat, current_lng
  ) VALUES (
    p_viewer_token, p_owner_token, auth.uid(), trim(p_origin_name), trim(p_destination_name), p_destination_lat, p_destination_lng,
    left(trim(p_route_title), 120), p_route_distance_km, p_route_eta_minutes, p_route_geometry,
    greatest(0, least(coalesce(p_alerts_count, 0), 999)), p_current_lat, p_current_lng
  );
END;
$$;
CREATE OR REPLACE FUNCTION public.update_shared_trip_location(p_owner_token UUID, p_current_lat DOUBLE PRECISION, p_current_lng DOUBLE PRECISION)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE updated_count INTEGER;
BEGIN
  IF auth.uid() IS NULL OR p_current_lat NOT BETWEEN -90 AND 90 OR p_current_lng NOT BETWEEN -180 AND 180 THEN RAISE EXCEPTION 'Invalid session or coordinates'; END IF;
  UPDATE public.shared_trips SET current_lat = p_current_lat, current_lng = p_current_lng, last_location_at = now()
  WHERE owner_token = p_owner_token AND created_by = auth.uid() AND status = 'active' AND expires_at > now();
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count = 1;
END;
$$;
CREATE OR REPLACE FUNCTION public.end_shared_trip(p_owner_token UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE updated_count INTEGER;
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Anonymous sign-in required'; END IF;
  UPDATE public.shared_trips SET status = 'completed', expires_at = least(expires_at, now() + interval '1 hour')
  WHERE owner_token = p_owner_token AND created_by = auth.uid() AND status = 'active';
  GET DIAGNOSTICS updated_count = ROW_COUNT;
  RETURN updated_count = 1;
END;
$$;

REVOKE ALL ON FUNCTION public.create_shared_trip(UUID, UUID, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, DOUBLE PRECISION, INTEGER, JSONB, INTEGER, DOUBLE PRECISION, DOUBLE PRECISION) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.create_shared_trip(UUID, UUID, TEXT, TEXT, DOUBLE PRECISION, DOUBLE PRECISION, TEXT, DOUBLE PRECISION, INTEGER, JSONB, INTEGER, DOUBLE PRECISION, DOUBLE PRECISION) TO authenticated;
REVOKE ALL ON FUNCTION public.update_shared_trip_location(UUID, DOUBLE PRECISION, DOUBLE PRECISION) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.update_shared_trip_location(UUID, DOUBLE PRECISION, DOUBLE PRECISION) TO authenticated;
REVOKE ALL ON FUNCTION public.end_shared_trip(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.end_shared_trip(UUID) TO authenticated;
REVOKE ALL ON FUNCTION public.get_shared_trip(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_shared_trip(UUID) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.delete_my_app_data()
RETURNS INTEGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp AS $$
DECLARE current_user_id UUID := auth.uid(); removed_count INTEGER := 0; row_count INTEGER;
BEGIN
  IF current_user_id IS NULL THEN RAISE EXCEPTION 'Anonymous sign-in required'; END IF;
  DELETE FROM public.community_content_reports WHERE reporter_id = current_user_id;
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  DELETE FROM public.guardian_tip_thanks WHERE user_id = current_user_id;
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  DELETE FROM public.community_content_reports WHERE
    (content_type = 'tip' AND content_id IN (SELECT id FROM public.guardian_tips WHERE author_id = current_user_id)) OR
    (content_type = 'alert' AND content_id IN (SELECT id FROM public.community_alerts WHERE author_id = current_user_id));
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  DELETE FROM public.guardian_tips WHERE author_id = current_user_id;
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  DELETE FROM public.community_alerts WHERE author_id = current_user_id;
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  DELETE FROM public.route_segment_feedback WHERE contributor_id = current_user_id;
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  DELETE FROM public.shared_trips WHERE created_by = current_user_id;
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  DELETE FROM public.community_submission_log WHERE user_id = current_user_id;
  GET DIAGNOSTICS row_count = ROW_COUNT; removed_count := removed_count + row_count;
  RETURN removed_count;
END;
$$;
REVOKE ALL ON FUNCTION public.delete_my_app_data() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_my_app_data() TO authenticated;
