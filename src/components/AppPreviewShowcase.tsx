import React, { useState, useEffect } from 'react';
import { ShieldCheck, Volume2, HeartHandshake, MapPin } from 'lucide-react';

type Stage = 0 | 1 | 2;

const STAGES = [
  {
    id: 0 as Stage,
    label: 'Rota Iluminada',
    badge: '96% Segura',
    title: 'Via Iluminada (Recomendada)',
    detail: 'Desvio de rua escura • 3 apoios 24h no caminho'
  },
  {
    id: 1 as Stage,
    label: 'Voz no Fone',
    badge: 'Áudio Ativo',
    title: '"Siga pela Av. Paulista..."',
    detail: 'Droga Raia 24h aberta a 80m à sua direita'
  },
  {
    id: 2 as Stage,
    label: 'Mural Real',
    badge: 'Há 18 min',
    title: 'Camila R. • Rua Augusta',
    detail: '"Calçada da esquerda tem vigia até 01h."'
  }
];

export const AppPreviewShowcase: React.FC = () => {
  const [stage, setStage] = useState<Stage>(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setStage((prev) => ((prev + 1) % 3) as Stage);
    }, 4200);
    return () => clearInterval(timer);
  }, []);

  const current = STAGES[stage];

  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      {/* Sombra ambiente suave atrás do aparelho */}
      <div
        aria-hidden="true"
        className="absolute -inset-4 rounded-[44px] bg-gradient-to-tr from-teal-500/15 via-purple-500/10 to-rose-500/15 blur-2xl pointer-events-none"
      />

      {/* Moldura do Smartphone (Cartão de Visitas Vivo do App) */}
      <div className="relative bg-white border-[6px] border-[#041B2D] rounded-[36px] shadow-2xl overflow-hidden">
        {/* Topo do App (Mini Header) */}
        <div className="bg-white/95 backdrop-blur-md px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/logo.jpg"
              alt="Rota Segura"
              width={24}
              height={24}
              className="w-6 h-6 rounded-full object-cover"
            />
            <span className="font-display font-extrabold text-xs text-[#041B2D]">
              Rota<span className="text-teal-700">Segura</span>
            </span>
          </div>
          <span className="text-[10px] font-bold bg-rose-600 text-white px-2.5 py-0.5 rounded-full">
            SOS 190
          </span>
        </div>

        {/* Viewport do Mapa Animado */}
        <div className="relative h-56 bg-[#F1F5F9] overflow-hidden">
          <svg
            viewBox="0 0 340 220"
            className="w-full h-full"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Quarteirões realistas de mapa claro */}
            <rect x="0" y="0" width="340" height="220" fill="#EEF2F6" />
            <rect x="16" y="14" width="78" height="54" rx="6" fill="#E2E8F0" />
            <rect x="112" y="14" width="104" height="54" rx="6" fill="#E2E8F0" />
            <rect x="234" y="14" width="90" height="54" rx="6" fill="#E2E8F0" />

            <rect x="16" y="84" width="78" height="62" rx="6" fill="#E2E8F0" />
            <rect x="112" y="84" width="104" height="62" rx="6" fill="#E2E8F0" />
            <rect x="234" y="84" width="90" height="62" rx="6" fill="#E2E8F0" />

            <rect x="16" y="162" width="78" height="44" rx="6" fill="#E2E8F0" />
            <rect x="112" y="162" width="104" height="44" rx="6" fill="#E2E8F0" />
            <rect x="234" y="162" width="90" height="44" rx="6" fill="#E2E8F0" />

            {/* Rótulos reais de vias */}
            <text x="122" y="79" fill="#64748B" fontSize="8" fontWeight="600" fontFamily="sans-serif">
              AV. PAULISTA
            </text>
            <text x="225" y="130" fill="#64748B" fontSize="7.5" fontWeight="600" fontFamily="sans-serif" transform="rotate(-90 225 130)">
              R. AUGUSTA
            </text>

            {/* Rota alternativa escura (evitada) */}
            <path
              d="M 103 184 L 103 154 L 225 154 L 225 76"
              stroke="#94A3B8"
              strokeWidth="2.5"
              strokeDasharray="4 5"
              strokeOpacity="0.65"
            />

            {/* Rota Segura Iluminada (Contorno branco + linha turquesa) */}
            <path
              id="appPreviewRoute"
              d="M 103 184 L 103 76 L 225 76 L 225 28"
              stroke="#FFFFFF"
              strokeWidth="8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M 103 184 L 103 76 L 225 76 L 225 28"
              stroke="#0D9488"
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Ponto de Apoio 24h (Farmácia) */}
            <circle cx="166" cy="76" r="11" fill="#0284C7" fillOpacity="0.16">
              <animate attributeName="r" values="9;14;9" dur="2.8s" repeatCount="indefinite" />
            </circle>
            <circle cx="166" cy="76" r="5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />

            {/* Destino */}
            <circle cx="225" cy="28" r="6" fill="#3B0764" stroke="#FFFFFF" strokeWidth="2" />

            {/* Ponto Verde de GPS ao vivo percorrendo o trajeto */}
            <g>
              <circle r="11" fill="#10B981" fillOpacity="0.28" />
              <circle r="5.5" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
              <animateMotion dur="9s" repeatCount="indefinite" keyPoints="0;1;0" keyTimes="0;0.85;1" calcMode="linear">
                <mpath href="#appPreviewRoute" />
              </animateMotion>
            </g>
          </svg>

          {/* Pílula flutuante no topo do mapa */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
            <span className="bg-white/95 backdrop-blur-sm border border-slate-200/80 text-[10px] font-bold text-[#041B2D] px-2.5 py-1 rounded-full shadow-xs flex items-center gap-1.5">
              <MapPin className="w-3 h-3 text-teal-600" />
              Metrô Consolação &rarr; R. Augusta
            </span>
          </div>
        </div>

        {/* Painel Inferior Dinâmico do App */}
        <div className="p-4 bg-white space-y-3">
          {/* Card animado conforme o estágio atual */}
          <div
            key={current.id}
            className="bg-[#FAF8FC] border border-purple-100 rounded-2xl p-3.5 space-y-1.5 animate-fade-up"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                {current.id === 0 && <ShieldCheck className="w-4 h-4 text-teal-700" />}
                {current.id === 1 && <Volume2 className="w-4 h-4 text-teal-700" />}
                {current.id === 2 && <HeartHandshake className="w-4 h-4 text-purple-800" />}
                <span className="text-xs font-extrabold text-[#041B2D]">{current.title}</span>
              </div>
              <span className="text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full">
                {current.badge}
              </span>
            </div>

            <p className="text-[11px] text-slate-600 leading-snug">{current.detail}</p>

            {/* Barras de áudio animadas quando estiver no modo Voz */}
            {current.id === 1 && (
              <div className="flex items-center gap-1 pt-1">
                {[0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.45].map((h, i) => (
                  <span
                    key={i}
                    className="w-1 bg-teal-600 rounded-full animate-pulse"
                    style={{
                      height: `${Math.round(h * 14)}px`,
                      animationDelay: `${i * 0.12}s`
                    }}
                  />
                ))}
                <span className="text-[10px] font-semibold text-teal-700 ml-1.5">
                  Orientando em português...
                </span>
              </div>
            )}
          </div>

          {/* Indicadores clicáveis dos 3 recursos */}
          <div className="grid grid-cols-3 gap-1.5">
            {STAGES.map((item) => {
              const active = stage === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setStage(item.id)}
                  className={`py-1.5 px-2 rounded-xl text-[10px] font-bold transition ${
                    active
                      ? 'bg-[#041B2D] text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
