import { useState, useEffect } from 'react';
import { ShieldCheck, CheckCircle2, Share2, PhoneForwarded, AlertTriangle, ChevronRight } from 'lucide-react';
import type { RouteOption, LocationPoint } from '../types';

interface ActiveNavigationOverlayProps {
  route: RouteOption;
  destination: LocationPoint;
  onFinishNavigation: () => void;
  onOpenFakeCallModal: () => void;
  onOpenShareModal: () => void;
}

export const ActiveNavigationOverlay: React.FC<ActiveNavigationOverlayProps> = ({
  route,
  destination,
  onFinishNavigation,
  onOpenFakeCallModal,
  onOpenShareModal
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showDeviationAlert, setShowDeviationAlert] = useState(false);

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

  return (
    <div className="absolute inset-x-3 top-3 bottom-4 z-30 pointer-events-none flex flex-col justify-between max-w-md mx-auto">
      {/* 1. Barra Superior: Status do Anjo da Guarda */}
      <div className="bg-slate-900/95 backdrop-blur-2xl border border-emerald-500/40 rounded-3xl p-4 shadow-2xl pointer-events-auto space-y-3 animate-in slide-in-from-top-4 duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center animate-pulse">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-emerald-400 tracking-wide uppercase">
                  Anjo Ativo
                </span>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
              </div>
              <p className="text-xs text-slate-400">
                Monitorando caminhada ({formatTime(elapsedSeconds)})
              </p>
            </div>
          </div>

          {/* Botão Falsa Chamada Rápida durante a caminhada */}
          <button
            onClick={onOpenFakeCallModal}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 px-3 py-1.5 rounded-full text-xs font-semibold active:scale-95 transition"
            title="Simular chamada se sentir desconforto"
          >
            <PhoneForwarded className="w-3.5 h-3.5 text-brand-400" />
            <span>Disfarce</span>
          </button>
        </div>

        {/* Destino e Ponto de Apoio Próximo */}
        <div className="bg-slate-950/80 rounded-2xl p-2.5 border border-slate-800/80 flex items-center justify-between text-xs">
          <div className="min-w-0 pr-2">
            <p className="text-[10px] text-slate-400">Destino Seguro</p>
            <p className="font-bold text-white truncate">{destination.name}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-emerald-400 font-bold bg-emerald-500/15 px-2 py-0.5 rounded-md text-[11px]">
              {route.durationMinutes} min previstos
            </span>
          </div>
        </div>

        {/* Dica de Segurança em Tempo Real */}
        <div className="flex items-center gap-2 text-[11px] text-emerald-300 bg-emerald-950/40 p-2 rounded-xl border border-emerald-500/20">
          <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
          <span className="truncate">Você está no trecho com iluminação LED e farmácia 24h a 80m.</span>
        </div>
      </div>

      {/* 2. Alerta de Desvio Simulado (se usuária sair da rota) */}
      {showDeviationAlert && (
        <div className="bg-red-950/90 border border-red-500/60 rounded-3xl p-4 shadow-2xl pointer-events-auto animate-in zoom-in-95 duration-200 space-y-2 text-white">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-400 shrink-0" />
            <h4 className="font-bold text-sm">Alerta: Desvio Detectado</h4>
          </div>
          <p className="text-xs text-red-200">
            Você entrou em uma travessa com menor iluminação. Deseja retornar para a avenida segura?
          </p>
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => setShowDeviationAlert(false)}
              className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-2 rounded-xl text-xs"
            >
              Voltar p/ Rota Segura
            </button>
            <button
              onClick={() => setShowDeviationAlert(false)}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2 px-3 rounded-xl text-xs"
            >
              Estou Bem
            </button>
          </div>
        </div>
      )}

      {/* 3. Barra Inferior: Conclusão de Caminhada & Compartilhamento */}
      <div className="bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-3xl p-3 shadow-2xl pointer-events-auto space-y-2">
        {/* Botão Cheguei Bem (Ação Central) */}
        <button
          onClick={onFinishNavigation}
          className="w-full bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-extrabold py-3.5 px-4 rounded-2xl shadow-xl shadow-emerald-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-sm"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Cheguei Bem! (Concluir)</span>
        </button>

        {/* Linha de Ações Secundárias */}
        <div className="flex items-center justify-between px-1">
          <button
            onClick={onOpenShareModal}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1.5 py-1"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Compartilhar trajeto no WhatsApp</span>
          </button>

          {/* Botão discreto para testar o detector de desvio */}
          <button
            onClick={() => setShowDeviationAlert(!showDeviationAlert)}
            className="text-[10px] text-slate-500 hover:text-slate-400 flex items-center gap-0.5"
            title="Simular saída da rota segura"
          >
            <span>Simular desvio</span>
            <ChevronRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
