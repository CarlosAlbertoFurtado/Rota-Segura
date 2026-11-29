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
    <div className="flex flex-col h-screen w-screen bg-slate-950 text-slate-100 overflow-hidden select-none">
      {/* 1. Header do Anjo Monitor */}
      <header className="bg-slate-900/95 backdrop-blur-xl border-b border-emerald-500/40 px-4 py-3 flex items-center justify-between z-40">
        <div className="flex items-center gap-2.5">
          <button
            onClick={onExitMonitor}
            className="p-1.5 rounded-xl bg-slate-800 text-slate-300 hover:text-white"
            title="Voltar ao app principal"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
              <h2 className="font-extrabold text-sm text-white">Acompanhando ao Vivo</h2>
            </div>
            <p className="text-[11px] text-emerald-400 font-semibold">
              Usuária em trajeto seguro • {Math.floor(elapsedSecs / 60)}m {elapsedSecs % 60}s a caminho
            </p>
          </div>
        </div>

        <a
          href="tel:190"
          className="flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-md shadow-red-600/30"
        >
          <PhoneCall className="w-3 h-3" />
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
          <div className="bg-slate-900/95 backdrop-blur-2xl border border-slate-800 rounded-3xl p-4 shadow-2xl space-y-3">
            {/* Informações da Rota */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-white">Rota Protegida Escolhida</h3>
                  <p className="text-[11px] text-slate-400">Via Iluminada com pontos de apoio</p>
                </div>
              </div>
              <span className="bg-emerald-500/20 text-emerald-300 font-bold text-xs px-2.5 py-1 rounded-full border border-emerald-500/30">
                {route.safetyScore}% Seguro
              </span>
            </div>

            {/* Origem e Destino */}
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Origem:</span>
                <span className="font-semibold text-white">{origin.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Destino:</span>
                <span className="font-semibold text-white">{destination.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Tempo estimado:</span>
                <span className="font-bold text-emerald-400">{route.durationMinutes} minutos a pé</span>
              </div>
            </div>

            {/* Ações para quem está monitorando */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <a
                href={`https://api.whatsapp.com/send?text=${encodeURIComponent('Oi! Tô acompanhando seu trajeto pelo Rota Segura. Tá tudo bem por aí?')}`}
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20"
              >
                <MessageCircle className="w-4 h-4 fill-current" />
                <span>Mandar WhatsApp</span>
              </a>

              <button
                onClick={() => alert('Solicitação de confirmação de segurança enviada ao celular dela.')}
                className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 px-3 rounded-xl text-xs flex items-center justify-center gap-1.5 border border-slate-700"
              >
                <AlertTriangle className="w-4 h-4 text-amber-400" />
                <span>Pedir Confirmação</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
