import { useState, useEffect } from 'react';
import { X, ShieldAlert, CheckCircle2, AlertOctagon, Terminal, Play, Trash2 } from 'lucide-react';
import { attackMonitor } from '../services/attackMonitor';
import type { SecurityIncident } from '../services/attackMonitor';

interface SecurityMonitorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SecurityMonitorModal: React.FC<SecurityMonitorModalProps> = ({
  isOpen,
  onClose
}) => {
  const [stats, setStats] = useState(attackMonitor.getStats());
  const [incidents, setIncidents] = useState<SecurityIncident[]>(attackMonitor.getStats().recentIncidents);

  const refreshData = () => {
    const s = attackMonitor.getStats();
    setStats(s);
    setIncidents(s.recentIncidents);
  };

  useEffect(() => {
    if (!isOpen) return;
    refreshData();
    const unsub = attackMonitor.onIncident(() => {
      refreshData();
    });
    return () => unsub();
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSimulateAttack = () => {
    attackMonitor.reportIncident(
      'xss_probe',
      'Simulação de teste: <script>alert("xss")</script> interceptado pelo Security Shield',
      'high'
    );
    refreshData();
  };

  const handleClear = () => {
    attackMonitor.clearHistory();
    refreshData();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 w-full max-w-md rounded-[28px] p-5 shadow-2xl relative space-y-4 text-slate-800">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-2 rounded-full bg-slate-100 hover:bg-slate-200 transition"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header do Monitor */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-100 text-indigo-600 flex items-center justify-center ring-4 ring-indigo-50">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-slate-900">Central de Defesa & Ataques</h3>
            <p className="text-xs text-slate-500 font-medium">Monitoramento e proteção em tempo real</p>
          </div>
        </div>

        {/* Status da Proteção */}
        <div className={`p-3 rounded-2xl border flex items-center justify-between ${
          stats.isUnderActiveAttack
            ? 'bg-rose-50 border-rose-200 text-rose-900'
            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
        }`}>
          <div className="flex items-center gap-2">
            {stats.isUnderActiveAttack ? (
              <AlertOctagon className="w-5 h-5 text-rose-600 animate-pulse" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            )}
            <div>
              <p className="font-bold text-xs">
                {stats.isUnderActiveAttack ? 'Alerta: Múltiplas Tentativas Detectadas' : 'Sistema Seguro & Monitorado'}
              </p>
              <p className="text-[11px] opacity-75 font-medium">
                {stats.isUnderActiveAttack ? 'Defesas ativas bloqueando invasões' : 'Firewall de aplicação e sanitização ativos'}
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
            stats.isUnderActiveAttack ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-800'
          }`}>
            {stats.isUnderActiveAttack ? 'SOB ATAQUE' : 'ONLINE'}
          </span>
        </div>

        {/* Estatísticas Rápidas */}
        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <div className="bg-slate-50 border border-slate-200/80 p-2.5 rounded-2xl">
            <span className="text-slate-500 block text-[11px] font-semibold">Total Bloqueado</span>
            <span className="font-black text-lg text-slate-900">{stats.totalBlocked}</span>
          </div>
          <div className="bg-slate-50 border border-slate-200/80 p-2.5 rounded-2xl">
            <span className="text-slate-500 block text-[11px] font-semibold">Severidade Alta</span>
            <span className="font-black text-lg text-amber-600">{stats.highSeverityCount}</span>
          </div>
        </div>

        {/* Log de Auditoria Recente */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1 font-semibold">
            <span className="flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5" />
              <span>Eventos Recentes</span>
            </span>
            {incidents.length > 0 && (
              <button
                onClick={handleClear}
                className="text-[10px] text-slate-400 hover:text-slate-700 flex items-center gap-1 font-bold"
              >
                <Trash2 className="w-3 h-3" />
                <span>Limpar</span>
              </button>
            )}
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-2.5 max-h-40 overflow-y-auto space-y-2 text-[11px] font-mono">
            {incidents.length === 0 ? (
              <p className="text-slate-400 text-center py-4 font-sans font-medium">Nenhuma tentativa de invasão registrada.</p>
            ) : (
              incidents.map((inc) => (
                <div key={inc.id} className="border-b border-slate-200 pb-1.5 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${
                      inc.severity === 'critical' ? 'text-rose-600' :
                      inc.severity === 'high' ? 'text-amber-600' : 'text-blue-600'
                    }`}>
                      [{inc.type.toUpperCase()}]
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(inc.timestamp).toLocaleTimeString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-slate-700 text-[10px] truncate font-sans">{inc.details}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Botão de Teste para o Dono do App */}
        <button
          onClick={handleSimulateAttack}
          className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold py-2.5 rounded-full border border-slate-200 transition flex items-center justify-center gap-2 text-xs"
        >
          <Play className="w-3.5 h-3.5 text-brand-600" />
          <span>Simular Tentativa de Ataque (Ver Defesa em Ação)</span>
        </button>
      </div>
    </div>
  );
};
