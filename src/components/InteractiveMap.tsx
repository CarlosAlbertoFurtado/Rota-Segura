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
}

const createCustomIcon = (bgColor: string, iconHtml: string) => {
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
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        border: 2px solid white;
        color: white;
        font-size: 14px;
      ">
        ${iconHtml}
      </div>
    `,
    iconSize: [32, 32],
    iconAnchor: [16, 16],
    popupAnchor: [0, -18]
  });
};

const originIcon = createCustomIcon('#10b981', '🟢');
const destinationIcon = createCustomIcon('#8b5cf6', '🏁');
const pharmacyIcon = createCustomIcon('#0ea5e9', '💊');
const gasStationIcon = createCustomIcon('#f59e0b', '⛽');
const policeIcon = createCustomIcon('#3b82f6', '👮');
const verifiedPartnerIcon = createCustomIcon('#8b5cf6', '✨');
const alertLightingIcon = createCustomIcon('#ef4444', '💡');
const alertHarassmentIcon = createCustomIcon('#dc2626', '⚠️');
const alertGeneralIcon = createCustomIcon('#f97316', '⚡');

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

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute,
  safeHavens,
  alerts,
  originCoords,
  destinationCoords
}) => {
  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];
  const centerLat = originCoords ? originCoords.lat : -23.5583;
  const centerLng = originCoords ? originCoords.lng : -46.6601;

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

        {selectedRoute && (
          <AutoZoom coordinates={selectedRoute.coordinates} />
        )}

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
                opacity: 0.3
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

        {originCoords && (
          <Marker position={[originCoords.lat, originCoords.lng]} icon={originIcon}>
            <Popup>
              <div className="p-1">
                <span className="text-xs font-bold text-emerald-400">Origem (Você está aqui)</span>
              </div>
            </Popup>
          </Marker>
        )}

        {destinationCoords && (
          <Marker position={[destinationCoords.lat, destinationCoords.lng]} icon={destinationIcon}>
            <Popup>
              <div className="p-1">
                <span className="text-xs font-bold text-brand-400">Seu Destino Seguro</span>
              </div>
            </Popup>
          </Marker>
        )}

        {safeHavens.map(haven => (
          <Marker
            key={haven.id}
            position={[haven.coords.lat, haven.coords.lng]}
            icon={getSafeHavenIcon(haven.type)}
          >
            <Popup>
              <div className="p-1 max-w-[220px]">
                <div className="flex items-center gap-1 text-[11px] font-bold text-brand-300">
                  <span>✨ Ponto de Apoio 24h</span>
                </div>
                <h4 className="font-bold text-white text-sm mt-0.5">{haven.name}</h4>
                <p className="text-xs text-slate-300 mt-1">{haven.address}</p>
                <div className="mt-2 text-[11px] bg-slate-900/60 p-1.5 rounded border border-slate-700">
                  <span className="text-emerald-400 font-semibold">{haven.openHours}</span>
                  {haven.phone && <span className="block text-slate-400">{haven.phone}</span>}
                </div>
                {haven.description && (
                  <p className="text-[11px] text-slate-300 italic mt-1.5">{haven.description}</p>
                )}
              </div>
            </Popup>
          </Marker>
        ))}

        {alerts.map(alert => (
          <Marker
            key={alert.id}
            position={[alert.coords.lat, alert.coords.lng]}
            icon={getAlertIcon(alert.type)}
          >
            <Popup>
              <div className="p-1 max-w-[230px]">
                <span className="bg-red-500/20 text-red-300 text-[10px] font-bold px-1.5 py-0.5 rounded border border-red-500/30">
                  Alerta da Comunidade
                </span>
                <h4 className="font-bold text-white text-sm mt-1">{alert.title}</h4>
                <p className="text-xs text-amber-300 font-medium mt-0.5">{alert.streetName}</p>
                <p className="text-xs text-slate-300 mt-1">{alert.description}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 mt-2 border-t border-slate-700/50 pt-1.5">
                  <span>{alert.createdAt}</span>
                  <span className="text-red-400 font-semibold">{alert.upvotes} confirmações</span>
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};
