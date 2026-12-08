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
import { RouteFeedbackModal } from './components/RouteFeedbackModal';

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

import { calculateSafetyRoutes } from './services/routingService';
import { getRouteTimeBand, loadRouteSegmentSignals, submitRouteSignal, type RouteSegmentSignal, type RouteTimeBand } from './services/routeSignals';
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
  const [origin, setOrigin] = useState<LocationPoint | null>(null);
  const [destination, setDestination] = useState<LocationPoint | null>(null);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-safest');
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [isRouteFeedbackOpen, setIsRouteFeedbackOpen] = useState(false);
  const [tripRoute, setTripRoute] = useState<RouteOption | null>(null);
  const [tripTimeBand, setTripTimeBand] = useState<RouteTimeBand>('night');
  const [routeSignals, setRouteSignals] = useState<RouteSegmentSignal[]>([]);
  const [routeSignalStatus, setRouteSignalStatus] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [isLocatingGps, setIsLocatingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [gpsWatchTrigger, setGpsWatchTrigger] = useState<number>(0);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);

  // Rastreamento Contínuo de GPS Real
  useEffect(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator) || gpsWatchTrigger === 0) return;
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
    return [];
  });

  const [alerts, setAlerts] = useState<CommunityAlert[]>(() => {
    return [];
  });

  const [tips, setTips] = useState<GuardianTip[]>(() => {
    return [];
  });

  const [guardianStats, setGuardianStats] = useState<GuardianStats>(() => {
    return { score: 0, level: 'Guardiã Iniciante', reviewsGiven: 0, womenHelped: 0, badges: [] };
  });
  const [communityStatus, setCommunityStatus] = useState<string | null>(isSupabaseConfigured ? null : 'Configure o Supabase para carregar e publicar relatos compartilhados.');
  const [routeError, setRouteError] = useState<string | null>(null);
  const [isCalculatingRoutes, setIsCalculatingRoutes] = useState(false);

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
    if (!isSupabaseConfigured) return;
    async function initCloudData() {
      const [cloudHavens, cloudAlerts, cloudTips] = await Promise.all([
        loadSafeHavens(),
        loadCommunityAlerts(),
        loadGuardianTips()
      ]);
      setSafeHavens(cloudHavens);
      setAlerts(cloudAlerts);
      setTips(cloudTips);
      setCommunityStatus(null);
    }
    initCloudData().catch(() => setCommunityStatus('Não foi possível carregar o Supabase. Verifique a conexão, as tabelas e as políticas do banco.'));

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

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setRouteSignalStatus('Mapa coletivo aguardando conexão com Supabase.');
      return;
    }
    loadRouteSegmentSignals()
      .then(setRouteSignals)
      .catch(() => setRouteSignalStatus('Mapa coletivo indisponível. Aplique a seção 9 do supabase_schema.sql para ativá-lo.'));
  }, []);

  // 2. Recalcular rotas sempre que origem, destino, alertas ou dicas mudarem
  useEffect(() => {
    let cancelled = false;
    async function updateRoutes() {
      if (!origin || !destination) { setRoutes([]); setRouteError(null); setIsCalculatingRoutes(false); return; }
      setRoutes([]);
      setIsCalculatingRoutes(true);
      setRouteError(null);
      try {
        const calculated = await calculateSafetyRoutes(origin, destination, safeHavens, alerts, tips, routeSignals, getRouteTimeBand(new Date()));
        if (cancelled) return;
        setRoutes(calculated);
        setSelectedRouteId(calculated[0]?.id || '');
      } catch (error) {
        if (cancelled) return;
        setRoutes([]);
        setRouteError(error instanceof Error ? error.message : 'Não foi possível calcular uma rota pedestre.');
      } finally {
        if (!cancelled) setIsCalculatingRoutes(false);
      }
    }
    updateRoutes();
    return () => { cancelled = true; };
  }, [origin, destination, safeHavens, alerts, tips, routeSignals]);

  const handleSwapLocations = () => {
    if (origin && destination) { setOrigin(destination); setDestination(origin); }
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
    const savedTip = await sendStreetReview(review);
    setTips(prev => prev.some(tip => tip.id === savedTip.id) ? prev : [savedTip, ...prev]);

    // A pontuação exibida é local à sessão; não há conta de usuária no projeto.
    setGuardianStats(prev => ({
      ...prev,
      score: prev.score + 20,
      reviewsGiven: prev.reviewsGiven + 1,
      womenHelped: prev.womenHelped
    }));

  };

  const handleThankTip = async (tipId: string) => {
    try {
      const thanksCount = await thankGuardianTip(tipId);
      setTips(prev => prev.map(tip => tip.id === tipId ? { ...tip, thanksCount } : tip));
    } catch (error) {
      setCommunityStatus(error instanceof Error ? error.message : 'Não foi possível salvar o agradecimento.');
    }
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
  if (isMonitorMode && selectedRoute && origin && destination) {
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
        {communityStatus && <div role="status" className="absolute top-3 left-3 right-3 z-40 mx-auto max-w-md rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">{communityStatus}</div>}
        {routeError && <div role="alert" className="absolute bottom-3 left-3 right-3 z-30 mx-auto max-w-md rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">{routeError}</div>}
        {isCalculatingRoutes && <div role="status" className="absolute bottom-3 left-3 right-3 z-30 mx-auto max-w-md rounded-xl border border-sky-200 bg-white px-3 py-2 text-center text-xs text-sky-900 shadow">Calculando caminhos pedestres e comparando os relatos próximos…</div>}
        {!isCalculatingRoutes && !routeError && origin && destination && routes.length === 0 && <div role="status" className="absolute bottom-3 left-3 right-3 z-30 mx-auto max-w-md rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-950">O serviço não encontrou um caminho a pé entre esses pontos.</div>}
        {routeSignalStatus && <div role="status" className="absolute top-[4.5rem] left-3 right-3 z-30 mx-auto max-w-md rounded-xl border border-sky-200 bg-white/95 px-3 py-2 text-[11px] text-sky-900 shadow">{routeSignalStatus}</div>}
        <InteractiveMap
          routes={routes}
          selectedRouteId={selectedRouteId}
          onSelectRoute={setSelectedRouteId}
          safeHavens={safeHavens}
          alerts={alerts}
          routeSignals={routeSignals}
          routeTimeBand={getRouteTimeBand(new Date())}
          originCoords={origin?.coords}
          destinationCoords={destination?.coords}
          userLocation={userLocation}
          isNavigating={isNavigating}
          onMapClick={(coords) => {
            setDraftReportCoords(coords);
            setDraftReportStreet('Ponto selecionado no mapa');
            setIsReviewModalOpen(true);
          }}
          onQuickReport={() => {
            setDraftReportCoords(userLocation || origin?.coords);
            setDraftReportStreet(userLocation ? 'Minha localização atual (GPS)' : origin?.name || 'Ponto selecionado no mapa');
            setIsReviewModalOpen(true);
          }}
        />

        {/* Modo de Navegação Ativa (Anjo da Guarda com Voz e GPS) */}
        {isNavigating && selectedRoute && destination && (
          <ActiveNavigationOverlay
            route={selectedRoute}
            destination={destination}
            safeHavens={safeHavens}
            userLocation={userLocation}
            onSimulateStep={handleSimulateStep}
            onFinishNavigation={() => {
              setIsNavigating(false);
              setIsRouteFeedbackOpen(true);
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
                quickLocations={[]}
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
              onStartNavigation={() => {
                if (!selectedRoute) return;
                setTripRoute(selectedRoute);
                setTripTimeBand(getRouteTimeBand(new Date()));
                setIsNavigating(true);
              }}
              tipsCount={tips.length}
              routeSignals={routeSignals}
              routeTimeBand={getRouteTimeBand(new Date())}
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
        streetName={draftReportStreet || destination?.name || ''}
        reportCoords={draftReportCoords || userLocation || origin?.coords}
        onSubmitReview={handleSubmitReview}
      />

      {tripRoute && <RouteFeedbackModal
        isOpen={isRouteFeedbackOpen}
        route={tripRoute}
        timeBand={tripTimeBand}
        onClose={() => setIsRouteFeedbackOpen(false)}
        onSkip={() => setIsRouteFeedbackOpen(false)}
        onSubmit={async (wouldRepeat) => {
          await submitRouteSignal(tripRoute, tripTimeBand, wouldRepeat);
          try {
            setRouteSignals(await loadRouteSegmentSignals());
            setRouteSignalStatus(null);
          } catch {
            setRouteSignalStatus('Sua resposta foi salva; os sinais coletivos só aparecem após 20 trajetos por trecho e faixa horária.');
          }
        }}
      />}

      {selectedRoute && origin && destination && <ShareTripModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        selectedRoute={selectedRoute}
        origin={origin}
        destination={destination}
        onPreviewMonitor={() => setIsMonitorMode(true)}
      />}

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
