/**
 * Rota Segura - Attack Sentinel & Security Monitor
 * Monitora, registra e emite alertas automáticos caso o site sofra tentativas de ataque.
 */

export interface SecurityIncident {
  id: string;
  type: 'xss_probe' | 'sqli_attempt' | 'flood_attack' | 'coord_tampering' | 'suspicious_payload';
  severity: 'low' | 'medium' | 'high' | 'critical';
  details: string;
  sourceIpHint?: string;
  timestamp: string;
}

class AttackMonitor {
  private incidents: SecurityIncident[] = [];
  private listeners: ((incident: SecurityIncident) => void)[] = [];

  constructor() {
    this.loadIncidents();
  }

  private loadIncidents() {
    try {
      if (typeof localStorage !== 'undefined') {
        const stored = localStorage.getItem('rs_security_incidents');
        if (stored) {
          this.incidents = JSON.parse(stored);
        }
      }
    } catch {
      this.incidents = [];
    }
  }

  private saveIncidents() {
    try {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('rs_security_incidents', JSON.stringify(this.incidents.slice(0, 100)));
      }
    } catch {
      // fallback gracioso caso localStorage esteja cheio
    }
  }

  /**
   * Registra um incidente de segurança e dispara alertas
   */
  reportIncident(
    type: SecurityIncident['type'],
    details: string,
    severity: SecurityIncident['severity'] = 'medium'
  ) {
    const incident: SecurityIncident = {
      id: `sec-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      type,
      severity,
      details,
      timestamp: new Date().toISOString()
    };

    this.incidents.unshift(incident);
    this.saveIncidents();

    // Log seguro no console para auditoria
    console.warn(`[DEFESA ATIVA] Incidente bloqueado (${severity.toUpperCase()}):`, details);

    // Notifica ouvintes ativos
    this.listeners.forEach((fn) => {
      try {
        fn(incident);
      } catch (err) {
        console.error('Erro ao notificar ouvinte de seguranca:', err);
      }
    });

    // Se a severidade for alta ou crítica, envia alerta automático via webhook (se configurado)
    if (severity === 'high' || severity === 'critical') {
      this.dispatchWebhookAlert(incident);
    }
  }

  /**
   * Dispara notificação remota de ataque (Telegram/Discord/Webhook)
   */
  private async dispatchWebhookAlert(incident: SecurityIncident) {
    const webhookUrl = import.meta.env.VITE_SECURITY_WEBHOOK_URL;
    if (!webhookUrl) return;

    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: `🚨 **ALERTA DE SEGURANÇA - ROTA SEGURA**\n` +
            `**Tipo:** ${incident.type}\n` +
            `**Severidade:** ${incident.severity.toUpperCase()}\n` +
            `**Detalhes:** ${incident.details}\n` +
            `**Horário:** ${new Date(incident.timestamp).toLocaleString('pt-BR')}`
        })
      });
    } catch (err) {
      console.warn('Webhook de seguranca indisponivel:', err);
    }
  }

  /**
   * Retorna estatísticas de ameaças bloqueadas
   */
  getStats() {
    return {
      totalBlocked: this.incidents.length,
      highSeverityCount: this.incidents.filter((i) => i.severity === 'high' || i.severity === 'critical').length,
      recentIncidents: this.incidents.slice(0, 10),
      isUnderActiveAttack: this.checkIfUnderAttack()
    };
  }

  /**
   * Detecta se houve mais de 5 tentativas nos últimos 5 minutos (Ataque em andamento)
   */
  private checkIfUnderAttack(): boolean {
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    const recentCount = this.incidents.filter(
      (i) => new Date(i.timestamp).getTime() > fiveMinutesAgo
    ).length;

    return recentCount >= 5;
  }

  /**
   * Assina notificações em tempo real de novos incidentes
   */
  onIncident(listener: (incident: SecurityIncident) => void) {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  /**
   * Limpa histórico de incidentes
   */
  clearHistory() {
    this.incidents = [];
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('rs_security_incidents');
    }
  }
}

export const attackMonitor = new AttackMonitor();
