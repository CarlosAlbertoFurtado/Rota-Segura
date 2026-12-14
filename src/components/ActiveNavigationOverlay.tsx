import { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, Share2, Volume2, VolumeX, AlertTriangle, Navigation } from 'lucide-react';
import type { RouteOption, LocationPoint, SafeHaven, Coordinates } from '../types';
import { navigationVoiceService } from '../services/navigationVoiceService';

interface ActiveNavigationOverlayProps {
  route: RouteOption;
  destination: LocationPoint;
  safeHavens: SafeHaven[];
  userLocation: Coordinates | null;
  gpsPositionAt: number | null;
  onFinishNavigation: () => void;
  onOpenShareModal: () => void;
  onRecalculateRoute: () => void;
}

export const ActiveNavigationOverlay: React.FC<ActiveNavigationOverlayProps> = ({
  route,
  destination,
  safeHavens,
  userLocation,
  gpsPositionAt,
  onFinishNavigation,
  onOpenShareModal,
  onRecalculateRoute
}) => {
  const [now, setNow] = useState(Date.now());
  const [isVoiceActive, setIsVoiceActive] = useState(true);

  // Contador de tempo de caminhada ao vivo
  useEffect(() => {
    navigationVoiceService.resetGuidance();
    const timer = setInterval(() => {
      setNow(Date.now());
    }, 1000);
    return () => {
      clearInterval(timer);
      navigationVoiceService.stop();
    };
  }, []);

  // Formata minutos e segundos
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Cálculo da orientação em tempo real baseada no GPS do usuário
  const currentCoords = userLocation || {
    lat: route.coordinates[0][0],
    lng: route.coordinates[0][1]
  };

  const guidance = navigationVoiceService.computeLiveGuidance(
    currentCoords,
    destination,
    route,
    safeHavens
  );
  const gpsAgeSeconds = gpsPositionAt ? Math.max(0, Math.floor((now - gpsPositionAt) / 1000)) : 0;
  const gpsIsStale = !gpsPositionAt || gpsAgeSeconds > 30;

  // Fala a instrução sempre que a orientação mudar
  useEffect(() => {
    if (gpsIsStale) {
      navigationVoiceService.stop();
      return;
    }
    if (isVoiceActive && !gpsIsStale && guidance.voiceInstruction && guidance.voiceKey) {
      navigationVoiceService.speak(guidance.voiceInstruction, false, guidance.voiceKey);
    }
  }, [guidance.voiceInstruction, guidance.voiceKey, isVoiceActive, gpsIsStale]);

  const toggleVoice = () => {
    const nextState = !isVoiceActive;
    setIsVoiceActive(nextState);
    navigationVoiceService.setVoiceEnabled(nextState);
    if (nextState) {
      navigationVoiceService.speak('Orientações de voz ativadas.', true);
    }
  };

  return (
    <div className="absolute inset-x-3 top-3 bottom-4 z-30 pointer-events-none flex flex-col justify-between max-w-md mx-auto text-slate-800">
      {/* 1. Painel Superior: Status do Anjo da Guarda e Voz ao Vivo */}
      <div className="bg-white/95 backdrop-blur-2xl border border-emerald-200 rounded-[28px] p-4 shadow-xl shadow-slate-300/50 pointer-events-auto space-y-3 animate-in slide-in-from-top-4 duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-pulse">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-emerald-700 tracking-wide uppercase">
                  Navegação com GPS
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-xs text-slate-500 font-medium">
                {gpsIsStale ? 'GPS sem atualização recente' : `GPS atualizado há ${formatTime(gpsAgeSeconds)}`}
              </p>
            </div>
          </div>

          {/* Botão de Voz ao Vivo (Substitui completamente o antigo Disfarce) */}
          <button
            onClick={toggleVoice}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition shadow-sm border ${isVoiceActive
                ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                : 'bg-slate-100 text-slate-500 border-slate-200'
              }`}
            title={isVoiceActive ? 'Silenciar orientações de voz' : 'Ativar orientações de voz'}
          >
            {isVoiceActive ? (
              <>
                <Volume2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Voz Ativa</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5 text-slate-400" />
                <span>Mudo</span>
              </>
            )}
          </button>
        </div>

        {/* Instrução Direcionada em Tempo Real */}
        {gpsIsStale && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-2 text-xs font-semibold text-amber-950">Sem atualização recente do GPS. As instruções estão pausadas; confira o mapa e a localização do aparelho.</p>}
        <div className="bg-slate-50 rounded-2xl p-3 border border-slate-200/90 space-y-1.5">
          <div className="flex items-center gap-1.5 text-brand-700 text-[11px] font-bold">
            <Navigation className="w-3.5 h-3.5 text-brand-600 shrink-0" />
            <span>Instrução de Percurso:</span>
          </div>
          <p className="font-extrabold text-sm text-slate-900 leading-snug">
            {guidance.instruction}
          </p>
          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[11px] text-slate-500 font-medium">
            <span>Destino: <strong>{destination.name}</strong></span>
            <span className="text-emerald-700 font-bold">~{guidance.distanceToDestinationMeters} m pela rota</span>
          </div>
        </div>

        {/* Notificação de Ponto Seguro Próximo */}
        {guidance.safeHavenNotice && (
          <div className="flex items-center gap-2 text-[11px] text-emerald-900 bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200 font-semibold animate-in fade-in duration-200">
            <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
            <span className="truncate">{guidance.safeHavenNotice}</span>
          </div>
        )}
      </div>

      {!gpsIsStale && guidance.isOffRoute && (
        <div role="alert" className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3 shadow-xl pointer-events-auto space-y-2 text-rose-950">
          <div className="flex items-center gap-2 text-rose-700"><AlertTriangle className="h-5 w-5" /><strong className="text-sm">Posição fora do trajeto</strong></div>
          <p className="text-xs">O GPS indica distância do caminho calculado. Confira o mapa e recalcule quando estiver em um local seguro.</p>
          <button onClick={onRecalculateRoute} className="w-full rounded-full bg-rose-700 py-2.5 text-xs font-bold text-white">Recalcular rota a partir daqui</button>
        </div>
      )}

      {/* 3. Barra Inferior: Conclusão de Caminhada & Teste de Movimento */}
      <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-[28px] p-3 shadow-2xl shadow-slate-300/40 pointer-events-auto space-y-2">
        {/* Botão Cheguei Bem em Pílula Completa */}
        <button
          onClick={onFinishNavigation}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 px-4 rounded-full shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-sm"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Concluir caminhada</span>
        </button>

        {/* Ações disponíveis durante o trajeto */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-2 pt-0.5">
          <button
            onClick={onOpenShareModal}
            className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1.5 py-1"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Compartilhar trajeto</span>
          </button>

          <a
            href={`https://wa.me/?text=${encodeURIComponent(
              `Cheguei bem ao meu destino (${destination.name}) usando o Rota Segura.`
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-teal-800 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-3 py-1 rounded-full font-bold transition"
          >
            Avisar "Cheguei bem"
          </a>
        </div>
        <p className="text-[10px] text-center text-slate-500">
          Orientações dependem do GPS e do mapa de ruas.
        </p>
      </div>
    </div>
  );
};
