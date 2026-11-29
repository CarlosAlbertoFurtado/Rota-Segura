import { ShieldCheck, Zap, AlertTriangle, Share2, MessageCircleHeart, MapPin, MessageSquare } from 'lucide-react';
import type { RouteOption } from '../types';

interface RouteComparisonCardProps {
  routes: RouteOption[];
  selectedRouteId: string;
  onSelectRoute: (id: string) => void;
  onOpenShareModal: () => void;
  onOpenReviewModal: () => void;
  onOpenFeedModal: () => void;
  onStartNavigation: () => void;
  tipsCount: number;
}

export const RouteComparisonCard: React.FC<RouteComparisonCardProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  onOpenShareModal,
  onOpenReviewModal,
  onOpenFeedModal,
  onStartNavigation,
  tipsCount
}) => {
  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];

  const getTierBadge = (tier: RouteOption['tier'], isSelected: boolean) => {
    switch (tier) {
      case 'safest':
        return isSelected
          ? 'bg-emerald-600 text-white font-bold'
          : 'bg-emerald-100 text-emerald-800 border border-emerald-200';
      case 'balanced':
        return isSelected
          ? 'bg-amber-500 text-slate-900 font-bold'
          : 'bg-amber-100 text-amber-800 border border-amber-200';
      case 'fastest':
        return isSelected
          ? 'bg-rose-600 text-white font-bold'
          : 'bg-rose-100 text-rose-800 border border-rose-200';
    }
  };

  return (
    <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-[28px] p-4 shadow-2xl shadow-slate-300/40 relative z-10 space-y-3 text-slate-800">
      {/* 1. Seletor Minimalista das 3 Rotas em Pílulas Arredondadas */}
      <div className="grid grid-cols-3 gap-2">
        {routes.map((route) => {
          const isSelected = route.id === selectedRouteId;
          return (
            <button
              key={route.id}
              onClick={() => onSelectRoute(route.id)}
              className={`py-2 px-2 rounded-2xl text-center transition-all ${
                isSelected
                  ? 'bg-violet-50/90 border-2 border-brand-500 shadow-md ring-2 ring-brand-100'
                  : 'bg-slate-50 border border-slate-200/80 hover:bg-slate-100/80'
              }`}
            >
              <span
                className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full inline-block mb-1 font-extrabold ${getTierBadge(
                  route.tier,
                  isSelected
                )}`}
              >
                {route.safetyScore}% Seguro
              </span>
              <p className="text-xs font-extrabold text-slate-900 truncate">
                {route.tier === 'safest' ? 'Mais Segura' : route.tier === 'balanced' ? 'Direta' : 'Atalho'}
              </p>
              <p className="text-[11px] text-slate-500 font-medium mt-0.5">{route.durationMinutes} min</p>
            </button>
          );
        })}
      </div>

      {/* 2. Decisão Direta e Resumo da Rota Selecionada */}
      {selectedRoute && (
        <div className="space-y-2.5">
          {/* Mensagem de Veredito com Cores Claras e Amigáveis */}
          <div
            className={`p-3 rounded-2xl text-xs flex items-center justify-between border ${
              selectedRoute.tier === 'safest'
                ? 'bg-emerald-50/90 border-emerald-200 text-emerald-900'
                : selectedRoute.tier === 'balanced'
                ? 'bg-amber-50/90 border-amber-200 text-amber-900'
                : 'bg-rose-50/90 border-rose-200 text-rose-900'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {selectedRoute.tier === 'safest' ? (
                <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              ) : selectedRoute.tier === 'balanced' ? (
                <Zap className="w-5 h-5 text-amber-600 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-extrabold truncate">
                  {selectedRoute.tier === 'safest'
                    ? 'Recomendação: Caminho Iluminado'
                    : selectedRoute.tier === 'balanced'
                    ? 'Caminho Moderado'
                    : 'Atenção: Atalho com Riscos'}
                </p>
                <p className="text-[11px] opacity-80 truncate font-medium">{selectedRoute.subtitle}</p>
              </div>
            </div>
          </div>

          {/* Botão de Dicas Reais de Mulheres no Trajeto em Formato Arredondado */}
          <button
            onClick={onOpenFeedModal}
            className="w-full bg-violet-50/80 hover:bg-violet-100 border border-violet-200 text-violet-700 py-2.5 px-3.5 rounded-full text-xs font-bold flex items-center justify-between transition active:scale-98 shadow-sm"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-600" />
              <span>Dicas de mulheres sobre este trajeto</span>
            </div>
            <span className="bg-white text-brand-700 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border border-violet-200 shadow-xs">
              {tipsCount} recados
            </span>
          </button>

          {/* 3. Botão Principal de Iniciar Caminho Seguro (Arredondado em Pílula Completa) */}
          <button
            onClick={onStartNavigation}
            className={`w-full py-3.5 px-5 rounded-full font-extrabold text-sm shadow-lg active:scale-[0.98] transition flex items-center justify-center gap-2 text-white ${
              selectedRoute.tier === 'safest'
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/30'
                : selectedRoute.tier === 'balanced'
                ? 'bg-brand-600 hover:bg-brand-500 shadow-brand-600/30'
                : 'bg-rose-600 hover:bg-rose-500 shadow-rose-600/30'
            }`}
          >
            <MapPin className="w-4 h-4 fill-current" />
            <span>Iniciar Trajeto ({selectedRoute.durationMinutes} min)</span>
          </button>

          {/* 4. Ações Secundárias em Pílulas Arredondadas */}
          <div className="flex items-center gap-2 pt-0.5">
            <button
              onClick={onOpenShareModal}
              className="flex-1 py-2.5 px-3.5 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
            >
              <Share2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Link no WhatsApp</span>
            </button>

            <button
              onClick={onOpenReviewModal}
              className="py-2.5 px-4 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-bold flex items-center justify-center gap-1.5 transition active:scale-95 shadow-sm"
              title="Deixar meu recado para a próxima mulher"
            >
              <MessageCircleHeart className="w-3.5 h-3.5 text-brand-600" />
              <span>Deixar Recado</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
