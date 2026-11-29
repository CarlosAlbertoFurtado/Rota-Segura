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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative max-h-[85vh] flex flex-col text-slate-800">
        {/* Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-2xl bg-violet-100 text-brand-600 flex items-center justify-center ring-4 ring-violet-50">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">Mural da Rede de Mulheres</h3>
            <p className="text-xs text-slate-500 font-medium">Dicas reais de quem passou por aqui recentemente</p>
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
                    ? 'bg-rose-50/80 border-rose-200'
                    : 'bg-slate-50/90 border-slate-200/80'
                }`}
              >
                {/* Linha da Autora */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-bold shadow-xs">
                      {tip.authorName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-slate-900 leading-tight">{tip.authorName}</p>
                      <span className="text-[10px] text-brand-600 font-bold">{tip.authorLevel}</span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">{tip.createdAt}</span>
                </div>

                {/* Localização do Trecho */}
                <p className="text-[11px] font-bold text-slate-800 mt-2">
                  📍 {tip.streetName}
                </p>

                {/* Tags Situacionais */}
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {tip.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] bg-white text-slate-700 px-2.5 py-0.5 rounded-full border border-slate-200 font-semibold shadow-xs"
                    >
                      {t}
                    </span>
                  ))}
                </div>

                {/* Mensagem da Mulher */}
                <p className="text-xs text-slate-700 mt-2 leading-relaxed bg-white p-2.5 rounded-xl border border-slate-200/70 font-medium">
                  "{tip.message}"
                </p>

                {/* Rodapé do Card com Agradecimento */}
                <div className="flex items-center justify-between pt-2.5 mt-1 border-t border-slate-200/60">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-amber-500" />
                    Ajudou outras mulheres
                  </span>

                  <button
                    onClick={() => handleThank(tip.id)}
                    className={`flex items-center gap-1.5 text-xs px-3 py-1 rounded-full transition active:scale-95 font-bold ${
                      hasThanked
                        ? 'bg-rose-100 text-rose-700 border border-rose-300'
                        : 'bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 shadow-xs'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${hasThanked ? 'fill-current text-rose-600' : 'text-slate-400'}`} />
                    <span>{hasThanked ? 'Agradeceu!' : 'Agradecer'}</span>
                    <span className="opacity-75">({tip.thanksCount + (hasThanked ? 1 : 0)})</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Botão Fixo na Base: Deixar meu recado em Pílula Completa */}
        <div className="pt-3 border-t border-slate-100">
          <button
            onClick={() => {
              onClose();
              onOpenReviewModal();
            }}
            className="w-full bg-brand-600 hover:bg-brand-500 text-white font-extrabold py-3.5 rounded-full shadow-lg shadow-brand-500/25 active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Deixar Minha Dica sobre este Trajeto</span>
          </button>
        </div>
      </div>
    </div>
  );
};
