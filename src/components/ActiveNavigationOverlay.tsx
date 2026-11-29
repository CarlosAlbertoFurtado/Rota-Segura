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
    <div className="absolute inset-x-3 top-3 bottom-4 z-30 pointer-events-none flex flex-col justify-between max-w-md mx-auto text-slate-800">
      {/* 1. Barra Superior: Status do Anjo da Guarda */}
      <div className="bg-white/95 backdrop-blur-2xl border border-emerald-200 rounded-[28px] p-4 shadow-xl shadow-slate-300/50 pointer-events-auto space-y-3 animate-in slide-in-from-top-4 duration-300">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center animate-pulse">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-black text-emerald-700 tracking-wide uppercase">
                  Anjo Ativo
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Monitorando caminhada ({formatTime(elapsedSeconds)})
              </p>
            </div>
          </div>

          {/* Botão Falsa Chamada Rápida durante a caminhada */}
          <button
            onClick={onOpenFakeCallModal}
            className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 px-3 py-1.5 rounded-full text-xs font-bold active:scale-95 transition shadow-sm"
            title="Simular chamada se sentir desconforto"
          >
            <PhoneForwarded className="w-3.5 h-3.5 text-brand-600" />
            <span>Disfarce</span>
          </button>
        </div>

        {/* Destino e Ponto de Apoio Próximo */}
        <div className="bg-slate-50 rounded-2xl p-2.5 border border-slate-200/80 flex items-center justify-between text-xs">
          <div className="min-w-0 pr-2">
            <p className="text-[10px] text-slate-500 font-semibold uppercase">Destino Seguro</p>
            <p className="font-extrabold text-slate-900 truncate">{destination.name}</p>
          </div>
          <div className="text-right shrink-0">
            <span className="text-emerald-800 font-bold bg-emerald-100 px-2.5 py-1 rounded-full text-[11px] border border-emerald-200">
              {route.durationMinutes} min previstos
            </span>
          </div>
        </div>

        {/* Dica de Segurança em Tempo Real */}
        <div className="flex items-center gap-2 text-[11px] text-emerald-800 bg-emerald-50/90 p-2.5 rounded-2xl border border-emerald-200 font-medium">
          <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          <span className="truncate">Você está no trecho com iluminação LED e comércios abertos.</span>
        </div>
      </div>

      {/* 2. Alerta de Desvio Simulado (se usuária sair da rota) */}
      {showDeviationAlert && (
        <div className="bg-white border-2 border-rose-300 rounded-[28px] p-4 shadow-2xl shadow-rose-200/50 pointer-events-auto animate-in zoom-in-95 duration-200 space-y-2 text-slate-800">
          <div className="flex items-center gap-2 text-rose-600">
            <AlertTriangle className="w-5 h-5 shrink-0" />
            <h4 className="font-extrabold text-sm">Alerta: Desvio Detectado</h4>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed font-medium">
            Você entrou em uma travessa com menor iluminação. Deseja retornar para a avenida segura?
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

      {/* 3. Barra Inferior: Conclusão de Caminhada & Compartilhamento */}
      <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-[28px] p-3 shadow-2xl shadow-slate-300/40 pointer-events-auto space-y-2">
        {/* Botão Cheguei Bem (Ação Central em Pílula Completa) */}
        <button
          onClick={onFinishNavigation}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 px-4 rounded-full shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-sm"
        >
          <CheckCircle2 className="w-5 h-5" />
          <span>Cheguei Bem! (Concluir)</span>
        </button>

        {/* Linha de Ações Secundárias */}
        <div className="flex items-center justify-between px-2 pt-0.5">
          <button
            onClick={onOpenShareModal}
            className="text-xs text-emerald-700 hover:text-emerald-800 font-bold flex items-center gap-1.5 py-1"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Compartilhar trajeto no WhatsApp</span>
          </button>

          {/* Botão discreto para testar o detector de desvio */}
          <button
            onClick={() => setShowDeviationAlert(!showDeviationAlert)}
            className="text-[10px] text-slate-400 hover:text-slate-600 flex items-center gap-0.5 font-medium"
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
