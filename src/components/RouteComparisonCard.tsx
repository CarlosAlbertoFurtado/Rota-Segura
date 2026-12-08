import React from 'react';
import { ShieldCheck, Navigation, Share2, MessageSquare, ChevronRight, Users, HeartHandshake } from 'lucide-react';
import type { RouteOption } from '../types';
import { getRouteSegmentKeys, type RouteSegmentSignal, type RouteTimeBand } from '../services/routeSignals';

interface RouteComparisonCardProps {
  routes: RouteOption[];
  selectedRouteId: string;
  onSelectRoute: (id: string) => void;
  onOpenShareModal: () => void;
  onOpenReviewModal: () => void;
  onOpenFeedModal: () => void;
  onStartNavigation: () => void;
  tipsCount: number;
  routeSignals?: RouteSegmentSignal[];
  routeTimeBand?: RouteTimeBand;
  isStartingNavigation?: boolean;
}

export const RouteComparisonCard: React.FC<RouteComparisonCardProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  onOpenShareModal,
  onOpenReviewModal,
  onOpenFeedModal,
  onStartNavigation,
  tipsCount,
  routeSignals = [],
  routeTimeBand = 'night',
  isStartingNavigation = false
}) => {
  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];
  const selectedSignal = selectedRoute && routeSignals.filter(signal => signal.timeBand === routeTimeBand && getRouteSegmentKeys(selectedRoute).includes(signal.segmentKey));

  return (
    <div className="bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl p-3.5 shadow-xl shadow-slate-200/50 relative z-10 space-y-2.5 text-slate-800">
      {/* 1. Seletor de Rotas Limpo e Minimalista */}
      <div
        className={`grid gap-1.5 p-1 bg-slate-100/90 rounded-2xl ${routes.length === 1 ? 'grid-cols-1' : routes.length === 2 ? 'grid-cols-2' : 'grid-cols-3'
          }`}
      >
        {routes.map((route) => {
          const isSelected = route.id === selectedRouteId;
          const label = route.tier === 'safest' ? 'Melhor sinal' : route.tier === 'balanced' ? 'Alternativa' : 'Mais rápida';

          return (
            <button
              key={route.id}
              onClick={() => onSelectRoute(route.id)}
              className={`py-2 px-1 rounded-xl text-center transition-all ${isSelected
                  ? 'bg-white text-slate-900 shadow-sm font-bold'
                  : 'text-slate-600 hover:text-slate-900 font-medium'
                }`}
            >
              <p className="text-xs">{label}</p>
              <p className="text-[11px] text-slate-500 font-semibold">{route.durationMinutes} min</p>
            </button>
          );
        })}
      </div>

      {/* 2. Resumo da Rota Selecionada */}
      {selectedRoute && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <div className="flex items-center gap-2 min-w-0">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 truncate">
                  {selectedRoute.title}
                </p>
                <p className="text-[11px] text-slate-500 truncate">
                  {selectedRoute.subtitle}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full shrink-0">
              {selectedRoute.alertsCount > 0 ? `${selectedRoute.alertsCount} sinal(is) de atenção` : 'Sem relatos registrados próximos'}
            </span>
          </div>

          {/* Selo de Confirmação Comunitária Real */}
          <div className="flex items-center justify-between bg-slate-50/90 border border-slate-100 rounded-xl px-2.5 py-1.5 text-[11px]">
            <div className="flex items-center gap-1.5 text-slate-600 font-medium truncate">
              <Users className="w-3.5 h-3.5 text-teal-700 shrink-0" />
              <span className="truncate">
                {selectedRoute.alertsCount} sinal(is) de atenção na rota • {selectedRoute.safeHavensCount} ponto(s) de apoio cadastrados
              </span>
            </div>
            <button
              onClick={onOpenReviewModal}
              className="text-teal-800 hover:text-teal-900 font-bold shrink-0 ml-2 hover:underline flex items-center gap-1"
            >
              <HeartHandshake className="w-3 h-3 text-teal-700" />
              <span>Avisar algo</span>
            </button>
          </div>

          <div className="rounded-xl border border-teal-100 bg-teal-50/70 px-2.5 py-1.5 text-[10px] leading-relaxed text-teal-900">
            {selectedSignal && selectedSignal.length > 0
              ? `Preferência coletiva (${routeTimeBand === 'night' || routeTimeBand === 'evening' ? 'noite' : routeTimeBand === 'morning' ? 'manhã' : 'tarde'}): ${selectedSignal.length} trecho(s) com amostra; em média, ${Math.round(100 * selectedSignal.reduce((sum, signal) => sum + signal.repeatCount / signal.tripCount, 0) / selectedSignal.length)}% das respostas fariam novamente.`
              : 'Ainda sem amostra coletiva suficiente neste horário. A linha colorida indica preferência relatada, não segurança comprovada.'}
          </div>

          {/* 3. Botão Principal Único */}
          <button
            onClick={onStartNavigation}
            disabled={isStartingNavigation}
            aria-describedby="gps-navigation-note"
            className="w-full bg-[#041B2D] hover:bg-teal-800 text-white font-bold py-3 px-4 rounded-full shadow-md active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs disabled:opacity-60"
          >
            <Navigation className="w-3.5 h-3.5 fill-current text-teal-300" />
            <span>{isStartingNavigation ? 'Obtendo GPS…' : `Iniciar navegação com GPS (${selectedRoute.durationMinutes} min)`}</span>
          </button>
          <p id="gps-navigation-note" className="px-1 text-[10px] leading-relaxed text-slate-500">O GPS será solicitado ao iniciar e acompanhado apenas durante a navegação.</p>

          {/* 4. Ações Secundárias Discretas */}
          <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-xs px-1">
            <button
              onClick={onOpenFeedModal}
              className="text-slate-600 hover:text-slate-900 font-medium flex items-center gap-1.5 transition py-1"
            >
              <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
              <span>Mural de recados ({tipsCount})</span>
              <ChevronRight className="w-3 h-3 text-slate-400" />
            </button>

            <button
              onClick={onOpenShareModal}
              className="text-slate-600 hover:text-slate-900 font-medium flex items-center gap-1.5 transition py-1"
            >
              <Share2 className="w-3.5 h-3.5 text-slate-400" />
              <span>Compartilhar</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
