import { describe, it, expect } from 'vitest';
import { calculateSafetyRoutes } from '../services/routingService';
import { INITIAL_LOCATIONS, INITIAL_SAFE_HAVENS, INITIAL_ALERTS } from '../services/mockData';

describe('Algoritmo de Rotas Seguras (Pedestrian Safety Routing)', () => {
  it('deve gerar exatamente 3 alternativas distintas de rota', async () => {
    const origin = INITIAL_LOCATIONS[0];
    const destination = INITIAL_LOCATIONS[3];

    const routes = await calculateSafetyRoutes(origin, destination, INITIAL_SAFE_HAVENS, INITIAL_ALERTS);

    expect(routes).toHaveLength(3);
    const tiers = routes.map((r) => r.tier);
    expect(tiers).toContain('safest');
    expect(tiers).toContain('balanced');
    expect(tiers).toContain('fastest');
  });

  it('a rota Mais Segura deve ter score de segurança superior à Mais Rápida', async () => {
    const origin = INITIAL_LOCATIONS[0];
    const destination = INITIAL_LOCATIONS[3];

    const routes = await calculateSafetyRoutes(origin, destination, INITIAL_SAFE_HAVENS, INITIAL_ALERTS);

    const safest = routes.find((r) => r.tier === 'safest');
    const fastest = routes.find((r) => r.tier === 'fastest');

    expect(safest).toBeDefined();
    expect(fastest).toBeDefined();
    expect(safest!.safetyScore).toBeGreaterThan(fastest!.safetyScore);
  });
});
