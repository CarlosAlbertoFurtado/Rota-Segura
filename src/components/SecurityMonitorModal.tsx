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
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-end sm:items-center justify-center p-3 animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-md rounded-3xl p-5 shadow-2xl relative space-y-4">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-full bg-slate-800/80"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header do Monitor */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-extrabold text-base text-white">Central de Defesa & Ataques</h3>
            <p className="text-xs text-slate-400">Monitoramento e proteção em tempo real</p>
          </div>
        </div>

        {/* Status da Proteção */}
        <div className={`p-3 rounded-2xl border flex items-center justify-between ${
          stats.isUnderActiveAttack
            ? 'bg-red-950/40 border-red-500/50 text-red-200'
            : 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
        }`}>
          <div className="flex items-center gap-2">
            {stats.isUnderActiveAttack ? (
              <AlertOctagon className="w-5 h-5 text-red-400 animate-pulse" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            )}
            <div>
              <p className="font-bold text-xs text-white">
                {stats.isUnderActiveAttack ? 'Alerta: Múltiplas Tentativas Detectadas' : 'Sistema Seguro & Monitorado'}
              </p>
              <p className="text-[11px] text-slate-400">
                {stats.isUnderActiveAttack ? 'Defesas ativas bloqueando invasões' : 'Firewall de aplicação e sanitização ativos'}
              </p>
            </div>
          </div>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
            stats.isUnderActiveAttack ? 'bg-red-500/20 text-red-300' : 'bg-emerald-500/20 text-emerald-300'
          }`}>
            {stats.isUnderActiveAttack ? 'SOB ATAQUE' : 'ONLINE'}
          </span>
        </div>

        {/* Estatísticas Rápidas */}
        <div className="grid grid-cols-2 gap-2 text-center text-xs">
          <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-2xl">
            <span className="text-slate-400 block text-[11px]">Total Bloqueado</span>
            <span className="font-extrabold text-lg text-white">{stats.totalBlocked}</span>
          </div>
          <div className="bg-slate-950/60 border border-slate-800 p-2.5 rounded-2xl">
            <span className="text-slate-400 block text-[11px]">Severidade Alta</span>
            <span className="font-extrabold text-lg text-amber-400">{stats.highSeverityCount}</span>
          </div>
        </div>

        {/* Log de Auditoria Recente */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-400 px-1">
            <span className="flex items-center gap-1">
              <Terminal className="w-3.5 h-3.5" />
              <span>Eventos Recentes</span>
            </span>
            {incidents.length > 0 && (
              <button
                onClick={handleClear}
                className="text-[10px] text-slate-500 hover:text-slate-300 flex items-center gap-1"
              >
                <Trash2 className="w-3 h-3" />
                <span>Limpar</span>
              </button>
            )}
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-2xl p-2.5 max-h-40 overflow-y-auto space-y-2 text-[11px] font-mono">
            {incidents.length === 0 ? (
              <p className="text-slate-500 text-center py-4">Nenhuma tentativa de invasão registrada.</p>
            ) : (
              incidents.map((inc) => (
                <div key={inc.id} className="border-b border-slate-900 pb-1.5 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between">
                    <span className={`font-bold ${
                      inc.severity === 'critical' ? 'text-red-400' :
                      inc.severity === 'high' ? 'text-amber-400' : 'text-blue-400'
                    }`}>
                      [{inc.type.toUpperCase()}]
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(inc.timestamp).toLocaleTimeString('pt-BR')}
                    </span>
                  </div>
                  <p className="text-slate-300 text-[10px] truncate">{inc.details}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Botão de Teste para o Dono do App */}
        <button
          onClick={handleSimulateAttack}
          className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2.5 rounded-xl border border-slate-700 transition flex items-center justify-center gap-2 text-xs"
        >
          <Play className="w-3.5 h-3.5 text-brand-400" />
          <span>Simular Tentativa de Ataque (Ver Defesa em Ação)</span>
        </button>
      </div>
    </div>
  );
};
