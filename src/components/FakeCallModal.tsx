import { useState, useEffect } from 'react';
import { Phone, PhoneOff, User, Mic } from 'lucide-react';

interface FakeCallModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FakeCallModal: React.FC<FakeCallModalProps> = ({ isOpen, onClose }) => {
  const [callStatus, setCallStatus] = useState<'ringing' | 'connected'>('ringing');
  const [callTimer, setCallTimer] = useState(0);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isOpen && callStatus === 'connected') {
      interval = setInterval(() => {
        setCallTimer(prev => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOpen, callStatus]);

  useEffect(() => {
    if (!isOpen) {
      setCallStatus('ringing');
      setCallTimer(0);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60).toString().padStart(2, '0');
    const s = (secs % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950 flex flex-col justify-between p-8 text-white select-none animate-in fade-in duration-200">
      {/* Topo: Identificação de Chamada */}
      <div className="text-center pt-12 space-y-3">
        <div className="w-24 h-24 rounded-full bg-slate-800 border-2 border-slate-700 flex items-center justify-center mx-auto shadow-2xl">
          <User className="w-12 h-12 text-slate-400" />
        </div>
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Amiga Bia</h2>
          <p className="text-sm text-slate-400 mt-1">
            {callStatus === 'ringing' ? 'Chamando no celular...' : formatTimer(callTimer)}
          </p>
        </div>
      </div>

      {/* Meio: Frases Guia para a usuária falar naturalmente se estiver disfarçando */}
      {callStatus === 'connected' && (
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 max-w-sm mx-auto text-center space-y-2">
          <p className="text-xs text-brand-400 font-semibold uppercase tracking-wider flex items-center justify-center gap-1">
            <Mic className="w-3.5 h-3.5" />
            Disfarce Ativo: Fale normalmente
          </p>
          <p className="text-sm text-slate-200 italic">
            "Oi Bia! Já tô virando a esquina, pode descer que chego em 1 minuto!"
          </p>
        </div>
      )}

      {/* Base: Controles de Atender / Recusar */}
      <div className="pb-12">
        {callStatus === 'ringing' ? (
          <div className="flex items-center justify-around max-w-xs mx-auto">
            {/* Recusar */}
            <div className="text-center">
              <button
                onClick={onClose}
                className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center shadow-lg active:scale-95 transition"
              >
                <PhoneOff className="w-8 h-8 text-white" />
              </button>
              <span className="text-xs text-slate-400 mt-2 block">Recusar</span>
            </div>

            {/* Atender */}
            <div className="text-center">
              <button
                onClick={() => setCallStatus('connected')}
                className="w-16 h-16 rounded-full bg-emerald-500 hover:bg-emerald-400 flex items-center justify-center shadow-lg active:scale-95 transition animate-bounce"
              >
                <Phone className="w-8 h-8 text-white" />
              </button>
              <span className="text-xs text-slate-400 mt-2 block">Atender</span>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <button
              onClick={onClose}
              className="w-16 h-16 rounded-full bg-red-600 hover:bg-red-500 flex items-center justify-center shadow-lg active:scale-95 transition mx-auto"
            >
              <PhoneOff className="w-8 h-8 text-white" />
            </button>
            <span className="text-xs text-slate-400 mt-2 block">Encerrar Chamada</span>
          </div>
        )}
      </div>
    </div>
  );
};
