import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calculateSafetyRoutes, resolveTurnModifier } from '../services/routingService';
import { navigationVoiceService } from '../services/navigationVoiceService';
import { INITIAL_LOCATIONS, INITIAL_SAFE_HAVENS, INITIAL_ALERTS } from './fixtures';

describe('Algoritmo de Rotas Seguras (Pedestrian Safety Routing)', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          routes: [
            {
              distance: 920,
              duration: 660,
              geometry: {
                coordinates: [
                  [-46.6601, -23.5583],
                  [-46.6585, -23.5561],
                  [-46.6572, -23.5539]
                ]
              }
            },
            {
              distance: 780,
              duration: 540,
              geometry: {
                coordinates: [
                  [-46.6601, -23.5583],
                  [-46.6592, -23.5559],
                  [-46.6572, -23.5539]
                ]
              }
            }
          ]
        })
      })
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('deve converter a resposta do roteador em alternativas pedestres classificadas', async () => {
    const origin = INITIAL_LOCATIONS[0];
    const destination = INITIAL_LOCATIONS[3];

    const routes = await calculateSafetyRoutes(origin, destination, INITIAL_SAFE_HAVENS, INITIAL_ALERTS);

    expect(routes.length).toBe(2);
    expect(routes[0].tier).toBe('safest');
    expect(routes[1].tier).toBe('fastest');
  });

  it('a rota safest deve ter score igual ou superior às demais alternativas', async () => {
    const origin = INITIAL_LOCATIONS[0];
    const destination = INITIAL_LOCATIONS[3];

    const routes = await calculateSafetyRoutes(origin, destination, INITIAL_SAFE_HAVENS, INITIAL_ALERTS);
    const safest = routes[0];

    routes.slice(1).forEach((alt) => {
      expect(safest.safetyScore).toBeGreaterThanOrEqual(alt.safetyScore);
    });
  });

  it('corrige uma instrução direita/esquerda que contradiz a geometria da rota', () => {
    expect(resolveTurnModifier([[0, 0], [1, 0], [1, 1]], [0, 1], 'left')).toBe('right');
    expect(resolveTurnModifier([[0, 0], [0, 1], [1, 1]], [1, 0], 'right')).toBe('left');
  });

  it('preserva o modificador quando a geometria confirma a direção recebida', () => {
    expect(resolveTurnModifier([[0, 0], [1, 0], [1, 1]], [0, 1], 'right')).toBe('right');
  });

  it('seleciona a instrução da próxima conversão, sem pular para a conversão seguinte', () => {
    const route = {
      id: 'voice-test', tier: 'safest' as const, title: 'Teste', subtitle: '', distanceKm: 0.7,
      durationMinutes: 10, safetyScore: 0, lightingScore: 0, crowdScore: 0, safeHavensCount: 0,
      alertsCount: 0, coordinates: [[0, 0], [0, 0.001], [0, 0.002], [0, 0.003], [0, 0.004], [0, 0.005], [0, 0.006]] as [number, number][],
      summaryHighlights: [], warnings: [], color: '#000',
      instructions: [
        { instruction: 'Vire à direita.', coordinate: { lat: 0, lng: 0.002 }, routeIndex: 2, distanceMeters: 100 },
        { instruction: 'Vire à esquerda.', coordinate: { lat: 0, lng: 0.005 }, routeIndex: 5, distanceMeters: 100 }
      ]
    };
    const guidance = navigationVoiceService.computeLiveGuidance(
      { lat: 0, lng: 0.001 },
      { id: 'dest', name: 'Destino', address: '', coords: { lat: 0, lng: 0.006 } },
      route,
      []
    );
    expect(guidance.instruction).toContain('direita');
    expect(guidance.instruction).not.toContain('esquerda');
    expect(guidance.voiceInstruction).toContain('direita');
  });
});
