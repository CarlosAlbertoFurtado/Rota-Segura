import { X, Shield, Users, HeartHandshake, Sparkles } from 'lucide-react';

interface WelcomeOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const WelcomeOnboardingModal: React.FC<WelcomeOnboardingModalProps> = ({
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-slate-900 border border-brand-500/40 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative text-center space-y-4">
        {/* Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Ícone Vibrante */}
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-xl shadow-brand-600/30 ring-4 ring-brand-500/20">
          <Shield className="w-8 h-8" />
        </div>

        {/* Título & Mensagem de Sororidade */}
        <div className="space-y-1.5">
          <h3 className="font-extrabold text-lg text-white">Bem-vinda ao Rota Segura</h3>
          <p className="text-xs text-brand-300 font-semibold">
            Você nunca mais vai voltar para casa sozinha.
          </p>
        </div>

        {/* 3 Pilares Rápidos */}
        <div className="space-y-2.5 text-left text-xs text-slate-300 py-1">
          <div className="flex items-start gap-2.5 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
            <div className="p-1 rounded-lg bg-emerald-500/20 text-emerald-400 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white">Caminhos Iluminados</p>
              <p className="text-[11px] text-slate-400">Rotas que priorizam luz de LED e comércios 24h abertos.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
            <div className="p-1 rounded-lg bg-brand-500/20 text-brand-400 shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white">Mural de Guardiãs</p>
              <p className="text-[11px] text-slate-400">Dicas reais de mulheres que acabaram de passar na rua.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
            <div className="p-1 rounded-lg bg-amber-500/20 text-amber-400 shrink-0">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-white">Link do Anjo & Disfarce</p>
              <p className="text-[11px] text-slate-400">Compartilhe seus passos ao vivo e simule ligações.</p>
            </div>
          </div>
        </div>

        {/* Botão de Entrada */}
        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold py-3.5 rounded-2xl shadow-lg shadow-brand-600/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Fazer Parte da Rede de Proteção</span>
        </button>
      </div>
    </div>
  );
};
