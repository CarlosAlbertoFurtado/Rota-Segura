import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { calculateSafetyRoutes } from '../services/routingService';
import { INITIAL_LOCATIONS, INITIAL_SAFE_HAVENS, INITIAL_ALERTS } from '../services/mockData';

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

  it('deve retornar ao menos 1 rota pedestre real e classificar a primeira como safest', async () => {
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
});
