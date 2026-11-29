# 🛡️ Rota Segura

> **O Waze da Segurança Feminina** — Plataforma colaborativa desenvolvida para que mulheres nunca mais voltem para casa sozinhas à noite.

[![Vite](https://img.shields.io/badge/Vite-8.x-646CFF?logo=vite)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-purple.svg)](LICENSE)

---

## 🎯 Proposta de Valor & Os 3 Pilares

1. **Caminhos Iluminados (Rotas Seguras):**
   * Algoritmo de roteamento pedestre com ponderação de segurança urbana (OpenStreetMap + Leaflet).
   * 3 opções claras de trajeto: **Mais Segura** (máxima iluminação e comércios 24h), **Equilibrada** e **Rápida**.
   * Pontos de apoio catalogados: Farmácias 24h, postos de combustíveis, bases policiais e comércios parceiros.

2. **Mural de Guardiãs (Sororidade & Vida Real):**
   * Rede colaborativa com relatos situacionais em primeira pessoa: tags rápidas (*"Iluminação LED"*, *"Comércio Aberto"*, *"Calçada Esquerda Melhor"*).
   * Feed de dicas com agradecimentos da comunidade e sistema de gamificação.

3. **Link do Anjo & Falsa Chamada (Disfarce):**
   * Compartilhamento de trajeto em 1 toque via WhatsApp com link de monitoramento ao vivo (`?monitor=true`).
   * Quem acompanha vê o mapa com trajeto, tempo decorrido e botões rápidos de socorro (190 / WhatsApp).
   * Simulação de chamada de voz da *"Amiga Bia"* para desestimular abordagens indesejadas em calçadas desertas.

---

## 🚀 Como Executar Localmente

### Pré-requisitos
* Node.js (v18+)
* npm ou yarn

### Instalação e Execução
```bash
# 1. Clonar o repositório
git clone https://github.com/CarlosAlbertoFurtado/Rota-Segura.git
cd Rota-Segura

# 2. Instalar dependências
npm install

# 3. Rodar em ambiente de desenvolvimento
npm run dev

# 4. Compilar para produção
npm run build
```

---

## ☁️ Banco de Dados (Supabase - 100% Gratuito)

O projeto possui uma arquitetura híbrida:
* **Modo Offline/Local:** Roda diretamente via `localStorage` com dados demonstrativos de São Paulo.
* **Modo Nuvem (Supabase):** Para persistência em nuvem e alertas em tempo real via WebSocket:
  1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
  2. Execute o script contido em `supabase_schema.sql` no SQL Editor do Supabase.
  3. Crie um arquivo `.env` baseado em `.env.example`:
     ```env
     VITE_SUPABASE_URL=https://seu-projeto.supabase.co
     VITE_SUPABASE_ANON_KEY=sua-chave-anonima-publica
     ```

---

## 🔒 Segurança e Privacidade

Nenhuma credencial ou dado sensível é armazenado no repositório. O arquivo `.gitignore` protege chaves locais de ambiente.
