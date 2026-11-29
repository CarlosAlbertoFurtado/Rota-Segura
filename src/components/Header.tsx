import { Shield, PhoneCall, Sparkles, ShieldCheck } from 'lucide-react';
import type { GuardianStats } from '../types';

interface HeaderProps {
  stats: GuardianStats;
  onOpenGuardianModal: () => void;
  onOpenSOSModal: () => void;
  onOpenWelcomeModal?: () => void;
  onOpenSecurityModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  stats,
  onOpenGuardianModal,
  onOpenSOSModal,
  onOpenWelcomeModal,
  onOpenSecurityModal
}) => {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 px-4 py-2.5 flex items-center justify-between shadow-sm">
      {/* Brand Minimalista e Limpo */}
      <div className="flex items-center gap-2.5 cursor-pointer" onClick={onOpenGuardianModal} role="button">
        <div className="w-8 h-8 rounded-full bg-brand-600 flex items-center justify-center text-white shadow-md shadow-brand-500/25">
          <Shield className="w-4 h-4" />
        </div>
        <div>
          <h1 className="font-extrabold text-sm tracking-tight text-slate-900 leading-tight">
            Rota<span className="text-brand-600">Segura</span>
          </h1>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            Rede Ativa • {stats.womenHelped} protegidas
          </span>
        </div>
      </div>

      {/* Ações Rápidas em Pílula Arredondada */}
      <div className="flex items-center gap-1.5">
        {/* Monitor de Segurança Anti-Ataques */}
        {onOpenSecurityModal && (
          <button
            onClick={onOpenSecurityModal}
            className="p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-emerald-600 border border-slate-200/80 transition active:scale-95 shadow-sm"
            title="Defesa Ativa & Monitor de Ataques"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          </button>
        )}

        {/* Pitch / Como Funciona */}
        {onOpenWelcomeModal && (
          <button
            onClick={onOpenWelcomeModal}
            className="flex items-center gap-1.5 bg-violet-50 hover:bg-violet-100 text-violet-700 px-3 py-1.5 rounded-full text-xs font-bold border border-violet-200 transition active:scale-95 shadow-sm"
            title="Conhecer o propósito e os 3 pilares do Rota Segura"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span className="hidden sm:inline">Sobre</span>
          </button>
        )}

        {/* Atalho Direto 190 Polícia */}
        <a
          href="tel:190"
          className="flex items-center gap-1 bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 px-3 py-1.5 rounded-full text-xs font-extrabold transition active:scale-95 shadow-sm"
          title="Ligar diretamente para a Polícia Militar (190)"
        >
          <PhoneCall className="w-3 h-3 text-red-500" />
          <span>190</span>
        </a>

        {/* Central SOS Completa */}
        <button
          onClick={onOpenSOSModal}
          className="flex items-center gap-1.5 bg-red-600 hover:bg-red-500 text-white px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-md shadow-red-500/25 active:scale-95 transition"
        >
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>SOS</span>
        </button>
      </div>
    </header>
  );
};
