import { useState } from 'react';
import { X, PhoneCall, Volume2, ShieldAlert, HeartHandshake, Flame, Cross, Shield } from 'lucide-react';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EmergencyContact {
  number: string;
  name: string;
  description: string;
  color: string;
  bgColor: string;
  icon: typeof PhoneCall;
}

const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    number: '190',
    name: 'Polícia Militar',
    description: 'Emergência imediata, viaturas nas ruas e socorro policial',
    color: 'text-red-400',
    bgColor: 'bg-red-600 hover:bg-red-500 shadow-red-600/30 text-white',
    icon: ShieldAlert
  },
  {
    number: '180',
    name: 'Central da Mulher',
    description: 'Acolhimento, denúncias de assédio e violência contra a mulher',
    color: 'text-brand-300',
    bgColor: 'bg-brand-600 hover:bg-brand-500 shadow-brand-600/30 text-white',
    icon: HeartHandshake
  },
  {
    number: '193',
    name: 'Bombeiros & Resgate',
    description: 'Resgate, primeiros socorros, acidentes e emergências físicas',
    color: 'text-amber-400',
    bgColor: 'bg-amber-600 hover:bg-amber-500 shadow-amber-600/30 text-white',
    icon: Flame
  },
  {
    number: '192',
    name: 'SAMU (Ambulância)',
    description: 'Atendimento médico móvel de urgência e ambulância rápida',
    color: 'text-rose-400',
    bgColor: 'bg-rose-700 hover:bg-rose-600 shadow-rose-700/30 text-white',
    icon: Cross
  },
  {
    number: '153',
    name: 'Guarda Civil (GCM)',
    description: 'Patrulhamento urbano, apoio em praças, parques e vias públicas',
    color: 'text-blue-400',
    bgColor: 'bg-blue-700 hover:bg-blue-600 shadow-blue-700/30 text-white',
    icon: Shield
  }
];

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
      <div className="bg-slate-900 border border-red-500/30 w-full max-w-md rounded-3xl p-5 shadow-2xl relative space-y-4 max-h-[92vh] flex flex-col">
        {/* Botão de Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Título do SOS */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-red-600/20 text-red-400 flex items-center justify-center ring-2 ring-red-500/30">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-white">Central de Emergência SOS</h3>
            <p className="text-xs text-slate-400">Linhas oficiais gratuitas de socorro público</p>
          </div>
        </div>

        {/* Lista de Contatos de Emergência */}
        <div className="space-y-2 overflow-y-auto pr-0.5 flex-1 max-h-[46vh]">
          {EMERGENCY_CONTACTS.map((contact) => {
            const Icon = contact.icon;
            return (
              <a
                key={contact.number}
                href={`tel:${contact.number}`}
                className={`flex items-center justify-between p-3 rounded-2xl shadow-md transition active:scale-[0.98] ${contact.bgColor}`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-black/20 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-sm">{contact.number}</span>
                      <span className="text-xs font-semibold opacity-90">• {contact.name}</span>
                    </div>
                    <p className="text-[10px] opacity-80 leading-tight line-clamp-1">
                      {contact.description}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-bold bg-white/20 px-2.5 py-1 rounded-xl shrink-0 ml-2">
                  Ligar
                </span>
              </a>
            );
          })}
        </div>

        {/* Sirene Dissuasiva */}
        <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl space-y-2 shrink-0">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-amber-400" />
              <span>Sirene Sonora Dissuasiva</span>
            </h4>
            <span className="text-[10px] text-amber-400 font-semibold">Alarme Alto</span>
          </div>
          <p className="text-[10px] text-slate-400 leading-tight">
            Toca um som agudo contínuo para atrair a atenção de transeuntes ao redor se sentir risco iminente.
          </p>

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

        {/* Fechar */}
        <button
          onClick={onClose}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold py-2.5 rounded-xl transition text-xs shrink-0"
        >
          Voltar ao Mapa
        </button>
      </div>
    </div>
  );
};
