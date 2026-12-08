import { useState, useEffect } from 'react';
import { ShieldCheck, PhoneCall, MessageCircle, AlertTriangle, ArrowLeft } from 'lucide-react';
import { InteractiveMap } from './InteractiveMap';
import type { RouteOption, LocationPoint, SafeHaven, CommunityAlert } from '../types';

interface LiveMonitorViewProps {
  route: RouteOption;
  origin: LocationPoint;
  destination: LocationPoint;
  safeHavens: SafeHaven[];
  alerts: CommunityAlert[];
  onExitMonitor: () => void;
}

export const LiveMonitorView: React.FC<LiveMonitorViewProps> = ({
  route,
  origin,
  destination,
  safeHavens,
  alerts,
  onExitMonitor
}) => {
  const [elapsedSecs, setElapsedSecs] = useState(120); // 2 min caminhando

  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSecs(prev => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-800 overflow-hidden select-none">
      {/* 1. Header do Anjo Monitor com Design Claro e Limpo */}
      <header className="bg-white/95 backdrop-blur-xl border-b border-emerald-200 px-4 py-3 flex items-center justify-between z-40 shadow-sm">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onExitMonitor}
            className="p-2 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200 transition"
            title="Voltar ao app principal"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
              <h2 className="font-extrabold text-sm text-slate-900">Acompanhando ao Vivo</h2>
            </div>
            <p className="text-[11px] text-emerald-700 font-bold">
              Acompanhamento da caminhada • {Math.floor(elapsedSecs / 60)}m {elapsedSecs % 60}s a caminho
            </p>
          </div>
        </div>

        <a
          href="tel:190"
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-md shadow-red-500/25"
        >
          <PhoneCall className="w-3.5 h-3.5" />
          <span>Ligar 190</span>
        </a>
      </header>

      {/* 2. Área do Mapa Interativo com Trajeto */}
      <div className="flex-1 relative w-full h-full">
        <InteractiveMap
          routes={[route]}
          selectedRouteId={route.id}
          onSelectRoute={() => {}}
          safeHavens={safeHavens}
          alerts={alerts}
          originCoords={origin.coords}
          destinationCoords={destination.coords}
        />

        {/* 3. Card Flutuante Inferior para a Família/Amiga */}
        <div className="absolute bottom-4 left-3 right-3 max-w-md mx-auto z-30 space-y-2 pointer-events-auto">
          <div className="bg-white/95 backdrop-blur-2xl border border-slate-200/90 rounded-[28px] p-4 shadow-2xl shadow-slate-300/50 space-y-3">
            {/* Informações da Rota */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-xs text-slate-900">Rota Protegida Escolhida</h3>
                  <p className="text-[11px] text-slate-500 font-medium">Via Iluminada com pontos de apoio</p>
                </div>
              </div>
              <span className="bg-emerald-100 text-emerald-800 font-extrabold text-xs px-3 py-1 rounded-full border border-emerald-200">
                {route.alertsCount > 0 ? `${route.alertsCount} sinal(is) de atenção` : 'Sem relatos registrados próximos'}
              </span>
            </div>

            {/* Origem e Destino */}
            <div className="space-y-1.5 text-xs text-slate-700">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Origem:</span>
                <span className="font-bold text-slate-900">{origin.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Destino:</span>
                <span className="font-bold text-slate-900">{destination.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Tempo estimado:</span>
                <span className="font-extrabold text-emerald-700">{route.durationMinutes} minutos a pé</span>
              </div>
            </div>

            {/* Ações para quem está monitorando em Pílulas Arredondadas */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent('Oi! Tô acompanhando seu trajeto pelo Rota Segura. Tá tudo bem por aí?')}`}
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-2.5 px-3 rounded-full text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/25 transition active:scale-95"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Mandar WhatsApp</span>
              </a>

              <button
                onClick={() => alert('Solicitação de confirmação de segurança enviada ao celular dela.')}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 px-3 rounded-full text-xs flex items-center justify-center gap-1.5 border border-slate-200 transition active:scale-95"
              >
                <AlertTriangle className="w-4 h-4 text-amber-500" />
                <span>Pedir Confirmação</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
