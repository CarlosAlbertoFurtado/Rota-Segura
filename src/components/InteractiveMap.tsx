import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import { Plus, Minus, LocateFixed, PlusCircle } from 'lucide-react';
import type { RouteOption, SafeHaven, CommunityAlert, Coordinates } from '../types';
import { getSegmentKey, type RouteSegmentSignal, type RouteTimeBand } from '../services/routeSignals';
import type { CommunityReportReason } from '../services/supabaseService';

interface InteractiveMapProps {
  routes: RouteOption[];
  selectedRouteId: string;
  onSelectRoute: (routeId: string) => void;
  safeHavens: SafeHaven[];
  alerts: CommunityAlert[];
  routeSignals?: RouteSegmentSignal[];
  routeTimeBand?: RouteTimeBand;
  originCoords?: Coordinates;
  destinationCoords?: Coordinates;
  userLocation?: Coordinates | null;
  isNavigating?: boolean;
  onMapClick?: (coords: Coordinates) => void;
  onQuickReport?: () => void;
  onReportAlert?: (alertId: string, reason: CommunityReportReason) => Promise<boolean>;
}

const AlertReportControl: React.FC<{ alertId: string; onReport: NonNullable<InteractiveMapProps['onReportAlert']> }> = ({ alertId, onReport }) => {
  const [reason, setReason] = useState<CommunityReportReason | ''>('');
  const [status, setStatus] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!reason) return;
    setBusy(true);
    try { await onReport(alertId, reason); setStatus('Sinalizado para revisão manual.'); }
    catch (error) { setStatus(error instanceof Error ? error.message : 'Não foi possível enviar a denúncia.'); }
    finally { setBusy(false); }
  };
  return <div className="mt-2 border-t border-slate-200 pt-2">
    <label className="sr-only" htmlFor={`report-${alertId}`}>Motivo da denúncia</label>
    <div className="flex gap-1.5">
      <select id={`report-${alertId}`} value={reason} onChange={event => setReason(event.target.value as CommunityReportReason | '')} className="min-h-10 min-w-0 flex-1 rounded-lg border border-slate-200 px-2 text-xs">
        <option value="">Denunciar alerta…</option><option value="false_information">Informação falsa</option><option value="personal_information">Dado pessoal</option><option value="abuse">Abuso</option><option value="outdated">Desatualizado</option><option value="other">Outro</option>
      </select>
      <button type="button" disabled={!reason || busy} onClick={() => void submit()} className="min-h-10 rounded-lg bg-slate-900 px-3 text-xs font-bold text-white disabled:opacity-40">{busy ? '…' : 'Enviar'}</button>
    </div>
    {status && <p role="status" className="mt-1 text-[10px] text-amber-800">{status} O alerta pode permanecer visível até a revisão.</p>}
  </div>;
};

const createMarkerIcon = (bgColor: string, svgContent: string, size = 26) => {
  const half = size / 2;
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background-color: ${bgColor};
        width: ${size}px;
        height: ${size}px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 3px 8px rgba(0,0,0,0.25);
        border: 2px solid white;
        color: white;
      ">
        ${svgContent}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [half, half],
    popupAnchor: [0, -half - 2]
  });
};

// Marcadores discretos e vetoriais de alta nitidez
const originIcon = createMarkerIcon(
  '#059669',
  '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="12" r="10"/></svg>',
  22
);

const destinationIcon = L.divIcon({
  className: 'destination-marker',
  html: `
    <div style="display: flex; flex-direction: column; align-items: center;">
      <div style="
        background: #4f46e5;
        color: white;
        width: 28px;
        height: 28px;
        border-radius: 50% 50% 50% 0;
        transform: rotate(-45deg);
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid white;
        box-shadow: 0 4px 10px rgba(79, 70, 229, 0.45);
      ">
        <svg style="transform: rotate(45deg);" width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
          <circle cx="12" cy="12" r="4"/>
        </svg>
      </div>
    </div>
  `,
  iconSize: [28, 28],
  iconAnchor: [14, 28],
  popupAnchor: [0, -28]
});

const pharmacyIcon = createMarkerIcon(
  '#0284c7',
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 10.5h-5.5V5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v5.5H5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5h5.5V19c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-5.5H19c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5z"/></svg>',
  24
);

const policeIcon = createMarkerIcon(
  '#2563eb',
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>',
  24
);

const gasStationIcon = createMarkerIcon(
  '#d97706',
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M19 10H6V5h6v5zm.77-2.77l-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77z"/></svg>',
  24
);

const alertLightingIcon = createMarkerIcon(
  '#dc2626',
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18h6m-4 4h2m-7-12a6 6 0 1 1 12 0c0 3-2 4-2 6H8c0-2-2-3-2-6z"/></svg>',
  22
);

const alertHarassmentIcon = createMarkerIcon(
  '#b91c1c',
  '<svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
  22
);

// Ponto verde sutil de GPS real do usuário com efeito de pulso
const liveUserIcon = L.divIcon({
  className: 'live-user-marker',
  html: `
    <div style="position: relative; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center;">
      <div style="position: absolute; inset: -5px; background: rgba(16, 185, 129, 0.3); border-radius: 50%;"></div>
      <div style="position: absolute; inset: 0; background: #10b981; border: 2.5px solid white; border-radius: 50%; box-shadow: 0 3px 10px rgba(16, 185, 129, 0.6);"></div>
    </div>
  `,
  iconSize: [22, 22],
  iconAnchor: [11, 11]
});

// Enquadra a rota de forma nítida
const AutoZoom: React.FC<{ coordinates: [number, number][] }> = ({ coordinates }) => {
  const map = useMap();

  useEffect(() => {
    if (coordinates && coordinates.length > 1) {
      const bounds = L.latLngBounds(coordinates.map(([lat, lng]) => [lat, lng]));
      map.fitBounds(bounds, { padding: [60, 60], maxZoom: 17 });
    }
  }, [coordinates, map]);

  return null;
};

// Segue a posição do GPS durante a navegação
const FollowUserLocation: React.FC<{ userLocation?: Coordinates | null; isNavigating?: boolean }> = ({
  userLocation,
  isNavigating
}) => {
  const map = useMap();

  useEffect(() => {
    if (isNavigating && userLocation) {
      map.setView([userLocation.lat, userLocation.lng], 17, {
        animate: true,
        duration: 0.8
      });
    }
  }, [userLocation, isNavigating, map]);

  return null;
};

// Captura clique direto no mapa para marcar ponto exato
const MapClickHandler: React.FC<{ onMapClick?: (coords: Coordinates) => void }> = ({ onMapClick }) => {
  useMapEvents({
    click(e) {
      onMapClick?.({ lat: e.latlng.lat, lng: e.latlng.lng });
    }
  });
  return null;
};

// Controles de Zoom direto no mapa
const CustomZoomControls: React.FC<{ userLocation?: Coordinates | null }> = ({ userLocation }) => {
  const map = useMap();

  return (
    <div className="absolute right-3.5 bottom-28 z-[400] flex flex-col gap-1.5">
      {userLocation && (
        <button
          onClick={() => map.setView([userLocation.lat, userLocation.lng], 17, { animate: true })}
          className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 text-slate-700 shadow-md border border-slate-200 flex items-center justify-center transition active:scale-95"
          title="Centralizar no meu GPS"
        >
          <LocateFixed className="w-4 h-4 text-emerald-600" />
        </button>
      )}
      <button
        onClick={() => map.zoomIn()}
        className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 text-slate-800 shadow-md border border-slate-200 flex items-center justify-center transition active:scale-95 font-bold"
        title="Aproximar mapa"
      >
        <Plus className="w-4 h-4" />
      </button>
      <button
        onClick={() => map.zoomOut()}
        className="w-9 h-9 rounded-full bg-white hover:bg-slate-50 text-slate-800 shadow-md border border-slate-200 flex items-center justify-center transition active:scale-95 font-bold"
        title="Afastar mapa"
      >
        <Minus className="w-4 h-4" />
      </button>
    </div>
  );
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  safeHavens,
  alerts,
  routeSignals = [],
  routeTimeBand = 'night',
  originCoords,
  destinationCoords,
  userLocation,
  isNavigating,
  onMapClick,
  onQuickReport,
  onReportAlert
}) => {
  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];
  const centerLat = userLocation ? userLocation.lat : originCoords ? originCoords.lat : -23.5583;
  const centerLng = userLocation ? userLocation.lng : originCoords ? originCoords.lng : -46.6601;
  const signalsBySegment = new Map(routeSignals.filter(signal => signal.timeBand === routeTimeBand).map(signal => [signal.segmentKey, signal]));
  const collectiveLines: Array<{ key: string; positions: [number, number][]; signal: RouteSegmentSignal }> = [];
  if (selectedRoute) {
    let current: typeof collectiveLines[number] | null = null;
    for (const [lat, lng] of selectedRoute.coordinates) {
      const key = getSegmentKey(lat, lng);
      const signal = signalsBySegment.get(key);
      if (!signal) {
        if (current && current.positions.length > 1) collectiveLines.push(current);
        current = null;
        continue;
      }
      if (!current || current.key !== key) {
        if (current && current.positions.length > 1) collectiveLines.push(current);
        current = { key, positions: [[lat, lng]], signal };
      } else {
        current.positions.push([lat, lng]);
      }
    }
    if (current && current.positions.length > 1) collectiveLines.push(current);
  }

  return (
    <div className="w-full h-full relative z-0 overflow-hidden bg-slate-100">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={16}
        scrollWheelZoom={true}
        zoomControl={false}
        className="w-full h-full"
      >
        {/* Mapa oficial em tempo real com resolução nativa máxima */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {selectedRoute && !isNavigating && (
          <AutoZoom coordinates={selectedRoute.coordinates} />
        )}

        <FollowUserLocation userLocation={userLocation} isNavigating={isNavigating} />
        <MapClickHandler onMapClick={onMapClick} />
        <CustomZoomControls userLocation={userLocation} />

        {/* Botão Rápido no Mapa para Reportar Trecho (estilo Waze) */}
        {onQuickReport && !isNavigating && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickReport();
            }}
            className="absolute left-3.5 bottom-48 sm:bottom-52 z-[400] bg-[#041B2D] hover:bg-teal-800 text-white px-3.5 py-2 rounded-full shadow-lg border border-white/20 flex items-center gap-1.5 text-xs font-bold transition active:scale-95"
            title="Marcar informação neste local"
          >
            <PlusCircle className="w-3.5 h-3.5 text-teal-300" />
            <span>Avisar na rua</span>
          </button>
        )}

        {/* Rotas Inativas */}
        {routes
          .filter(r => r.id !== selectedRouteId)
          .map(route => (
            <Polyline
              key={route.id}
              positions={route.coordinates}
              pathOptions={{
                color: '#94a3b8',
                weight: 4,
                opacity: 0.55,
                dashArray: '4, 8'
              }}
              eventHandlers={{
                click: () => onSelectRoute(route.id)
              }}
            />
          ))}

        {/* Rota Ativa Selecionada com Contorno Branco de Alta Visibilidade */}
        {selectedRoute && (
          <>
            <Polyline
              positions={selectedRoute.coordinates}
              pathOptions={{
                color: '#ffffff',
                weight: 9,
                opacity: 0.95
              }}
            />
            <Polyline
              positions={selectedRoute.coordinates}
              pathOptions={{
                color: selectedRoute.color || '#10b981',
                weight: 5,
                opacity: 1
              }}
            />
            {collectiveLines.map(({ key, positions, signal }) => {
              const ratio = signal.repeatCount / signal.tripCount;
              return <Polyline key={`collective-${key}`} positions={positions} pathOptions={{
                color: ratio >= 0.7 ? '#0f766e' : ratio >= 0.45 ? '#d97706' : '#be123c',
                weight: 5 + Math.min(3, Math.floor(signal.tripCount / 20)),
                opacity: 0.95,
                dashArray: ratio < 0.5 ? '5, 7' : undefined
              }} />;
            })}
          </>
        )}

        {/* Origem */}
        {originCoords && !isNavigating && (
          <Marker position={[originCoords.lat, originCoords.lng]} icon={originIcon}>
            <Popup>
              <div className="p-1">
                <span className="text-xs font-bold text-emerald-700">Origem da Caminhada</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Ponto Verde do GPS ao Vivo */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={liveUserIcon}
            zIndexOffset={1000}
          >
            <Popup>
              <div className="p-1 text-center">
                <span className="text-xs font-bold text-emerald-700 block">Minha última posição</span>
                <span className="text-[10px] text-slate-500">Atualizada durante a navegação com GPS</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Destino Seguro */}
        {destinationCoords && (
          <Marker position={[destinationCoords.lat, destinationCoords.lng]} icon={destinationIcon}>
            <Popup>
              <div className="p-1">
                <span className="text-xs font-bold text-brand-700">Destino</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Pontos de Apoio */}
        {safeHavens.map(haven => {
          const icon = haven.type === 'police' ? policeIcon : haven.type === 'gas_station' ? gasStationIcon : pharmacyIcon;
          return (
            <Marker
              key={haven.id}
              position={[haven.coords.lat, haven.coords.lng]}
              icon={icon}
            >
              <Popup>
                <div className="p-1 max-w-[210px]">
                  <span className="text-[10px] font-bold text-sky-700 uppercase tracking-wider block">
                    {haven.isVerified ? 'Ponto verificado' : 'Ponto cadastrado · não verificado'}
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-0.5">{haven.name}</h4>
                  <p className="text-xs text-slate-600 mt-1">{haven.address}</p>
                  <span className="text-slate-700 font-semibold text-xs mt-1 block">Horário informado: {haven.openHours || 'não informado'}. Confirme se está aberto.</span>
                  {haven.sourceName && <span className="text-[10px] text-slate-500 mt-1 block">Fonte: {haven.sourceName}{haven.verifiedAt ? ` · verificado em ${new Date(haven.verifiedAt).toLocaleDateString('pt-BR')}` : ''}</span>}
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Alertas */}
        {alerts.map(alert => {
          const icon = alert.type === 'harassment' || alert.type === 'followed' ? alertHarassmentIcon : alertLightingIcon;
          return (
            <Marker
              key={alert.id}
              position={[alert.coords.lat, alert.coords.lng]}
              icon={icon}
            >
              <Popup>
                <div className="p-1 max-w-[220px]">
                  <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                    Alerta
                  </span>
                  <h4 className="font-bold text-slate-900 text-sm mt-1">{alert.title}</h4>
                  <p className="text-xs text-slate-600 mt-0.5">{alert.description}</p>
                  <p className="mt-1 text-[10px] text-slate-500">Relato comunitário · não verificado · {new Date(alert.createdAt).toLocaleDateString('pt-BR')}</p>
                  {onReportAlert && <AlertReportControl alertId={alert.id} onReport={onReportAlert} />}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
