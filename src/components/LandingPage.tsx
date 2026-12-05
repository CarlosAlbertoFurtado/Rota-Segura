import React, { useState, useEffect, useRef } from 'react';
import { ArrowRight, PhoneCall } from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenSOS: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onOpenSOS }) => {
  const [showIntro, setShowIntro] = useState(true);
  const [introExiting, setIntroExiting] = useState(false);
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  // Abertura cinematográfica curta: Logo + Nome + Frase humana
  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIntroExiting(true);
    }, 2000);

    const hideTimer = setTimeout(() => {
      setShowIntro(false);
    }, 2650);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, []);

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
    setTimeout(() => setShowIntro(false), 380);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#041B2D] font-sans antialiased selection:bg-teal-400 selection:text-[#041B2D] overflow-x-hidden">
      {/* =========================================================
          0. ABERTURA DE MARCA (LOGO + NOME + FRASE DE IMPACTO)
      ========================================================== */}
      {showIntro && (
        <div
          className={`fixed inset-0 z-[100] bg-[#041B2D] flex flex-col items-center justify-center px-6 transition-all duration-700 ease-in-out ${
            introExiting ? '-translate-y-full opacity-95' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="flex flex-col items-center text-center">
            <div className="mb-5 animate-logo-entrance">
              <img
                src="/logo.jpg"
                alt="Rota Segura"
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-2 ring-teal-400/90 shadow-2xl"
              />
            </div>

            <div className="overflow-hidden">
              <p
                className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight text-white animate-text-mask"
                style={{ animationDelay: '0.25s' }}
              >
                Rota <span className="text-teal-400">Segura</span>
              </p>
            </div>

            <div className="overflow-hidden mt-2">
              <p
                className="text-sm sm:text-base text-slate-300 font-normal animate-text-mask"
                style={{ animationDelay: '0.5s' }}
              >
                "Me avisa quando chegar em casa."
              </p>
            </div>
          </div>

          <button
            onClick={handleSkipIntro}
            className="absolute bottom-8 text-xs text-slate-400 hover:text-teal-300 transition"
          >
            Pular
          </button>
        </div>
      )}

      {/* =========================================================
          1. BARRA SUPERIOR DISCRETA
      ========================================================== */}
      <header className="sticky top-0 z-50 bg-[#041B2D] text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-5 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              className="w-8 h-8 rounded-full object-cover ring-1 ring-teal-400/70"
            />
            <span className="font-display font-bold text-base tracking-tight">
              Rota<span className="text-teal-400">Segura</span>
            </span>
            <span className="text-[11px] font-medium text-teal-300/90 ml-1">
              beta
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onOpenSOS}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-rose-300 hover:text-white px-3 py-1.5 transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>Emergência 190</span>
            </button>

            <button
              onClick={onEnterApp}
              className="inline-flex items-center gap-2 bg-teal-400 hover:bg-teal-300 text-[#041B2D] text-xs sm:text-sm font-bold px-4 py-2 rounded-full transition active:scale-[0.98]"
            >
              <span>Abrir mapa</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* =========================================================
          2. HERO ASSIMÉTRICO E HUMANO (SEM CARA DE DASHBOARD)
      ========================================================== */}
      <section className="bg-[#041B2D] text-white pt-14 pb-20 sm:pt-24 sm:pb-28">
        <div className="max-w-5xl mx-auto px-5 grid lg:grid-cols-12 gap-12 items-end">
          {/* Esquerda: Texto direto, real e sem floreios */}
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <p className="text-xs font-semibold tracking-wide text-teal-300 uppercase">
              Para quem volta a pé à noite
            </p>

            <h1 className="font-display text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.05] text-white">
              "Me avisa quando chegar em casa."
            </h1>

            <p className="text-base sm:text-xl text-slate-300 leading-relaxed max-w-xl">
              Toda mulher já mandou ou recebeu essa mensagem. A gente criou o <strong className="text-white font-semibold">Rota Segura</strong> para que o caminho de volta não dependa de sorte, nem de atravessar a rua com a chave na mão.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                onClick={onEnterApp}
                className="group inline-flex items-center justify-center gap-2.5 bg-teal-400 hover:bg-teal-300 text-[#041B2D] font-extrabold px-7 py-4 rounded-full text-sm transition active:scale-[0.98]"
              >
                <span>Traçar minha rota agora</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <a
                href="#na-pratica"
                className="inline-flex items-center justify-center text-sm font-medium text-slate-300 hover:text-white px-5 py-4 transition"
              >
                Como funciona na rua
              </a>
            </div>
          </div>

          {/* Direita: Recado real de rua (tátil, humano, sem gráficos falsos) */}
          <div className="lg:col-span-5 space-y-3 animate-fade-up" style={{ animationDelay: '0.15s' }}>
            <div className="bg-[#07243A] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between text-xs text-teal-300">
                <span className="font-semibold">Rua Augusta, perto do nº 1400</span>
                <span className="text-slate-400">23h12</span>
              </div>
              <p className="text-sm text-slate-100 leading-relaxed">
                "Meninas, desçam pela calçada da esquerda. O prédio comercial do 1380 tem porteiro na entrada até 01h. A calçada da direita tá toda escura por causa da obra."
              </p>
              <p className="text-xs text-slate-400">
                Camila R. &bull; deixou esse aviso para quem passar depois
              </p>
            </div>

            <div className="bg-[#07243A]/60 border border-white/5 rounded-2xl p-4 flex items-center justify-between">
              <p className="text-xs text-slate-300">
                <strong className="text-white">Droga Raia 24h</strong> aberta a 80m do trajeto
              </p>
              <span className="text-[11px] font-semibold text-teal-300 shrink-0 ml-3">
                Apoio aberto
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          3. COMO FUNCIONA NA VIDA REAL (TEXTO LIMPO, SEM CAIXAS)
      ========================================================== */}
      <section
        id="na-pratica"
        ref={addRevealRef}
        className="reveal-section max-w-5xl mx-auto px-5 py-20 sm:py-28"
      >
        <div className="max-w-2xl mb-14">
          <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#041B2D] leading-tight">
            O mapa comum procura o caminho mais curto. Aqui a prioridade é outro critério.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-x-14 gap-y-12 border-t border-slate-200 pt-12">
          <div className="space-y-2">
            <h3 className="font-display text-lg font-bold text-[#041B2D]">
              Ruas com luz e movimento
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Antes de sair, você compara a rota mais rápida com a rota mais iluminada e vê onde existem farmácias 24 horas, postos abertos e bases da polícia por perto.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-lg font-bold text-[#041B2D]">
              Celular guardado, voz no ouvido
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Durante a caminhada, o GPS acompanha sua posição e o site fala as direções em português pelo fone. Você não precisa ficar olhando para a tela no meio da rua.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-lg font-bold text-[#041B2D]">
              Aviso de quem passou antes
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Viu um poste queimado, uma rua deserta demais ou uma portaria com vigia? Você marca ali mesmo no mapa para avisar a próxima mulher que passar por aquele trecho.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-display text-lg font-bold text-[#041B2D]">
              Link no WhatsApp e acesso rápido ao 190
            </h3>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Com um toque você manda seu caminho para uma amiga ou familiar acompanhar, e mantém os botões de ligação direta para 190 e 180 sempre visíveis no topo.
            </p>
          </div>
        </div>
      </section>

      {/* =========================================================
          4. CARTA HONESTA SOBRE A VERSÃO BETA
      ========================================================== */}
      <section
        ref={addRevealRef}
        className="reveal-section bg-white border-y border-slate-200 py-20 sm:py-24"
      >
        <div className="max-w-3xl mx-auto px-5 space-y-6">
          <div className="flex items-center gap-3">
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              className="w-10 h-10 rounded-full object-cover ring-1 ring-teal-500/40"
            />
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
              Nota sobre a versão Beta
            </span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B2D] leading-snug">
            Este site ainda está em construção, e foi colocado no ar de propósito.
          </h2>

          <p className="text-base text-slate-600 leading-relaxed">
            O Rota Segura está em <strong className="text-[#041B2D]">versão Beta</strong>. O mapa, o GPS com orientação por voz, os pontos de apoio e o mural colaborativo já funcionam direto no navegador — sem precisar baixar nada e sem pagar nada.
          </p>

          <p className="text-base text-slate-600 leading-relaxed">
            Ainda faltam muitas coisas que queremos construir: mais cidades mapeadas, cruzamento automático com dados de iluminação pública e novas ferramentas de proteção que vão surgir conforme vocês usarem no dia a dia.
          </p>

          <div className="pt-4">
            <button
              onClick={onEnterApp}
              className="group inline-flex items-center gap-2.5 bg-[#041B2D] hover:bg-teal-500 hover:text-[#041B2D] text-white font-bold px-7 py-4 rounded-full text-sm transition active:scale-[0.98]"
            >
              <span>Abrir o Rota Segura</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. RODAPÉ SIMPLES
      ========================================================== */}
      <footer className="bg-[#FAF9F6] py-8">
        <div className="max-w-5xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              className="w-5 h-5 rounded-full object-cover"
            />
            <span className="font-semibold text-[#041B2D]">Rota Segura</span>
            <span>&bull;</span>
            <span>Versão Beta</span>
          </div>
          <p className="text-center sm:text-right">
            Em emergência, ligue <strong>190</strong> (Polícia Militar) ou <strong>180</strong> (Central da Mulher).
          </p>
        </div>
      </footer>
    </div>
  );
};
