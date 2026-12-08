import type { Coordinates, LocationPoint, RouteOption, SafeHaven } from '../types';
import { calculateDistanceKm } from './routingService';

export interface LiveGuidance {
  instruction: string;
  safeHavenNotice?: string;
  distanceToDestinationMeters: number;
  isArrived: boolean;
  isOffRoute: boolean;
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
    route: RouteOption,
    safeHavens: SafeHaven[]
  ): LiveGuidance {
    const coordinates = route.coordinates;
    let nearestIndex = 0;
    let nearestDistanceKm = Infinity;
    coordinates.forEach(([lat, lng], index) => {
      const distance = calculateDistanceKm(userCoords, { lat, lng });
      if (distance < nearestDistanceKm) { nearestDistanceKm = distance; nearestIndex = index; }
    });
    const finalPoint = coordinates[coordinates.length - 1];
    const destinationDistance = finalPoint ? calculateDistanceKm(userCoords, { lat: finalPoint[0], lng: finalPoint[1] }) : calculateDistanceKm(userCoords, destination.coords);
    const distanceMeters = Math.round(coordinates.slice(nearestIndex).reduce((sum, point, index, rest) => {
      if (index === 0) return sum;
      return sum + calculateDistanceKm({ lat: rest[index - 1][0], lng: rest[index - 1][1] }, { lat: point[0], lng: point[1] }) * 1000;
    }, nearestDistanceKm * 1000));
    const isArrived = destinationDistance * 1000 <= 30;
    const isOffRoute = nearestDistanceKm * 1000 > 65;

    if (isArrived) {
      return {
        instruction: `Você chegou ao destino: ${destination.name}.`,
        distanceToDestinationMeters: distanceMeters,
        isArrived: true,
        isOffRoute: false
      };
    }

    // Busca ponto seguro nas redondezas (raio de 250m)
    const nearestHaven = this.getNearestSafeHaven(userCoords, safeHavens);
    let safeHavenNotice: string | undefined;

    if (nearestHaven && nearestHaven.distanceMeters <= 250) {
      safeHavenNotice = `Ponto cadastrado a ${nearestHaven.distanceMeters}m: ${nearestHaven.haven.name}. Confirme se está aberto.`;
    } else {
      safeHavenNotice = 'Não há ponto de apoio cadastrado a até 250 m. Horários e funcionamento podem mudar.';
    }

    const nextStep = route.instructions?.find(step => step.routeIndex > nearestIndex + 2);
    let instruction = 'Siga pelo traçado destacado no mapa.';
    if (isOffRoute) instruction = 'Você parece estar fora do trajeto calculado. Pare em um local seguro e toque em Recalcular rota.';
    else if (nextStep) {
      const distanceToStep = calculateDistanceKm(userCoords, nextStep.coordinate) * 1000;
      instruction = distanceToStep < 45 ? nextStep.instruction : `Continue pelo traçado. Em cerca de ${Math.round(distanceToStep)} metros, ${nextStep.instruction.charAt(0).toLowerCase()}${nextStep.instruction.slice(1)}`;
    }

    return {
      instruction,
      safeHavenNotice,
      distanceToDestinationMeters: distanceMeters,
      isArrived: false,
      isOffRoute
    };
  }
}

export const navigationVoiceService = new NavigationVoiceService();
