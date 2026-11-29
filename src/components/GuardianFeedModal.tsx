import { useState } from 'react';
import { X, MessageSquareHeart, Heart, Sparkles, Plus } from 'lucide-react';
import type { GuardianTip } from '../types';

interface GuardianFeedModalProps {
  isOpen: boolean;
  onClose: () => void;
  tips: GuardianTip[];
  onOpenReviewModal: () => void;
  onThankTip: (tipId: string) => void;
}

export const GuardianFeedModal: React.FC<GuardianFeedModalProps> = ({
  isOpen,
  onClose,
  tips,
  onOpenReviewModal,
  onThankTip
}) => {
  const [thankedIds, setThankedIds] = useState<string[]>([]);

  if (!isOpen) return null;

  const handleThank = (tipId: string) => {
    if (!thankedIds.includes(tipId)) {
      setThankedIds(prev => [...prev, tipId]);
      onThankTip(tipId);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-5 shadow-2xl relative max-h-[85vh] flex flex-col">
        {/* Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-800">
          <div className="w-10 h-10 rounded-xl bg-brand-500/20 text-brand-400 flex items-center justify-center">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-white">Mural da Rede de Mulheres</h3>
            <p className="text-xs text-slate-400">Dicas reais de quem passou por aqui recentemente</p>
          </div>
        </div>

        {/* Lista de Recados com Rolagem */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
          {tips.map((tip) => {
            const hasThanked = thankedIds.includes(tip.id);
            return (
              <div
                key={tip.id}
                className={`p-3.5 rounded-2xl border transition ${
                  tip.isUrgent
                    ? 'bg-red-950/30 border-red-500/40'
                    : 'bg-slate-950/80 border-slate-800/80'
                }`}
              >
                {/* Linha da Autora */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white text-xs font-bold">
                      {tip.authorName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white leading-tight">{tip.authorName}</p>
                      <span className="text-[10px] text-amber-300 font-semibold">{tip.authorLevel}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400">{tip.createdAt}</span>
                </div>

                {/* Localização do Trecho */}
                <p className="text-[11px] font-semibold text-brand-300 mt-2">
                  📍 {tip.streetName}
                </p>

                {/* Tags Situacionais */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {tip.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-slate-800/90 text-slate-200 px-2 py-0.5 rounded-md border border-slate-700/60 font-medium"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {/* Mensagem da Mulher */}
                <p className="text-xs text-slate-200 mt-2 leading-relaxed bg-slate-900/60 p-2.5 rounded-xl border border-slate-800/50">
                  "{tip.message}"
                </p>

                {/* Rodapé do Card com Agradecimento */}
                <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-slate-800/60">
                  <span className="text-[10px] text-slate-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Ajudou outras mulheres
                  </span>

                  <button
                    onClick={() => handleThank(tip.id)}
                    className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg transition active:scale-95 ${
                      hasThanked
                        ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/40'
                        : 'bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${hasThanked ? 'fill-current text-rose-400' : ''}`} />
                    <span>{hasThanked ? 'Agradeceu!' : 'Agradecer'}</span>
                    <span className="opacity-75">({tip.thanksCount + (hasThanked ? 1 : 0)})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Botão Fixo na Base: Deixar meu recado */}
        <div className="pt-3 border-t border-slate-800">
          <button
            onClick={() => {
              onClose();
              onOpenReviewModal();
            }}
            className="w-full bg-brand-600 hover:bg-brand-500 text-white font-extrabold py-3 rounded-2xl shadow-lg shadow-brand-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Deixar Minha Dica sobre este Trajeto</span>
          </button>
        </div>
      </div>
    </div>
  );
};
