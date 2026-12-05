import React from 'react';
import { PhoneCall, HelpCircle, HeartHandshake } from 'lucide-react';
import type { GuardianStats } from '../types';

interface HeaderProps {
  stats: GuardianStats;
  onOpenGuardianModal: () => void;
  onOpenSOSModal: () => void;
  onOpenWelcomeModal?: () => void;
  onOpenSecurityModal?: () => void;
  onOpenFeedModal?: () => void;
  onOpenLanding?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  onOpenSOSModal,
  onOpenWelcomeModal,
  onOpenFeedModal,
  onOpenLanding
}) => {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-40 px-3.5 sm:px-4 py-2.5 flex items-center justify-between shadow-xs">
      {/* Brand com Logo Oficial */}
      <button
        type="button"
        onClick={onOpenLanding}
        className="flex items-center gap-2 text-left hover:opacity-85 transition"
        title="Voltar para a página inicial"
      >
        <img
          src="/logo.jpg"
          alt="Rota Segura"
          className="w-8 h-8 rounded-full object-cover ring-1 ring-teal-500/40 shadow-xs"
        />
        <span className="font-extrabold text-sm tracking-tight text-[#041B2D]">
          Rota<span className="text-teal-600">Segura</span>
        </span>
      </button>

      {/* Ações de Comunidade e Emergência */}
      <div className="flex items-center gap-1.5 sm:gap-2">
        {onOpenFeedModal && (
          <button
            onClick={onOpenFeedModal}
            className="flex items-center gap-1.5 bg-teal-50 hover:bg-teal-100 text-teal-900 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95"
            title="Mural de colaboração e dicas de outras mulheres"
          >
            <HeartHandshake className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden sm:inline">Comunidade</span>
            <span className="inline sm:hidden">Rede</span>
          </button>
        )}

        {onOpenWelcomeModal && (
          <button
            onClick={onOpenWelcomeModal}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
            title="Sobre o Rota Segura"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        )}

        <a
          href="tel:190"
          className="flex items-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 sm:px-3 py-1.5 rounded-full text-xs font-bold transition active:scale-95"
          title="Ligar para a Polícia Militar (190)"
        >
          <PhoneCall className="w-3 h-3 text-red-500" />
          <span>190</span>
        </a>

        <button
          onClick={onOpenSOSModal}
          className="bg-red-600 hover:bg-red-500 text-white px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-extrabold shadow-sm active:scale-95 transition"
        >
          SOS
        </button>
      </div>
    </header>
  );
};
