import { useState, useEffect } from 'react';
import { X, Send, HeartHandshake, CheckCircle2, ShieldAlert, MapPin } from 'lucide-react';
import type { SafetyReviewInput, AlertType, Coordinates } from '../types';

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  streetName: string;
  reportCoords?: Coordinates;
  onSubmitReview: (review: SafetyReviewInput) => Promise<void>;
}

const AVAILABLE_TAGS = [
  'Poste sem Luz',
  'Comércio 24h Aberto',
  'Calçada da Esquerda Mais Iluminada',
  'Portaria com Vigia',
  'Rua Bem Movimentada',
  'Atenção com Trecho Deserto'
];

export const ReviewModal: React.FC<ReviewModalProps> = ({
  isOpen,
  onClose,
  streetName,
  reportCoords,
  onSubmitReview
}) => {
  const [editableStreet, setEditableStreet] = useState(streetName);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [message, setMessage] = useState('');
  const [feltSafe, setFeltSafe] = useState<boolean | null>(null);
  const [isUrgent, setIsUrgent] = useState(false);
  const [alertType, setAlertType] = useState<AlertType>('poor_lighting');
  const [isSuccess, setIsSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    setEditableStreet(streetName);
    if (isOpen) {
      setSelectedTags([]);
      setMessage('');
      setFeltSafe(null);
      setIsUrgent(false);
      setSubmitError(null);
    }
  }, [streetName, isOpen]);

  if (!isOpen) return null;

  const toggleTag = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportCoords) { setSubmitError('Selecione o ponto no mapa ou permita o GPS antes de enviar.'); return; }
    if (feltSafe === null) { setSubmitError('Escolha “Sim” ou “Não” para registrar sua experiência.'); return; }
    setIsSubmitting(true);
    setSubmitError(null);
    try {
      await onSubmitReview({ streetName: editableStreet.trim(), coords: reportCoords, tags: selectedTags, message: message.trim(), feltSafe, alertType: isUrgent ? alertType : undefined });
      setIsSuccess(true);
      setTimeout(() => { setIsSuccess(false); setSelectedTags([]); setMessage(''); onClose(); }, 2200);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível publicar o relato.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="review-modal-title" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative text-slate-800">
        <button
          onClick={onClose}
          aria-label="Fechar formulário de relato"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {isSuccess ? (
          <div className="text-center py-6 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 bg-teal-50 text-teal-700 rounded-full flex items-center justify-center mx-auto ring-8 ring-teal-50/50">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-extrabold text-[#041B2D]">Obrigada por cuidar da rede!</h3>
              <p className="text-xs text-slate-600 max-w-xs mx-auto leading-relaxed mt-1">
                Seu relato já está no mural de forma anônima. Ele ajuda outras mulheres a avaliarem este trecho, sem substituir os serviços de emergência.
              </p>
            </div>
            {/* Ciclo de vida do relato (fecha o ciclo da contribuição) */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3 text-left max-w-xs mx-auto space-y-2 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#041B2D]">Status do relato</span>
                <span className="bg-teal-100 text-teal-900 font-bold px-2 py-0.5 rounded-full">Recebido</span>
              </div>
              <p className="text-slate-600 leading-snug">
                • <strong>Visível no mural</strong> imediatamente para a comunidade.
              </p>
              <p className="text-slate-600 leading-snug">
                • <strong>Validade:</strong> relatos recentes têm mais peso no mapa; os antigos perdem relevância automaticamente.
              </p>
              <p className="text-slate-600 leading-snug">
                • <strong>Moderação:</strong> qualquer usuária pode sinalizar o item para revisão manual da equipe.
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {submitError && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">{submitError}</div>}
            {/* Header com propósito de cuidado mútuo */}
            <div>
              <div className="flex items-center gap-2.5">
                <span className="p-2 bg-teal-50 text-teal-700 rounded-2xl">
                  <HeartHandshake className="w-5 h-5" />
                </span>
                <div>
                  <h3 id="review-modal-title" className="font-extrabold text-base text-[#041B2D]">Avisar sobre este Trecho</h3>
                  <p className="text-xs text-slate-500 font-medium">Seu relato será gravado no mural compartilhado</p>
                </div>
              </div>
              <div className="mt-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200 space-y-1">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-teal-800">
                  <MapPin className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>
                    {reportCoords
                      ? `Localização capturada (${reportCoords.lat.toFixed(4)}, ${reportCoords.lng.toFixed(4)})`
                      : 'Localização do trajeto'}
                  </span>
                </div>
                <input
                  type="text"
                  value={editableStreet}
                  onChange={(e) => setEditableStreet(e.target.value)}
                  placeholder="Nome da rua, esquina ou ponto de referência..."
                  className="w-full bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-[#041B2D] outline-none focus:border-teal-600"
                />
              </div>
            </div>

            {/* 1. Tags Rápidas Situacionais em Pílulas Arredondadas */}
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1.5 block">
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
                      className={`text-xs py-1.5 px-3 rounded-full border transition font-semibold ${
                        isSelected
                          ? 'bg-[#041B2D] border-[#041B2D] text-white shadow-sm'
                          : 'bg-slate-100 border-slate-200 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Campo de Recado Direto */}
            <div>
              <label className="text-xs font-bold text-slate-700 mb-1.5 block">
                Deixe uma dica prática para quem passar por aqui:
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Ex: Meninas, desçam pela calçada da esquerda! O segurança da agência bancária tá na porta até 00h e a iluminação tá ótima..."
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-800 placeholder:text-slate-400 outline-none focus:border-brand-500 focus:bg-white transition resize-none font-medium"
              />
            </div>

            {/* 3. Sensação de Segurança */}
            <div className="flex items-center justify-between bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
              <span className="text-xs text-slate-700 font-bold">Como você se sentiu neste trecho? (obrigatório)</span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFeltSafe(true)}
                  aria-pressed={feltSafe === true}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold transition ${
                    feltSafe === true
                      ? 'bg-emerald-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Sim
                </button>
                <button
                  type="button"
                  onClick={() => setFeltSafe(false)}
                  aria-pressed={feltSafe === false}
                  className={`px-3.5 py-1 rounded-full text-xs font-bold transition ${
                    feltSafe === false
                      ? 'bg-rose-600 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  Não
                </button>
              </div>
            </div>

            {/* 4. Marcar como Alerta Urgente */}
            <div>
              <label className="flex items-center gap-2 text-xs text-amber-700 cursor-pointer font-bold">
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                />
                <span className="flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
                  Alerta urgente: há perigo imediato neste local agora
                </span>
              </label>

              {isUrgent && (
                <div className="mt-2 p-2 bg-amber-50 rounded-2xl border border-amber-200">
                  <select
                    value={alertType}
                    onChange={(e) => setAlertType(e.target.value as AlertType)}
                    className="w-full bg-white border border-amber-300 rounded-xl text-xs text-slate-800 p-2 outline-none font-semibold"
                  >
                    <option value="harassment">Relato de assédio / importunação</option>
                    <option value="followed">Suspeita de perseguição</option>
                    <option value="poor_lighting">Postes apagados / Breu total</option>
                    <option value="deserted">Travessa totalmente deserta</option>
                  </select>
                </div>
              )}
            </div>

            {/* Botão de Envio em Pílula Completa */}
            <button
              type="submit"
              className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3.5 rounded-full shadow-md active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{isSubmitting ? 'Salvando no Supabase…' : 'Publicar Relato'}</span>
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
