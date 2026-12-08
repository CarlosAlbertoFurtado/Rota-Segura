import { useState } from 'react';
import { X, PhoneCall, Volume2, ShieldAlert, HeartHandshake, LifeBuoy, Cross, Shield } from 'lucide-react';

interface SOSModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface EmergencyContact {
  number: string;
  name: string;
  description: string;
  bgColor: string;
  icon: typeof PhoneCall;
}

const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    number: '190',
    name: 'Polícia Militar',
    description: 'Emergência imediata, viaturas nas ruas e socorro policial',
    bgColor: 'bg-red-600 hover:bg-red-500 shadow-red-500/25 text-white',
    icon: ShieldAlert
  },
  {
    number: '180',
    name: 'Central da Mulher',
    description: 'Orientação, acolhimento e denúncias. Em risco imediato, ligue 190.',
    bgColor: 'bg-brand-600 hover:bg-brand-500 shadow-brand-500/25 text-white',
    icon: HeartHandshake
  },
  {
    number: '193',
    name: 'Bombeiros & Resgate',
    description: 'Resgate, primeiros socorros, acidentes e emergências físicas',
    bgColor: 'bg-amber-600 hover:bg-amber-500 shadow-amber-500/25 text-white',
    icon: LifeBuoy
  },
  {
    number: '192',
    name: 'SAMU (Ambulância)',
    description: 'Atendimento médico móvel de urgência e ambulância rápida',
    bgColor: 'bg-rose-700 hover:bg-rose-600 shadow-rose-600/25 text-white',
    icon: Cross
  },
  {
    number: '153',
    name: 'Guarda Civil (GCM)',
    description: 'Patrulhamento urbano, apoio em praças, parques e vias públicas',
    bgColor: 'bg-blue-700 hover:bg-blue-600 shadow-blue-600/25 text-white',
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
    <div role="dialog" aria-modal="true" aria-labelledby="sos-modal-title" className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative space-y-4 max-h-[92vh] flex flex-col text-slate-800">
        {/* Botão de Fechar Arredondado */}
        <button
          onClick={onClose}
          aria-label="Fechar central SOS"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Título do SOS */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="w-10 h-10 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center ring-4 ring-red-50">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 id="sos-modal-title" className="font-extrabold text-base text-slate-900">Central de Emergência SOS</h3>
            <p className="text-xs text-slate-500">Linhas oficiais gratuitas de socorro público</p>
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
                className={`flex items-center justify-between p-3.5 rounded-2xl shadow-sm transition active:scale-[0.98] ${contact.bgColor}`}
              >
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-black/15 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-sm">{contact.number}</span>
                      <span className="text-xs font-bold opacity-90">• {contact.name}</span>
                    </div>
                    <p className="text-[10px] opacity-85 leading-tight line-clamp-1 font-medium">
                      {contact.description}
                    </p>
                  </div>
                </div>
                <span className="text-[11px] font-extrabold bg-white/25 px-3 py-1 rounded-full shrink-0 ml-2">
                  Ligar
                </span>
              </a>
            );
          })}
        </div>

        {/* Sirene Dissuasiva */}
        <div className="bg-amber-50/70 border border-amber-200 p-3 rounded-2xl space-y-2 shrink-0">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-amber-600" />
              <span>Sirene Sonora Dissuasiva</span>
            </h4>
            <span className="text-[10px] text-amber-700 font-bold bg-amber-100 px-2 py-0.5 rounded-full">Alarme Alto</span>
          </div>
          <p className="text-[10px] text-amber-800 leading-tight font-medium">
            Toca apenas um som neste aparelho. Não chama a polícia nem envia sua localização ou avisa contatos.
          </p>

          <button
            onClick={toggleSiren}
            className={`w-full py-2.5 rounded-full font-bold text-xs transition border flex items-center justify-center gap-2 shadow-sm ${
              isPlayingSiren
                ? 'bg-amber-500 text-slate-950 border-amber-400 animate-pulse'
                : 'bg-white hover:bg-amber-100 text-amber-900 border-amber-300'
            }`}
          >
            <Volume2 className="w-4 h-4" />
            <span>{isPlayingSiren ? 'Som local ativo (toque para parar)' : 'Testar som local'}</span>
          </button>
        </div>

        {/* Fechar */}
        <button
          onClick={onClose}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2.5 rounded-full transition text-xs shrink-0 border border-slate-200"
        >
          Voltar ao Mapa
        </button>
      </div>
    </div>
  );
};
