import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  PhoneCall,
  ShieldCheck,
  Volume2,
  HeartHandshake,
  Share2,
  Check,
  MapPin
} from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenSOS: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onOpenSOS }) => {
  const [showIntro, setShowIntro] = useState<boolean>(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return false;
    }
    return true;
  });
  const [introExiting, setIntroExiting] = useState(false);
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    if (!showIntro) return;
    const exitTimer = setTimeout(() => setIntroExiting(true), 3400);
    const hideTimer = setTimeout(() => setShowIntro(false), 4400);
    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, [showIntro]);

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
      { threshold: 0.12 }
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

  const handleSkipIntro = () => {
    setIntroExiting(true);
    setTimeout(() => setShowIntro(false), 320);
  };

  return (
    <div className="min-h-screen relative text-[#041B2D] font-sans antialiased selection:bg-purple-200 selection:text-[#041B2D] overflow-x-hidden">
      {/* =========================================================
          FUNDO ANIMADO ESTRATÉGICO (MAPA VIVO + ROTA SEGURA + GPS)
      ========================================================== */}
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-gradient-to-b from-[#F4FBF9] via-[#FAF8FC] to-[#F4F7FB]"
      >
        {/* Malha sutil de quarteirões urbanos (referência direta ao mapa do app) */}
        <div
          className="absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              'linear-gradient(to right, rgba(148, 163, 184, 0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(148, 163, 184, 0.22) 1px, transparent 1px)',
            backgroundSize: '72px 72px'
          }}
        />

        {/* Mapa vetorial animado: desvio do ponto escuro + GPS ao vivo + pontos 24h */}
        <svg
          className="w-full h-full opacity-75"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ruas secundárias da cidade */}
          <path d="M 120 0 V 900 M 420 0 V 900 M 720 0 V 900 M 1020 0 V 900 M 1320 0 V 900" stroke="#E2E8F0" strokeWidth="1.5" />
          <path d="M 0 160 H 1440 M 0 380 H 1440 M 0 600 H 1440 M 0 800 H 1440" stroke="#E2E8F0" strokeWidth="1.5" />

          {/* Trecho curto escuro evitado (linha pontilhada discreta) */}
          <path
            d="M 420 600 L 720 600 L 720 380 L 1020 380"
            stroke="#CBD5E1"
            strokeWidth="2.5"
            strokeDasharray="6 8"
          />

          {/* Alerta de trecho escuro evitado (pulso suave) */}
          <circle cx="720" cy="490" r="18" fill="#FB7185" fillOpacity="0.16">
            <animate attributeName="r" values="12;24;12" dur="3.6s" repeatCount="indefinite" />
            <animate attributeName="fill-opacity" values="0.22;0.04;0.22" dur="3.6s" repeatCount="indefinite" />
          </circle>
          <circle cx="720" cy="490" r="5" fill="#E11D48" fillOpacity="0.65" />

          {/* Rota Segura Iluminada (desvia do ponto escuro e passa pelos apoios 24h) */}
          <path
            id="bgSafeRoute"
            d="M 120 760 L 420 760 L 420 600 L 420 380 L 420 160 L 1020 160 L 1020 380 L 1320 380 L 1320 140"
            stroke="#0D9488"
            strokeWidth="3"
            strokeOpacity="0.32"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 120 760 L 420 760 L 420 600 L 420 380 L 420 160 L 1020 160 L 1020 380 L 1320 380 L 1320 140"
            stroke="#14B8A6"
            strokeWidth="3"
            strokeOpacity="0.55"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="animate-path-flow"
          />

          {/* Pontos de Apoio 24h iluminados ao longo da rota */}
          <g>
            <circle cx="420" cy="380" r="16" fill="#0D9488" fillOpacity="0.14">
              <animate attributeName="r" values="10;20;10" dur="4s" repeatCount="indefinite" />
            </circle>
            <circle cx="420" cy="380" r="5.5" fill="#0D9488" stroke="#FFFFFF" strokeWidth="2" />
          </g>

          <g>
            <circle cx="1020" cy="160" r="16" fill="#7E22CE" fillOpacity="0.14">
              <animate attributeName="r" values="10;20;10" dur="4.5s" repeatCount="indefinite" />
            </circle>
            <circle cx="1020" cy="160" r="5.5" fill="#7E22CE" stroke="#FFFFFF" strokeWidth="2" />
          </g>

          {/* Ponto Verde de GPS ao Vivo percorrendo a Rota Segura */}
          <g>
            <circle r="14" fill="#10B981" fillOpacity="0.24" />
            <circle r="6.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
            <animateMotion dur="18s" repeatCount="indefinite" rotate="auto">
              <mpath href="#bgSafeRoute" />
            </animateMotion>
          </g>
        </svg>
      </div>
      {/* =========================================================
          0. ABERTURA RÁPIDA E ACOLHEDORA
      ========================================================== */}
      {showIntro && (
        <div
          role="dialog"
          aria-label="Apresentação Rota Segura"
          className={`fixed inset-0 z-[100] bg-[#041B2D] flex flex-col items-center justify-center px-6 transition-all duration-1000 ease-in-out ${
            introExiting ? '-translate-y-full opacity-95' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 animate-logo-entrance">
              <img
                src="/logo.jpg"
                alt="Rota Segura"
                width={104}
                height={104}
                className="w-24 h-24 sm:w-26 sm:h-26 rounded-full object-cover ring-2 ring-teal-400 shadow-2xl"
              />
            </div>

            <div className="overflow-hidden">
              <p
                className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white animate-text-mask"
                style={{ animationDelay: '0.55s' }}
              >
                Rota <span className="text-teal-300">Segura</span>
              </p>
            </div>

            <div className="overflow-hidden mt-2.5">
              <p
                className="text-sm sm:text-base text-teal-100/95 font-medium tracking-wide animate-text-mask"
                style={{ animationDelay: '1.05s' }}
              >
                Nunca mais caminhe sozinha.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSkipIntro}
            className="absolute bottom-8 text-xs font-medium text-slate-300 hover:text-teal-300 transition py-2 px-4"
          >
            Pular
          </button>
        </div>
      )}

      {/* =========================================================
          1. NAVBAR CLARA, LEVE E CONFIÁVEL
      ========================================================== */}
      <header className="sticky top-0 z-50 bg-white/75 backdrop-blur-xl border-b border-stone-200/70">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5 focus:outline-none">
            <img
              src="/logo.jpg"
              alt="Logo Rota Segura"
              width={36}
              height={36}
              className="w-9 h-9 rounded-full object-cover ring-2 ring-teal-500/30"
            />
            <span className="font-display font-extrabold text-base tracking-tight text-[#041B2D]">
              Rota<span className="text-teal-700">Segura</span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-50 text-purple-900 border border-purple-200 px-2 py-0.5 rounded-full">
              Beta
            </span>
          </a>

          <nav aria-label="Navegação principal" className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#identificacao" className="hover:text-[#3B0764] transition">Por que usar</a>
            <a href="#como-protege" className="hover:text-[#3B0764] transition">Como funciona</a>
            <a href="#beta" className="hover:text-[#3B0764] transition">Versão Beta</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onOpenSOS}
              aria-label="Abrir painel de emergência SOS e 190"
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3.5 py-2 rounded-full transition min-h-[40px]"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>SOS 190</span>
            </button>

            <button
              type="button"
              onClick={onEnterApp}
              className="inline-flex items-center gap-2 bg-[#3B0764] hover:bg-[#4C1D95] text-white text-xs sm:text-sm font-bold px-4 sm:px-5 py-2.5 rounded-full transition active:scale-[0.98] min-h-[40px]"
            >
              <span>Abrir mapa</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        {/* =========================================================
            2. HERO ACOLHEDOR (TRANSPARENTE SOBRE O FUNDO ANIMADO)
        ========================================================== */}
        <section className="pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-stone-200/50">
          <div className="max-w-5xl mx-auto px-5 grid lg:grid-cols-12 gap-12 items-center">
            {/* Coluna Esquerda: Gatilho Emocional + Quebra de Objeções */}
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 bg-purple-50 border border-purple-200/80 px-3.5 py-1.5 rounded-full shadow-xs">
                <span className="w-2 h-2 rounded-full bg-rose-500" />
                <span className="text-xs font-semibold text-purple-950">
                  Rede de apoio feita por e para mulheres
                </span>
              </div>

              <h1 className="font-display text-3xl sm:text-[40px] lg:text-[42px] font-extrabold tracking-tight leading-[1.15] text-[#041B2D]">
                Você não deveria segurar
                <br className="hidden sm:block" /> a chave entre os dedos
                <br className="hidden sm:block" /> para voltar para casa.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-[500px] [text-wrap:pretty]">
                Tirar o fone na esquina, fingir ligação ou mandar sua localização só para andar três quarteirões. O <strong className="text-[#041B2D] font-semibold">Rota Segura</strong> mostra o caminho iluminado e validado por outras mulheres antes de você sair.
              </p>

              {/* CTA Principal + Quebra de Fricção */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={onEnterApp}
                  className="group inline-flex items-center justify-center gap-2.5 bg-teal-700 hover:bg-teal-800 text-white font-bold px-7 py-4 rounded-full text-sm shadow-lg shadow-teal-700/20 transition active:scale-[0.98] min-h-[48px]"
                >
                  <span>Traçar minha rota segura</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>

                <a
                  href="#como-protege"
                  className="inline-flex items-center justify-center text-sm font-semibold text-[#3B0764] hover:text-teal-800 bg-white border border-purple-200/80 hover:border-teal-300 px-6 py-4 rounded-full transition min-h-[48px]"
                >
                  Ver como funciona
                </a>
              </div>

              {/* Redutores de Atrito (Zero Objeções) */}
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-slate-600 pt-1">
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-teal-700" />
                  100% gratuito
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-teal-700" />
                  Direto no navegador, sem baixar nada
                </span>
                <span className="flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-teal-700" />
                  Sem cadastro demorado
                </span>
              </div>
            </div>

            {/* Coluna Direita: Cartão de Sororidade Real (Calor Humano) */}
            <div className="lg:col-span-5 space-y-4 animate-fade-up" style={{ animationDelay: '0.12s' }}>
              <div className="bg-white border border-stone-200/90 rounded-3xl p-5 sm:p-6 shadow-xl shadow-stone-200/60 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-stone-100">
                  <img
                    src="/logo.jpg"
                    alt="Rota Segura"
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded-full object-cover ring-2 ring-teal-500/30 shrink-0"
                  />
                  <div>
                    <p className="text-xs font-extrabold text-[#041B2D]">
                      Mural de Cuidado &bull; Ao Vivo
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Relatos reais deixados no trajeto hoje
                    </p>
                  </div>
                </div>

                {/* Relato 1 - Gatilho de Pertencimento */}
                <div className="bg-purple-50/70 border border-purple-200/70 rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-purple-950">Camila R. &bull; Rua Augusta</span>
                    <span className="text-[11px] text-purple-700 font-medium">Há 18 min</span>
                  </div>
                  <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                    "Meninas, desçam pela calçada da esquerda! O prédio do nº 1380 tem porteiro na entrada até 01h. A direita está escura por causa da obra."
                  </p>
                  <p className="text-[11px] font-semibold text-purple-900 pt-0.5">
                    34 mulheres agradeceram esse aviso hoje
                  </p>
                </div>

                {/* Relato 2 - Gatilho de Acolhimento 24h */}
                <div className="bg-rose-50/80 border border-rose-200/70 rounded-2xl p-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-bold text-rose-950">
                      Droga Raia 24h a 80 metros
                    </p>
                    <p className="text-[11px] text-rose-800 mt-0.5 leading-snug">
                      Ponto de apoio iluminado aberto a noite toda no seu caminho.
                    </p>
                  </div>
                  <span className="text-[10px] font-bold bg-white text-rose-700 border border-rose-200 px-2.5 py-1 rounded-full shrink-0">
                    Aberto 24h
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            3. GATILHO DE IDENTIFICAÇÃO: O RITUAL SILENCIOSO
        ========================================================== */}
        <section
          id="identificacao"
          ref={addRevealRef}
          className="reveal-section max-w-5xl mx-auto px-5 py-16 sm:py-24"
        >
          <div className="max-w-3xl mb-10">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-900 mb-3">
              A nossa realidade
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B2D] leading-[1.2] [text-wrap:balance]">
              Você não precisa mudar seus horários para voltar em paz.
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-8 md:gap-12 pt-8 border-t border-stone-200/80 text-sm sm:text-base text-slate-600 leading-relaxed [text-wrap:pretty]">
            <p>
              Quem volta da faculdade ou do trabalho à noite sabe que os mapas comuns mandam cortar por ruas vazias só para ganhar dois minutos.
            </p>
            <p>
              No <strong className="text-[#041B2D]">Rota Segura</strong>, o critério é a sua proteção. Ao avisar sobre um poste queimado ou portaria segura, você protege dezenas de mulheres na mesma noite.
            </p>
          </div>
        </section>

        {/* =========================================================
            4. COMO TE PROTEGE NA PRÁTICA (GLASS SUAVE SOBRE O FUNDO)
        ========================================================== */}
        <section
          id="como-protege"
          ref={addRevealRef}
          className="reveal-section bg-white/45 backdrop-blur-sm border-y border-stone-200/60 py-16 sm:py-24"
        >
          <div className="max-w-5xl mx-auto px-5">
            <div className="max-w-xl mb-12">
              <p className="text-xs font-bold uppercase tracking-wider text-purple-900 mb-2">
                Na prática
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B2D] leading-tight [text-wrap:balance]">
                Pensado para você não caminhar no escuro nem expor o celular
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-6">
              <div className="bg-white/85 backdrop-blur-md border border-stone-200/80 rounded-3xl p-6 space-y-2.5 shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#041B2D] [text-wrap:balance]">
                  Escolha o trajeto mais iluminado
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed [text-wrap:pretty]">
                  Compare a Rota Segura com a Direta e a Rápida e veja farmácias 24h, postos iluminados e bases policiais antes de sair.
                </p>
              </div>

              <div className="bg-white/85 backdrop-blur-md border border-stone-200/80 rounded-3xl p-6 space-y-2.5 shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Volume2 className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#041B2D] [text-wrap:balance]">
                  Voz em português no seu fone
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed [text-wrap:pretty]">
                  Guarde o celular na bolsa ou no bolso. O GPS acompanha seus passos enquanto a voz guia você rua a rua em tempo real.
                </p>
              </div>

              <div className="bg-white/85 backdrop-blur-md border border-stone-200/80 rounded-3xl p-6 space-y-2.5 shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-800 flex items-center justify-center">
                  <HeartHandshake className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#041B2D] [text-wrap:balance]">
                  Uma mulher protege a próxima
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed [text-wrap:pretty]">
                  Deixe dicas sobre qual calçada tem mais movimento, portarias com vigia ou alertas de iluminação para quem vem depois.
                </p>
              </div>

              <div className="bg-white/85 backdrop-blur-md border border-stone-200/80 rounded-3xl p-6 space-y-2.5 shadow-sm">
                <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-700 flex items-center justify-center">
                  <Share2 className="w-5 h-5" />
                </div>
                <h3 className="font-display text-base font-bold text-[#041B2D] [text-wrap:balance]">
                  Link do Anjo e 190 em 1 toque
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed [text-wrap:pretty]">
                  Envie seu trajeto pelo WhatsApp para uma amiga ou familiar e mantenha a ligação direta para 190 e 180 sempre visível.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* =========================================================
            5. CONVITE PARA O BETA (AMEIXA PROFUNDO + TURQUESA DA LOGO)
        ========================================================== */}
        <section
          id="beta"
          ref={addRevealRef}
          className="reveal-section max-w-5xl mx-auto px-5 py-16 sm:py-24"
        >
          <div className="bg-gradient-to-br from-[#2E1065] via-[#1B1446] to-[#041B2D] text-white rounded-[32px] p-8 sm:p-12 grid md:grid-cols-12 gap-8 items-center shadow-xl">
            <div className="md:col-span-8 space-y-4">
              <div className="flex items-center gap-3">
                <img
                  src="/logo.jpg"
                  alt="Rota Segura"
                  width={44}
                  height={44}
                  className="w-11 h-11 rounded-full object-cover ring-2 ring-teal-400"
                />
                <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                  Versão Beta Aberta
                </span>
              </div>

              <h2 className="font-display text-2xl sm:text-3xl font-extrabold leading-snug [text-wrap:balance]">
                Esta é a nossa primeira versão — e ela só fica completa com você.
              </h2>

              <p className="text-sm sm:text-base text-slate-200 leading-relaxed [text-wrap:pretty]">
                O site está em <strong className="text-white">versão Beta</strong> e em evolução constante. O mapa, a voz por GPS e a rede colaborativa já funcionam hoje, e ainda vamos adicionar muitas funções novas e mais bairros sugeridos por vocês.
              </p>

              <div className="flex flex-wrap items-center gap-4 text-xs text-teal-200 pt-1">
                <span className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5" />
                  Ajude a mapear seu bairro hoje
                </span>
              </div>
            </div>

            <div className="md:col-span-4 flex md:justify-end">
              <button
                type="button"
                onClick={onEnterApp}
                className="w-full md:w-auto group inline-flex items-center justify-center gap-2.5 bg-teal-400 hover:bg-teal-300 text-[#041B2D] font-extrabold px-7 py-4 rounded-full text-sm transition active:scale-[0.98] min-h-[48px]"
              >
                <span>Entrar no mapa</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* =========================================================
          6. RODAPÉ ACOLHEDOR E RESPONSÁVEL
      ========================================================== */}
      <footer className="relative z-10 border-t border-stone-200/70 bg-white/70 backdrop-blur-md py-8">
        <div className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              width={24}
              height={24}
              className="w-6 h-6 rounded-full object-cover ring-1 ring-teal-500/30"
            />
            <span className="font-display font-bold text-[#041B2D]">Rota Segura</span>
            <span>&bull;</span>
            <span>Versão Beta</span>
          </div>
          <p className="text-center sm:text-right">
            Em situação de risco imediato, ligue para <strong>190</strong> (Polícia Militar) ou <strong>180</strong> (Central da Mulher).
          </p>
        </div>
      </footer>
    </div>
  );
};
