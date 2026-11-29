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

-- 7. Segurança de Linhas (Row Level Security - RLS)
-- Permite leitura e escrita pública sem atrito para o MVP funcionar de imediato
ALTER TABLE public.safe_havens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_alerts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_tips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guardian_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura pública de pontos de apoio" ON public.safe_havens FOR SELECT USING (true);
CREATE POLICY "Leitura pública de alertas ativos" ON public.community_alerts FOR SELECT USING (is_active = true);
CREATE POLICY "Leitura pública do mural de guardiãs" ON public.guardian_tips FOR SELECT USING (true);
CREATE POLICY "Inserção pública de alertas" ON public.community_alerts FOR INSERT WITH CHECK (true);
CREATE POLICY "Inserção pública de dicas do mural" ON public.guardian_tips FOR INSERT WITH CHECK (true);
CREATE POLICY "Atualização de agradecimentos do mural" ON public.guardian_tips FOR UPDATE USING (true);

-- 8. Habilitar Realtime (WebSocket ao vivo para todas as usuárias receberem na hora)
ALTER PUBLICATION supabase_realtime ADD TABLE public.community_alerts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.guardian_tips;

-- 9. DADOS INICIAIS (SEED DATA) - Pontos Reais de Apoio em SP para teste imediato
INSERT INTO public.safe_havens (name, type, latitude, longitude, address, open_hours, is_verified, phone, description)
VALUES
('Droga Raia 24h - Brigadeiro', 'pharmacy_24h', -23.5685, -46.6492, 'Av. Brigadeiro Luís Antônio, 2100', '24 Horas', true, '(11) 3288-1234', 'Farmácia ampla, iluminada, com segurança na porta.'),
('Posto Ipiranga 24h & Loja AmPm', 'gas_station', -23.5658, -46.6534, 'Al. Santos, 1200', '24 Horas', true, '(11) 3141-5555', 'Loja de conveniência movimentada e frentistas amigáveis.'),
('1º Batalhão Polícia Militar Paulista', 'police', -23.5629, -46.6558, 'Rua Augusta, 1500', '24 Horas', true, '190', 'Ponto fixo policial de apoio e emergência imediata.'),
('Café & Livraria 24h Suporte Lilás', 'verified_partner', -23.5642, -46.6521, 'Rua Bela Cintra, 900', '24 Horas', true, '(11) 3255-9988', 'Espaço seguro parceiro com equipe feminina treinada.')
ON CONFLICT DO NOTHING;

-- 10. DADOS INICIAIS - Alertas da Comunidade
INSERT INTO public.community_alerts (type, title, street_name, latitude, longitude, description, upvotes, is_active)
VALUES
('poor_lighting', '3 postes de luz apagados após a esquina', 'Rua Haddock Lobo', -23.5601, -46.6622, 'Trecho muito escuro entre o número 400 e 600.', 14, true),
('deserted', 'Rua sem movimento após as 22h', 'Alameda Jaú', -23.5645, -46.6578, 'Pouco transeunte e obras na calçada direita.', 8, true)
ON CONFLICT DO NOTHING;

-- 11. DADOS INICIAIS - Mural de Guardiãs (Recados com empatia real)
INSERT INTO public.guardian_tips (author_name, author_level, street_name, latitude, longitude, tags, message, felt_safe, thanks_count)
VALUES
('Fernanda M.', 'Guardiã Nível 3', 'Alameda Santos', -23.5658, -46.6534, ARRAY['✨ Iluminação LED Forte', '🏬 Comércio Aberto 24h', '👮 Portaria com Vigia Atento'], 'Passei às 23h voltando do metrô. Calçada super clara, vários porteiros na rua e a padaria ainda estava aberta. Me senti 100% segura.', true, 28),
('Juliana Costa', 'Guardiã Nível 2', 'Rua Bela Cintra', -23.5642, -46.6521, ARRAY['🚶‍♀️ Calçada Esquerda Melhor', '☕ Ponto de Apoio Aberto'], 'Dica de ouro: andem pelo lado esquerdo da rua! Tem mais luz dos prédios e o café 24h tem mesas na calçada. Não vão pelo lado do terreno baldio.', true, 42),
('Bia Souza', 'Guardiã Iniciante', 'Alameda Jaú', -23.5645, -46.6578, ARRAY['⚠️ Rua Deserta após 22h', '💡 Ponto no Breu'], 'Passei apressada agora pouco. O trecho perto das árvores grandes tá bem escuro e não passa quase ninguém. Se puderem, deem a volta pela Alameda Santos.', false, 19)
ON CONFLICT DO NOTHING;
