import { useEffect, useState } from 'react';
import { X, Share2, Copy, Check, MessageSquare, Link2, StopCircle } from 'lucide-react';
import type { RouteOption, LocationPoint } from '../types';

interface ShareTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRoute: RouteOption;
  origin: LocationPoint;
  destination: LocationPoint;
  activeShareLink?: string | null;
  onStartSharing: () => Promise<string>;
  onStopSharing: () => Promise<void>;
}

export const ShareTripModal: React.FC<ShareTripModalProps> = ({
  isOpen,
  onClose,
  selectedRoute,
  origin,
  destination,
  activeShareLink,
  onStartSharing,
  onStopSharing
}) => {
  const [copied, setCopied] = useState(false);
  const [consent, setConsent] = useState(false);
  const [shareLink, setShareLink] = useState<string | null>(activeShareLink || null);
  const [isStarting, setIsStarting] = useState(false);
  const [isStopping, setIsStopping] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => { setShareLink(activeShareLink || null); }, [activeShareLink, isOpen]);

  if (!isOpen) return null;

  const currentUrl = shareLink || activeShareLink || '';

  const shareText = `ROTA SEGURA - Acompanhe meu trajeto
Estou compartilhando temporariamente minha posição pelo Rota Segura.

Saindo de: ${origin.name}
Chegando em: ${destination.name}
Previsão de caminhada: ${selectedRoute.durationMinutes} minutos
Relatos próximos: ${selectedRoute.alertsCount} sinal(is) de atenção (${selectedRoute.title})

Este link mostra a rota planejada e atualiza minha posição enquanto o compartilhamento estiver ativo. Ele expira em até 12 horas. Se eu encerrar, as atualizações param.
Acompanhe aqui: ${currentUrl}`;

  const handleShareWhatsApp = () => {
    if (!currentUrl) return;
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(currentUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError('Não consegui copiar automaticamente. Selecione e copie o texto do link.');
    }
  };

  const handleStart = async () => {
    setIsStarting(true);
    setError(null);
    try { setShareLink(await onStartSharing()); }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível iniciar o compartilhamento.'); }
    finally { setIsStarting(false); }
  };

  const handleStop = async () => {
    setIsStopping(true);
    try { await onStopSharing(); setShareLink(null); }
    catch (err) { setError(err instanceof Error ? err.message : 'Não foi possível encerrar o link.'); }
    finally { setIsStopping(false); }
  };

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="share-trip-title" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative space-y-4 text-slate-800">
        <button
          onClick={onClose}
          aria-label="Fechar compartilhamento"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center ring-4 ring-emerald-50">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 id="share-trip-title" className="font-extrabold text-base text-slate-900">Compartilhar minha caminhada</h3>
            <p className="text-xs text-slate-500">O link mostra a posição enquanto estiver ativo</p>
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 text-xs space-y-2 text-slate-700">
          <div className="flex items-center justify-between border-b border-slate-200/80 pb-2">
            <span className="font-bold text-slate-900 flex items-center gap-1.5">
              <span>Rota Ativa:</span>
              <span className="text-brand-600 font-extrabold">{selectedRoute.title}</span>
            </span>
            <span className="text-emerald-800 font-extrabold bg-emerald-100 px-2.5 py-0.5 rounded-full text-[10px] border border-emerald-200">
              {selectedRoute.alertsCount > 0 ? `${selectedRoute.alertsCount} sinal(is) de atenção` : 'Sem relatos registrados próximos'}
            </span>
          </div>

          <p className="text-[11px] text-slate-600 font-medium">
            De <strong className="text-slate-900">{origin.name}</strong> até{' '}
            <strong className="text-slate-900">{destination.name}</strong> ({selectedRoute.durationMinutes} min de caminhada).
          </p>
        </div>

        {!currentUrl ? (
          <>
            <label className="flex gap-2 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
              <input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-0.5 accent-teal-700" />
              <span>Entendo que qualquer pessoa com o link poderá ver meu nome de origem/destino, a rota planejada e a posição GPS durante a caminhada. O link funciona como uma chave, expira em até 12 horas e posso encerrar as atualizações a qualquer momento.</span>
            </label>
            <button onClick={() => void handleStart()} disabled={!consent || isStarting} className="w-full inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-700 text-sm font-extrabold text-white disabled:opacity-40">
              <Link2 className="h-4 w-4"/>{isStarting ? 'Criando link…' : 'Ativar e criar link temporário'}
            </button>
          </>
        ) : (
          <>
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-950"><strong>Compartilhamento ativo.</strong> Fechar esta janela não encerra o link; ele termina ao concluir a caminhada ou ao tocar em Encerrar.</div>
            <label className="block break-all rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">{currentUrl}</label>
            <button onClick={handleShareWhatsApp} className="w-full inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-emerald-700 text-sm font-extrabold text-white"><MessageSquare className="h-4 w-4"/>Enviar link pelo WhatsApp</button>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => void handleCopy()} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-slate-200 bg-slate-100 text-xs font-bold text-slate-700">{copied ? <Check className="h-4 w-4"/> : <Copy className="h-4 w-4"/>}{copied ? 'Link copiado' : 'Copiar link'}</button>
              <button onClick={() => void handleStop()} disabled={isStopping} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-rose-200 bg-rose-50 text-xs font-bold text-rose-800"><StopCircle className="h-4 w-4"/>{isStopping ? 'Encerrando…' : 'Encerrar link'}</button>
            </div>
          </>
        )}
        {error && <p role="alert" className="rounded-xl bg-rose-50 p-2 text-xs text-rose-800">{error}</p>}
      </div>
    </div>
  );
};
