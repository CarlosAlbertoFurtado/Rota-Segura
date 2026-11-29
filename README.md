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

O projeto opera em modo local (armazenamento no navegador) e possui integracao opcional com Supabase (PostgreSQL). O script de criacao das tabelas esta disponivel em `supabase_schema.sql`.

Para conectar a instancia em nuvem, crie o arquivo `.env` seguindo o modelo `.env.example`:

```env
VITE_SUPABASE_URL=https://seu-projeto.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anonima
```
