import React from 'react';
import {
  Shield,
  ArrowRight,
  Navigation,
  Volume2,
  Users,
  Store,
  PhoneCall,
  Share2,
  CheckCircle2,
  MapPin,
  Clock,
  HeartHandshake,
  Layers
} from 'lucide-react';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenSOS: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onEnterApp, onOpenSOS }) => {
  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900 font-sans antialiased selection:bg-emerald-600 selection:text-white overflow-x-hidden">
      {/* Navbar Fixa Limpa */}
      <nav className="sticky top-0 z-40 bg-[#fafaf9]/90 backdrop-blur-md border-b border-slate-200/80">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-slate-900 flex items-center justify-center text-white">
              <Shield className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-slate-900">
              Rota<span className="text-emerald-600">Segura</span>
            </span>
            <span className="ml-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-200 rounded-full">
              Beta
            </span>
          </div>

          <div className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a href="#funcionalidades" className="hover:text-slate-900 transition">
              Funcionalidades
            </a>
            <a href="#como-funciona" className="hover:text-slate-900 transition">
              Como funciona
            </a>
            <a href="#sobre-beta" className="hover:text-slate-900 transition">
              Sobre o Beta
            </a>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onOpenSOS}
              className="hidden sm:inline-flex items-center gap-1.5 text-xs font-bold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-2 rounded-full transition"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>SOS / 190</span>
            </button>
            <button
              onClick={onEnterApp}
              className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold px-4 py-2.5 rounded-full shadow-sm active:scale-[0.98] transition"
            >
              <span>Abrir Mapa</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section Editorial */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-16 sm:pt-16 sm:pb-24">
        <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Coluna Esquerda: Texto e Introdução Honesta */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 px-3 py-1.5 rounded-full text-xs font-semibold text-slate-700 shadow-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              <span>Versão Beta Pública • Acesso gratuito no navegador</span>
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-[1.12]">
              O caminho mais seguro para voltar a pé para casa.
            </h1>

            <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              O <strong className="text-slate-900 font-semibold">Rota Segura</strong> é uma plataforma colaborativa pensada para mulheres pedestres. Em vez de indicar apenas o trajeto mais curto, ajudamos você a priorizar ruas iluminadas, com movimento e próximas a pontos de apoio 24h.
            </p>

            {/* Nota de Introdução Beta */}
            <div className="bg-white border-l-4 border-amber-500 rounded-r-2xl p-4 shadow-xs border-y border-r border-slate-200/80 max-w-xl">
              <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">
                Sobre esta Versão Beta
              </p>
              <p className="text-sm text-slate-600 leading-relaxed">
                Você está acessando a primeira fase do projeto. O mapa, o GPS com orientação por voz e a rede de recados já estão no ar, mas ainda estamos evoluindo: novas funções, cobertura ampliada de ruas e melhorias sugeridas por vocês serão adicionadas continuamente.
              </p>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
              <button
                onClick={onEnterApp}
                className="inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-6 py-3.5 rounded-full text-sm shadow-md shadow-emerald-600/15 active:scale-[0.98] transition"
              >
                <Navigation className="w-4 h-4" />
                <span>Acessar o mapa agora</span>
              </button>

              <a
                href="#funcionalidades"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-100 text-slate-800 font-semibold px-6 py-3.5 rounded-full text-sm border border-slate-200 transition"
              >
                <span>Conhecer os recursos</span>
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-slate-500 font-medium pt-1">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Sem precisar baixar na loja
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                Sem cadastro obrigatório
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                100% gratuito
              </span>
            </div>
          </div>

          {/* Coluna Direita: Prévia Realista da Interface */}
          <div className="lg:col-span-5">
            <div className="bg-white border border-slate-200 rounded-[28px] p-5 shadow-xl shadow-slate-200/60 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="text-xs font-bold text-slate-900">Simulação de Trajeto</span>
                </div>
                <span className="text-[11px] font-semibold text-slate-500">Modo Pedestre</span>
              </div>

              {/* Origem -> Destino */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-emerald-100 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Saída</p>
                    <p className="text-xs font-bold text-slate-900 truncate">Metrô Consolação</p>
                  </div>
                </div>
                <div className="border-l border-dashed border-slate-300 h-3 ml-[4px]" />
                <div className="flex items-center gap-2.5">
                  <MapPin className="w-3.5 h-3.5 text-slate-900 shrink-0 -ml-0.5" />
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase text-slate-400">Destino</p>
                    <p className="text-xs font-bold text-slate-900 truncate">Rua Augusta, 1400</p>
                  </div>
                </div>
              </div>

              {/* Comparação Realista */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="bg-emerald-50/70 border-2 border-emerald-500 rounded-2xl p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-extrabold text-emerald-950">Rota Segura</span>
                    <span className="text-[10px] font-bold bg-emerald-600 text-white px-2 py-0.5 rounded-full">
                      96%
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-emerald-900 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 11 min a pé
                  </p>
                  <p className="text-[11px] text-emerald-800 mt-1 leading-snug">
                    Vias iluminadas e 3 farmácias 24h no caminho
                  </p>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 opacity-80">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-bold text-slate-700">Mais Rápida</span>
                    <span className="text-[10px] font-bold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                      68%
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-700 flex items-center gap-1">
                    <Clock className="w-3 h-3" /> 8 min a pé
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 leading-snug">
                    Passa por trecho com baixa iluminação
                  </p>
                </div>
              </div>

              {/* Recado Real da Comunidade */}
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3.5 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-slate-900 flex items-center gap-1.5">
                    <HeartHandshake className="w-3.5 h-3.5 text-emerald-600" />
                    Recado recente na rua
                  </span>
                  <span className="text-[10px] text-slate-400">Há 18 min</span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  "Desçam pela calçada da esquerda. O prédio comercial do nº 1380 tem segurança na portaria até 01h."
                </p>
                <p className="text-[11px] font-semibold text-slate-500">
                  — Camila R. • Validado pela comunidade
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção de Funcionalidades Reais */}
      <section id="funcionalidades" className="bg-white border-y border-slate-200/80 py-16 sm:py-24">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 space-y-12">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
              Recursos da Plataforma
            </p>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              Pensado para quem caminha na cidade, sem distrações.
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Cada ferramenta dentro do Rota Segura existe para reduzir a vulnerabilidade no trajeto a pé e fortalecer o apoio entre mulheres.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {/* Feature 1 */}
            <div className="bg-[#fafaf9] border border-slate-200/90 rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                <Navigation className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Comparação de Rotas por Segurança
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Compare entre Rota Segura, Direta e Rápida. Veja a pontuação estimada de segurança e quantas mulheres passaram pelo caminho hoje.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="bg-[#fafaf9] border border-slate-200/90 rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center">
                <Volume2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                GPS ao Vivo e Voz em Português
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Acompanhe sua posição em tempo real e ouça as instruções de caminhada pelo fone ou alto-falante, sem precisar expor o celular na rua.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="bg-[#fafaf9] border border-slate-200/90 rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Mural Colaborativo e Alertas
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Leia avisos reais sobre calçadas, iluminação e movimento. Com poucos toques, você também alerta outras mulheres sobre postes apagados ou trechos desertos.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="bg-[#fafaf9] border border-slate-200/90 rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-sky-700 text-white flex items-center justify-center">
                <Store className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Pontos de Apoio 24 Horas
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Visualize no mapa farmácias 24h, postos de combustível iluminados e bases policiais próximos ao seu trajeto caso precise entrar e pedir ajuda.
              </p>
            </div>

            {/* Feature 5 */}
            <div className="bg-[#fafaf9] border border-slate-200/90 rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-slate-900 text-white flex items-center justify-center">
                <Share2 className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Link do Anjo via WhatsApp
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Envie seu trajeto para uma amiga ou familiar pelo WhatsApp com um clique, permitindo acompanhar seu percurso até a chegada.
              </p>
            </div>

            {/* Feature 6 */}
            <div className="bg-[#fafaf9] border border-slate-200/90 rounded-3xl p-6 space-y-3">
              <div className="w-10 h-10 rounded-2xl bg-red-600 text-white flex items-center justify-center">
                <PhoneCall className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">
                Acesso Rápido 190 e Painel SOS
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Botões sempre visíveis no topo para discagem imediata à Polícia Militar (190), Central da Mulher (180), SAMU (192), Bombeiros (193) e Guarda (153).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Como Funciona na Prática */}
      <section id="como-funciona" className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="max-w-2xl space-y-3 mb-10">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700">
            Uso Diário
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Simples de usar antes de sair e ao chegar.
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-2.5">
            <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full inline-block">
              Passo 01
            </span>
            <h3 className="text-base font-bold text-slate-900">Escolha seu caminho</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Informe de onde você sai e para onde vai. Veja os pontos de apoio 24h e os recados recentes deixados na região.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-2.5">
            <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full inline-block">
              Passo 02
            </span>
            <h3 className="text-base font-bold text-slate-900">Caminhe acompanhada</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Inicie a navegação com GPS ao vivo e voz em português. Se quiser, envie o Link do Anjo para alguém de confiança.
            </p>
          </div>

          <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-2.5">
            <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full inline-block">
              Passo 03
            </span>
            <h3 className="text-base font-bold text-slate-900">Fortaleça a rede</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Ao chegar bem, deixe uma dica rápida sobre iluminação ou movimento naquele trecho para ajudar a próxima mulher.
            </p>
          </div>
        </div>
      </section>

      {/* Seção Transparente sobre a Versão Beta e Evolução */}
      <section id="sobre-beta" className="bg-slate-900 text-white py-16 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid md:grid-cols-12 gap-8 items-center">
          <div className="md:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 bg-slate-800 border border-slate-700 px-3 py-1 rounded-full text-xs font-bold text-amber-300">
              <Layers className="w-3.5 h-3.5" />
              <span>Projeto em Evolução Contínua (Versão Beta)</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Estamos construindo o Rota Segura passo a passo, junto com vocês.
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              Esta é uma versão inicial em testes abertos. Nosso compromisso é ouvir quem usa na prática para melhorar a precisão das rotas, expandir os pontos de apoio cadastrados e adicionar novas camadas de proteção ao longo dos próximos meses.
            </p>
          </div>

          <div className="md:col-span-5 bg-slate-800/80 border border-slate-700 rounded-3xl p-6 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-400">
              Próximas evoluções planejadas
            </p>
            <ul className="space-y-2.5 text-sm text-slate-200">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Roteamento real rua a rua integrado a dados públicos de iluminação</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Expansão colaborativa de comércios amigos em mais bairros e cidades</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Alertas inteligentes de desvio automático e melhorias sugeridas pela comunidade</span>
              </li>
            </ul>
            <div className="pt-2">
              <button
                onClick={onEnterApp}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold py-3 px-4 rounded-full text-sm transition flex items-center justify-center gap-2"
              >
                <span>Testar a versão Beta agora</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer Minimalista */}
      <footer className="bg-[#fafaf9] border-t border-slate-200 py-8">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-900">Rota Segura (Beta)</span>
            <span>&bull;</span>
            <span>Mobilidade e cuidado colaborativo para mulheres</span>
          </div>
          <p className="text-center sm:text-right">
            Em situação de emergência imediata, ligue para o <strong>190</strong> (Polícia Militar) ou <strong>180</strong> (Central da Mulher).
          </p>
        </div>
      </footer>
    </div>
  );
};
