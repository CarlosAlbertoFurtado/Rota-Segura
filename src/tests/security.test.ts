import { describe, it, expect, beforeEach } from 'vitest';
import { sanitizeInput, validateCoordinates } from '../services/securityShield';
import { attackMonitor } from '../services/attackMonitor';

describe('Security Shield - Defesa Ativa e Sanitização', () => {
  it('deve permitir texto legítimo sem alterações nocivas', () => {
    const input = 'Passei na Alameda Santos às 23h. Tudo iluminado e padaria aberta.';
    const result = sanitizeInput(input);

    expect(result.isValid).toBe(true);
    expect(result.sanitizedText).toBe(input);
    expect(result.threatDetected).toBeUndefined();
  });

  it('deve interceptar tentativa de ataque XSS via tag <script>', () => {
    const maliciousInput = 'Rua tranquila <script>alert("hack")</script>';
    const result = sanitizeInput(maliciousInput);

    expect(result.isValid).toBe(false);
    expect(result.threatDetected).toBe('XSS Script Tag');
  });

  it('deve interceptar tentativa de XSS via event handler inline (onerror/onclick)', () => {
    const maliciousInput = '<img src="x" onerror="stealCookies()">';
    const result = sanitizeInput(maliciousInput);

    expect(result.isValid).toBe(false);
    expect(result.threatDetected).toBe('XSS Inline Handler');
  });

  it('deve interceptar tentativa de SQL Injection', () => {
    const maliciousInput = "' UNION SELECT * FROM users --";
    const result = sanitizeInput(maliciousInput);

    expect(result.isValid).toBe(false);
    expect(result.threatDetected).toBe('SQL Injection Token');
  });

  it('deve truncar textos que excedam o limite máximo configurado', () => {
    const longText = 'A'.repeat(600);
    const result = sanitizeInput(longText, 100);

    expect(result.isValid).toBe(true);
    expect(result.sanitizedText.length).toBe(100);
  });
});

describe('Validação de Coordenadas Geográficas', () => {
  it('deve aprovar coordenadas válidas de São Paulo', () => {
    expect(validateCoordinates(-23.5685, -46.6492)).toBe(true);
  });

  it('deve rejeitar coordenadas fora dos limites da Terra', () => {
    expect(validateCoordinates(95.0, -46.0)).toBe(false); // latitude > 90
    expect(validateCoordinates(-23.0, 200.0)).toBe(false); // longitude > 180
    expect(validateCoordinates(NaN, -46.0)).toBe(false);
  });
});

describe('Attack Monitor - Detecção e Registro de Ataques', () => {
  beforeEach(() => {
    attackMonitor.clearHistory();
  });

  it('deve registrar incidente de segurança e incrementar contador', () => {
    attackMonitor.reportIncident('xss_probe', 'Tentativa de injeção interceptada', 'high');
    const stats = attackMonitor.getStats();

    expect(stats.totalBlocked).toBe(1);
    expect(stats.highSeverityCount).toBe(1);
    expect(stats.recentIncidents[0].type).toBe('xss_probe');
  });

  it('deve notificar listeners quando um incidente for detectado', () => {
    let captured = null;
    const unsub = attackMonitor.onIncident((inc) => {
      captured = inc;
    });

    attackMonitor.reportIncident('flood_attack', 'Flooding de requisições bloqueado', 'medium');
    expect(captured).not.toBeNull();
    // @ts-expect-error test check
    expect(captured?.type).toBe('flood_attack');

    unsub();
  });
});
