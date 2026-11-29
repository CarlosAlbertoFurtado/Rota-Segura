import { useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import type { RouteOption, SafeHaven, CommunityAlert, Coordinates } from '../types';

interface InteractiveMapProps {
  routes: RouteOption[];
  selectedRouteId: string;
  onSelectRoute: (routeId: string) => void;
  safeHavens: SafeHaven[];
  alerts: CommunityAlert[];
  originCoords?: Coordinates;
  destinationCoords?: Coordinates;
  userLocation?: Coordinates | null;
  isNavigating?: boolean;
}

const createSvgIcon = (bgColor: string, svgContent: string) => {
  return L.divIcon({
    className: 'custom-leaflet-marker',
    html: `
      <div style="
        background-color: ${bgColor};
        width: 32px;
        height: 32px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 4px 12px rgba(0,0,0,0.18);
        border: 2.5px solid white;
        color: white;
      ">
        ${svgContent}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
};

// Ícones minimalistas sem emojis (padrão SVG vetorial limpo)
const originIcon = createSvgIcon(
  '#10b981',
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>'
);

const destinationIcon = createSvgIcon(
  '#7c3aed',
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>'
);

const pharmacyIcon = createSvgIcon(
  '#0284c7',
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19 10.5h-5.5V5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v5.5H5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5h5.5V19c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-5.5H19c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5z"/></svg>'
);

const gasStationIcon = createSvgIcon(
  '#d97706',
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M19.77 7.23l.01-.01-3.72-3.72L15 4.56l2.11 2.11c-.94.36-1.61 1.26-1.61 2.33 0 1.38 1.12 2.5 2.5 2.5.36 0 .69-.08 1-.21v7.21c0 .55-.45 1-1 1s-1-.45-1-1V14c0-1.1-.9-2-2-2h-1V5c0-1.1-.9-2-2-2H6c-1.1 0-2 .9-2 2v16h10v-7.5h1.5v5c0 1.38 1.12 2.5 2.5 2.5s2.5-1.12 2.5-2.5V9c0-.69-.28-1.32-.73-1.77zM12 10H6V5h6v5z"/></svg>'
);

const policeIcon = createSvgIcon(
  '#2563eb',
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z"/></svg>'
);

const verifiedPartnerIcon = createSvgIcon(
  '#7c3aed',
  '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2L9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2z"/></svg>'
);

const alertLightingIcon = createSvgIcon(
  '#dc2626',
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9 18h6m-4 4h2m-7-12a6 6 0 1 1 12 0c0 3-2 4-2 6H8c0-2-2-3-2-6z"/></svg>'
);

const alertHarassmentIcon = createSvgIcon(
  '#b91c1c',
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>'
);

const alertGeneralIcon = createSvgIcon(
  '#ea580c',
  '<svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/></svg>'
);

// Marcador dinâmico de localização da usuária ao vivo (Bolinha verde pulsante do GPS)
const liveUserIcon = L.divIcon({
  className: 'live-user-marker',
  html: `
    <div style="position: relative; width: 26px; height: 26px; display: flex; align-items: center; justify-content: center;">
      <div style="position: absolute; inset: -10px; background: rgba(16, 185, 129, 0.35); border-radius: 50%; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>
      <div style="position: absolute; inset: 0; background: #10b981; border: 3.5px solid white; border-radius: 50%; box-shadow: 0 4px 12px rgba(16, 185, 129, 0.6);"></div>
    </div>
  `,
  iconSize: [26, 26],
  iconAnchor: [13, 13]
});

const AutoZoom: React.FC<{ coordinates: [number, number][] }> = ({ coordinates }) => {
  const map = useMap();

  useEffect(() => {
    if (coordinates && coordinates.length > 1) {
      const bounds = L.latLngBounds(coordinates.map(([lat, lng]) => [lat, lng]));
      map.fitBounds(bounds, { padding: [40, 40], maxZoom: 16 });
    }
  }, [coordinates, map]);

  return null;
};

// Segue a bolinha do GPS suavemente durante a caminhada
const FollowUserLocation: React.FC<{ userLocation?: Coordinates | null; isNavigating?: boolean }> = ({
  userLocation,
  isNavigating
}) => {
  const map = useMap();

  useEffect(() => {
    if (isNavigating && userLocation) {
      map.panTo([userLocation.lat, userLocation.lng], { animate: true, duration: 0.8 });
    }
  }, [userLocation, isNavigating, map]);

  return null;
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  safeHavens,
  alerts,
  originCoords,
  destinationCoords,
  userLocation,
  isNavigating
}) => {
  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];
  const centerLat = userLocation ? userLocation.lat : originCoords ? originCoords.lat : -23.5583;
  const centerLng = userLocation ? userLocation.lng : originCoords ? originCoords.lng : -46.6601;

  const getSafeHavenIcon = (type: SafeHaven['type']) => {
    switch (type) {
      case 'pharmacy_24h': return pharmacyIcon;
      case 'gas_station': return gasStationIcon;
      case 'police': return policeIcon;
      case 'verified_partner': return verifiedPartnerIcon;
      default: return pharmacyIcon;
    }
  };

  const getAlertIcon = (type: CommunityAlert['type']) => {
    switch (type) {
      case 'poor_lighting': return alertLightingIcon;
      case 'harassment':
      case 'followed': return alertHarassmentIcon;
      default: return alertGeneralIcon;
    }
  };

  return (
    <div className="w-full h-full relative z-0">
      <MapContainer
        center={[centerLat, centerLng]}
        zoom={15}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {selectedRoute && !isNavigating && (
          <AutoZoom coordinates={selectedRoute.coordinates} />
        )}

        <FollowUserLocation userLocation={userLocation} isNavigating={isNavigating} />

        {routes
          .filter(r => r.id !== selectedRouteId)
          .map(route => (
            <Polyline
              key={route.id}
              positions={route.coordinates}
              pathOptions={{
                color: route.color,
                weight: 4,
                opacity: 0.4,
                dashArray: '6, 8'
              }}
              eventHandlers={{
                click: () => onSelectRoute(route.id)
              }}
            />
          ))}

        {selectedRoute && (
          <>
            <Polyline
              positions={selectedRoute.coordinates}
              pathOptions={{
                color: selectedRoute.color,
                weight: 12,
                opacity: 0.25
              }}
            />
            <Polyline
              positions={selectedRoute.coordinates}
              pathOptions={{
                color: selectedRoute.color,
                weight: 6,
                opacity: 1
              }}
            />
          </>
        )}

        {/* Ponto de Origem Inicial */}
        {originCoords && !isNavigating && (
          <Marker position={[originCoords.lat, originCoords.lng]} icon={originIcon}>
            <Popup>
              <div className="p-1">
                <span className="text-xs font-bold text-emerald-700">Origem da Caminhada</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Bolinha Verde Móvel do GPS em Tempo Real */}
        {userLocation && (
          <Marker
            position={[userLocation.lat, userLocation.lng]}
            icon={liveUserIcon}
            zIndexOffset={1000}
          >
            <Popup>
              <div className="p-1 text-center">
                <span className="text-xs font-bold text-emerald-700 block">Sua Posição ao Vivo</span>
                <span className="text-[10px] text-slate-500">GPS conectado e rastreando</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Destino Seguro */}
        {destinationCoords && (
          <Marker position={[destinationCoords.lat, destinationCoords.lng]} icon={destinationIcon}>
            <Popup>
              <div className="p-1">
                <span className="text-xs font-bold text-brand-700">Destino Seguro</span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Pontos de Apoio Cadastrados */}
        {safeHavens.map(haven => (
          <Marker
            key={haven.id}
            position={[haven.coords.lat, haven.coords.lng]}
            icon={getSafeHavenIcon(haven.type)}
          >
            <Popup>
              <div className="p-1 max-w-[220px]">
                <span className="text-[10px] font-bold text-brand-700 uppercase tracking-wider block">
                  Ponto de Apoio 24h
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-0.5">{haven.name}</h4>
                <p className="text-xs text-slate-600 mt-1">{haven.address}</p>
                <div className="mt-2 text-[11px] bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                  <span className="text-emerald-700 font-bold">{haven.openHours}</span>
                  {haven.phone && <span className="block text-slate-500">{haven.phone}</span>}
                </div>
                {haven.description && (
                  <p className="text-[11px] text-slate-500 italic mt-1.5">{haven.description}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {/* Alertas da Comunidade */}
        {alerts.map(alert => (
          <Marker
            key={alert.id}
            position={[alert.coords.lat, alert.coords.lng]}
            icon={getAlertIcon(alert.type)}
          >
            <Popup>
              <div className="p-1 max-w-[230px]">
                <span className="bg-rose-100 text-rose-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-rose-200">
                  Alerta Comunitário
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-1">{alert.title}</h4>
                <p className="text-xs text-amber-800 font-bold mt-0.5">{alert.streetName}</p>
                <p className="text-xs text-slate-600 mt-1">{alert.description}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-2 border-t border-slate-100 pt-1.5">
                  <span>{alert.createdAt}</span>
                  <span className="text-rose-600 font-bold">{alert.upvotes} confirmações</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
