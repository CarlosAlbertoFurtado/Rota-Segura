// Synthetic fixture locations are used only by routing tests, never by the production app.
import type { SafeHaven, CommunityAlert, LocationPoint } from '../types';

export const INITIAL_LOCATIONS: LocationPoint[] = [
  {
    id: 'loc-1',
    name: 'Metrô Consolação',
    address: 'Av. Paulista, 2163 - Bela Vista',
    coords: { lat: -23.5583, lng: -46.6601 }
  },
  {
    id: 'loc-2',
    name: 'Largo da Batata',
    address: 'Av. Brigadeiro Faria Lima, Pinheiros',
    coords: { lat: -23.5684, lng: -46.6934 }
  },
  {
    id: 'loc-3',
    name: 'MASP - Museu de Arte de SP',
    address: 'Av. Paulista, 1578 - Bela Vista',
    coords: { lat: -23.5614, lng: -46.6558 }
  },
  {
    id: 'loc-4',
    name: 'Rua Augusta, 1400',
    address: 'R. Augusta, 1400 - Consolação',
    coords: { lat: -23.5539, lng: -46.6572 }
  },
  {
    id: 'loc-5',
    name: 'Estação Paulista (Linha Amarela)',
    address: 'R. da Consolação, 2465 - Consolação',
    coords: { lat: -23.5552, lng: -46.6621 }
  }
];

export const INITIAL_SAFE_HAVENS: SafeHaven[] = [
  {
    id: 'sh-1',
    name: 'Droga Raia 24 Horas',
    type: 'pharmacy_24h',
    coords: { lat: -23.5595, lng: -46.6588 },
    address: 'Av. Paulista, 1850',
    openHours: '24 Horas',
    isVerified: true,
    phone: '(11) 3288-4000',
    description: 'Farmácia com equipe treinada no protocolo de acolhimento e área iluminada.'
  },
  {
    id: 'sh-2',
    name: 'Drogasil 24 Horas',
    type: 'pharmacy_24h',
    coords: { lat: -23.5562, lng: -46.6631 },
    address: 'R. da Consolação, 2300',
    openHours: '24 Horas',
    isVerified: true,
    description: 'Segurança privada na entrada e câmeras de monitoramento voltadas para a calçada.'
  },
  {
    id: 'sh-3',
    name: 'Posto Ipiranga Am/Pm 24h',
    type: 'gas_station',
    coords: { lat: -23.5574, lng: -46.6565 },
    address: 'R. Bela Cintra, 890',
    openHours: '24 Horas',
    isVerified: true,
    description: 'Conveniência aberta a noite toda, pátio amplo e bem iluminado.'
  },
  {
    id: 'sh-4',
    name: 'Base PM - Praça do Ciclista',
    type: 'police',
    coords: { lat: -23.5630, lng: -46.6535 },
    address: 'Av. Paulista esq. c/ Rua da Consolação',
    openHours: '24 Horas',
    isVerified: true,
    phone: '190',
    description: 'Ponto fixo com viaturas e policiais 24 horas.'
  }
];

export const INITIAL_ALERTS: CommunityAlert[] = [
  {
    id: 'alt-1',
    type: 'poor_lighting',
    title: 'Postes apagados há 3 dias',
    streetName: 'Rua Antônio Carlos',
    coords: { lat: -23.5578, lng: -46.6618 },
    description: 'Trecho com postes queimados. Muito escuro após 21h.',
    createdAt: 'Há 2 dias',
    upvotes: 18,
    isActive: true
  },
  {
    id: 'alt-2',
    type: 'harassment',
    title: 'Relato de importunação/homens encarando',
    streetName: 'Alameda Santos, próx. ao nº 1100',
    coords: { lat: -23.5645, lng: -46.6520 },
    description: 'Homem de bicicleta intimidando mulheres saindo do metrô.',
    createdAt: 'Ontem à noite',
    upvotes: 27,
    isActive: true
  }
];
