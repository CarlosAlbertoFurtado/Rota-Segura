import React from 'react';
import { MapPin, MessageSquareText, ShieldAlert } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

export const AppPreviewShowcase: React.FC = () => (
  <div className="relative mx-auto w-full max-w-[330px] rounded-[38px] bg-[#1B0E26] p-2 shadow-2xl ring-1 ring-purple-200/25">
    <div className="min-h-[440px] overflow-hidden rounded-[30px] bg-[#FDF8FC] text-[#1B0E26]">
      <div className="flex items-center gap-2 border-b border-purple-100 px-4 py-4">
        <BrandLogo className="h-6 w-6" />
        <span className="text-xs font-extrabold text-[#1B0E26]">Rota Segura</span>
      </div>
      <div className="space-y-3 p-4">
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <span className="font-bold text-emerald-700">De:</span> Escolha um ponto de partida
        </div>
        <div className="rounded-2xl border border-purple-100 bg-white p-3 text-xs">
          <span className="font-bold text-purple-700">Para:</span> Escolha um destino
        </div>
        <div className="flex h-48 items-center justify-center rounded-2xl border border-purple-100 bg-purple-50/60 text-purple-400">
          <MapPin className="h-8 w-8" />
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
          <div className="mb-1 flex items-center gap-1.5 font-bold"><ShieldAlert className="h-4 w-4" /> Relatos da comunidade</div>
          <p>As rotas só podem ser comparadas quando há caminhos pedestres e relatos disponíveis. Ausência de relatos não confirma segurança.</p>
        </div>
        <div className="flex items-center gap-2 rounded-2xl bg-[#261236] p-3 text-xs font-semibold text-white">
          <MessageSquareText className="h-4 w-4 text-[#E9D5FF]" /> Compartilhe uma observação do trajeto
        </div>
      </div>
    </div>
  </div>
);
