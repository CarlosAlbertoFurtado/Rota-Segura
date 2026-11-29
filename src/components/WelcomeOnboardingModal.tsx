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
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white border border-slate-200 w-full max-w-sm rounded-[32px] p-6 shadow-2xl relative text-center space-y-4 text-slate-800">
        {/* Fechar */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Ícone Vibrante Arredondado */}
        <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-brand-600 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-xl shadow-brand-500/30 ring-8 ring-brand-50">
          <Shield className="w-8 h-8" />
        </div>

        {/* Título & Mensagem de Sororidade */}
        <div className="space-y-1">
          <h3 className="font-extrabold text-lg text-slate-900">Bem-vinda ao Rota Segura</h3>
          <p className="text-xs text-brand-600 font-bold">
            Você nunca mais vai voltar para casa sozinha.
          </p>
        </div>

        {/* 3 Pilares Rápidos */}
        <div className="space-y-2.5 text-left text-xs text-slate-700 py-1">
          <div className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <div className="p-1.5 rounded-xl bg-emerald-100 text-emerald-700 shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Caminhos Iluminados</p>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">Rotas que priorizam luz de LED e comércios 24h abertos.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <div className="p-1.5 rounded-xl bg-brand-100 text-brand-700 shrink-0">
              <Users className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Mural de Guardiãs</p>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">Dicas reais de mulheres que acabaram de passar na rua.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-50 p-3 rounded-2xl border border-slate-200/80">
            <div className="p-1.5 rounded-xl bg-amber-100 text-amber-700 shrink-0">
              <HeartHandshake className="w-4 h-4" />
            </div>
            <div>
              <p className="font-extrabold text-slate-900">Link do Anjo & Socorro</p>
              <p className="text-[11px] text-slate-500 font-medium leading-relaxed">Compartilhe seus passos ao vivo e acesse linhas de emergência.</p>
            </div>
          </div>
        </div>

        {/* Botão de Entrada em Pílula Completa */}
        <button
          onClick={onClose}
          className="w-full bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-extrabold py-3.5 rounded-full shadow-lg shadow-brand-500/30 active:scale-[0.98] transition flex items-center justify-center gap-2 text-xs"
        >
          <Sparkles className="w-4 h-4 text-amber-300" />
          <span>Fazer Parte da Rede de Proteção</span>
        </button>
      </div>
    </div>
  );
};
