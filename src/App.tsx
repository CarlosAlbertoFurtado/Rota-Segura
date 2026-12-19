import { useState, useEffect, useRef } from 'react';
import { Header } from './components/Header';
import { InteractiveMap } from './components/InteractiveMap';
import { RouteSearchSheet } from './components/RouteSearchSheet';
import { RouteComparisonCard } from './components/RouteComparisonCard';
import { ReviewModal } from './components/ReviewModal';
import { ShareTripModal } from './components/ShareTripModal';
import { SOSModal } from './components/SOSModal';
import { GuardianFeedModal } from './components/GuardianFeedModal';
import { ActiveNavigationOverlay } from './components/ActiveNavigationOverlay';
import { WelcomeOnboardingModal } from './components/WelcomeOnboardingModal';
import { SharedTripMonitorView } from './components/SharedTripMonitorView';
import { CommunityWelcomeDrawer } from './components/CommunityWelcomeDrawer';
import { LandingPage } from './components/LandingPage';
import { RouteFeedbackModal } from './components/RouteFeedbackModal';
import { PrivacyModal } from './components/PrivacyModal';
import { createSharedTrip, endSharedTrip, updateSharedTripLocation, type SharedTripTokens } from './services/sharedTrips';

import type {
  LocationPoint,
  RouteOption,
  SafeHaven,
  CommunityAlert,
  SafetyReviewInput,
  GuardianTip,
  Coordinates
} from './types';

import { calculateDistanceKm, calculateSafetyRoutes } from './services/routingService';
import { navigationVoiceService } from './services/navigationVoiceService';
import { getRouteTimeBand, loadRouteSegmentSignals, submitRouteSignal, type RouteSegmentSignal, type RouteTimeBand } from './services/routeSignals';
import { isSupabaseConfigured } from './services/supabase';
import {
  loadCommunityAlerts,
  loadSafeHavens,
  loadGuardianTips,
  sendStreetReview,
  thankGuardianTip,
  reportCommunityContent,
  deleteMyAppData,
  subscribeToRealtimeAlerts,
  subscribeToRealtimeTips
} from './services/supabaseService';

const OFFICIAL_APP_URL = 'https://rota-red-beta.vercel.app/';
const LANDING_PAGE_URL = 'https://landing-page-rota-segura.vercel.app/';

export function App() {
  const [monitorToken] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const value = new URLSearchParams(window.location.search).get('monitor');
    return value && value !== 'true' ? value : null;
  });
  const [origin, setOrigin] = useState<LocationPoint | null>(null);
  const [destination, setDestination] = useState<LocationPoint | null>(null);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('route-safest');
  const [isNavigating, setIsNavigating] = useState<boolean>(false);
  const [isRouteFeedbackOpen, setIsRouteFeedbackOpen] = useState(false);
  const [tripRoute, setTripRoute] = useState<RouteOption | null>(null);
  const [tripTimeBand, setTripTimeBand] = useState<RouteTimeBand>('night');
  const [activeShareTokens, setActiveShareTokens] = useState<SharedTripTokens | null>(null);
  const latestLocationRef = useRef<Coordinates | null>(null);
  const lastSharedLocationAtRef = useRef(0);
  const [routeSignals, setRouteSignals] = useState<RouteSegmentSignal[]>([]);
  const [routeSignalStatus, setRouteSignalStatus] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<Coordinates | null>(null);
  const [gpsPositionAt, setGpsPositionAt] = useState<number | null>(null);
  const [isLocatingGps, setIsLocatingGps] = useState<boolean>(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isStartingNavigation, setIsStartingNavigation] = useState(false);
  const [navigationStatus, setNavigationStatus] = useState<string | null>(null);

  // GPS é observado somente enquanto uma caminhada está ativa.
  useEffect(() => {
    if (typeof window === 'undefined' || !('geolocation' in navigator) || !isNavigating) return;
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        setGpsPositionAt(Date.now());
        setGpsError(null);
      },
      (err) => {
        console.warn('GPS watchPosition info:', err.message);
        setGpsError('O GPS parou de atualizar. Confira a permissão de localização.');
      },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 15000 }
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [isNavigating]);

  useEffect(() => {
    if (!isNavigating) navigationVoiceService.stop();
  }, [isNavigating]);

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

  const [communityStatus, setCommunityStatus] = useState<string | null>(isSupabaseConfigured ? null : 'Configure o Supabase para carregar e publicar relatos compartilhados.');
  const [routeError, setRouteError] = useState<string | null>(null);
  const [isCalculatingRoutes, setIsCalculatingRoutes] = useState(false);

  // Estados de Modais
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [draftReportCoords, setDraftReportCoords] = useState<Coordinates | undefined>(undefined);
  const [draftReportStreet, setDraftReportStreet] = useState<string>('');
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [isSOSModalOpen, setIsSOSModalOpen] = useState(false);
  const [isFeedModalOpen, setIsFeedModalOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);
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
  useEffect(() => { latestLocationRef.current = userLocation; }, [userLocation]);

  useEffect(() => {
    if (!activeShareTokens || !isNavigating) return;
    const timer = window.setInterval(() => {
      const location = latestLocationRef.current;
      if (!location || Date.now() - lastSharedLocationAtRef.current < 10000) return;
      lastSharedLocationAtRef.current = Date.now();
      void updateSharedTripLocation(activeShareTokens.ownerToken, location).catch(() => {
        setNavigationStatus('Não consegui atualizar o link compartilhado. Confira a conexão; a pessoa que recebeu pode ver uma posição desatualizada.');
      });
    }, 5000);
    return () => window.clearInterval(timer);
  }, [activeShareTokens, isNavigating]);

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
    const refreshCommunity = () => initCloudData().catch(() => setCommunityStatus('Não foi possível carregar o Supabase. Verifique a conexão, as tabelas e as políticas do banco.'));
    void refreshCommunity();
    const refreshTimer = window.setInterval(refreshCommunity, 60000);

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
      window.clearInterval(refreshTimer);
    };
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setRouteSignalStatus('Mapa coletivo aguardando conexão com Supabase.');
      return;
    }
    const refreshSignals = () => loadRouteSegmentSignals()
      .then((signals) => { setRouteSignals(signals); setRouteSignalStatus(null); })
      .catch(() => setRouteSignalStatus('Mapa coletivo indisponível. Aplique a seção 9 do supabase_schema.sql para ativá-lo.'));
    void refreshSignals();
    const refreshTimer = window.setInterval(() => void refreshSignals(), 60000);
    return () => window.clearInterval(refreshTimer);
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
        setGpsPositionAt(Date.now());
        setOrigin({
          id: 'current-gps',
          name: 'Meu GPS Atual',
          address: 'Obtido via localização do aparelho',
          coords
        });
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
          const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
          setGpsError(
            isIOS
              ? 'Localização bloqueada no iPhone. Toque no menu à esquerda do endereço → Ajustes do Site → Localização → Permitir (ou Ajustes → Privacidade → Serviços de Localização → Sites do Safari).'
              : 'Permissão de localização bloqueada. Toque no cadeado ao lado do endereço do site e ative a Localização.'
          );
        } else if (err.code === 3) {
          setGpsError('Tempo esgotado ao buscar o sinal de GPS. Tente novamente perto de uma janela ou área aberta.');
        } else {
          setGpsError('Não foi possível obter sua localização agora. Verifique se o GPS do celular está ligado.');
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
    );
  };

  const handleSubmitReview = async (review: SafetyReviewInput) => {
    const savedTip = await sendStreetReview(review);
    setTips(prev => prev.some(tip => tip.id === savedTip.id) ? prev : [savedTip, ...prev]);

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

  const handleStartNavigation = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setNavigationStatus('Este navegador não oferece GPS; a navegação ao vivo não pode ser iniciada.');
      return;
    }
    setIsStartingNavigation(true);
    setNavigationStatus(null);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        setUserLocation({ lat: position.coords.latitude, lng: position.coords.longitude });
        setGpsPositionAt(Date.now());
        setGpsError(null);
        const actualOrigin: LocationPoint = { id: 'current-gps', name: 'Minha localização atual', address: 'GPS do aparelho', coords: { lat: position.coords.latitude, lng: position.coords.longitude } };
        let routeToStart = selectedRoute;
        if (destination && origin && calculateDistanceKm(actualOrigin.coords, origin.coords) * 1000 > 100) {
          try {
            const refreshed = await calculateSafetyRoutes(actualOrigin, destination, safeHavens, alerts, tips, routeSignals, getRouteTimeBand(new Date()));
            if (!refreshed.length) throw new Error('Não encontrei uma rota a pé a partir da sua posição atual.');
            setOrigin(actualOrigin);
            setRoutes(refreshed);
            setSelectedRouteId(refreshed[0].id);
            routeToStart = refreshed[0];
          } catch (error) {
            setNavigationStatus(error instanceof Error ? error.message : 'Não consegui recalcular da sua posição.');
            setIsStartingNavigation(false);
            return;
          }
        }
        if (!routeToStart || !destination) {
          setNavigationStatus('Escolha uma origem e um destino antes de iniciar.');
          setIsStartingNavigation(false);
          return;
        }
        setTripRoute(routeToStart);
        setTripTimeBand(getRouteTimeBand(new Date()));
        setIsNavigating(true);
        setIsStartingNavigation(false);
      },
      (error) => {
        setIsStartingNavigation(false);
        setNavigationStatus(error.code === 1
          ? 'Para iniciar a navegação ao vivo, permita o GPS. A rota continua disponível no mapa.'
          : 'Não consegui obter o GPS. Confira a localização do aparelho e tente novamente.');
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  };

  const handleRecalculateRoute = async () => {
    if (!userLocation || !destination) return;
    const currentOrigin: LocationPoint = { id: 'current-gps', name: 'Minha localização atual', address: 'GPS do aparelho', coords: userLocation };
    setNavigationStatus('Recalculando a rota a partir da sua posição…');
    try {
      const recalculated = await calculateSafetyRoutes(currentOrigin, destination, safeHavens, alerts, tips, routeSignals, getRouteTimeBand(new Date()));
      if (!recalculated.length) throw new Error('Não encontrei uma alternativa pedestre daqui.');
      setOrigin(currentOrigin);
      setRoutes(recalculated);
      setSelectedRouteId(recalculated[0].id);
      setNavigationStatus(null);
    } catch (error) {
      setNavigationStatus(error instanceof Error ? error.message : 'Não foi possível recalcular.');
    }
  };

  const handleEnterApp = () => {
    if (
      typeof window !== 'undefined' &&
      window.location.hostname !== 'rota-red-beta.vercel.app' &&
      window.location.hostname !== 'localhost' &&
      window.location.hostname !== '127.0.0.1'
    ) {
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

  const handleStartSharing = async () => {
    if (!selectedRoute || !origin || !destination || !userLocation) throw new Error('Inicie a navegação com GPS antes de compartilhar.');
    const tokens = await createSharedTrip(selectedRoute, origin, destination, userLocation);
    setActiveShareTokens(tokens);
    lastSharedLocationAtRef.current = Date.now();
    return `${window.location.origin}${window.location.pathname}?monitor=${tokens.viewerToken}`;
  };

  const handleStopSharing = async () => {
    if (!activeShareTokens) return;
    await endSharedTrip(activeShareTokens.ownerToken);
    setActiveShareTokens(null);
  };

  const handleFinishNavigation = () => {
    setIsNavigating(false);
    setIsRouteFeedbackOpen(true);
    if (activeShareTokens) {
      void endSharedTrip(activeShareTokens.ownerToken)
        .then(() => setActiveShareTokens(null))
        .catch(() => setNavigationStatus('Não consegui encerrar o link no servidor. Ele deixará de atualizar agora; confira o painel de compartilhamento para tentar encerrar novamente.'));
    }
  };

  const handleDeleteMyData = async () => {
    const removedCount = await deleteMyAppData();
    setActiveShareTokens(null);
    try { setTips(await loadGuardianTips()); } catch { /* Keep the local mural until the next refresh. */ }
    return removedCount;
  };

  if (monitorToken) return <SharedTripMonitorView token={monitorToken} />;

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
    <div className="flex flex-col h-screen w-screen bg-[#FAF6FA] text-[#1B0E26] overflow-hidden">
      {/* 1. Header Minimalista */}
      <Header
        onOpenSOSModal={() => setIsSOSModalOpen(true)}
        onOpenWelcomeModal={() => setShowWelcome(true)}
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
        {navigationStatus && <div role="status" className="absolute top-[7rem] left-3 right-3 z-30 mx-auto max-w-md rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-950 shadow">{navigationStatus}</div>}
        <InteractiveMap
          routes={routes}
          selectedRouteId={selectedRouteId}
          onSelectRoute={setSelectedRouteId}
          safeHavens={safeHavens}
          alerts={alerts}
          routeSignals={routeSignals}
          routeTimeBand={getRouteTimeBand(new Date())}
          onReportAlert={(alertId, reason) => reportCommunityContent('alert', alertId, reason)}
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
            gpsPositionAt={gpsPositionAt}
            onRecalculateRoute={() => void handleRecalculateRoute()}
            onFinishNavigation={handleFinishNavigation}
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
              onOpenReviewModal={() => setIsReviewModalOpen(true)}
              onOpenFeedModal={() => setIsFeedModalOpen(true)}
              onStartNavigation={() => {
                if (!selectedRoute) return;
                handleStartNavigation();
              }}
              isStartingNavigation={isStartingNavigation}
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
        onReportTip={(tipId, reason) => reportCommunityContent('tip', tipId, reason)}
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
        activeShareLink={activeShareTokens ? `${window.location.origin}${window.location.pathname}?monitor=${activeShareTokens.viewerToken}` : null}
        onStartSharing={handleStartSharing}
        onStopSharing={handleStopSharing}
      />}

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
        onOpenPrivacy={() => { setShowWelcome(false); setIsPrivacyOpen(true); }}
      />

      <PrivacyModal isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} onDeleteMyData={handleDeleteMyData} />

    </div>
  );
}

export default App;
