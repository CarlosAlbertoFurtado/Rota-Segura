import { useState } from 'react';
import { Database, MapPin, Trash2, X } from 'lucide-react';

interface PrivacyModalProps {
  isOpen: boolean;
  onClose: () => void;
  onDeleteMyData: () => Promise<number>;
}

export const PrivacyModal: React.FC<PrivacyModalProps> = ({ isOpen, onClose, onDeleteMyData }) => {
  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  if (!isOpen) return null;

  const removeData = async () => {
    if (!confirm) return;
    setBusy(true);
    setMessage(null);
    try {
      const count = await onDeleteMyData();
      setMessage(count ? 'Seus relatos, agradecimentos, denúncias, sinais de rota e links ativos deste aparelho foram removidos.' : 'Não encontramos dados deste aparelho para remover.');
      setConfirm(false);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Não foi possível apagar os dados agora.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/60 p-3 backdrop-blur-sm sm:items-center" role="dialog" aria-modal="true" aria-labelledby="privacy-title">
      <div className="relative max-h-[90vh] w-full max-w-md space-y-4 overflow-y-auto rounded-3xl bg-white p-5 text-slate-800 shadow-2xl">
        <button onClick={onClose} aria-label="Fechar privacidade" className="absolute right-3 top-3 inline-flex h-11 w-11 items-center justify-center rounded-full bg-slate-100 text-slate-600"><X className="h-4 w-4"/></button>
        <div className="pr-10"><Database className="h-8 w-8 text-teal-700"/><h2 id="privacy-title" className="mt-2 text-lg font-extrabold">Privacidade e seus dados</h2><p className="mt-1 text-xs text-slate-600">Contribuições usam uma identidade anônima do Supabase, sem cadastro de e-mail.</p></div>
        <div className="space-y-2 rounded-2xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
          <p><strong>Busca de rota:</strong> origem e destino são enviados ao serviço de roteamento para calcular o caminho.</p>
          <p><strong>GPS:</strong> o navegador acompanha a posição apenas durante a navegação. A posição não vai ao Supabase por padrão.</p>
          <p><strong>Compartilhamento:</strong> só começa depois do seu consentimento; quem tiver o link pode ver rota, destino e posição. Encerre pelo app; links expiram em até 12 horas.</p>
          <p><strong>Mapa coletivo:</strong> só com consentimento; envia células aproximadas do meio da rota e uma resposta Sim/Não. Votos são limitados por identidade anônima, trecho, horário e dia.</p>
          <p><strong>Prazos:</strong> alertas expiram em 72 horas; relatos em 30 dias; sinais coletivos usam janela de 90 dias. Links concluídos ficam acessíveis por até uma hora.</p>
          <p className="flex items-start gap-1"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0"/>Os serviços de mapa e roteamento são terceiros e recebem os dados necessários para buscar locais e calcular rotas.</p>
        </div>
        {message && <p role="status" className="rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs text-sky-900">{message}</p>}
        <div className="space-y-2 rounded-2xl border border-rose-200 bg-rose-50 p-3">
          <p className="text-xs font-bold text-rose-900">Apagar contribuições deste aparelho</p>
          <p className="text-[11px] leading-relaxed text-rose-800">Remove seus relatos, alertas, agradecimentos, denúncias, sinais coletivos e links de acompanhamento associados à identidade anônima atual. O identificador técnico anônimo do Supabase permanece, sem e-mail ou senha, para não expor credenciais administrativas no app. Não remove dados do mapa enviados por outras pessoas.</p>
          <label className="flex min-h-11 items-center gap-2 text-xs text-rose-950"><input type="checkbox" checked={confirm} onChange={(event) => setConfirm(event.target.checked)} className="accent-rose-700"/>Confirmo que quero apagar minhas contribuições</label>
          <button onClick={() => void removeData()} disabled={!confirm || busy} className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-rose-700 text-xs font-bold text-white disabled:opacity-40"><Trash2 className="h-4 w-4"/>{busy ? 'Apagando…' : 'Apagar meus dados'}</button>
        </div>
      </div>
    </div>
  );
};
