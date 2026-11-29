import { useState } from 'react';
import { X, Sparkles, HeartHandshake, CheckCircle2, ShieldAlert } from 'lucide-react';
import type { SafetyReviewInput, AlertType } from '../types';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  streetName: string;
  onSubmitReview: (review: SafetyReviewInput) => void;
}

const AVAILABLE_TAGS = [
  '🏢 Portaria com Vigia',
  '💡 Calçada Esquerda Melhor',
  '☕ Comércio Aberto',
  '⚠️ Ponto no Breu',
  '👥 Grupinhos Encarando',
  '🚶‍♀️ Rua Deserta após 22h'
];

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  streetName,
  onSubmitReview
}) => {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [feltSafe, setFeltSafe] = useState(true);
  const [isUrgent, setIsUrgent] = useState(false);
  const [alertType, setAlertType] = useState<AlertType>('poor_lighting');
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitReview({
      streetName: streetName || 'Rua na sua rota',
      coords: { lat: -23.5583, lng: -46.6601 },
      tags: selectedTags,
      message: message.trim(),
      feltSafe,
      alertType: isUrgent ? alertType : undefined
    });

    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      setSelectedTags([]);
      setMessage('');
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-5 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-5 h-5" />
        </button>

        {isSuccess ? (
          <div className="text-center py-8 space-y-3 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto ring-8 ring-emerald-500/10">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h3 className="text-xl font-extrabold text-white">Seu recado foi publicado!</h3>
            <p className="text-xs text-slate-300 max-w-xs mx-auto leading-relaxed">
              Mulheres que pesquisarem esse caminho hoje vão ler sua dica e saber exatamente por qual calçada passar.
            </p>
            <div className="inline-flex items-center gap-1.5 bg-amber-400/10 text-amber-300 px-3 py-1.5 rounded-full text-xs font-bold border border-amber-400/30">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>+20 Pontos de Guardiã conquistados</span>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Header com propósito de cuidado mútuo */}
            <div>
              <div className="flex items-center gap-2">
                <span className="p-1.5 bg-brand-500/20 text-brand-300 rounded-xl">
                  <HeartHandshake className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-extrabold text-base text-white">Deixar Recado de Guardiã</h3>
                  <p className="text-xs text-slate-400">Proteja a próxima mulher que for passar por aqui</p>
                </div>
              </div>
              <p className="text-xs font-semibold text-brand-300 mt-2 bg-slate-950/70 p-2 rounded-xl border border-slate-800 truncate">
                📍 {streetName || 'Trecho recente da sua caminhada'}
              </p>
            </div>

            {/* 1. Tags Rápidas Situacionais */}
            <div>
              <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                O que você notou neste trecho? (toque para marcar)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {AVAILABLE_TAGS.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`text-xs py-1.5 px-2.5 rounded-xl border transition ${
                        isSelected
                          ? 'bg-brand-600 border-brand-400 text-white font-bold shadow-sm'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Campo de Recado Direto (A dica de ouro) */}
            <div>
              <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                Deixe uma dica prática para quem passar por aqui:
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ex: Meninas, desçam pela calçada da esquerda! O segurança da agência bancária tá na porta até 00h e a iluminação tá ótima..."
                className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3 text-xs text-white placeholder:text-slate-500 outline-none focus:border-brand-500 transition resize-none"
              />
            </div>

            {/* 3. Sensação de Segurança */}
            <div className="flex items-center justify-between bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
              <span className="text-xs text-slate-300 font-medium">Você se sentiu segura no geral?</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFeltSafe(true)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    feltSafe
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setFeltSafe(false)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition ${
                    !feltSafe
                      ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Não
                </button>
              </div>
            </div>

            {/* 4. Marcar como Alerta Urgente */}
            <div>
              <label className="flex items-center gap-2 text-xs text-amber-300 cursor-pointer font-semibold">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="rounded bg-slate-950 border-slate-700 text-brand-600 focus:ring-brand-500"
                />
                <span className="flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  Alerta urgente: há perigo imediato neste local agora
                </span>
              </label>

              {isUrgent && (
                <div className="mt-2 p-2 bg-slate-950 rounded-xl border border-amber-500/30">
                  <select
                    value={alertType}
                    onChange={(e) => setAlertType(e.target.value as AlertType)}
                    className="w-full bg-slate-900 border border-slate-700 rounded-lg text-xs text-white p-2 outline-none"
                  >
                    <option value="harassment">⚠️ Relato de assédio / importunação</option>
                    <option value="followed">👀 Suspeita de perseguição</option>
                    <option value="poor_lighting">💡 Postes apagados / Breu total</option>
                    <option value="deserted">🌑 Travessa totalmente deserta</option>
                  </select>
                </div>
              )}
            </div>

            {/* Botão de Envio */}
            <button
              type="submit"
              className="w-full bg-brand-600 hover:bg-brand-500 text-white font-extrabold py-3.5 rounded-2xl shadow-lg shadow-brand-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-sm"
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>Publicar Dica para as Mulheres (+20 pts)</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
