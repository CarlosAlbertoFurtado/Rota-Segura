import React from 'react';
import { MapPin, MessageSquareText, ShieldAlert } from 'lucide-react';

export const AppPreviewShowcase: React.FC = () => (
  <div className="relative mx-auto w-full max-w-[330px] rounded-[38px] bg-slate-950 p-2 shadow-2xl ring-1 ring-white/20">
    <div className="min-h-[440px] overflow-hidden rounded-[30px] bg-white text-slate-800">
      <div className="flex items-center gap-2 border-b border-slate-100 px-4 py-4">
        <img src="/logo.jpg" alt="" width={24} height={24} className="h-6 w-6 rounded-full object-cover" />
        <span className="text-xs font-extrabold text-[#041B2D]">Rota Segura</span>
      </div>
      <div className="space-y-3 p-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <span className="font-bold text-emerald-700">De:</span> Escolha um ponto de partida
        </div>
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <span className="font-bold text-indigo-700">Para:</span> Escolha um destino
        </div>
        <div className="flex h-48 items-center justify-center rounded-2xl border border-slate-200 bg-slate-100 text-slate-400">
          <MapPin className="h-8 w-8" />
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
          <div className="mb-1 flex items-center gap-1.5 font-bold"><ShieldAlert className="h-4 w-4" /> Relatos da comunidade</div>
          <p>As rotas só podem ser comparadas quando há caminhos pedestres e relatos disponíveis. Ausência de relatos não confirma segurança.</p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-slate-900 p-3 text-xs font-semibold text-white">
          <MessageSquareText className="h-4 w-4 text-teal-300" /> Compartilhe uma observação do trajeto
        </div>
      </div>
    </div>
  </div>
);
