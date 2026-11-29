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

  const shareText = `🛡️ *ROTA SEGURA - Acompanhe meu trajeto*
Estou voltando pelo caminho monitorado pela rede colaborativa de mulheres.

📍 *Saindo de:* ${origin.name}
🏁 *Chegando em:* ${destination.name}
⏳ *Previsão de caminhada:* ${selectedRoute.durationMinutes} minutos
✨ *Índice de Segurança:* ${selectedRoute.safetyScore}% (${selectedRoute.title})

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
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-5 shadow-2xl relative space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-white">Link do Anjo da Guarda</h3>
            <p className="text-xs text-slate-400">Avise amigos e familiares em 1 toque</p>
          </div>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-3 text-xs space-y-2 text-slate-300">
          <div className="flex items-center justify-between border-b border-slate-800/80 pb-2">
            <span className="font-bold text-white flex items-center gap-1.5">
              <span>🛡️ Rota Ativa:</span>
              <span className="text-brand-400">{selectedRoute.title}</span>
            </span>
            <span className="text-emerald-400 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-full text-[10px]">
              {selectedRoute.safetyScore}% Seguro
            </span>
          </div>

          <p className="text-[11px] text-slate-400">
            De <strong className="text-white">{origin.name}</strong> até{' '}
            <strong className="text-white">{destination.name}</strong> ({selectedRoute.durationMinutes} min de caminhada).
          </p>
        </div>

        <button
          onClick={handleShareWhatsApp}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 rounded-xl shadow-lg shadow-emerald-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-sm"
        >
          <MessageSquare className="w-4 h-4 fill-current" />
          <span>Enviar Rota no WhatsApp</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={handleCopy}
            className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 text-xs"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copiado!' : 'Copiar Texto'}</span>
          </button>

          {onPreviewMonitor && (
            <button
              onClick={() => {
                onClose();
                onPreviewMonitor();
              }}
              className="w-full bg-indigo-950/80 hover:bg-indigo-900 text-indigo-300 hover:text-white font-bold py-2.5 rounded-xl border border-indigo-700/60 transition flex items-center justify-center gap-1.5 text-xs"
              title="Veja a tela exatamente como seu amigo/familiar verá"
            >
              <Eye className="w-4 h-4" />
              <span>Ver Tela do Anjo</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
