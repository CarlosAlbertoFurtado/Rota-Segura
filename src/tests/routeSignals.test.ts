import { describe, expect, it } from 'vitest';
import { getRouteSegmentKeysFromCoordinates } from '../services/routeSignals';

describe('Privacidade dos sinais coletivos de rota', () => {
  it('compartilha apenas células internas e omite início e destino', () => {
    const coordinates: [number, number][] = [
      [0.001, 0.001], [0.003, 0.001], [0.005, 0.001], [0.007, 0.001], [0.009, 0.001]
    ];
    expect(getRouteSegmentKeysFromCoordinates(coordinates)).toEqual(['1:0', '2:0', '3:0']);
  });

  it('permite contribuir em um trajeto curto com uma célula interna', () => {
    const coordinates: [number, number][] = [[0.001, 0.001], [0.003, 0.001], [0.005, 0.001]];
    expect(getRouteSegmentKeysFromCoordinates(coordinates)).toEqual(['1:0']);
  });

  it('não compartilha trajetos sem células internas para proteger as pontas', () => {
    const coordinates: [number, number][] = [[0.001, 0.001], [0.003, 0.001]];
    expect(getRouteSegmentKeysFromCoordinates(coordinates)).toEqual([]);
  });
});
