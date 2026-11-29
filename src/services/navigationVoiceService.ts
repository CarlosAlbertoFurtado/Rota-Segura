import type { Coordinates, LocationPoint, RouteOption, SafeHaven } from '../types';
import { calculateDistanceKm } from './routingService';

export interface LiveGuidance {
  instruction: string;
  safeHavenNotice?: string;
  distanceToDestinationMeters: number;
  isArrived: boolean;
}

class NavigationVoiceService {
  private isVoiceEnabled = true;
  private lastSpokenText = '';
  private lastSpokenTime = 0;

  setVoiceEnabled(enabled: boolean) {
    this.isVoiceEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  getVoiceEnabled(): boolean {
    return this.isVoiceEnabled;
  }

  /**
   * Sintetiza e fala o texto em voz alta em Português
   */
  speak(text: string, force = false) {
    if (!this.isVoiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const now = Date.now();
    // Evita repetir a mesma frase em menos de 8 segundos a menos que forçado
    if (!force && text === this.lastSpokenText && now - this.lastSpokenTime < 8000) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.rate = 1.0;
      utterance.pitch = 1.05;
      utterance.volume = 1.0;

      this.lastSpokenText = text;
      this.lastSpokenTime = now;

      window.speechSynthesis.speak(utterance);
    } catch (err) {
      console.warn('Sintetizador de voz indisponivel:', err);
    }
  }

  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  /**
   * Calcula o ponto de apoio mais próximo e a distância em metros
   */
  getNearestSafeHaven(
    userCoords: Coordinates,
    safeHavens: SafeHaven[]
  ): { haven: SafeHaven; distanceMeters: number } | null {
    if (!safeHavens || safeHavens.length === 0) return null;

    let nearest: SafeHaven | null = null;
    let minDistanceKm = Infinity;

    for (const haven of safeHavens) {
      const dist = calculateDistanceKm(userCoords, haven.coords);
      if (dist < minDistanceKm) {
        minDistanceKm = dist;
        nearest = haven;
      }
    }

    if (!nearest) return null;
    return {
      haven: nearest,
      distanceMeters: Math.round(minDistanceKm * 1000)
    };
  }

  /**
   * Gera a orientação ao vivo baseada na posição atual da usuária
   */
  computeLiveGuidance(
    userCoords: Coordinates,
    destination: LocationPoint,
    _route: RouteOption,
    safeHavens: SafeHaven[]
  ): LiveGuidance {
    const distKm = calculateDistanceKm(userCoords, destination.coords);
    const distanceMeters = Math.round(distKm * 1000);
    const isArrived = distanceMeters <= 25;

    if (isArrived) {
      return {
        instruction: `Você chegou ao seu destino seguro: ${destination.name}.`,
        distanceToDestinationMeters: distanceMeters,
        isArrived: true
      };
    }

    // Busca ponto seguro nas redondezas (raio de 250m)
    const nearestHaven = this.getNearestSafeHaven(userCoords, safeHavens);
    let safeHavenNotice: string | undefined;

    if (nearestHaven && nearestHaven.distanceMeters <= 250) {
      safeHavenNotice = `Ponto seguro a ${nearestHaven.distanceMeters}m: ${nearestHaven.haven.name}`;
    }

    // Instrução de percurso
    let instruction = '';
    if (distanceMeters > 500) {
      instruction = `Siga em frente pela via iluminada. Destino a ${distanceMeters} metros.`;
    } else if (distanceMeters > 150) {
      instruction = `Continue pela calçada principal. Faltam cerca de ${distanceMeters} metros até ${destination.name}.`;
    } else {
      instruction = `Aproxime-se do destino: ${destination.name} está logo à frente (${distanceMeters}m).`;
    }

    return {
      instruction,
      safeHavenNotice,
      distanceToDestinationMeters: distanceMeters,
      isArrived: false
    };
  }
}

export const navigationVoiceService = new NavigationVoiceService();
