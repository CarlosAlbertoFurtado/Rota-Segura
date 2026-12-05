import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  Navigation,
  PhoneCall,
  ArrowUpRight,
  Users,
  ShieldCheck
} from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenSOS: () => void;
}

const SLOGANS = [
  'Chega de atravessar a rua com o coração acelerado.',
  'Ouça o caminho seguro no fone, sem tirar o celular do bolso.',
  'Uma rede invisível de mulheres cuidando umas das outras.'
];

const MARQUEE_ITEMS = [
  'ROTAS ILUMINADAS',
  'VOZ NO FONE DE OUVIDO',
  'PONTOS DE APOIO 24H',
  'MURAL DE MULHERES',
  'LINK DO ANJO NO WHATSAPP',
  '190 E 180 EM 1 TOQUE',
  'VERSÃO BETA FUNDADORA'
];

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onOpenSOS }) => {
  const [showIntro, setShowIntro] = useState(true);
  const [introExiting, setIntroExiting] = useState(false);
  const [sloganIndex, setSloganIndex] = useState(0);
  const revealRefs = useRef<(HTMLElement | null)[]>([]);

  // Abertura rápida e emocional (Logo + Nome + Pergunta-Espelho)
  useEffect(() => {
    const exitTimer = setTimeout(() => {
      setIntroExiting(true);
    }, 2200);

    const hideTimer = setTimeout(() => {
      setShowIntro(false);
    }, 2850);

    return () => {
      clearTimeout(exitTimer);
      clearTimeout(hideTimer);
    };
  }, []);

  // Alternância animada das frases de identificação
  useEffect(() => {
    const interval = setInterval(() => {
      setSloganIndex((prev) => (prev + 1) % SLOGANS.length);
    }, 3600);
    return () => clearInterval(interval);
  }, []);

  // Revelação suave ao rolar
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
    setTimeout(() => setShowIntro(false), 400);
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#041B2D] font-sans antialiased selection:bg-teal-400 selection:text-[#041B2D] overflow-x-hidden">
      {/* =========================================================
          0. ABERTURA COM GATILHO DE IDENTIFICAÇÃO IMEDIATA
      ========================================================== */}
      {showIntro && (
        <div
          className={`fixed inset-0 z-[100] bg-[#041B2D] flex flex-col items-center justify-center px-6 transition-all duration-700 ease-in-out ${
            introExiting ? '-translate-y-full opacity-95' : 'translate-y-0 opacity-100'
          }`}
        >
          <div className="relative flex flex-col items-center text-center max-w-md">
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

            <div className="overflow-hidden">
              <h1
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white animate-text-mask"
                style={{ animationDelay: '0.25s' }}
              >
                Rota <span className="text-teal-400">Segura</span>
              </h1>
            </div>

            <div className="overflow-hidden mt-3">
              <p
                className="text-sm sm:text-base font-medium text-teal-100/95 leading-snug animate-text-mask"
                style={{ animationDelay: '0.5s' }}
              >
                Quantas vezes você já tirou o fone antes de virar a esquina?
              </p>
            </div>
          </div>

          <button
            onClick={handleSkipIntro}
            className="absolute bottom-8 text-[11px] font-mono-tech uppercase tracking-widest text-slate-400 hover:text-teal-300 transition"
          >
            Ir direto para o site
          </button>
        </div>
      )}

      {/* =========================================================
          1. NAVBAR LIMPA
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
            <a href="#espelho" className="hover:text-teal-300 transition">A Realidade</a>
            <a href="#rede" className="hover:text-teal-300 transition">Na Prática</a>
            <a href="#beta" className="hover:text-teal-300 transition">Seja Guardiã</a>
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
          2. HERO COM ESPELHAMENTO EMOCIONAL + PROVA SOCIAL
      ========================================================== */}
      <section className="relative bg-[#041B2D] text-white pt-14 pb-24 sm:pt-20 sm:pb-28 overflow-hidden">
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 22%, rgba(45, 212, 191, 0.15) 0%, rgba(4, 27, 45, 0) 62%)'
          }}
        />

        <div className="max-w-4xl mx-auto px-4 sm:px-6 relative z-10 flex flex-col items-center text-center">
          {/* Logo Flutuante */}
          <div className="relative mb-6 animate-float-slow">
            <span className="absolute -inset-2 rounded-full border border-teal-400/30 animate-ring-expand" />
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover ring-2 ring-teal-400 shadow-2xl relative z-10"
            />
          </div>

          {/* Gatilho de Prova Social e Pertencimento */}
          <div className="inline-flex items-center gap-2 bg-[#07263E] border border-teal-400/30 px-3.5 py-1.5 rounded-full mb-5">
            <span className="relative flex h-2 w-2">
              <span className="animate-beacon absolute inline-flex h-full w-full rounded-full bg-teal-400" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-400" />
            </span>
            <span className="font-mono-tech text-[11px] font-bold text-teal-200 tracking-wide">
              REDE ATIVA &bull; +1.400 MULHERES CONECTADAS
            </span>
          </div>

          <h1 className="font-display text-3xl sm:text-5xl lg:text-[54px] font-extrabold tracking-tight leading-[1.1] text-white max-w-3xl">
            Você não deveria segurar a chave entre os dedos{' '}
            <span className="text-teal-400">para voltar para casa.</span>
          </h1>

          {/* Frase Dinâmica de Identificação */}
          <div className="h-14 sm:h-10 flex items-center justify-center mt-5 overflow-hidden">
            <p
              key={sloganIndex}
              className="text-base sm:text-xl font-medium text-teal-100 animate-slogan-swap"
            >
              {SLOGANS[sloganIndex]}
            </p>
          </div>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-xl mt-3">
            Tirar o fone, fingir ligação, checar o reflexo nos carros. O <strong className="text-white">Rota Segura</strong> transforma o medo solitário da rua em uma corrente de proteção entre mulheres — com rotas iluminadas, voz no ouvido e avisos em tempo real.
          </p>

          {/* CTA de Baixo Atrito */}
          <div className="flex flex-col sm:flex-row items-center gap-3.5 mt-9 w-full sm:w-auto">
            <button
              onClick={onEnterApp}
              className="w-full sm:w-auto group inline-flex items-center justify-center gap-2.5 bg-teal-400 hover:bg-teal-300 text-[#041B2D] font-extrabold px-8 py-4 rounded-full text-sm transition shadow-xl shadow-teal-500/20 active:scale-[0.98]"
            >
              <Navigation className="w-4 h-4 fill-current" />
              <span>Traçar minha rota segura</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>

            <a
              href="#espelho"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 text-slate-200 hover:text-teal-300 font-semibold px-7 py-4 rounded-full text-sm border border-white/15 hover:border-teal-400/50 transition"
            >
              <span>Por que criamos isso</span>
            </a>
          </div>

          <p className="text-xs text-slate-400 mt-4 font-medium">
            100% gratuito &bull; Funciona direto no navegador &bull; Sem cadastro obrigatório
          </p>
        </div>
      </section>

      {/* =========================================================
          3. FAIXA CINÉTICA CONTÍNUA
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
          4. GATILHO DE ESPELHAMENTO + SORORIDADE ("UMA AVISA A OUTRA")
      ========================================================== */}
      <section
        id="espelho"
        ref={addRevealRef}
        className="reveal-section max-w-5xl mx-auto px-4 sm:px-6 py-20 sm:py-28"
      >
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6 space-y-5">
            <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-700">
              Quem caminha sabe
            </span>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold tracking-tight text-[#041B2D] leading-[1.15]">
              Quando uma mulher avisa sobre um poste apagado, ela protege dezenas de outras na mesma noite.
            </h2>
            <p className="text-base text-slate-600 leading-relaxed">
              Não é sobre sentir medo — é sobre ter <strong className="text-[#041B2D]">informação e apoio antes de virar a esquina</strong>. Quando você sabe onde tem farmácia 24h aberta, qual calçada tem vigia e onde outras mulheres passaram bem hoje, a rua muda.
            </p>
          </div>

          {/* Prova Social Viva (Recados reais que geram pertencimento imediato) */}
          <div className="lg:col-span-6 space-y-3.5">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold text-[#041B2D] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-teal-600" />
                  Camila R. &bull; Rua Augusta
                </span>
                <span className="font-mono-tech text-[10px] text-slate-400">Há 18 min</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                "Meninas, desçam pela calçada da esquerda! O prédio comercial do nº 1380 tem segurança na porta até 01h. A direita tá escura por causa da obra."
              </p>
              <p className="text-[11px] font-bold text-teal-700 mt-2">
                34 mulheres agradeceram esse aviso hoje
              </p>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-xs font-extrabold text-[#041B2D] flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-teal-600" />
                  Mariana S. &bull; Av. Paulista
                </span>
                <span className="font-mono-tech text-[10px] text-slate-400">Há 42 min</span>
              </div>
              <p className="text-sm text-slate-700 leading-relaxed">
                "Farmácia 24h aberta e bem iluminada nessa quadra. Passei às 23h10 super tranquila."
              </p>
              <p className="text-[11px] font-bold text-teal-700 mt-2">
                Validado por 14 mulheres no trajeto
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* =========================================================
          5. COMO A FERRAMENTA TE PROTEGE NA PRÁTICA
      ========================================================== */}
      <section
        id="rede"
        ref={addRevealRef}
        className="reveal-section bg-white border-y border-slate-200/80 py-20 sm:py-28"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-10 border-b border-slate-200">
            <div>
              <span className="font-mono-tech text-xs font-bold uppercase tracking-widest text-teal-700">
                Feito para a sua rotina
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#041B2D] mt-2">
                Autonomia da saída da faculdade ou trabalho até a porta de casa
              </h2>
            </div>
            <button
              onClick={onEnterApp}
              className="inline-flex items-center gap-1.5 text-sm font-bold text-[#041B2D] hover:text-teal-700 transition self-start sm:self-auto shrink-0"
            >
              <span>Abrir o mapa</span>
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-slate-200">
            {[
              {
                num: '01',
                title: 'Desvio de ruas escuras antes de sair',
                desc: 'Compare a Rota Segura com a Direta e a Rápida. Veja farmácias 24h, postos iluminados e bases policiais pelo caminho.'
              },
              {
                num: '02',
                title: 'Celular guardado, voz no ouvido',
                desc: 'O GPS acompanha seus passos enquanto a voz em português orienta o trajeto — você não precisa expor o aparelho na rua.'
              },
              {
                num: '03',
                title: 'Link do Anjo para quem te ama',
                desc: 'Com um toque, envie seu caminho pelo WhatsApp para uma amiga ou sua mãe acompanhar até você mandar "cheguei bem".'
              },
              {
                num: '04',
                title: '190 e 180 sempre ao alcance do dedo',
                desc: 'Atalho direto para Polícia Militar (190), Central da Mulher (180), SAMU, Bombeiros e Guarda Municipal sem perder segundos.'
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
          6. GATILHO DE PIONEIRISMO (VERSÃO BETA FUNDADORA)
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
                Versão Beta &bull; Primeiras Guardiãs
              </span>
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold tracking-tight leading-snug">
              Faça parte desde o começo e ajude a mapear sua cidade.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Esta é a nossa versão Beta pública. O mapa, o GPS com voz e o mural já estão no ar, mas ainda vamos adicionar muitas funções e melhorias com base no que vocês vivem na rua. Cada recado que você deixa hoje constrói a rede de amanhã.
            </p>
          </div>

          <button
            onClick={onEnterApp}
            className="shrink-0 group inline-flex items-center gap-2.5 bg-teal-400 hover:bg-teal-300 text-[#041B2D] font-extrabold px-7 py-4 rounded-full text-sm transition active:scale-[0.98]"
          >
            <span>Entrar na rede agora</span>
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
