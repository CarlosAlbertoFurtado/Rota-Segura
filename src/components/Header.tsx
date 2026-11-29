import { Shield, PhoneCall, PhoneForwarded, Sparkles, ShieldCheck } from 'lucide-react';
import type { GuardianStats } from '../types';

interface HeaderProps {
  stats: GuardianStats;
  onOpenGuardianModal: () => void;
  onOpenSOSModal: () => void;
  onOpenFakeCallModal: () => void;
  onOpenWelcomeModal?: () => void;
  onOpenSecurityModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  stats,
  onOpenGuardianModal,
  onOpenSOSModal,
  onOpenFakeCallModal,
  onOpenWelcomeModal,
  onOpenSecurityModal
}) => {
  return (
    <header className="bg-slate-950/80 backdrop-blur-lg border-b border-slate-900 sticky top-0 z-40 px-4 py-2.5 flex items-center justify-between">
      {/* Brand Minimalista */}
      <div className="flex items-center gap-2 cursor-pointer" onClick={onOpenGuardianModal} role="button">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-600/30">
          <Shield className="w-4 h-4" />
        </div>
        <div>
          <h1 className="font-bold text-sm tracking-tight text-white leading-tight">
            Rota<span className="text-brand-400">Segura</span>
          </h1>
          <span className="text-[10px] text-emerald-400 font-medium">
            Rede Ativa • {stats.womenHelped} protegidas
          </span>
        </div>
      </div>

      {/* Ações Rápidas em Pílula */}
      <div className="flex items-center gap-1.5">
        {/* Monitor de Segurança Anti-Ataques */}
        {onOpenSecurityModal && (
          <button
            onClick={onOpenSecurityModal}
            className="p-1.5 rounded-full bg-slate-900 text-slate-400 hover:text-emerald-400 border border-slate-800 transition active:scale-95"
            title="Defesa Ativa & Monitor de Ataques"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          </button>
        )}

        {/* Pitch / Como Funciona */}
        {onOpenWelcomeModal && (
          <button
            onClick={onOpenWelcomeModal}
            className="flex items-center gap-1 bg-brand-950/80 hover:bg-brand-900 text-brand-300 px-2.5 py-1.5 rounded-full text-xs font-semibold border border-brand-700/50 transition active:scale-95"
            title="Conhecer o propósito e os 3 pilares do Rota Segura"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Sobre</span>
          </button>
        )}

        {/* Falsa Chamada (Disfarce) */}
        <button
          onClick={onOpenFakeCallModal}
          className="flex items-center gap-1 bg-slate-800/80 hover:bg-slate-700 text-slate-200 px-2.5 py-1.5 rounded-full text-xs font-medium border border-slate-700/60 transition active:scale-95"
          title="Simular chamada de voz para disfarçar na rua"
        >
          <PhoneForwarded className="w-3.5 h-3.5 text-brand-400" />
          <span className="hidden sm:inline">Disfarce</span>
        </button>

        {/* SOS */}
        <button
          onClick={onOpenSOSModal}
          className="flex items-center gap-1 bg-red-600 hover:bg-red-500 text-white px-3 py-1.5 rounded-full text-xs font-bold shadow-md shadow-red-600/30 active:scale-95 transition"
        >
          <PhoneCall className="w-3 h-3" />
          <span>SOS</span>
        </button>
      </div>
    </header>
  );
};
