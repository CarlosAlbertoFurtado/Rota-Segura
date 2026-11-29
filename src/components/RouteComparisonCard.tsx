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
          ? 'bg-emerald-500 text-slate-950 font-bold'
          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
      case 'balanced':
        return isSelected
          ? 'bg-amber-500 text-slate-950 font-bold'
          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
      case 'fastest':
        return isSelected
          ? 'bg-red-500 text-white font-bold'
          : 'bg-red-500/10 text-red-400 border border-red-500/30';
    }
  };

  return (
    <div className="bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-3xl p-4 shadow-2xl relative z-10 space-y-3">
      {/* 1. Seletor Minimalista das 3 Rotas em Pílulas */}
      <div className="grid grid-cols-3 gap-2">
        {routes.map((route) => {
          const isSelected = route.id === selectedRouteId;
          return (
            <button
              key={route.id}
              onClick={() => onSelectRoute(route.id)}
              className={`py-2 px-2 rounded-xl text-center transition-all ${
                isSelected
                  ? 'bg-slate-800 border-2 border-brand-500/70 shadow-lg'
                  : 'bg-slate-950/60 border border-slate-800 hover:bg-slate-900'
              }`}
            >
              <span
                className={`text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded-md inline-block mb-1 ${getTierBadge(
                  route.tier,
                  isSelected
                )}`}
              >
                {route.safetyScore}% Seguro
              </span>
              <p className="text-xs font-bold text-white truncate">
                {route.tier === 'safest' ? 'Mais Segura' : route.tier === 'balanced' ? 'Direta' : 'Atalho'}
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">{route.durationMinutes} min</p>
            </button>
          );
        })}
      </div>

      {/* 2. Decisão Direta e Resumo da Rota Selecionada */}
      {selectedRoute && (
        <div className="space-y-2.5">
          {/* Mensagem de Veredito */}
          <div
            className={`p-3 rounded-2xl text-xs flex items-center justify-between ${
              selectedRoute.tier === 'safest'
                ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-200'
                : selectedRoute.tier === 'balanced'
                ? 'bg-amber-500/15 border border-amber-500/30 text-amber-200'
                : 'bg-red-500/15 border border-red-500/30 text-red-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              {selectedRoute.tier === 'safest' ? (
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : selectedRoute.tier === 'balanced' ? (
                <Zap className="w-5 h-5 text-amber-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
              )}
              <div className="min-w-0">
                <p className="font-bold truncate">
                  {selectedRoute.tier === 'safest'
                    ? 'Recomendação: Caminho Iluminado'
                    : selectedRoute.tier === 'balanced'
                    ? 'Caminho Moderado'
                    : 'Atenção: Atalho com Riscos'}
                </p>
                <p className="text-[11px] opacity-90 truncate">{selectedRoute.subtitle}</p>
              </div>
            </div>
          </div>

          {/* Botão de Dicas Reais de Mulheres no Trajeto (O Diferencial de Comunidade) */}
          <button
            onClick={onOpenFeedModal}
            className="w-full bg-slate-950/80 hover:bg-slate-900 border border-brand-500/40 text-brand-300 py-2 px-3 rounded-xl text-xs font-semibold flex items-center justify-between transition active:scale-98"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-400" />
              <span>Dicas de mulheres sobre este trajeto</span>
            </div>
            <span className="bg-brand-500/20 text-brand-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-brand-500/30">
              {tipsCount} recados
            </span>
          </button>

          {/* 3. Botão Principal de Iniciar Caminho Seguro */}
          <button
            onClick={onStartNavigation}
            className={`w-full py-3.5 px-4 rounded-2xl font-extrabold text-sm shadow-xl active:scale-[0.98] transition flex items-center justify-center gap-2 text-white ${
              selectedRoute.tier === 'safest'
                ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25'
                : selectedRoute.tier === 'balanced'
                ? 'bg-brand-600 hover:bg-brand-500 shadow-brand-600/25'
                : 'bg-red-600 hover:bg-red-500 shadow-red-600/25'
            }`}
          >
            <MapPin className="w-4 h-4 fill-current" />
            <span>Iniciar Trajeto ({selectedRoute.durationMinutes} min)</span>
          </button>

          {/* 4. Ações Secundárias em Pílulas */}
          <div className="flex items-center gap-2 pt-0.5">
            <button
              onClick={onOpenShareModal}
              className="flex-1 py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-emerald-300 border border-slate-700/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Link no WhatsApp</span>
            </button>

            <button
              onClick={onOpenReviewModal}
              className="py-2 px-3 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-amber-300 border border-slate-700/60 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95"
              title="Deixar meu recado para a próxima mulher"
            >
              <MessageCircleHeart className="w-3.5 h-3.5" />
              <span>Deixar Recado</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
