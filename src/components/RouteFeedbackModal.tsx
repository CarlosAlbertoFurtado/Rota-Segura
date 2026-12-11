import { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import type { RouteOption } from '../types';
import { getRouteSegmentKeys, type RouteTimeBand } from '../services/routeSignals';

interface RouteFeedbackModalProps {
  isOpen: boolean;
  route: RouteOption;
  timeBand: RouteTimeBand;
  onClose: () => void;
  onSubmit: (wouldRepeat: boolean) => Promise<void>;
  onSkip: () => void;
}

export const RouteFeedbackModal: React.FC<RouteFeedbackModalProps> = ({ isOpen, route, timeBand, onClose, onSubmit, onSkip }) => {
  const canShareRouteSegments = getRouteSegmentKeys(route).length > 0;
  const [choice, setChoice] = useState<boolean | null>(null);
  const [consent, setConsent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  if (!isOpen) return null;

  const close = () => {
    setChoice(null);
    setConsent(false);
    setError(null);
    setIsSuccess(false);
    onClose();
  };

  const submit = async () => {
    if (choice === null || !consent || !canShareRouteSegments) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit(choice);
      setIsSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Não foi possível enviar agora.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="route-feedback-title">
      <div className="relative w-full max-w-md space-y-4 rounded-3xl bg-white p-5 text-slate-800 shadow-2xl">
        <button onClick={close} aria-label="Fechar" className="absolute right-3 top-3 rounded-full bg-slate-100 p-2 text-slate-500"><X className="h-4 w-4" /></button>
        {isSuccess ? (
          <div className="space-y-3 py-5 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
            <h2 id="route-feedback-title" className="text-lg font-extrabold">Obrigada por contribuir</h2>
            <p className="text-sm text-slate-600">Sua resposta foi agregada sem armazenar seu GPS, origem, destino ou identidade.</p>
            <button onClick={close} className="w-full rounded-full bg-slate-900 py-3 text-sm font-bold text-white">Concluir</button>
          </div>
        ) : (
          <>
            <div className="pr-8">
              <p className="text-xs font-bold uppercase tracking-wide text-teal-700">Mapa coletivo · {timeBand === 'morning' ? 'manhã' : timeBand === 'afternoon' ? 'tarde' : timeBand === 'evening' ? 'noite' : 'madrugada'}</p>
              <h2 id="route-feedback-title" className="mt-1 text-lg font-extrabold">Você faria este caminho de novo sozinha?</h2>
              <p className="mt-1 text-xs text-slate-500">Rota escolhida: {route.distanceKm.toFixed(1)} km · {route.durationMinutes} min</p>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[true, false].map((value) => (
                <button key={String(value)} onClick={() => setChoice(value)} className={`rounded-2xl border px-4 py-3 text-sm font-bold ${choice === value ? value ? 'border-emerald-600 bg-emerald-50 text-emerald-800' : 'border-rose-600 bg-rose-50 text-rose-800' : 'border-slate-200 bg-slate-50 text-slate-700'}`}>
                  {value ? 'Sim, faria' : 'Não faria'}
                </button>
              ))}
            </div>
            <label className="flex gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-teal-700" />
              <span>Concordo em compartilhar esta resposta e células aproximadas (cerca de 200 m) da rota escolhida, para mostrar tendências coletivas. Não serão enviados meu GPS ao vivo, origem, destino ou identidade. O mapa só exibe trechos com pelo menos 20 respostas recentes. Posso pular.</span>
            </label>
            <p className="text-[11px] leading-relaxed text-slate-500">Esse sinal representa preferência relatada por usuárias; não comprova segurança nem substitui relatos locais. Só enviamos células aproximadas do meio da rota (as pontas são omitidas). A contagem considera 90 dias; registros antigos são apagados na próxima contribuição.</p>
            {!canShareRouteSegments && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-2 text-xs text-amber-900">Este trajeto é curto demais para compartilhar trechos internos sem aproximar origem ou destino. Você ainda pode enviar um relato pelo mural.</p>}
            {error && <p role="alert" className="rounded-xl bg-rose-50 p-2 text-xs text-rose-800">{error}</p>}
            <div className="flex gap-2">
              <button onClick={() => { setChoice(null); setConsent(false); setError(null); onSkip(); }} className="flex-1 rounded-full border border-slate-200 py-3 text-sm font-bold text-slate-600">Pular</button>
              <button onClick={() => void submit()} disabled={choice === null || !consent || !canShareRouteSegments || isSubmitting} className="flex-1 rounded-full bg-[#041B2D] py-3 text-sm font-bold text-white disabled:opacity-40">{isSubmitting ? 'Enviando…' : 'Compartilhar resposta'}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
