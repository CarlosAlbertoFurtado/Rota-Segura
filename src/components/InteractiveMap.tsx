import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Polyline, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { Layers, Box } from 'lucide-react';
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

// Provedores cartográficos 100% gratuitos, sem limite e sem necessidade de chave de API
const MAP_PROVIDERS = {
  osm: {
    id: 'osm',
    name: 'Ruas & Vielas (Tempo Real)',
    description: 'Mais atualizado do mundo: cada viela, travessa, comércio e passarela',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors'
  },
  satellite: {
    id: 'satellite',
    name: 'Satélite Fotográfico',
    description: 'Imagens reais de satélite de prédios, árvores e calçadas',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri, Maxar, Earthstar Geographics'
  },
  streets: {
    id: 'streets',
    name: 'Ruas Detalhadas HD',
    description: 'Visual urbano limpo de alta legibilidade',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri'
  }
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

// Marcadores discretos e vetoriais (SVG limpo, sem emojis)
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

const AutoZoom: React.FC<{ coordinates: [number, number][] }> = ({ coordinates }) => {
  const map = useMap();

  useEffect(() => {
    if (coordinates && coordinates.length > 1) {
      const bounds = L.latLngBounds(coordinates.map(([lat, lng]) => [lat, lng]));
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 16 });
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
  const [providerKey, setProviderKey] = useState<'osm' | 'satellite' | 'streets'>('osm');
  const [is3DMode, setIs3DMode] = useState(false);

  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];
  const centerLat = userLocation ? userLocation.lat : originCoords ? originCoords.lat : -23.5583;
  const centerLng = userLocation ? userLocation.lng : originCoords ? originCoords.lng : -46.6601;

  const currentProvider = MAP_PROVIDERS[providerKey];

  return (
    <div
      className="w-full h-full relative z-0 overflow-hidden transition-all duration-700"
      style={
        is3DMode
          ? {
              perspective: '900px',
              perspectiveOrigin: '50% 80%'
            }
          : undefined
      }
    >
      <div
        className="w-full h-full transition-transform duration-700"
        style={
          is3DMode
            ? {
                transform: 'rotateX(28deg) scale(1.08)',
                transformOrigin: '50% 90%'
              }
            : undefined
        }
      >
        <MapContainer
          center={[centerLat, centerLng]}
          zoom={15}
          scrollWheelZoom={true}
          className="w-full h-full"
        >
          {/* Camada de mapa ESRI 100% gratuita, sem API key, com dados reais do Brasil */}
          <TileLayer
            key={providerKey}
            attribution={currentProvider.attribution}
            url={currentProvider.url}
            maxZoom={19}
          />

          {selectedRoute && !isNavigating && (
            <AutoZoom coordinates={selectedRoute.coordinates} />
          )}

          <FollowUserLocation userLocation={userLocation} isNavigating={isNavigating} />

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
                  <span className="text-xs font-bold text-emerald-700 block">Sua Posição ao Vivo</span>
                  <span className="text-[10px] text-slate-500">GPS conectado e acompanhando</span>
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
                      Ponto de Apoio 24h
                    </span>
                    <h4 className="font-bold text-slate-900 text-sm mt-0.5">{haven.name}</h4>
                    <p className="text-xs text-slate-600 mt-1">{haven.address}</p>
                    <span className="text-emerald-700 font-bold text-xs mt-1 block">{haven.openHours}</span>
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
                  </div>
                </Popup>
              </Marker>
            );
          })}
        </MapContainer>
      </div>

      {/* Controles Flutuantes do Mapa (Perspectiva 3D e Modos de Mapa) */}
      {!isNavigating && (
        <div className="absolute top-20 right-3.5 z-[400] flex flex-col gap-1.5">
          {/* Botão de Perspectiva 3D */}
          <button
            onClick={() => setIs3DMode(!is3DMode)}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shadow-md backdrop-blur-md border transition flex items-center gap-1.5 active:scale-95 ${
              is3DMode
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/90 hover:bg-white text-slate-700 border-slate-200'
            }`}
            title="Alternar visão 3D em perspectiva / 2D aérea"
          >
            <Box className="w-3.5 h-3.5" />
            <span>{is3DMode ? '3D Ativo' : 'Visão 3D'}</span>
          </button>

          {/* Alternar Camadas: Ruas & Vielas (Tempo Real) / Satélite / Ruas HD */}
          <button
            onClick={() => {
              setProviderKey(prev =>
                prev === 'osm' ? 'satellite' : prev === 'satellite' ? 'streets' : 'osm'
              );
            }}
            className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold bg-white/90 hover:bg-white text-slate-700 border border-slate-200 shadow-md backdrop-blur-md transition flex items-center gap-1.5 active:scale-95"
            title="Alternar entre Ruas em Tempo Real, Satélite Fotográfico e Ruas HD"
          >
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>{currentProvider.name}</span>
          </button>
        </div>
      )}
    </div>
  );
};
