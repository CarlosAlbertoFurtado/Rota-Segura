# Rota Segura

Plataforma colaborativa focada na seguranca de pedestres, com enfase no publico feminino durante trajetos noturnos.

## Funcionalidades Principais

- Rotas por Nivel de Seguranca: Calculo de trajetos (Mais Segura, Equilibrada e Rapida) priorizando vias com melhor iluminacao e presenca de estabelecimentos 24 horas.
- Mural Colaborativo: Registro de condicoes da via (iluminacao, movimento, pontos de apoio) realizado pelas proprias usuarias.
- Link de Acompanhamento: Compartilhamento do trajeto ativo para monitoramento remoto por pessoas de confianca via navegador.
- Recursos de Apoio: Ativacao rapida de chamada simulada de voz e acesso direto a contatos de emergencia.

## Como Executar

```bash
# Instalacao
npm install

# Execucao local
npm run dev

# Compilacao de producao
npm run build
```

## Banco de Dados

O mural, os alertas e os pontos de apoio usam o Supabase. O app não inclui relatos de demonstração nem publica relatos localmente: sem conexão, mostra um aviso e os envios não são confirmados. O script de criação e políticas do banco está em `supabase_schema.sql`.

Configure `.env` seguindo o modelo `.env.example` e execute o script SQL no editor do Supabase:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```
