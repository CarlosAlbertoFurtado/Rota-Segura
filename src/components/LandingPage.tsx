import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Navigation,
  Volume2,
  Users,
  PhoneCall,
  Share2,
  MapPin,
  Store,
  HeartHandshake,
  Check,
  Radio
} from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenSOS: () => void;
}

type HeroPreviewMode = 'route' | 'voice' | 'community';
type ShowcaseTab = 'routing' | 'voice' | 'community' | 'guardian';

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onOpenSOS }) => {
  const [heroMode, setHeroMode] = useState<HeroPreviewMode>('route');
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('routing');
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    revealRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const addRevealRef = (el: HTMLElement | null) => {
    if (el && !revealRefs.current.includes(el)) {
      revealRefs.current.push(el);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#041B2D] font-sans antialiased selection:bg-teal-500 selection:text-white overflow-x-hidden">
      {/* 1. NAVBAR PADRONIZADA COM O LOGO OFICIAL */}
      <header className="sticky top-0 z-50 bg-[#041B2D]/95 backdrop-blur-md border-b border-teal-500/20 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Rota Segura"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-teal-400/60 shadow-sm"
            />
            <span className="font-display font-extrabold text-base tracking-tight">
              Rota<span className="text-teal-400">Segura</span>
            </span>
            <span className="font-mono-tech text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-400/25">
              Beta 1.0
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wide text-slate-300 uppercase">
            <a href="#manifesto" className="hover:text-teal-300 transition">Propósito</a>
            <a href="#experiencia" className="hover:text-teal-300 transition">Na Prática</a>
            <a href="#beta" className="hover:text-teal-300 transition">Versão Beta</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenSOS}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-600 border border-rose-500/30 px-3 py-2 rounded-full transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>SOS 190</span>
            </button>

            <button
              onClick={onEnterApp}
              className="group inline-flex items-center gap-2 bg-teal-400 hover:bg-teal-300 text-[#041B2D] text-xs sm:text-sm font-extrabold px-4 py-2 rounded-full transition duration-200 active:scale-[0.98]"
            >
              <span>Entrar no Mapa</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. HERO SECTION NOTURNA COM PALETA DO LOGO + ROTA ANIMADA */}
      <section className="relative bg-[#041B2D] text-white pt-12 pb-20 sm:pt-20 sm:pb-28 overflow-hidden">
        {/* Grade Urbana Sutil de Fundo */}
        <div
          className="absolute inset-0 opacity-[0.07] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #2dd4bf 1px, transparent 1px), linear-gradient(to bottom, #2dd4bf 1px, transparent 1px)',
            backgroundSize: '48px 48px'
          }}
        />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10 grid lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Coluna Esquerda: Mensagem Direta e Autoral */}
          <div className="lg:col-span-6 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2.5 bg-[#07263E] border border-teal-400/25 px-3.5 py-1.5 rounded-full">
              <span className="relative flex h-2 w-2">
                <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-teal-400" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
              </span>
              <span className="font-mono-tech text-[11px] font-medium text-teal-200 tracking-wide">
                VERSÃO BETA ABERTA • ACESSO GRATUITO
              </span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.06] text-white">
              A cidade à noite não deveria ser um{' '}
              <span className="text-teal-400">território hostil.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-xl">
              O <strong className="text-white font-semibold">Rota Segura</strong> nasce para transformar a caminhada de mulheres pela cidade. Em vez de indicar apenas o atalho mais curto, priorizamos ruas iluminadas, comércio aberto e alertas reais de quem acabou de passar por ali.
            </p>

            {/* Nota Honesta do Beta */}
            <div className="border-l-2 border-teal-400 pl-4 py-1 max-w-lg bg-[#07263E]/50 rounded-r-xl pr-3">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                <strong className="text-teal-300 font-semibold">Você está entrando na fase Beta:</strong> o mapa com GPS, voz em português e mural colaborativo já funcionam no navegador. Ainda vamos adicionar muitas funções e evoluir a plataforma junto com vocês.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <button
                onClick={onEnterApp}
                className="group inline-flex items-center justify-center gap-2.5 bg-teal-400 hover:bg-teal-300 text-[#041B2D] font-extrabold px-7 py-4 rounded-full text-sm transition shadow-lg shadow-teal-500/20 active:scale-[0.98]"
              >
                <Navigation className="w-4 h-4 fill-current" />
                <span>Abrir o Mapa Agora</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#experiencia"
                className="inline-flex items-center justify-center gap-2 text-slate-200 hover:text-teal-300 font-semibold px-6 py-4 rounded-full text-sm border border-teal-400/25 hover:border-teal-400/50 transition"
              >
                <span>Ver como funciona</span>
              </a>
            </div>
          </div>

          {/* Coluna Direita: Mapa Vetorial Animado & Telemetria Interativa */}
          <div className="lg:col-span-6">
            <div className="bg-[#07243A] border border-teal-400/20 rounded-[28px] p-4 sm:p-5 shadow-2xl relative">
              {/* Barra Superior de Telemetria com Logo */}
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <Radio className="w-3.5 h-3.5 text-teal-400" />
                  <span className="font-mono-tech text-[11px] text-slate-200 uppercase tracking-wider">
                    Simulação • Av. Paulista / Augusta
                  </span>
                </div>
                <span className="font-mono-tech text-[11px] font-bold text-teal-300">
                  96% ILUMINADA
                </span>
              </div>

              {/* Palco SVG com Rota Animada */}
              <div className="relative h-64 sm:h-72 rounded-2xl bg-[#031422] border border-teal-500/15 overflow-hidden">
                <svg
                  viewBox="0 0 420 260"
                  className="w-full h-full"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  {/* Quarteirões urbanos */}
                  <rect x="24" y="20" width="76" height="54" rx="8" fill="#0B2A42" />
                  <rect x="122" y="20" width="90" height="54" rx="8" fill="#0B2A42" />
                  <rect x="234" y="20" width="74" height="54" rx="8" fill="#0B2A42" />
                  <rect x="330" y="20" width="66" height="54" rx="8" fill="#0B2A42" />

                  <rect x="24" y="96" width="76" height="68" rx="8" fill="#0B2A42" />
                  <rect x="122" y="96" width="90" height="68" rx="8" fill="#0E324F" />
                  <rect x="234" y="96" width="74" height="68" rx="8" fill="#0B2A42" />
                  <rect x="330" y="96" width="66" height="68" rx="8" fill="#0B2A42" />

                  <rect x="24" y="186" width="76" height="54" rx="8" fill="#0B2A42" />
                  <rect x="122" y="186" width="90" height="54" rx="8" fill="#0B2A42" />
                  <rect x="234" y="186" width="74" height="54" rx="8" fill="#0B2A42" />

                  {/* Rota Curta Escura (Descartada) */}
                  <path
                    d="M 62 214 L 111 214 L 111 118 L 222 118 L 222 50 L 320 50"
                    stroke="#334155"
                    strokeWidth="3"
                    strokeDasharray="6 6"
                  />

                  {/* Ponto de Alerta no Atalho Escuro */}
                  <circle cx="166" cy="118" r="6" fill="#EF4444" />
                  <circle cx="166" cy="118" r="12" fill="#EF4444" fillOpacity="0.22" />

                  {/* Rota Segura Ciano/Turquesa Animada (cor do logo) */}
                  <path
                    d="M 62 214 L 111 214 L 111 175 L 319 175 L 319 50"
                    stroke="#2DD4BF"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-draw-route"
                  />

                  {/* Origem (GPS Ativo) */}
                  <circle cx="62" cy="214" r="14" fill="#2DD4BF" fillOpacity="0.22" />
                  <circle cx="62" cy="214" r="6" fill="#2DD4BF" stroke="#FFFFFF" strokeWidth="2.5" />

                  {/* Ponto de Apoio 24h na Rota Segura */}
                  <circle cx="222" cy="175" r="7" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />

                  {/* Destino */}
                  <circle cx="319" cy="50" r="8" fill="#FFFFFF" stroke="#2DD4BF" strokeWidth="3" />
                </svg>

                {/* Card Flutuante Dinâmico Conforme Aba */}
                <div className="absolute bottom-3 left-3 right-3 bg-[#041B2D]/95 backdrop-blur-md border border-teal-400/25 rounded-2xl p-3.5 animate-float-slow">
                  {heroMode === 'route' && (
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-bold text-white">
                          Desvio inteligente por via iluminada
                        </p>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          Evita trecho sem luz • Passa por farmácia 24h aberta
                        </p>
                      </div>
                      <span className="font-mono-tech text-xs font-bold text-teal-300 shrink-0">
                        +3 min
                      </span>
                    </div>
                  )}

                  {heroMode === 'voice' && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-400/20 text-teal-300 flex items-center justify-center shrink-0">
                        <Volume2 className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">
                          "Em 40 metros, siga pela calçada da esquerda..."
                        </p>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          Caminhe com o celular guardado ouvindo pelo fone
                        </p>
                      </div>
                    </div>
                  )}

                  {heroMode === 'community' && (
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-teal-400/20 text-teal-300 flex items-center justify-center shrink-0">
                        <HeartHandshake className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-white">
                          Camila R. deixou um aviso há 18 min
                        </p>
                        <p className="text-[11px] text-slate-300 mt-0.5">
                          "Prédio comercial do nº 1380 tem vigia na porta até 01h."
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Seletores Interativos da Simulação */}
              <div className="grid grid-cols-3 gap-2 mt-3">
                <button
                  onClick={() => setHeroMode('route')}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition ${
                    heroMode === 'route'
                      ? 'bg-teal-400 text-[#041B2D]'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  Rota Iluminada
                </button>
                <button
                  onClick={() => setHeroMode('voice')}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition ${
                    heroMode === 'voice'
                      ? 'bg-teal-400 text-[#041B2D]'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  Voz no Fone
                </button>
                <button
                  onClick={() => setHeroMode('community')}
                  className={`py-2 px-2 rounded-xl text-xs font-bold transition ${
                    heroMode === 'community'
                      ? 'bg-teal-400 text-[#041B2D]'
                      : 'bg-white/5 text-slate-200 hover:bg-white/10'
                  }`}
                >
                  Recado Real
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. MANIFESTO EDITORIAL (SEM BOXES GENÉRICOS) */}
      <section
        id="manifesto"
        ref={addRevealRef}
        className="reveal-section max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28"
      >
        <div className="max-w-3xl">
          <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-700 mb-4">
            Por que existimos
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#041B2D] leading-[1.2]">
            Mapas comuns medem distância em metros. Quem anda a pé à noite mede em segurança, luz e movimento.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-14">
          <div className="border-t-2 border-[#041B2D] pt-5 space-y-2">
            <span className="font-mono-tech text-xs font-bold text-teal-700">01 / CONTEXTO</span>
            <h3 className="font-display text-lg font-bold text-[#041B2D]">
              Desvio de trechos desertos
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Economizar dois minutos cortando caminho por uma rua escura não compensa. Mostramos alternativas mais iluminadas e movimentadas.
            </p>
          </div>

          <div className="border-t-2 border-[#041B2D] pt-5 space-y-2">
            <span className="font-mono-tech text-xs font-bold text-teal-700">02 / DISCRIÇÃO</span>
            <h3 className="font-display text-lg font-bold text-[#041B2D]">
              Navegação guiada por voz
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Você recebe as orientações em português direto no fone de ouvido, mantendo a atenção na rua e o celular guardado.
            </p>
          </div>

          <div className="border-t-2 border-[#041B2D] pt-5 space-y-2">
            <span className="font-mono-tech text-xs font-bold text-teal-700">03 / COMUNIDADE</span>
            <h3 className="font-display text-lg font-bold text-[#041B2D]">
              Cuidado de mulher para mulher
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Cada relato sobre um poste apagado ou uma portaria com vigia ajuda a próxima mulher que vai fazer aquele mesmo caminho.
            </p>
          </div>
        </div>
      </section>

      {/* 4. VITRINE INTERATIVA DO PRODUTO */}
      <section
        id="experiencia"
        ref={addRevealRef}
        className="reveal-section bg-white border-y border-slate-200/80 py-20 sm:py-28"
      >
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-12 gap-10 items-center">
          {/* Lista de Recursos Interativa */}
          <div className="lg:col-span-5 space-y-3">
            <p className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-700 mb-2">
              Na Prática
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B2D] mb-6">
              O que já está funcionando hoje no Beta.
            </h2>

            {(
              [
                {
                  id: 'routing',
                  title: 'Comparação de Rotas & Pontos 24h',
                  desc: 'Compare Segura, Direta e Rápida com farmácias, postos e bases policiais no mapa.'
                },
                {
                  id: 'voice',
                  title: 'GPS ao Vivo e Voz em Português',
                  desc: 'Acompanhamento contínuo da sua posição com instruções faladas passo a passo.'
                },
                {
                  id: 'community',
                  title: 'Mural de Recados & Alertas',
                  desc: 'Deixe avisos práticos sobre calçadas e reporte pontos escuros em tempo real.'
                },
                {
                  id: 'guardian',
                  title: 'Link do Anjo & Acesso Rápido 190',
                  desc: 'Envie o trajeto pelo WhatsApp para alguém acompanhar e ligue 190 ou 180 em 1 toque.'
                }
              ] as const
            ).map((item) => {
              const isSelected = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected
                      ? 'bg-[#041B2D] text-white border-[#041B2D] shadow-md'
                      : 'bg-[#FAF9F6] text-[#041B2D] border-slate-200/80 hover:border-teal-400/60'
                  }`}
                >
                  <p className="font-display font-bold text-sm">{item.title}</p>
                  <p
                    className={`text-xs mt-1 leading-relaxed ${
                      isSelected ? 'text-slate-300' : 'text-slate-600'
                    }`}
                  >
                    {item.desc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Palco Visual Dinâmico */}
          <div className="lg:col-span-7">
            <div className="bg-[#FAF9F6] border border-slate-200 rounded-[32px] p-6 sm:p-10 min-h-[380px] flex flex-col justify-between shadow-sm">
              {activeTab === 'routing' && (
                <div className="space-y-6 animate-fade-up">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-teal-900 bg-teal-100 px-3 py-1 rounded-full">
                      ROTEAMENTO INTELIGENTE
                    </span>
                    <Store className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                      <div>
                        <p className="text-sm font-extrabold text-[#041B2D]">Via Iluminada (Recomendada)</p>
                        <p className="text-xs text-slate-500">Av. Paulista &bull; 3 pontos 24h no caminho</p>
                      </div>
                      <span className="text-xs font-extrabold text-teal-900 bg-teal-50 border border-teal-200 px-2.5 py-1 rounded-full">
                        96% Segura
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-xs text-slate-600">
                      <span className="flex items-center gap-1.5 font-medium">
                        <Users className="w-4 h-4 text-teal-600" />
                        Validada por 14 mulheres hoje
                      </span>
                      <span className="font-bold text-[#041B2D]">11 min a pé</span>
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Antes de dar o primeiro passo, você enxerga com clareza onde existem farmácias 24h, postos iluminados e bases policiais ao longo do seu percurso.
                  </p>
                </div>
              )}

              {activeTab === 'voice' && (
                <div className="space-y-6 animate-fade-up">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-teal-900 bg-teal-100 px-3 py-1 rounded-full">
                      VOZ + GPS AO VIVO
                    </span>
                    <Volume2 className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="bg-[#041B2D] text-white rounded-2xl p-6 space-y-4 shadow-md">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-teal-400 text-[#041B2D] flex items-center justify-center shrink-0">
                        <Volume2 className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-mono-tech text-[10px] text-teal-300 uppercase">
                          Áudio ativo em Português
                        </p>
                        <p className="text-sm font-bold">
                          "Continue pela Avenida Paulista. Droga Raia 24 horas a 80 metros à direita."
                        </p>
                      </div>
                    </div>
                    <div className="h-1.5 w-full bg-[#07263E] rounded-full overflow-hidden">
                      <div className="h-full w-2/3 bg-teal-400 rounded-full" />
                    </div>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Um ponto ativo acompanha sua localização real no mapa enquanto a síntese de voz avisa as mudanças de direção e pontos de apoio próximos.
                  </p>
                </div>
              )}

              {activeTab === 'community' && (
                <div className="space-y-6 animate-fade-up">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-teal-900 bg-teal-100 px-3 py-1 rounded-full">
                      MURAL COLABORATIVO
                    </span>
                    <HeartHandshake className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="space-y-3">
                    <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-[#041B2D]">Camila R. &bull; Rua Augusta</span>
                        <span className="text-[11px] text-slate-400">Há 18 min</span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        "Meninas, desçam pela calçada da esquerda! O prédio comercial do nº 1380 tem segurança na porta até 01h."
                      </p>
                    </div>
                    <div className="bg-rose-50/70 border border-rose-200 rounded-2xl p-4">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-rose-900">Alerta de Iluminação</span>
                        <span className="text-[11px] text-rose-700 font-semibold">Ativo agora</span>
                      </div>
                      <p className="text-xs text-rose-800">
                        Poste apagado reportado próximo à esquina — rota segura redireciona pela quadra paralela.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'guardian' && (
                <div className="space-y-6 animate-fade-up">
                  <div className="flex items-center justify-between">
                    <span className="font-mono-tech text-xs font-bold text-rose-700 bg-rose-100 px-3 py-1 rounded-full">
                      AMPARO IMEDIATO
                    </span>
                    <Share2 className="w-5 h-5 text-slate-400" />
                  </div>
                  <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-xs">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-[#041B2D]">Link do Anjo via WhatsApp</p>
                        <p className="text-xs text-slate-500">Envie seu trajeto para quem confia em você</p>
                      </div>
                      <span className="text-xs font-bold bg-[#041B2D] text-white px-3 py-1.5 rounded-full">
                        1 Clique
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-100 text-center">
                      <div className="bg-red-50 border border-red-100 rounded-xl py-2">
                        <p className="text-sm font-extrabold text-red-700">190</p>
                        <p className="text-[10px] font-semibold text-red-900">Polícia</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl py-2">
                        <p className="text-sm font-extrabold text-[#041B2D]">180</p>
                        <p className="text-[10px] font-semibold text-slate-600">Mulher</p>
                      </div>
                      <div className="bg-slate-50 border border-slate-200 rounded-xl py-2">
                        <p className="text-sm font-extrabold text-[#041B2D]">153</p>
                        <p className="text-[10px] font-semibold text-slate-600">Guarda</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              <div className="pt-6 mt-6 border-t border-slate-200/80 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-medium">
                  Funciona direto no navegador do celular
                </span>
                <button
                  onClick={onEnterApp}
                  className="inline-flex items-center gap-1.5 text-xs font-extrabold text-teal-700 hover:text-teal-800 transition"
                >
                  <span>Testar no mapa agora</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. TRANSPARÊNCIA DA VERSÃO BETA & IDENTIDADE DO APP */}
      <section
        id="beta"
        ref={addRevealRef}
        className="reveal-section max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-28"
      >
        <div className="bg-[#041B2D] text-white rounded-[32px] p-8 sm:p-12 grid lg:grid-cols-12 gap-10 items-center border border-teal-500/20">
          <div className="lg:col-span-6 space-y-5">
            <div className="flex items-center gap-4">
              <img
                src="/logo.jpg"
                alt="Rota Segura"
                className="w-14 h-14 rounded-full object-cover ring-2 ring-teal-400 shadow-lg shrink-0"
              />
              <div>
                <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-300 block">
                  Construção Aberta • Versão Beta
                </span>
                <p className="text-xs text-slate-400 mt-0.5">Identidade oficial do projeto</p>
              </div>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Um projeto vivo, que cresce com quem usa na rua.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Não escondemos que esta é uma versão Beta. Colocamos o Rota Segura no ar cedo porque a segurança das mulheres não pode esperar um produto perfeito no papel — ela precisa ser testada e moldada por quem caminha todos os dias.
            </p>
          </div>

          <div className="lg:col-span-6 grid sm:grid-cols-2 gap-4">
            <div className="bg-[#07263E] border border-teal-400/15 rounded-2xl p-5 space-y-3">
              <p className="font-mono-tech text-[11px] font-bold text-teal-300 uppercase">
                Disponível Hoje
              </p>
              <ul className="space-y-2 text-xs text-slate-200">
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>Mapa ao vivo com GPS</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>Voz em português</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>Mural e alertas em tempo real</span>
                </li>
                <li className="flex items-center gap-2">
                  <Check className="w-3.5 h-3.5 text-teal-400 shrink-0" />
                  <span>Link do Anjo e SOS 190</span>
                </li>
              </ul>
            </div>

            <div className="bg-[#07263E] border border-teal-400/15 rounded-2xl p-5 space-y-3">
              <p className="font-mono-tech text-[11px] font-bold text-amber-300 uppercase">
                Próximas Atualizações
              </p>
              <ul className="space-y-2 text-xs text-slate-300">
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>Rotas rua a rua com dados oficiais de iluminação</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>Rede ampliada de comércios amigos 24h</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                  <span>Novos recursos sugeridos pela comunidade</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 6. CHAMADA FINAL & RODAPÉ */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 pb-20 text-center space-y-6">
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#041B2D]">
          Experimente no seu próximo trajeto.
        </h2>
        <p className="text-sm sm:text-base text-slate-600 max-w-lg mx-auto">
          Abra o mapa direto no navegador, sem instalar nada e sem criar conta. Sua colaboração já ajuda outras mulheres hoje.
        </p>
        <div>
          <button
            onClick={onEnterApp}
            className="group inline-flex items-center gap-2.5 bg-[#041B2D] hover:bg-teal-500 hover:text-[#041B2D] text-white font-extrabold px-8 py-4 rounded-full text-sm transition duration-200 shadow-lg active:scale-[0.98]"
          >
            <span>Entrar no Rota Segura</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              className="w-6 h-6 rounded-full object-cover ring-1 ring-teal-500/40"
            />
            <span className="font-display font-bold text-[#041B2D]">Rota Segura</span>
            <span>&bull;</span>
            <span>Versão Beta Pública</span>
          </div>
          <p className="text-center sm:text-right">
            Em risco imediato, ligue para <strong>190</strong> (Polícia Militar) ou <strong>180</strong> (Central da Mulher).
          </p>
        </div>
      </footer>
    </div>
  );
};
