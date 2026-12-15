import { useState } from 'react';
import { X, MessageSquareHeart, Heart, Users, Plus, Flag, ShieldCheck, ChevronDown, ChevronUp } from 'lucide-react';
import type { GuardianTip } from '../types';
import type { CommunityReportReason } from '../services/supabaseService';

interface GuardianFeedModalProps {
  isOpen: boolean;
  onClose: () => void;
  tips: GuardianTip[];
  onOpenReviewModal: () => void;
  onThankTip: (tipId: string) => Promise<void>;
  onReportTip: (tipId: string, reason: CommunityReportReason) => Promise<boolean>;
}

export const GuardianFeedModal: React.FC<GuardianFeedModalProps> = ({
  isOpen,
  onClose,
  tips,
  onOpenReviewModal,
  onThankTip,
  onReportTip
}) => {
  const [thankedIds, setThankedIds] = useState<string[]>([]);
  const [reportedIds, setReportedIds] = useState<string[]>([]);
  const [reportReasons, setReportReasons] = useState<Record<string, CommunityReportReason | ''>>({});
  const [reportMessage, setReportMessage] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'urgent' | 'safe'>('all');
  const [showRules, setShowRules] = useState(false);
  const [statusVotes, setStatusVotes] = useState<Record<string, 'still_same' | 'normalized'>>({});

  if (!isOpen) return null;

  const filteredTips = tips.filter((tip) => {
    if (filter === 'urgent') return Boolean(tip.isUrgent);
    if (filter === 'safe') return tip.feltSafe === true;
    return true;
  });

  const handleThank = async (tipId: string) => {
    if (!thankedIds.includes(tipId)) {
      try {
        await onThankTip(tipId);
        setThankedIds(prev => [...prev, tipId]);
      } catch {
        // A operação permanece disponível para uma nova tentativa.
      }
    }
  };

  const handleReport = async (tipId: string) => {
    const reason = reportReasons[tipId];
    if (!reason) return;
    try {
      const wasCreated = await onReportTip(tipId, reason);
      setReportedIds(prev => prev.includes(tipId) ? prev : [...prev, tipId]);
      setReportMessage(wasCreated
        ? 'Sinalizado para revisão manual. O relato pode continuar visível até ser revisado.'
        : 'Você já havia sinalizado este relato. Ele aguarda revisão manual.');
    } catch (error) {
      setReportMessage(error instanceof Error ? error.message : 'Não foi possível enviar a denúncia.');
    }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="guardian-feed-title" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative max-h-[85vh] flex flex-col text-slate-800">
        {/* Fechar */}
        <button
          onClick={onClose}
          aria-label="Fechar mural da comunidade"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-2.5 pb-3 border-b border-purple-100">
          <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-800 flex items-center justify-center ring-4 ring-purple-50/70">
            <MessageSquareHeart className="w-5 h-5" />
          </div>
          <div>
            <h3 id="guardian-feed-title" className="font-extrabold text-base text-[#1B0E26]">Mural da Rede de Mulheres</h3>
            <p className="text-xs text-slate-500 font-medium">Relatos anônimos da comunidade • Não substitui o 190/180</p>
          </div>
        </div>

        {/* Regras e Transparência da Moderação (Retrátil) */}
        <div className="mt-2.5 rounded-2xl border border-purple-100 bg-purple-50/40 overflow-hidden">
          <button
            type="button"
            onClick={() => setShowRules((prev) => !prev)}
            className="w-full px-3 py-2 flex items-center justify-between text-[11px] font-bold text-[#1B0E26] hover:bg-purple-50/80 transition"
          >
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-purple-700" />
              Regras e moderação da rede
            </span>
            {showRules ? <ChevronUp className="w-3.5 h-3.5 text-slate-500" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-500" />}
          </button>
          {showRules && (
            <div className="px-3 pb-3 pt-1 text-[11px] text-slate-600 space-y-1.5 border-t border-slate-200/60 leading-snug">
              <p><strong className="text-[#041B2D]">Pode publicar:</strong> iluminação, movimento, comércio aberto, portaria com vigia e trechos desertos.</p>
              <p><strong className="text-[#041B2D]">Não pode:</strong> nomes pessoais, placas, fotos de pessoas ou acusações públicas.</p>
              <p><strong className="text-[#041B2D]">Revisão:</strong> denúncias vão para análise manual; relatos antigos perdem peso automaticamente.</p>
              <p className="text-amber-800 font-medium">Ausência de relatos não significa que a rua seja segura — apenas que ninguém avaliou recentemente.</p>
            </div>
          )}
        </div>

        {/* Filtros de Precisão */}
        <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-2xl mt-3">
          {[
            { id: 'all' as const, label: `Todos (${tips.length})` },
            { id: 'urgent' as const, label: `Alertas (${tips.filter(t => t.isUrgent).length})` },
            { id: 'safe' as const, label: `Experiência positiva (${tips.filter(t => t.feltSafe === true).length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`py-1.5 rounded-xl text-[11px] font-bold transition ${
                filter === tab.id
                  ? 'bg-white text-[#041B2D] shadow-xs'
                  : 'text-slate-600 hover:text-[#041B2D]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Lista de Recados com Rolagem */}
        <div className="flex-1 overflow-y-auto py-3 space-y-3 pr-1">
          {reportMessage && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">{reportMessage}</p>}
          {filteredTips.length === 0 && <p className="py-8 text-center text-xs text-slate-500">Ainda não há relatos publicados nesta categoria.</p>}
          {filteredTips.map((tip) => {
            const hasThanked = thankedIds.includes(tip.id);
            return (
              <div
                key={tip.id}
                className={`p-3.5 rounded-2xl border transition ${
                  tip.isUrgent || tip.feltSafe === false
                    ? 'bg-rose-50/80 border-rose-200'
                    : 'bg-slate-50/90 border-slate-200/80'
                }`}
              >
                {/* Linha da Autora */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-[#041B2D] flex items-center justify-center text-teal-300 text-xs font-bold shadow-xs">
                      {tip.authorName.charAt(0)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-[#041B2D] leading-tight">Mulher da rede</p>
                      <span className={`text-[10px] font-bold ${
                        reportedIds.includes(tip.id)
                          ? 'text-amber-700'
                          : tip.isUrgent
                          ? 'text-rose-700'
                          : 'text-teal-700'
                      }`}>
                        {reportedIds.includes(tip.id)
                          ? 'Em revisão pela equipe'
                          : tip.isUrgent
                          ? 'Pediu atenção aqui'
                          : 'Passou por aqui'}
                      </span>
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">{Number.isNaN(Date.parse(tip.createdAt)) ? tip.createdAt : new Date(tip.createdAt).toLocaleString('pt-BR')}</span>
                </div>

                {/* Localização do Trecho */}
                <p className="text-[11px] font-bold text-slate-800 mt-2">
                  {tip.streetName}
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

                {/* Validação rápida para alertas e trechos de atenção */}
                {(tip.isUrgent || tip.feltSafe === false) && (
                  <div className="flex flex-wrap items-center justify-between gap-2 mt-2 bg-white/80 border border-rose-200/70 rounded-xl px-2.5 py-1.5">
                    <span className="text-[10px] font-semibold text-rose-900">
                      {statusVotes[tip.id] === 'still_same'
                        ? 'Confirmado: continua assim'
                        : statusVotes[tip.id] === 'normalized'
                        ? 'Marcado como normalizado'
                        : 'Passou por aqui agora?'}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setStatusVotes((prev) => ({ ...prev, [tip.id]: 'still_same' }))}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition ${
                          statusVotes[tip.id] === 'still_same'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : 'bg-white text-rose-800 border-rose-200 hover:bg-rose-50'
                        }`}
                      >
                        Ainda está assim
                      </button>
                      <button
                        type="button"
                        onClick={() => setStatusVotes((prev) => ({ ...prev, [tip.id]: 'normalized' }))}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border transition ${
                          statusVotes[tip.id] === 'normalized'
                            ? 'bg-teal-700 text-white border-teal-700'
                            : 'bg-white text-teal-800 border-teal-200 hover:bg-teal-50'
                        }`}
                      >
                        Já normalizou
                      </button>
                    </div>
                  </div>
                )}

                {/* Rodapé do Card com Agradecimento */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 mt-1 border-t border-slate-200/60">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Users className="w-3 h-3 text-slate-400" />
                    Experiência pessoal • não oficial
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                  <button
                    onClick={() => handleThank(tip.id)}
                    aria-label={`Agradecer relato, ${tip.thanksCount} agradecimentos`}
                    className={`flex min-h-11 items-center gap-1.5 text-xs px-3 py-1 rounded-full transition active:scale-95 font-bold ${
                      hasThanked
                        ? 'bg-rose-100 text-rose-700 border border-rose-300'
                        : 'bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 shadow-xs'
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${hasThanked ? 'fill-current text-rose-600' : 'text-slate-400'}`} />
                    <span>{hasThanked ? 'Obrigada!' : 'Obrigada'}</span>
                    <span className="opacity-75">({tip.thanksCount})</span>
                  </button>
                  <select aria-label="Motivo da denúncia" value={reportReasons[tip.id] || ''} disabled={reportedIds.includes(tip.id)} onChange={(event) => setReportReasons(prev => ({ ...prev, [tip.id]: event.target.value as CommunityReportReason | '' }))} className="min-h-11 max-w-32 rounded-full border border-slate-200 bg-white px-2 text-[11px] text-slate-700">
                    <option value="">Denunciar…</option>
                    <option value="false_information">Informação falsa</option>
                    <option value="personal_information">Dado pessoal</option>
                    <option value="abuse">Abuso</option>
                    <option value="outdated">Desatualizado</option>
                    <option value="other">Outro</option>
                  </select>
                  <button type="button" disabled={!reportReasons[tip.id] || reportedIds.includes(tip.id)} onClick={() => void handleReport(tip.id)} className="inline-flex min-h-11 items-center gap-1 rounded-full border border-slate-200 px-3 text-[11px] font-bold text-slate-700 disabled:opacity-40">
                    <Flag className="h-3.5 w-3.5"/>{reportedIds.includes(tip.id) ? 'Sinalizado' : 'Enviar'}
                  </button>
                  </div>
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
            className="w-full bg-[#041B2D] hover:bg-teal-800 text-white font-extrabold py-3.5 rounded-full shadow-lg active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs"
          >
            <Plus className="w-4 h-4 text-teal-300" />
            <span>Avisar sobre este Trajeto</span>
          </button>
        </div>
      </div>
    </div>
  );
};
