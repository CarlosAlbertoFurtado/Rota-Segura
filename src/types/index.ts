export interface Coordinates {
  lat: number;
  lng: number;
}

export interface LocationPoint {
  id: string;
  name: string;
  address: string;
  coords: Coordinates;
}

export type SafeHavenType = 'pharmacy_24h' | 'gas_station' | 'police' | 'verified_partner' | 'metro';

export interface SafeHaven {
  id: string;
  name: string;
  type: SafeHavenType;
  coords: Coordinates;
  address: string;
  openHours: string;
  isVerified: boolean;
  verifiedAt?: string;
  sourceName?: string;
  sourceUrl?: string;
  phone?: string;
  description?: string;
}

export type AlertType = 'poor_lighting' | 'deserted' | 'harassment' | 'followed' | 'suspicious';

export interface CommunityAlert {
  id: string;
  type: AlertType;
  title: string;
  coords: Coordinates;
  streetName: string;
  description: string;
  createdAt: string;
  upvotes: number;
  isActive: boolean;
}

export type RouteTier = 'safest' | 'balanced' | 'fastest';

export interface RouteInstruction {
  instruction: string;
  coordinate: Coordinates;
  routeIndex: number;
  distanceMeters: number;
}

export interface RouteOption {
  id: string;
  tier: RouteTier;
  title: string;
  subtitle: string;
  distanceKm: number;
  durationMinutes: number;
  safetyScore: number;
  lightingScore: number;
  crowdScore: number;
  safeHavensCount: number;
  alertsCount: number;
  coordinates: [number, number][];
  instructions?: RouteInstruction[];
  summaryHighlights: string[];
  warnings: string[];
  color: string;
}

// Nova Estrutura: Recados Reais entre Mulheres (Sororidade & Vida Real)
export interface GuardianTip {
  id: string;
  authorName: string;
  authorLevel: string;
  streetName: string;
  coords: Coordinates;
  tags: string[]; // ex: ['Guarita com Vigia', 'Calçada Esquerda Iluminada', 'Ponto no Breu']
  message: string;
  createdAt: string;
  thanksCount: number;
  isUrgent?: boolean;
  feltSafe?: boolean;
}

export interface SafetyReviewInput {
  streetName: string;
  coords: Coordinates;
  tags: string[];
  message: string;
  feltSafe: boolean;
  alertType?: AlertType;
}
