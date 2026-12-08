import { useState } from 'react';
import { X, Share2, Copy, Check, MessageSquare, Eye } from 'lucide-react';
import type { RouteOption, LocationPoint } from '../types';

interface ShareTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedRoute: RouteOption;
  origin: LocationPoint;
  destination: LocationPoint;
  onPreviewMonitor?: () => void;
}

export const ShareTripModal: React.FC<ShareTripModalProps> = ({
  isOpen,
  onClose,
  selectedRoute,
  origin,
  destination,
  onPreviewMonitor
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentUrl = typeof window !== 'undefined'
    ? `${window.location.origin}${window.location.pathname}?monitor=true`
    : 'https://rotasegura.app/?monitor=true';

  const shareText = `ROTA SEGURA - Acompanhe meu trajeto
Estou voltando pelo caminho monitorado pela rede colaborativa de mulheres.

Saindo de: ${origin.name}
Chegando em: ${destination.name}
Previsão de caminhada: ${selectedRoute.durationMinutes} minutos
Relatos próximos: ${selectedRoute.alertsCount} sinal(is) de atenção (${selectedRoute.title})

Estou atenta e sigo a rota com pontos de apoio mapeados. Se eu demorar mais que o previsto, me ligue!
Acompanhe meus passos ao vivo pelo Link do Anjo: ${currentUrl}`;

  const handleShareWhatsApp = () => {
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareText)}`;
    window.open(url, '_blank');
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative space-y-4 text-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center ring-4 ring-emerald-50">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">Link do Anjo da Guarda</h3>
            <p className="text-xs text-slate-500">Avise amigos e familiares em 1 toque</p>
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

        <button
          onClick={handleShareWhatsApp}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 rounded-full shadow-lg shadow-emerald-500/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-sm"
        >
          <MessageSquare className="w-4 h-4 fill-current" />
          <span>Enviar Rota no WhatsApp</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCopy}
            className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-full border border-slate-200 transition flex items-center justify-center gap-2 text-xs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
          </button>

          {onPreviewMonitor && (
            <button
              onClick={() => {
                onClose();
                onPreviewMonitor();
              }}
              className="w-full bg-violet-50 hover:bg-violet-100 text-violet-700 font-bold py-2.5 rounded-full border border-violet-200 transition flex items-center justify-center gap-1.5 text-xs shadow-xs"
              title="Veja a tela exatamente como seu amigo/familiar verá"
            >
              <Eye className="w-4 h-4 text-brand-600" />
              <span>Ver Tela do Anjo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
