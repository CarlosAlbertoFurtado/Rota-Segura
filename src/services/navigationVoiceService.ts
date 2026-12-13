import type { Coordinates, LocationPoint, RouteOption, SafeHaven } from '../types';
import { calculateDistanceKm } from './routingService';

export interface LiveGuidance {
  instruction: string;
  voiceInstruction?: string;
  voiceKey?: string;
  safeHavenNotice?: string;
  distanceToDestinationMeters: number;
  isArrived: boolean;
  isOffRoute: boolean;
}

class NavigationVoiceService {
  private isVoiceEnabled = true;
  private lastSpokenKey = '';
  private cachedVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.pickBestVoice();
      window.speechSynthesis.addEventListener?.('voiceschanged', () => {
        this.cachedVoice = null;
        this.pickBestVoice();
      });
    }
  }

  /**
   * Seleciona a voz brasileira mais natural, suave e acolhedora disponível no aparelho.
   * No Chrome/Edge costuma escolher vozes Neurais/Google; no iOS prioriza vozes Enhanced/Premium.
   */
  private pickBestVoice(): SpeechSynthesisVoice | null {
    if (this.cachedVoice) return this.cachedVoice;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;

    const voices = window.speechSynthesis.getVoices();
    const ptBrVoices = voices.filter(v => /^pt[-_]BR$/i.test(v.lang));
    const pool = ptBrVoices.length > 0 ? ptBrVoices : voices.filter(v => /^pt/i.test(v.lang));
    if (pool.length === 0) return null;

    const scoreVoice = (voice: SpeechSynthesisVoice): number => {
      const name = voice.name.toLowerCase();
      let score = 0;
      if (/^pt[-_]BR$/i.test(voice.lang)) score += 20;
      if (/natural|neural|online/.test(name)) score += 50;
      if (/enhanced|premium|aprimorad/.test(name)) score += 45;
      if (/francisca|thalita|fernanda|raquel|yara|camila/.test(name)) score += 35;
      if (/google/.test(name)) score += 30;
      if (/luciana/.test(name)) score += 18;
      if (/compact|espeak|festival/.test(name)) score -= 30;
      if (!voice.localService) score += 10; // vozes em nuvem tendem a ser bem mais naturais
      return score;
    };

    const sorted = [...pool].sort((a, b) => scoreVoice(b) - scoreVoice(a));
    this.cachedVoice = sorted[0] || null;
    return this.cachedVoice;
  }

  setVoiceEnabled(enabled: boolean) {
    this.isVoiceEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  getVoiceEnabled(): boolean {
    return this.isVoiceEnabled;
  }

  resetGuidance() {
    this.lastSpokenKey = '';
  }

  /**
   * Sintetiza e fala o texto com tom calmo, acolhedor e ritmo mais natural em Português
   */
  speak(text: string, force = false, dedupeKey = text) {
    if (!this.isVoiceEnabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    if (!force && dedupeKey === this.lastSpokenKey) return;

    try {
      if (force) {
        window.speechSynthesis.cancel();
      }
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'pt-BR';
      utterance.voice = this.pickBestVoice();
      // Cadência um pouco mais lenta e tom levemente mais grave/suave para transmitir calma
      utterance.rate = 0.88;
      utterance.pitch = 0.96;
      utterance.volume = 0.95;
      utterance.onerror = () => {
        if (this.lastSpokenKey === dedupeKey) this.lastSpokenKey = '';
      };

      this.lastSpokenKey = dedupeKey;

      window.speechSynthesis.speak(utterance);
      if (window.speechSynthesis.paused) window.speechSynthesis.resume();
    } catch (err) {
      this.lastSpokenKey = '';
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
        instruction: `Chegamos ao destino: ${destination.name}. Você pode encerrar a caminhada quando quiser.`,
        voiceInstruction: `Chegamos ao destino: ${destination.name}. Você pode encerrar a caminhada quando quiser.`,
        voiceKey: `arrived:${route.id}`,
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

    const nextStep = route.instructions?.find(step => step.routeIndex >= nearestIndex - 1);
    let instruction = 'Siga pelo traçado destacado no mapa.';
    let voiceInstruction: string | undefined;
    let voiceKey: string | undefined;
    if (isOffRoute) {
      instruction = 'Sua localização parece fora do trajeto calculado. Se puder, pare em um local seguro e recalcule a rota.';
      voiceInstruction = instruction;
      voiceKey = `off-route:${route.id}`;
    }
    else if (nextStep) {
      const distanceToStep = calculateDistanceKm(userCoords, nextStep.coordinate) * 1000;
      instruction = distanceToStep < 45 ? nextStep.instruction : `Continue pelo traçado. Em cerca de ${Math.round(distanceToStep)} metros, ${nextStep.instruction.charAt(0).toLowerCase()}${nextStep.instruction.slice(1)}`;
      if (distanceToStep <= 180) {
        const cue = nextStep.instruction.replace(/[.!?]+$/, '');
        voiceInstruction = distanceToStep < 45 ? `Com calma, ${cue.charAt(0).toLowerCase()}${cue.slice(1)}.` : `Vamos com calma: daqui a aproximadamente ${Math.round(distanceToStep / 10) * 10} metros, ${cue.charAt(0).toLowerCase()}${cue.slice(1)}.`;
        voiceKey = `${route.id}:${nextStep.routeIndex}:${nextStep.coordinate.lat.toFixed(5)}:${nextStep.coordinate.lng.toFixed(5)}:${cue}`;
      }
    }
    if (!voiceInstruction && nearestIndex <= 2) {
      voiceInstruction = 'Vamos com calma. Siga o caminho destacado; eu aviso antes das próximas conversões.';
      voiceKey = `start:${route.id}`;
    }

    return {
      instruction,
      voiceInstruction,
      voiceKey,
      safeHavenNotice,
      distanceToDestinationMeters: distanceMeters,
      isArrived: false,
      isOffRoute
    };
  }
}

export const navigationVoiceService = new NavigationVoiceService();
