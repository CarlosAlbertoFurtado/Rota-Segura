import { X, Award, Shield, Heart, Sparkles, Star } from 'lucide-react';
import type { GuardianStats } from '../types';

interface GuardianModalProps {
  isOpen: boolean;
  onClose: () => void;
  stats: GuardianStats;
}

export const GuardianModal: React.FC<GuardianModalProps> = ({
  isOpen,
  onClose,
  stats
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-5 shadow-2xl relative space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center pt-2">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-brand-500 flex items-center justify-center mx-auto shadow-xl shadow-amber-500/20 ring-4 ring-amber-400/20">
            <Award className="w-8 h-8 text-white" />
          </div>
          <h3 className="font-extrabold text-xl text-white mt-3">Você é uma {stats.level}</h3>
          <p className="text-xs text-slate-400 max-w-xs mx-auto mt-1">
            "A grande virada: não venda segurança, venda pertencimento. Uma mulher protege a outra."
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl text-center">
            <Heart className="w-5 h-5 text-rose-400 mx-auto mb-1" />
            <p className="text-2xl font-black text-white">{stats.womenHelped}</p>
            <p className="text-[11px] text-slate-400 font-medium">Mulheres protegidas</p>
          </div>
          <div className="bg-slate-950/80 border border-slate-800 p-3 rounded-2xl text-center">
            <Sparkles className="w-5 h-5 text-amber-400 mx-auto mb-1" />
            <p className="text-2xl font-black text-amber-300">{stats.score}</p>
            <p className="text-[11px] text-slate-400 font-medium">Pontos de Guardiã</p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-400" />
            <span>Seus Selos de Proteção</span>
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {stats.badges.map((badge, idx) => (
              <span
                key={idx}
                className="bg-slate-800/80 border border-amber-500/30 text-amber-300 px-3 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-1.5"
              >
                <Shield className="w-3.5 h-3.5 text-amber-400" />
                <span>{badge}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="p-3 bg-brand-500/10 border border-brand-500/30 rounded-2xl text-xs text-brand-200">
          <p className="font-semibold">Como subir para Guardiã Ouro?</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Avalie mais 2 ruas esta semana após as 21h ou adicione um Ponto de Apoio para alcançar 500 pontos.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold py-3 rounded-xl transition text-xs"
        >
          Continuar Navegando
        </button>
      </div>
    </div>
  );
};
