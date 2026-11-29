import { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, Share2, Volume2, VolumeX, AlertTriangle, Compass, Navigation } from 'lucide-react';
import type { RouteOption, LocationPoint, SafeHaven, Coordinates } from '../types';
import { navigationVoiceService } from '../services/navigationVoiceService';

interface ActiveNavigationOverlayProps {
  route: RouteOption;
  destination: LocationPoint;
  safeHavens: SafeHaven[];
  userLocation: Coordinates | null;
  onFinishNavigation: () => void;
  onOpenShareModal: () => void;
  onSimulateStep?: () => void;
}

export const ActiveNavigationOverlay: React.FC<ActiveNavigationOverlayProps> = ({
  route,
  destination,
  safeHavens,
  userLocation,
  onFinishNavigation,
  onOpenShareModal,
  onSimulateStep
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showDeviationAlert, setShowDeviationAlert] = useState(false);
  const [isVoiceActive, setIsVoiceActive] = useState(true);

  // Contador de tempo de caminhada ao vivo
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds(prev => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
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

  // Fala a instrução sempre que a orientação mudar
  useEffect(() => {
    if (isVoiceActive && guidance.instruction) {
      navigationVoiceService.speak(guidance.instruction);
    }
  }, [guidance.instruction, isVoiceActive]);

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
                  Acompanhamento ao Vivo
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-xs text-slate-500 font-medium">
                GPS conectado ({formatTime(elapsedSeconds)})
              </p>
            </div>
          </div>

          {/* Botão de Voz ao Vivo (Substitui completamente o antigo Disfarce) */}
          <button
            onClick={toggleVoice}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition shadow-sm border ${
              isVoiceActive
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
            <span className="text-emerald-700 font-bold">{guidance.distanceToDestinationMeters}m restantes</span>
          </div>
        </div>

        {/* Notificação de Ponto Seguro Próximo */}
        {guidance.safeHavenNotice ? (
          <div className="flex items-center gap-2 text-[11px] text-emerald-900 bg-emerald-50 p-2.5 rounded-2xl border border-emerald-200 font-semibold animate-in fade-in duration-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate">{guidance.safeHavenNotice}</span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-2xl border border-slate-200 font-medium">
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
            <span className="truncate">Trecho com iluminação pública e vigilância comercial.</span>
          </div>
        )}
      </div>

      {/* 2. Alerta de Desvio Simulado */}
      {showDeviationAlert && (
        <div className="bg-white border-2 border-rose-300 rounded-[28px] p-4 shadow-2xl shadow-rose-200/50 pointer-events-auto animate-in zoom-in-95 duration-200 space-y-2 text-slate-800">
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h4 className="font-extrabold text-sm">Alerta: Desvio Detectado</h4>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Você entrou em uma travessa com menor iluminação. Deseja retornar para a rota protegida?
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => setShowDeviationAlert(false)}
              className="flex-1 bg-rose-600 hover:bg-rose-500 text-white font-extrabold py-2.5 rounded-full text-xs shadow-md shadow-rose-200"
            >
              Voltar p/ Rota Segura
            </button>
            <button
              onClick={() => setShowDeviationAlert(false)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-4 rounded-full text-xs border border-slate-200"
            >
              Estou Bem
            </button>
          </div>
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
          <span>Cheguei Bem! (Concluir)</span>
        </button>

        {/* Linha de Ações Secundárias e Simulador de Passos */}
        <div className="flex items-center justify-between px-2 pt-0.5">
          <button
            onClick={onOpenShareModal}
            className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1.5 py-1"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Compartilhar trajeto no WhatsApp</span>
          </button>

          <div className="flex items-center gap-2">
            {onSimulateStep && (
              <button
                onClick={onSimulateStep}
                className="text-[11px] bg-violet-50 hover:bg-violet-100 text-violet-700 border border-violet-200 px-2.5 py-1 rounded-full font-bold flex items-center gap-1"
                title="Simula o deslocamento da pessoa caminhando pela rota"
              >
                <Compass className="w-3 h-3 text-brand-600" />
                <span>Mover Passo</span>
              </button>
            )}

            <button
              onClick={() => setShowDeviationAlert(!showDeviationAlert)}
              className="text-[10px] text-slate-400 hover:text-slate-600 py-1"
              title="Testar alerta de desvio"
            >
              Desvio
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
