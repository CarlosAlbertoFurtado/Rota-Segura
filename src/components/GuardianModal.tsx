import { X, Award, Shield, Heart, ShieldCheck, Star } from 'lucide-react';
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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative space-y-4 text-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="text-center pt-2">
          <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-500 to-brand-500 flex items-center justify-center mx-auto shadow-xl shadow-amber-500/20 ring-8 ring-amber-50">
            <Award className="w-8 h-8 text-white" />
          </div>
          <h3 className="font-extrabold text-xl text-slate-900 mt-3">Você é uma {stats.level}</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto mt-1 font-medium leading-relaxed">
            "A grande virada: não venda segurança, venda pertencimento. Uma mulher protege a outra."
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-2xl text-center">
            <Heart className="w-5 h-5 text-rose-500 mx-auto mb-1" />
            <p className="text-2xl font-black text-slate-900">{stats.womenHelped}</p>
            <p className="text-[11px] text-slate-500 font-semibold">Mulheres protegidas</p>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-2xl text-center">
            <ShieldCheck className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
            <p className="text-2xl font-black text-amber-600">{stats.score}</p>
            <p className="text-[11px] text-slate-500 font-semibold">Pontos de Guardiã</p>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-slate-700 mb-2 flex items-center gap-1.5">
            <Star className="w-4 h-4 text-amber-500" />
            <span>Seus Selos de Proteção</span>
          </h4>
          <div className="flex flex-wrap gap-1.5">
            {stats.badges.map((badge, idx) => (
              <span
                key={idx}
                className="bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-xs"
              >
                <Shield className="w-3.5 h-3.5 text-amber-600" />
                <span>{badge}</span>
              </span>
            ))}
          </div>
        </div>

        <div className="p-3 bg-violet-50/70 border border-violet-200 rounded-2xl text-xs text-slate-700 font-medium">
          <p className="font-bold text-brand-700">Como subir para Guardiã Ouro?</p>
          <p className="text-[11px] text-slate-500 mt-1">
            Avalie mais 2 ruas esta semana após as 21h ou adicione um Ponto de Apoio para alcançar 500 pontos.
          </p>
        </div>

        <button
          onClick={onClose}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-3 rounded-full transition text-xs border border-slate-200"
        >
          Continuar Navegando
        </button>
      </div>
    </div>
  );
};
