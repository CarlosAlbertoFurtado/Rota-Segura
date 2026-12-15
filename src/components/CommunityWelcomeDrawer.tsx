import React, { useState } from 'react';
import { HeartHandshake, Lightbulb, Store, Users, ChevronDown, ArrowRight, PlusCircle, CheckCircle2 } from 'lucide-react';
import type { GuardianTip } from '../types';

interface CommunityWelcomeDrawerProps {
  onStartRoute: () => void;
  onOpenCollab: () => void;
  tips: GuardianTip[];
}

export const CommunityWelcomeDrawer: React.FC<CommunityWelcomeDrawerProps> = ({
  onStartRoute,
  onOpenCollab,
  tips
}) => {
  // Aberto por padrão na primeira visita, pode ser recolhido
  const [isExpanded, setIsExpanded] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('rs_welcome_drawer_seen') !== 'true';
    }
    return true;
  });

  const handleClose = () => {
    setIsExpanded(false);
    if (typeof window !== 'undefined') {
      localStorage.setItem('rs_welcome_drawer_seen', 'true');
    }
  };

  const handleToggle = () => {
    setIsExpanded(prev => !prev);
  };

  return (
    <div className="w-full transition-all duration-300">
      {/* Estado Recolhido: Pílula elegante e discreta de status da rede */}
      {!isExpanded ? (
        <div className="flex items-center justify-between bg-[#FDF9FD]/95 backdrop-blur-md border border-purple-200/80 rounded-full px-3.5 py-2 shadow-lg shadow-purple-950/5 text-xs text-slate-700 animate-in fade-in duration-200">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-purple-700"></span>
            </span>
            <span className="font-bold text-[#1B0E26]">Mural da comunidade</span>
            <span className="text-slate-400">&bull;</span>
            <span className="text-slate-600 font-medium">{tips.length} relatos no mapa</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={onOpenCollab}
              className="px-2.5 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold rounded-full text-[11px] transition flex items-center gap-1"
              title="Avisar a comunidade"
            >
              <PlusCircle className="w-3 h-3 text-emerald-600" />
              <span>Colaborar</span>
            </button>
            <button
              onClick={handleToggle}
              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-full text-[11px] transition"
            >
              Sobre a Rede
            </button>
          </div>
        </div>
      ) : (
        /* Estado Expandido: Apresentação Acolhedora & Propósito Comunitário */
        <div className="bg-white/98 backdrop-blur-xl border border-slate-200 rounded-3xl p-4 sm:p-5 shadow-2xl shadow-slate-900/15 text-slate-800 space-y-4 animate-in slide-in-from-top-3 duration-300">
          {/* Header do Drawer */}
          <div className="flex items-start justify-between border-b border-slate-100 pb-3">
            <div className="space-y-1">
              <div className="inline-flex items-center gap-1.5 bg-teal-50 text-teal-900 border border-teal-200/70 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-600"></span>
                </span>
                <span>Rede de Apoio entre Mulheres</span>
              </div>
              <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight">
                Uma ajuda a outra no caminho de volta
              </h2>
              <p className="text-xs text-slate-600 leading-relaxed">
                Veja relatos recentes de quem passou pela rua antes de você, sem expor ninguém. A falta de relatos não garante que um trecho seja seguro.
              </p>
            </div>

            <button
              onClick={handleClose}
              className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition shrink-0 ml-2"
              title="Recolher apresentação"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          {/* 3 Pilares de Amparo */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-2.5 flex flex-col items-center">
              <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center mb-1.5">
                <Lightbulb className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-900 leading-tight">Relatos recentes</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Quando disponíveis</span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-2.5 flex flex-col items-center">
              <div className="w-7 h-7 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-1.5">
                <Store className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-900 leading-tight">Pontos cadastrados</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Confirme o horário no local</span>
            </div>

            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-2.5 flex flex-col items-center">
              <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-1.5">
                <HeartHandshake className="w-4 h-4" />
              </div>
              <span className="text-[11px] font-bold text-slate-900 leading-tight">Alertas comunitários</span>
              <span className="text-[10px] text-slate-500 mt-0.5">Enviados pelas usuárias</span>
            </div>
          </div>

          {/* Ticker / Recados Recentes da Comunidade */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
              <div className="flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-brand-600" />
                <span>Atividade recente na rede</span>
              </div>
              <span className="text-[10px] text-slate-400 font-normal">{tips.length} relato(s)</span>
            </div>

            {tips.length === 0 && <p className="rounded-xl bg-white p-2 text-[11px] text-slate-500">Ainda não há relatos da comunidade.</p>}
            {tips.slice(0, 2).map((tip) => (
              <div key={tip.id} className="text-xs bg-white border border-slate-100 rounded-xl p-2 flex items-start gap-2 shadow-xs">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900 text-[11px] truncate">{tip.authorName}</span>
                    <span className="text-[9px] text-slate-400">&bull; {tip.streetName}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 line-clamp-1 mt-0.5 font-medium">
                    {tip.message}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Botões de Ação */}
          <div className="flex items-center gap-2 pt-1">
            <button
              onClick={() => {
                handleClose();
                onStartRoute();
              }}
              className="flex-1 bg-slate-900 hover:bg-slate-800 text-white font-bold py-2.5 px-3.5 rounded-full text-xs shadow-md active:scale-95 transition flex items-center justify-center gap-1.5"
            >
              <span>Explorar Rota Segura</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                handleClose();
                onOpenCollab();
              }}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-3.5 rounded-full text-xs shadow-md active:scale-95 transition flex items-center gap-1.5"
              title="Deixar um aviso de segurança"
            >
              <HeartHandshake className="w-3.5 h-3.5" />
              <span>Colaborar</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
