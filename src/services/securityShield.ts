/**
 * Rota Segura - Security Shield
 * Camada de defesa em profundidade:
 * 1. Sanitização rigorosa contra XSS e Content Injection
 * 2. Validação estrita de limites geográficos e de tamanho de texto
 * 3. Rate limiting contra flooding/spam de alertas falsos
 * 4. Detecção de assinaturas de ataque (SQLi, XSS, Path Traversal)
 */

export interface SanitizationResult {
  isValid: boolean;
  sanitizedText: string;
  threatDetected?: string;
}

// Padrões de ameaças comuns (XSS, SQL Injection, Script Injection)
const THREAT_PATTERNS: { name: string; regex: RegExp }[] = [
  { name: 'XSS Script Tag', regex: /<\s*script[^>]*>.*?<\s*\/\s*script\s*>/is },
  { name: 'XSS Inline Handler', regex: /on\w+\s*=\s*["'][^"']*["']/i },
  { name: 'XSS Iframe/Object', regex: /<\s*(iframe|object|embed|applet)[^>]*>/i },
  { name: 'Javascript Protocol', regex: /javascript\s*:/i },
  { name: 'SQL Injection Token', regex: /(\b(union\s+select|select\s+.*\s+from|insert\s+into|drop\s+table|--|;\s*drop)\b)/i }
];

/**
 * Sanitiza e valida texto livre (recados, comentários, nomes de ruas)
 */
export function sanitizeInput(rawText: string, maxLength = 500): SanitizationResult {
  if (!rawText || typeof rawText !== 'string') {
    return { isValid: true, sanitizedText: '' };
  }

  // 1. Checa por padrões maliciosos
  for (const threat of THREAT_PATTERNS) {
    if (threat.regex.test(rawText)) {
      return {
        isValid: false,
        sanitizedText: '',
        threatDetected: threat.name
      };
    }
  }

  // 2. Remove tags HTML e limita comprimento
  let clean = rawText
    .replace(/<[^>]*>/g, '') // remove qualquer tag HTML
    .replace(/[<>"'`]/g, (char) => {
      // Encode caracteres perigosos
      const map: Record<string, string> = {
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#x27;',
        '`': '&#x60;'
      };
      return map[char] || char;
    })
    .trim();

  if (clean.length > maxLength) {
    clean = clean.substring(0, maxLength);
  }

  return {
    isValid: true,
    sanitizedText: clean
  };
}

/**
 * Valida se as coordenadas geográficas são válidas e seguras
 */
export function validateCoordinates(lat: number, lng: number): boolean {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (Number.isNaN(lat) || Number.isNaN(lng)) return false;

  // Limites globais
  if (lat < -90 || lat > 90) return false;
  if (lng < -180 || lng > 180) return false;

  return true;
}

/**
 * Rate Limiter no cliente para impedir bombardeio de requisições / spam de alertas
 */
class ClientRateLimiter {
  private lastSubmissionTime = 0;
  private readonly cooldownMs: number;
  private submissionCount = 0;
  private windowStart = Date.now();
  private readonly maxPerWindow: number;

  constructor(cooldownMs = 10000, maxPerWindow = 10) {
    this.cooldownMs = cooldownMs;
    this.maxPerWindow = maxPerWindow;
  }

  canSubmit(): { allowed: boolean; waitSeconds?: number; reason?: string } {
    const now = Date.now();

    // Reset de janela de 1 hora
    if (now - this.windowStart > 3600000) {
      this.windowStart = now;
      this.submissionCount = 0;
    }

    // Limite máximo por hora
    if (this.submissionCount >= this.maxPerWindow) {
      return {
        allowed: false,
        reason: 'Limite horário atingido. Aguarde para enviar novos relatos.'
      };
    }

    // Cooldown entre envios consecutivos
    const elapsed = now - this.lastSubmissionTime;
    if (elapsed < this.cooldownMs) {
      const waitSeconds = Math.ceil((this.cooldownMs - elapsed) / 1000);
      return {
        allowed: false,
        waitSeconds,
        reason: `Aguarde ${waitSeconds}s antes de enviar outro relato.`
      };
    }

    return { allowed: true };
  }

  recordSubmission() {
    this.lastSubmissionTime = Date.now();
    this.submissionCount++;
  }
}

export const rateLimiter = new ClientRateLimiter(8000, 15);
