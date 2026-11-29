import { useState } from 'react';
import { X, PhoneCall, Volume2, ShieldAlert, HeartHandshake } from 'lucide-react';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SOSModal: React.FC<SOSModalProps> = ({ isOpen, onClose }) => {
  const [isPlayingSiren, setIsPlayingSiren] = useState(false);

  if (!isOpen) return null;

  const toggleSiren = () => {
    if (isPlayingSiren) {
      setIsPlayingSiren(false);
      return;
    }

    try {
      const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(800, audioCtx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(1200, audioCtx.currentTime + 0.5);

      gain.gain.setValueAtTime(0.3, audioCtx.currentTime);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start();
      setIsPlayingSiren(true);

      setTimeout(() => {
        osc.stop();
        audioCtx.close();
        setIsPlayingSiren(false);
      }, 4000);
    } catch {
      setIsPlayingSiren(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-red-500/30 w-full max-w-md rounded-3xl p-5 shadow-2xl relative space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-red-600/20 text-red-400 flex items-center justify-center ring-2 ring-red-500/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-white">Central de Emergência SOS</h3>
            <p className="text-xs text-slate-400">Ajuda rápida e canais de proteção imediata</p>
          </div>
        </div>

        <div className="space-y-2">
          <a
            href="tel:190"
            className="flex items-center justify-between p-3.5 bg-red-600 hover:bg-red-500 text-white rounded-2xl shadow-lg shadow-red-600/30 transition active:scale-98 font-bold"
          >
            <div className="flex items-center gap-3">
              <PhoneCall className="w-5 h-5" />
              <div>
                <p className="text-sm">Ligar para 190 (Polícia Militar)</p>
                <p className="text-[11px] font-normal text-red-100">Atendimento imediato de urgência</p>
              </div>
            </div>
            <span className="text-xs bg-red-700/60 px-2 py-1 rounded-lg">Discar</span>
          </a>

          <a
            href="tel:180"
            className="flex items-center justify-between p-3.5 bg-brand-700 hover:bg-brand-600 text-white rounded-2xl shadow-md transition active:scale-98 font-bold"
          >
            <div className="flex items-center gap-3">
              <HeartHandshake className="w-5 h-5" />
              <div>
                <p className="text-sm">Ligar para 180 (Central da Mulher)</p>
                <p className="text-[11px] font-normal text-brand-200">Apoio a mulheres e denúncia</p>
              </div>
            </div>
            <span className="text-xs bg-brand-800/80 px-2 py-1 rounded-lg">Discar</span>
          </a>
        </div>

        <div className="bg-slate-950/80 border border-slate-800 p-3.5 rounded-2xl space-y-2">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                <Volume2 className="w-4 h-4 text-amber-400" />
                <span>Sirene Sonora Dissuasiva</span>
              </h4>
              <p className="text-[11px] text-slate-400">
                Dispara um som alto para atrair a atenção de pessoas ao redor se sentir que está sendo seguida.
              </p>
            </div>
          </div>

          <button
            onClick={toggleSiren}
            className={`w-full py-2.5 rounded-xl font-bold text-xs transition border flex items-center justify-center gap-2 ${
              isPlayingSiren
                ? 'bg-amber-500 text-slate-950 border-amber-400 animate-pulse'
                : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/30'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{isPlayingSiren ? 'Disparando Alarme... (Toque p/ parar)' : 'Tocar Sirene de Emergência'}</span>
          </button>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 rounded-xl transition text-xs"
        >
          Voltar ao Mapa
        </button>
      </div>
    </div>
  );
};
