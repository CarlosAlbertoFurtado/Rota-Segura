import { describe, it, expect } from 'vitest';
import { calculateSafetyRoutes } from '../services/routingService';
import { INITIAL_LOCATIONS, INITIAL_SAFE_HAVENS, INITIAL_ALERTS } from '../services/mockData';

describe('Algoritmo de Rotas Seguras (Pedestrian Safety Routing)', () => {
  it('deve retornar ao menos 1 rota pedestre real e classificar a primeira como safest', async () => {
    const origin = INITIAL_LOCATIONS[0];
    const destination = INITIAL_LOCATIONS[3];

    const routes = await calculateSafetyRoutes(origin, destination, INITIAL_SAFE_HAVENS, INITIAL_ALERTS);

    expect(routes.length).toBeGreaterThanOrEqual(1);
    expect(routes.length).toBeLessThanOrEqual(3);
    expect(routes[0].tier).toBe('safest');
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
