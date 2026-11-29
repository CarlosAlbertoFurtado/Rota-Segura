import type { SafeHaven, CommunityAlert, LocationPoint, GuardianStats, GuardianTip } from '../types';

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

// Recados reais, situacionais e empáticos deixados por usuárias
export const INITIAL_TIPS: GuardianTip[] = [
  {
    id: 'tip-1',
    authorName: 'Camila R.',
    authorLevel: 'Guardiã Ouro',
    streetName: 'Rua Augusta (próx. ao nº 1400)',
    coords: { lat: -23.5539, lng: -46.6572 },
    tags: ['🏢 Portaria com Vigia', '💡 Calçada Esquerda Melhor'],
    message: 'Meninas, desçam pela calçada da esquerda! O prédio comercial do nº 1380 tem segurança de pé na calçada até 01h. A calçada da direita tá escura por causa dos tapumes da obra.',
    createdAt: 'Há 18 min',
    thanksCount: 34
  },
  {
    id: 'tip-2',
    authorName: 'Mariana S.',
    authorLevel: 'Guardiã Prata',
    streetName: 'Av. Paulista x Rua Haddock Lobo',
    coords: { lat: -23.5583, lng: -46.6601 },
    tags: ['☕ Comércio Aberto', '✨ Ponto Seguro'],
    message: 'A padaria da esquina fica aberta até 00h e os atendentes são super acolhedores. Se sentir que alguém está atrás de você no metrô, entra direto lá e pede pra esperar o Uber.',
    createdAt: 'Há 45 min',
    thanksCount: 52
  },
  {
    id: 'tip-3',
    authorName: 'Larissa M.',
    authorLevel: 'Guardiã Iniciante',
    streetName: 'Rua Luís Coelho (Travessa)',
    coords: { lat: -23.5550, lng: -46.6599 },
    tags: ['⚠️ Ponto no Breu', '🚶‍♀️ Rua Deserta'],
    message: 'Não cortem por essa travessa depois das 22h! Apagaram 3 postes de luz e não tem ninguém na rua. Prefiram dar a volta pela Consolação que é 3 minutos a mais mas é movimentada.',
    createdAt: 'Ontem às 23h15',
    thanksCount: 89,
    isUrgent: true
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

export const INITIAL_GUARDIAN_STATS: GuardianStats = {
  score: 420,
  level: 'Guardiã Prata',
  reviewsGiven: 8,
  womenHelped: 47,
  badges: ['Primeira Dica', 'Protetora da Noite', 'Voz da Comunidade']
};
