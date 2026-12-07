import { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { InteractiveMap } from './components/InteractiveMap';
import { RouteSearchSheet } from './components/RouteSearchSheet';
import { RouteComparisonCard } from './components/RouteComparisonCard';
import { ReviewModal } from './components/ReviewModal';
import { ShareTripModal } from './components/ShareTripModal';
import { GuardianModal } from './components/GuardianModal';
import { SOSModal } from './components/SOSModal';
import { GuardianFeedModal } from './components/GuardianFeedModal';
import { ActiveNavigationOverlay } from './components/ActiveNavigationOverlay';
import { WelcomeOnboardingModal } from './components/WelcomeOnboardingModal';
import { LiveMonitorView } from './components/LiveMonitorView';
import { SecurityMonitorModal } from './components/SecurityMonitorModal';
import { CommunityWelcomeDrawer } from './components/CommunityWelcomeDrawer';
import { LandingPage } from './components/LandingPage';

import type {
  LocationPoint,
  RouteOption,
  SafeHaven,
  CommunityAlert,
  GuardianStats,
  SafetyReviewInput,
  GuardianTip,
  Coordinates
} from './types';

import {
  INITIAL_LOCATIONS,
  INITIAL_SAFE_HAVENS,
  INITIAL_ALERTS,
  INITIAL_GUARDIAN_STATS,
  INITIAL_TIPS
} from './services/mockData';

import { calculateSafetyRoutes } from './services/routingService';
import { isSupabaseConfigured } from './services/supabase';
import {
  loadCommunityAlerts,
  loadSafeHavens,
  loadGuardianTips,
  sendStreetReview,
  thankGuardianTip,
  subscribeToRealtimeAlerts,
  subscribeToRealtimeTips
} from './services/supabaseService';

const OFFICIAL_APP_URL = 'https://rota-red-beta.vercel.app/';
const LANDING_PAGE_URL = 'https://landing-page-rota-segura.vercel.app/';

export function App() {
  const [origin, setOrigin] = useState<LocationPoint>(INITIAL_LOCATIONS[0]);
  const [destination, setDestination] = useState<LocationPoint>(INITIAL_LOCATIONS[3]);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-safest');
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLocatingGps, setIsLocatingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsWatchTrigger, setGpsWatchTrigger] = useState<number>(0);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  // Rastreamento Contínuo de GPS Real
  useEffect(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        setGpsError(null);
      },
      (err) => {
        console.warn('GPS watchPosition info:', err.message);
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [gpsWatchTrigger]);

  // Estados de Comunidade (se Supabase ativo, inicia vazio e carrega 100% da nuvem)
  const [safeHavens, setSafeHavens] = useState<SafeHaven[]>(() => {
    if (isSupabaseConfigured) return [];
    const saved = localStorage.getItem('rs_safe_havens');
    return saved ? JSON.parse(saved) : INITIAL_SAFE_HAVENS;
  });

  const [alerts, setAlerts] = useState<CommunityAlert[]>(() => {
    if (isSupabaseConfigured) return [];
    const saved = localStorage.getItem('rs_alerts');
    return saved ? JSON.parse(saved) : INITIAL_ALERTS;
  });

  const [tips, setTips] = useState<GuardianTip[]>(() => {
    if (isSupabaseConfigured) return [];
    const saved = localStorage.getItem('rs_tips');
    return saved ? JSON.parse(saved) : INITIAL_TIPS;
  });

  const [guardianStats, setGuardianStats] = useState<GuardianStats>(() => {
    const saved = localStorage.getItem('rs_guardian_stats');
    return saved ? JSON.parse(saved) : INITIAL_GUARDIAN_STATS;
  });

  // Estados de Modais
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [draftReportCoords, setDraftReportCoords] = useState<Coordinates | undefined>(undefined);
  const [draftReportStreet, setDraftReportStreet] = useState<string>('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isGuardianModalOpen, setIsGuardianModalOpen] = useState(false);
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [isFeedModalOpen, setIsFeedModalOpen] = useState(false);
  const [isSecurityModalOpen, setIsSecurityModalOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(false);
  const [showLanding, setShowLanding] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('app') === 'true' || params.get('monitor') === 'true') {
        return false;
      }
      // No domínio oficial do app, abre o mapa diretamente
      if (window.location.hostname === 'rota-red-beta.vercel.app') {
        return false;
      }
      return true;
    }
    return true;
  });
  const [isMonitorMode, setIsMonitorMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      return params.get('monitor') === 'true';
    }
    return false;
  });

  // 1. Sincronização inicial com o Supabase e escuta Realtime
  useEffect(() => {
    async function initCloudData() {
      const [cloudHavens, cloudAlerts, cloudTips] = await Promise.all([
        loadSafeHavens(),
        loadCommunityAlerts(),
        loadGuardianTips()
      ]);
      setSafeHavens(cloudHavens);
      setAlerts(cloudAlerts);
      setTips(cloudTips);
    }
    initCloudData();

    // Ouve novos alertas e novas dicas postadas por outras mulheres em tempo real (sem duplicar)
    const unsubAlerts = subscribeToRealtimeAlerts((newAlert) => {
      setAlerts(prev => {
        const exists = prev.some(
          a => a.id === newAlert.id || (a.streetName === newAlert.streetName && a.title === newAlert.title && a.createdAt === 'Agora mesmo')
        );
        return exists ? prev : [newAlert, ...prev];
      });
    });

    const unsubTips = subscribeToRealtimeTips((newTip) => {
      setTips(prev => {
        const exists = prev.some(
          t => t.id === newTip.id || (t.streetName === newTip.streetName && t.message === newTip.message && t.createdAt === 'Agora mesmo')
        );
        return exists ? prev : [newTip, ...prev];
      });
    });

    return () => {
      unsubAlerts();
      unsubTips();
    };
  }, []);

  // 2. Recalcular rotas sempre que origem, destino, alertas ou dicas mudarem
  useEffect(() => {
    async function updateRoutes() {
      if (origin && destination) {
        const calculated = await calculateSafetyRoutes(origin, destination, safeHavens, alerts, tips);
        setRoutes(calculated);
        if (calculated.length > 0) {
          setSelectedRouteId(calculated[0].id);
        }
      }
    }
    updateRoutes();
  }, [origin, destination, safeHavens, alerts, tips]);

  useEffect(() => {
    localStorage.setItem('rs_alerts', JSON.stringify(alerts));
  }, [alerts]);

  useEffect(() => {
    localStorage.setItem('rs_tips', JSON.stringify(tips));
  }, [tips]);

  useEffect(() => {
    localStorage.setItem('rs_guardian_stats', JSON.stringify(guardianStats));
  }, [guardianStats]);

  const handleSwapLocations = () => {
    const temp = origin;
    setOrigin(destination);
    setDestination(temp);
  };

  const handleUseCurrentLocation = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGpsError('Seu navegador não oferece suporte à localização por GPS.');
      return;
    }

    setIsLocatingGps(true);
    setGpsError(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        };
        setUserLocation(coords);
        setOrigin({
          id: 'current-gps',
          name: 'Meu GPS Atual',
          address: 'Obtido via localização do aparelho',
          coords
        });
        setGpsWatchTrigger((n) => n + 1);
        setIsLocatingGps(false);
      },
      (err) => {
        setIsLocatingGps(false);
        if (userLocation) {
          setOrigin({
            id: 'current-gps',
            name: 'Meu GPS Atual',
            address: 'Obtido via localização do aparelho',
            coords: userLocation
          });
          return;
        }
        if (err.code === 1) {
          setGpsError('Permissão de localização bloqueada. Toque no cadeado ao lado do endereço do site e ative a Localização.');
        } else if (err.code === 3) {
          setGpsError('Tempo esgotado ao buscar o sinal de GPS. Tente novamente perto de uma janela ou área aberta.');
        } else {
          setGpsError('Não foi possível obter sua localização agora. Verifique se o GPS do celular está ligado.');
        }
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 5000 }
    );
  };

  const handleSubmitReview = async (review: SafetyReviewInput) => {
    // 1. Envia para o Supabase (Nuvem)
    await sendStreetReview(review, 'Você (Guardiã)', guardianStats.level);

    // 2. Cria o novo recado visível no Mural da Rede
    const newTip: GuardianTip = {
      id: `tip-${Date.now()}`,
      authorName: 'Você (Guardiã)',
      authorLevel: guardianStats.level,
      streetName: review.streetName,
      coords: review.coords,
      tags: review.tags.length > 0 ? review.tags : ['Dica de Segurança'],
      message: review.message || (review.feltSafe ? 'Trecho tranquilo e seguro neste horário.' : 'Atenção redobrada neste trecho à noite.'),
      createdAt: 'Agora mesmo',
      thanksCount: 0,
      isUrgent: Boolean(review.alertType)
    };
    setTips(prev => [newTip, ...prev]);

    // 3. Atualiza gamificação da Guardiã (+20 pontos)
    setGuardianStats(prev => ({
      ...prev,
      score: prev.score + 20,
      reviewsGiven: prev.reviewsGiven + 1,
      womenHelped: prev.womenHelped + 4
    }));

    // 4. Se registrou um alerta, adiciona no estado de alertas
    if (review.alertType) {
      const newAlert: CommunityAlert = {
        id: `alert-${Date.now()}`,
        type: review.alertType,
        title: review.message || 'Alerta registrado por Guardiã',
        streetName: review.streetName,
        coords: review.coords,
        description: review.message || 'Ponto de atenção reportado recentemente.',
        createdAt: 'Agora mesmo',
        upvotes: 1,
        isActive: true
      };
      setAlerts(prev => [newAlert, ...prev]);
    }
  };

  const handleThankTip = (tipId: string) => {
    setTips(prev =>
      prev.map(t => {
        if (t.id === tipId) {
          const nextCount = t.thanksCount + 1;
          void thankGuardianTip(tipId, nextCount);
          return { ...t, thanksCount: nextCount };
        }
        return t;
      })
    );
  };

  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];

  const handleSimulateStep = () => {
    if (!selectedRoute || selectedRoute.coordinates.length === 0) return;
    setUserLocation(prev => {
      if (!prev) {
        const first = selectedRoute.coordinates[0];
        return { lat: first[0], lng: first[1] };
      }
      let minIdx = 0;
      let minDist = Infinity;
      selectedRoute.coordinates.forEach(([lat, lng], idx) => {
        const d = Math.hypot(lat - prev.lat, lng - prev.lng);
        if (d < minDist) {
          minDist = d;
          minIdx = idx;
        }
      });
      const nextIdx = Math.min(minIdx + 1, selectedRoute.coordinates.length - 1);
      const nextCoord = selectedRoute.coordinates[nextIdx];
      return { lat: nextCoord[0], lng: nextCoord[1] };
    });
  };

  // Se o usuário abriu um Link do Anjo (?monitor=true) ou clicou no simulador
  if (isMonitorMode && selectedRoute) {
    return (
      <LiveMonitorView
        route={selectedRoute}
        origin={origin}
        destination={destination}
        safeHavens={safeHavens}
        alerts={alerts}
        onExitMonitor={() => {
          setIsMonitorMode(false);
          if (typeof window !== 'undefined') {
            window.history.replaceState({}, '', window.location.pathname);
          }
        }}
      />
    );
  }

  const handleEnterApp = () => {
    if (typeof window !== 'undefined' && window.location.hostname.includes('landing-page')) {
      window.location.href = `${OFFICIAL_APP_URL}?app=true`;
      return;
    }
    setShowLanding(false);
  };

  const handleOpenLanding = () => {
    if (typeof window !== 'undefined' && window.location.hostname === 'rota-red-beta.vercel.app') {
      window.location.href = LANDING_PAGE_URL;
      return;
    }
    setShowLanding(true);
  };

  // Landing Page inicial explicativa (Versão Beta)
  if (showLanding) {
    return (
      <>
        <LandingPage
          onEnterApp={handleEnterApp}
          onOpenSOS={() => setIsSOSModalOpen(true)}
        />
        <SOSModal
          isOpen={isSOSModalOpen}
          onClose={() => setIsSOSModalOpen(false)}
        />
      </>
    );
  }

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-50 text-slate-800 overflow-hidden select-none">
      {/* 1. Header Minimalista */}
      <Header
        stats={guardianStats}
        onOpenGuardianModal={() => setIsGuardianModalOpen(true)}
        onOpenSOSModal={() => setIsSOSModalOpen(true)}
        onOpenWelcomeModal={() => setShowWelcome(true)}
        onOpenSecurityModal={() => setIsSecurityModalOpen(true)}
        onOpenFeedModal={() => setIsFeedModalOpen(true)}
        onOpenLanding={handleOpenLanding}
      />

      {/* 2. Área do Mapa e Painéis Flutuantes */}
      <div className="flex-1 relative w-full h-full overflow-hidden">
        <InteractiveMap
          routes={routes}
          selectedRouteId={selectedRouteId}
          onSelectRoute={setSelectedRouteId}
          safeHavens={safeHavens}
          alerts={alerts}
          originCoords={origin.coords}
          destinationCoords={destination.coords}
          userLocation={userLocation}
          isNavigating={isNavigating}
          onMapClick={(coords) => {
            setDraftReportCoords(coords);
            setDraftReportStreet('Ponto selecionado no mapa');
            setIsReviewModalOpen(true);
          }}
          onQuickReport={() => {
            setDraftReportCoords(userLocation || origin.coords);
            setDraftReportStreet(userLocation ? 'Minha localização atual (GPS)' : origin.name);
            setIsReviewModalOpen(true);
          }}
        />

        {/* Modo de Navegação Ativa (Anjo da Guarda com Voz e GPS) */}
        {isNavigating && selectedRoute && (
          <ActiveNavigationOverlay
            route={selectedRoute}
            destination={destination}
            safeHavens={safeHavens}
            userLocation={userLocation}
            onSimulateStep={handleSimulateStep}
            onFinishNavigation={() => {
              setIsNavigating(false);
              setIsReviewModalOpen(true);
            }}
            onOpenShareModal={() => setIsShareModalOpen(true)}
          />
        )}

        {/* Barra de Busca + Gaveta da Comunidade empilhadas (sem nunca sobrepor a busca) */}
        {!isNavigating && (
          <div className="absolute top-3 left-3 right-3 max-w-md mx-auto z-20 flex flex-col gap-2 pointer-events-none">
            <div className="pointer-events-auto">
              <RouteSearchSheet
                origin={origin}
                destination={destination}
                onSelectOrigin={setOrigin}
                onSelectDestination={setDestination}
                onSwapLocations={handleSwapLocations}
                quickLocations={INITIAL_LOCATIONS}
                onUseCurrentLocation={handleUseCurrentLocation}
                isLocatingGps={isLocatingGps}
                gpsError={gpsError}
                onSearchOpenChange={setIsSearchOpen}
              />
            </div>

            {!isSearchOpen && (
              <div className="pointer-events-auto">
                <CommunityWelcomeDrawer
                  onStartRoute={() => { }}
                  onOpenCollab={() => setIsReviewModalOpen(true)}
                  tips={tips}
                />
              </div>
            )}
          </div>
        )}

        {/* Bottom Sheet Compacto de Decisão de Rota */}
        {!isNavigating && routes.length > 0 && (
          <div className="absolute bottom-3 left-3 right-3 max-w-md mx-auto z-20 pointer-events-auto">
            <RouteComparisonCard
              routes={routes}
              selectedRouteId={selectedRouteId}
              onSelectRoute={setSelectedRouteId}
              onOpenShareModal={() => setIsShareModalOpen(true)}
              onOpenReviewModal={() => setIsReviewModalOpen(true)}
              onOpenFeedModal={() => setIsFeedModalOpen(true)}
              onStartNavigation={() => setIsNavigating(true)}
              tipsCount={tips.length}
            />
          </div>
        )}
      </div>

      {/* Modais */}
      <GuardianFeedModal
        isOpen={isFeedModalOpen}
        onClose={() => setIsFeedModalOpen(false)}
        tips={tips}
        onOpenReviewModal={() => setIsReviewModalOpen(true)}
        onThankTip={handleThankTip}
      />
      <ReviewModal
        isOpen={isReviewModalOpen}
        onClose={() => {
          setIsReviewModalOpen(false);
          setDraftReportCoords(undefined);
          setDraftReportStreet('');
        }}
        streetName={draftReportStreet || destination.name}
        reportCoords={draftReportCoords || userLocation || origin.coords}
        onSubmitReview={handleSubmitReview}
      />

      <ShareTripModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        selectedRoute={selectedRoute}
        origin={origin}
        destination={destination}
        onPreviewMonitor={() => setIsMonitorMode(true)}
      />

      <GuardianModal
        isOpen={isGuardianModalOpen}
        onClose={() => setIsGuardianModalOpen(false)}
        stats={guardianStats}
      />

      <SOSModal
        isOpen={isSOSModalOpen}
        onClose={() => setIsSOSModalOpen(false)}
      />

      <WelcomeOnboardingModal
        isOpen={showWelcome}
        onClose={() => {
          setShowWelcome(false);
          localStorage.setItem('rs_welcomed', 'true');
        }}
      />

      <SecurityMonitorModal
        isOpen={isSecurityModalOpen}
        onClose={() => setIsSecurityModalOpen(false)}
      />
    </div>
  );
}

export default App;
