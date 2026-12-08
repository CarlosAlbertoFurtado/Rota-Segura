import { X, Shield, Users, HeartHandshake, Check } from 'lucide-react';

interface WelcomeOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenPrivacy: () => void;
}

export const WelcomeOnboardingModal: React.FC<WelcomeOnboardingModalProps> = ({
  isOpen,
  onClose,
  onOpenPrivacy
}) => {
  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="welcome-modal-title" className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-sm rounded-3xl p-6 shadow-2xl relative text-center space-y-4 text-slate-800">
        {/* Fechar */}
        <button
          onClick={onClose}
          aria-label="Fechar apresentação"
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Ícone */}
        <div className="w-14 h-14 rounded-2xl bg-slate-900 text-white flex items-center justify-center mx-auto shadow-md">
          <Shield className="w-7 h-7 text-emerald-400" />
        </div>

        {/* Título */}
        <div className="space-y-1">
          <h3 id="welcome-modal-title" className="font-extrabold text-base text-slate-900">Sobre o Rota Segura</h3>
          <p className="text-xs text-slate-500 font-medium">
            Relatos comunitários ajudam a comparar caminhos; não atestam segurança.
          </p>
        </div>

        {/* 3 Pilares Rápidos */}
        <div className="space-y-2 text-left text-xs text-slate-700 py-1">
          <div className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80">
            <div className="p-1 rounded-xl bg-emerald-100 text-emerald-700 shrink-0 mt-0.5">
              <Shield className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Rotas pedestres</p>
              <p className="text-[11px] text-slate-500">Caminhos retornados pelo serviço de roteamento a pé.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80">
            <div className="p-1 rounded-xl bg-slate-200 text-slate-700 shrink-0 mt-0.5">
              <Users className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Informações Colaborativas</p>
              <p className="text-[11px] text-slate-500">Alertas e avisos práticos de quem passou pela rua recentemente.</p>
            </div>
          </div>

          <div className="flex items-start gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/80">
            <div className="p-1 rounded-xl bg-slate-200 text-slate-700 shrink-0 mt-0.5">
              <HeartHandshake className="w-3.5 h-3.5" />
            </div>
            <div>
              <p className="font-bold text-slate-900">Acompanhamento e Contatos de Ajuda</p>
              <p className="text-[11px] text-slate-500">Envie seu link ao vivo para amigos e ligue direto para a polícia.</p>
            </div>
          </div>
        </div>

        {/* Botão de Fechar */}
        <button
          onClick={onClose}
          className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold py-3 rounded-full transition flex items-center justify-center gap-2 text-xs"
        >
          <Check className="w-4 h-4 text-emerald-400" />
          <span>Entendi e Quero Navegar</span>
        </button>
        <button onClick={onOpenPrivacy} className="inline-flex min-h-11 w-full items-center justify-center rounded-full border border-slate-200 text-xs font-bold text-slate-700">Privacidade e apagar meus dados</button>
      </div>
    </div>
  );
};
