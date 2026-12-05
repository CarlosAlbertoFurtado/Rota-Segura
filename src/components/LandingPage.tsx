import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Navigation,
  PhoneCall,
  ArrowUpRight
} from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenSOS: () => void;
}

const SLOGANS = [
  'Volte para casa pelo caminho mais iluminado.',
  'Ouça a rota no fone, sem expor o celular.',
  'Caminhe apoiada por quem acabou de passar ali.'
];

const MARQUEE_ITEMS = [
  'ROTAS ILUMINADAS',
  'VOZ EM PORTUGUÊS',
  'PONTOS DE APOIO 24H',
  'MURAL COLABORATIVO',
  'LINK DO ANJO VIA WHATSAPP',
  'SOS E 190 EM 1 TOQUE',
  'VERSÃO BETA ABERTA'
];

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onOpenSOS }) => {
  const [showIntro, setShowIntro] = useState(true);
  const [introExiting, setIntroExiting] = useState(false);
  const [sloganIndex, setSloganIndex] = useState(0);
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  // Animação de entrada cinematográfica (Logo + Nome + Slogan)
  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIntroExiting(true);
    }, 2100);

    const hideTimer = setTimeout(() => {
      setShowIntro(false);
    }, 2750);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // Alternância animada do slogan na Hero
  useEffect(() => {
    const interval = setInterval(() => {
      setSloganIndex((prev) => (prev + 1) % SLOGANS.length);
    }, 3600);
    return () => clearInterval(interval);
  }, []);

  // Revelação suave ao rolar a página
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

  const handleSkipIntro = () => {
    setIntroExiting(true);
    setTimeout(() => setShowIntro(false), 450);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#041B2D] font-sans antialiased selection:bg-teal-400 selection:text-[#041B2D] overflow-x-hidden">
      {/* =========================================================
          0. ANIMAÇÃO DE ENTRADA (LOGO + NOME + SLOGAN EM MOVIMENTO)
      ========================================================== */}
      {showIntro && (
        <div
          className={`fixed inset-0 z-[100] bg-[#041B2D] flex flex-col items-center justify-center px-6 transition-all duration-700 ease-in-out ${
            introExiting ? '-translate-y-full opacity-95' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="relative flex flex-col items-center text-center">
            {/* Anéis de pulso ao redor da logo */}
            <div className="relative mb-6 animate-logo-entrance">
              <span className="absolute inset-0 rounded-full border-2 border-teal-400/50 animate-ring-expand" />
              <span
                className="absolute inset-0 rounded-full border border-teal-300/30 animate-ring-expand"
                style={{ animationDelay: '0.7s' }}
              />
              <img
                src="/logo.jpg"
                alt="Rota Segura"
                className="w-28 h-28 sm:w-32 sm:h-32 rounded-full object-cover ring-4 ring-teal-400/80 shadow-2xl relative z-10"
              />
            </div>

            {/* Nome do App embaixo da imagem */}
            <div className="overflow-hidden">
              <h1
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white animate-text-mask"
                style={{ animationDelay: '0.3s' }}
              >
                Rota <span className="text-teal-400">Segura</span>
              </h1>
            </div>

            {/* Slogan embaixo do nome */}
            <div className="overflow-hidden mt-2.5">
              <p
                className="text-sm sm:text-base font-medium text-teal-100/90 tracking-wide animate-text-mask"
                style={{ animationDelay: '0.55s' }}
              >
                Caminhe com luz. Volte acompanhada.
              </p>
            </div>
          </div>

          <button
            onClick={handleSkipIntro}
            className="absolute bottom-8 text-[11px] font-mono-tech uppercase tracking-widest text-slate-400 hover:text-teal-300 transition"
          >
            Pular introdução
          </button>
        </div>
      )}

      {/* =========================================================
          1. NAVBAR LIMPA E DIRETA
      ========================================================== */}
      <header className="sticky top-0 z-50 bg-[#041B2D]/95 backdrop-blur-md border-b border-white/10 text-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Logo Rota Segura"
              className="w-9 h-9 rounded-full object-cover ring-2 ring-teal-400/60"
            />
            <span className="font-display font-extrabold text-base tracking-tight">
              Rota<span className="text-teal-400">Segura</span>
            </span>
            <span className="font-mono-tech text-[10px] font-bold tracking-widest uppercase px-2 py-0.5 rounded-full bg-teal-500/15 text-teal-300 border border-teal-400/25">
              Beta
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold tracking-wider text-slate-300 uppercase">
            <a href="#proposito" className="hover:text-teal-300 transition">Propósito</a>
            <a href="#como-funciona" className="hover:text-teal-300 transition">Na Rua</a>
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
              className="group inline-flex items-center gap-2 bg-teal-400 hover:bg-teal-300 text-[#041B2D] text-xs sm:text-sm font-extrabold px-4 py-2 rounded-full transition active:scale-[0.98]"
            >
              <span>Abrir Mapa</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================
          2. HERO CENTRALIZADO: LOGO + NOME + SLOGAN EM MOVIMENTO
      ========================================================== */}
      <section className="relative bg-[#041B2D] text-white pt-16 pb-24 sm:pt-24 sm:pb-32 overflow-hidden">
        {/* Fundo sutil radial do tom da marca */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 25%, rgba(45, 212, 191, 0.14) 0%, rgba(4, 27, 45, 0) 60%)'
          }}
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col items-center text-center">
          {/* Emblema animado da marca */}
          <div className="relative mb-6 animate-float-slow">
            <span className="absolute -inset-2 rounded-full border border-teal-400/30 animate-ring-expand" />
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-2 ring-teal-400 shadow-2xl relative z-10"
            />
          </div>

          <p className="font-mono-tech text-xs font-bold tracking-[0.22em] uppercase text-teal-300 mb-3">
            Rota Segura &bull; Versão Beta Pública
          </p>

          <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] text-white max-w-3xl">
            Caminhe com luz.{' '}
            <span className="text-teal-400 block sm:inline">Volte acompanhada.</span>
          </h1>

          {/* Slogan Dinâmico Animado */}
          <div className="h-14 sm:h-10 flex items-center justify-center mt-5 overflow-hidden">
            <p
              key={sloganIndex}
              className="text-base sm:text-xl font-medium text-slate-200 animate-slogan-swap"
            >
              {SLOGANS[sloganIndex]}
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-xl mt-4">
            Uma plataforma colaborativa e gratuita para mulheres que andam a pé. Esta é a nossa primeira versão Beta — no ar para você testar no trajeto diário enquanto adicionamos novas funções juntas.
          </p>

          {/* Ações Principais */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 mt-9 w-full sm:w-auto">
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 bg-teal-400 hover:bg-teal-300 text-[#041B2D] font-extrabold px-8 py-4 rounded-full text-sm transition shadow-xl shadow-teal-500/20 active:scale-[0.98]"
            >
              <Navigation className="w-4 h-4 fill-current" />
              <span>Acessar o Mapa Agora</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#proposito"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-slate-200 hover:text-teal-300 font-semibold px-7 py-4 rounded-full text-sm border border-white/15 hover:border-teal-400/50 transition"
            >
              <span>Entender o projeto</span>
            </a>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. FAIXA DE MOVIMENTO CONTÍNUO (MARQUEE)
      ========================================================== */}
      <div className="bg-teal-400 text-[#041B2D] py-3 border-y border-teal-500 overflow-hidden select-none">
        <div className="animate-marquee">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span
              key={idx}
              className="font-mono-tech text-xs font-extrabold tracking-widest uppercase mx-6 flex items-center gap-6 shrink-0"
            >
              <span>{item}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#041B2D]" />
            </span>
          ))}
        </div>
      </div>

      {/* =========================================================
          4. PROPÓSITO EDITORIAL (DIRETO, SEM CARA DE TEMPLATE)
      ========================================================== */}
      <section
        id="proposito"
        ref={addRevealRef}
        className="reveal-section max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28"
      >
        <div className="grid md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-4">
            <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-700">
              O Propósito
            </span>
          </div>
          <div className="md:col-span-8 space-y-6">
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#041B2D] leading-[1.18]">
              O aplicativo de rotas comuns pensa em carros. O Rota Segura pensa em quem volta a pé.
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
              Quem caminha à noite sabe que cortar dois minutos por uma rua escura e vazia não vale o risco. Nossa missão é reunir dados de iluminação, comércios abertos 24 horas e relatos reais de outras mulheres para entregar um trajeto mais humano e seguro.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. COMO FUNCIONA NA RUA (LISTA EDITORIAL ANIMADA)
      ========================================================== */}
      <section
        id="como-funciona"
        ref={addRevealRef}
        className="reveal-section bg-white border-y border-slate-200/80 py-20 sm:py-28"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-slate-200">
            <div>
              <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-700">
                Na Prática
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B2D] mt-2">
                O que já funciona hoje no Beta
              </h2>
            </div>
            <button
              onClick={onEnterApp}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#041B2D] hover:text-teal-700 transition self-start sm:self-auto"
            >
              <span>Testar no mapa</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {[
              {
                num: '01',
                title: 'Três rotas comparadas por segurança',
                desc: 'Escolha entre a Rota Segura (vias iluminadas e com movimento), Direta ou Rápida — com indicação de pontos 24h pelo caminho.'
              },
              {
                num: '02',
                title: 'GPS ao vivo e orientação por voz em português',
                desc: 'Acompanhe seu trajeto no mapa e ouça os avisos pelo fone de ouvido para caminhar com o celular guardado.'
              },
              {
                num: '03',
                title: 'Mural colaborativo e alertas de rua',
                desc: 'Leia recados deixados por outras mulheres sobre calçadas e iluminação, e avise em segundos se notar algum ponto escuro.'
              },
              {
                num: '04',
                title: 'Pontos de apoio 24h, Link do Anjo e SOS 190',
                desc: 'Farmácias, postos iluminados e bases policiais no mapa, compartilhamento no WhatsApp e discagem rápida para 190 e 180.'
              }
            ].map((item) => (
              <div
                key={item.num}
                className="group py-7 sm:py-9 grid md:grid-cols-12 gap-4 items-baseline hover:bg-[#FAF9F6] px-3 -mx-3 rounded-2xl transition-colors"
              >
                <span className="md:col-span-2 font-mono-tech text-sm font-bold text-teal-700">
                  {item.num}
                </span>
                <h3 className="md:col-span-4 font-display text-lg font-bold text-[#041B2D] group-hover:translate-x-1 transition-transform">
                  {item.title}
                </h3>
                <p className="md:col-span-6 text-sm sm:text-base text-slate-600 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =========================================================
          6. VERSÃO BETA TRANSPARENTE
      ========================================================== */}
      <section
        id="beta"
        ref={addRevealRef}
        className="reveal-section max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28"
      >
        <div className="bg-[#041B2D] text-white rounded-[32px] p-8 sm:p-14 flex flex-col md:flex-row items-start md:items-center justify-between gap-8 border border-teal-500/20">
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-3">
              <img
                src="/logo.jpg"
                alt="Rota Segura"
                className="w-11 h-11 rounded-full object-cover ring-2 ring-teal-400"
              />
              <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-300">
                Versão Beta Aberta
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              Estamos apenas começando. Muitas funções ainda vão chegar.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Esta é a primeira versão pública do Rota Segura. Colocamos no ar para validar na prática, ouvir o retorno de quem caminha todos os dias e evoluir o roteamento, os mapas de iluminação e novos recursos de proteção continuamente.
            </p>
          </div>

          <button
            onClick={onEnterApp}
            className="shrink-0 group inline-flex items-center gap-2.5 bg-teal-400 hover:bg-teal-300 text-[#041B2D] font-extrabold px-7 py-4 rounded-full text-sm transition active:scale-[0.98]"
          >
            <span>Testar Agora</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* =========================================================
          7. RODAPÉ LIMPO
      ========================================================== */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              className="w-6 h-6 rounded-full object-cover ring-1 ring-teal-500/40"
            />
            <span className="font-display font-bold text-[#041B2D]">Rota Segura</span>
            <span>&bull;</span>
            <span>Versão Beta</span>
          </div>
          <p className="text-center sm:text-right">
            Em risco imediato, ligue para <strong>190</strong> (Polícia Militar) ou <strong>180</strong> (Central da Mulher).
          </p>
        </div>
      </footer>
    </div>
  );
};
