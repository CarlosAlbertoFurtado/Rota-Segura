import { useEffect, useRef, useState } from 'react';
import * as maplibregl from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import { Box, Layers } from 'lucide-react';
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

// Estilos 100% gratuitos sem necessidade de chave de API (OpenFreeMap)
const MAP_STYLES = {
  liberty: {
    id: 'liberty',
    name: 'Vias Claras 3D',
    url: 'https://tiles.openfreemap.org/styles/liberty'
  },
  positron: {
    id: 'positron',
    name: 'Minimalista 3D',
    url: 'https://tiles.openfreemap.org/styles/positron'
  }
};

export const InteractiveMap: React.FC<InteractiveMapProps> = ({
  routes,
  selectedRouteId,
  onSelectRoute: _onSelectRoute,
  safeHavens,
  alerts,
  originCoords,
  destinationCoords,
  userLocation,
  isNavigating
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const userMarkerRef = useRef<maplibregl.Marker | null>(null);

  const [is3D, setIs3D] = useState(true);
  const [styleKey, setStyleKey] = useState<'liberty' | 'positron'>('liberty');

  const selectedRoute = routes.find(r => r.id === selectedRouteId) || routes[0];
  const centerLat = userLocation ? userLocation.lat : originCoords ? originCoords.lat : -23.5583;
  const centerLng = userLocation ? userLocation.lng : originCoords ? originCoords.lng : -46.6601;

  // 1. Inicialização do Mapa MapLibre em WebGL
  useEffect(() => {
    if (!mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: MAP_STYLES[styleKey].url,
      center: [centerLng, centerLat],
      zoom: 15.5,
      pitch: is3D ? 52 : 0,
      bearing: is3D ? -15 : 0
    });

    mapRef.current = map;

    // Adiciona camada de prédios 3D realistas quando o estilo carrega
    map.on('style.load', () => {
      add3DBuildingsLayer(map);
      updateRouteLayers(map);
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [styleKey]);

  // Função para adicionar camada de prédios 3D extrudados
  const add3DBuildingsLayer = (map: maplibregl.Map) => {
    if (map.getLayer('3d-buildings')) return;

    // Busca a primeira camada de rótulos para inserir os prédios 3D logo abaixo das placas de rua
    const layers = map.getStyle().layers;
    let labelLayerId: string | undefined;
    if (layers) {
      for (let i = 0; i < layers.length; i++) {
        if (layers[i].type === 'symbol' && layers[i].layout && (layers[i].layout as Record<string, unknown>)['text-field']) {
          labelLayerId = layers[i].id;
          break;
        }
      }
    }

    try {
      map.addLayer(
        {
          id: '3d-buildings',
          source: 'openmaptiles',
          'source-layer': 'building',
          type: 'fill-extrusion',
          minzoom: 14,
          paint: {
            'fill-extrusion-color': [
              'interpolate',
              ['linear'],
              ['get', 'render_height'],
              0, '#e2e8f0',
              20, '#cbd5e1',
              50, '#94a3b8'
            ],
            'fill-extrusion-height': [
              'interpolate',
              ['linear'],
              ['zoom'],
              14, 0,
              14.5, ['get', 'render_height']
            ],
            'fill-extrusion-base': [
              'interpolate',
              ['linear'],
              ['zoom'],
              14, 0,
              14.5, ['get', 'render_min_height']
            ],
            'fill-extrusion-opacity': 0.88
          }
        },
        labelLayerId
      );
    } catch (e) {
      console.warn('Camada 3D buildings iniciada conforme fonte disponível:', e);
    }
  };

  // Alterna visualização 2D / 3D realista
  const toggle3DMode = () => {
    const next3D = !is3D;
    setIs3D(next3D);
    if (!mapRef.current) return;

    mapRef.current.easeTo({
      pitch: next3D ? 52 : 0,
      bearing: next3D ? -15 : 0,
      duration: 1000
    });
  };

  // Atualiza as linhas das rotas no mapa
  const updateRouteLayers = (map: maplibregl.Map) => {
    if (!map.isStyleLoaded()) return;

    // Remove camadas e fontes antigas se existirem
    if (map.getLayer('active-route-line')) map.removeLayer('active-route-line');
    if (map.getLayer('active-route-casing')) map.removeLayer('active-route-casing');
    if (map.getLayer('inactive-routes-line')) map.removeLayer('inactive-routes-line');
    if (map.getSource('active-route-source')) map.removeSource('active-route-source');
    if (map.getSource('inactive-routes-source')) map.removeSource('inactive-routes-source');

    if (!selectedRoute) return;

    // 1. Rota Ativa
    const activeGeoJSON = {
      type: 'FeatureCollection',
      features: [
        {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: selectedRoute.coordinates.map(([lat, lng]) => [lng, lat])
          }
        }
      ]
    };

    map.addSource('active-route-source', {
      type: 'geojson',
      data: activeGeoJSON
    });

    // Contorno branco nítido de alta visibilidade
    map.addLayer({
      id: 'active-route-casing',
      type: 'line',
      source: 'active-route-source',
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': '#ffffff',
        'line-width': 8,
        'line-opacity': 0.95
      }
    });

    // Traçado colorido principal da rota protegida
    map.addLayer({
      id: 'active-route-line',
      type: 'line',
      source: 'active-route-source',
      layout: {
        'line-join': 'round',
        'line-cap': 'round'
      },
      paint: {
        'line-color': selectedRoute.color || '#10b981',
        'line-width': 5,
        'line-opacity': 1
      }
    });

    // 2. Rotas Inativas (cinza sutil pontilhado)
    const inactiveRoutes = routes.filter(r => r.id !== selectedRouteId);
    if (inactiveRoutes.length > 0) {
      const inactiveGeoJSON = {
        type: 'FeatureCollection',
        features: inactiveRoutes.map(r => ({
          type: 'Feature',
          properties: { id: r.id },
          geometry: {
            type: 'LineString',
            coordinates: r.coordinates.map(([lat, lng]) => [lng, lat])
          }
        }))
      };

      map.addSource('inactive-routes-source', {
        type: 'geojson',
        data: inactiveGeoJSON
      });

      map.addLayer({
        id: 'inactive-routes-line',
        type: 'line',
        source: 'inactive-routes-source',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': '#94a3b8',
          'line-width': 4,
          'line-opacity': 0.5,
          'line-dasharray': [2, 3]
        }
      });
    }
  };

  useEffect(() => {
    if (mapRef.current) {
      updateRouteLayers(mapRef.current);
    }
  }, [routes, selectedRouteId]);

  // Atualiza enquadramento da rota selecionada quando não estiver navegando
  useEffect(() => {
    if (!mapRef.current || isNavigating || !selectedRoute) return;

    const bounds = new maplibregl.LngLatBounds();
    selectedRoute.coordinates.forEach(([lat, lng]) => {
      bounds.extend([lng, lat]);
    });

    mapRef.current.fitBounds(bounds, {
      padding: { top: 90, bottom: 220, left: 40, right: 40 },
      pitch: is3D ? 50 : 0,
      duration: 1200
    });
  }, [selectedRouteId, isNavigating]);

  // Acompanhamento em tempo real durante a caminhada (câmera segue o GPS da usuária em 3D)
  useEffect(() => {
    if (!mapRef.current || !isNavigating || !userLocation) return;

    mapRef.current.easeTo({
      center: [userLocation.lng, userLocation.lat],
      zoom: 17,
      pitch: 58,
      duration: 800
    });
  }, [userLocation, isNavigating]);

  // Gerenciamento dos Marcadores HTML (Destino, Pontos de Apoio e Alertas)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove marcadores anteriores
    markersRef.current.forEach(m => m.remove());
    markersRef.current = [];

    // 1. Destino
    if (destinationCoords) {
      const destEl = document.createElement('div');
      destEl.className = 'destination-3d-pin';
      destEl.innerHTML = `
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
      `;

      const destPopup = new maplibregl.Popup({ offset: 25 }).setHTML(`
        <div style="padding: 4px; font-family: inherit;">
          <p style="font-size: 11px; font-weight: bold; color: #4338ca; margin: 0;">Destino Seguro</p>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: destEl })
        .setLngLat([destinationCoords.lng, destinationCoords.lat])
        .setPopup(destPopup)
        .addTo(map);

      markersRef.current.push(marker);
    }

    // 2. Pontos de Apoio (Farmácias 24h, Bases PM, etc.)
    safeHavens.forEach(haven => {
      const el = document.createElement('div');
      const isPolice = haven.type === 'police';
      const bgColor = isPolice ? '#2563eb' : '#0284c7';

      el.innerHTML = `
        <div style="
          background-color: ${bgColor};
          width: 24px;
          height: 24px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(0,0,0,0.2);
          border: 2px solid white;
          color: white;
          cursor: pointer;
        ">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="${isPolice ? 'M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm0 10.99h7c-.53 4.12-3.28 7.79-7 8.94V12H5V6.3l7-3.11v8.8z' : 'M19 10.5h-5.5V5c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v5.5H5c-.83 0-1.5.67-1.5 1.5s.67 1.5 1.5 1.5h5.5V19c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-5.5H19c.83 0 1.5-.67 1.5-1.5s-.67-1.5-1.5-1.5z'}"/>
          </svg>
        </div>
      `;

      const popup = new maplibregl.Popup({ offset: 20 }).setHTML(`
        <div style="padding: 4px; max-width: 200px; font-family: inherit;">
          <span style="font-size: 10px; font-weight: bold; color: #0284c7; text-transform: uppercase;">Ponto de Apoio 24h</span>
          <h4 style="font-size: 13px; font-weight: bold; color: #0f172a; margin: 4px 0 2px 0;">${haven.name}</h4>
          <p style="font-size: 11px; color: #64748b; margin: 0;">${haven.address}</p>
          <p style="font-size: 11px; color: #059669; font-weight: bold; margin: 4px 0 0 0;">${haven.openHours}</p>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([haven.coords.lng, haven.coords.lat])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.push(marker);
    });

    // 3. Alertas da Comunidade
    alerts.forEach(alert => {
      const el = document.createElement('div');
      el.innerHTML = `
        <div style="
          background-color: #dc2626;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 2px 6px rgba(220, 38, 38, 0.3);
          border: 2px solid white;
          color: white;
          cursor: pointer;
        ">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z"/>
          </svg>
        </div>
      `;

      const popup = new maplibregl.Popup({ offset: 20 }).setHTML(`
        <div style="padding: 4px; max-width: 210px; font-family: inherit;">
          <span style="font-size: 10px; font-weight: bold; color: #dc2626; text-transform: uppercase;">Alerta Comunitário</span>
          <h4 style="font-size: 13px; font-weight: bold; color: #0f172a; margin: 4px 0 2px 0;">${alert.title}</h4>
          <p style="font-size: 11px; color: #64748b; margin: 0;">${alert.description}</p>
        </div>
      `);

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([alert.coords.lng, alert.coords.lat])
        .setPopup(popup)
        .addTo(map);

      markersRef.current.push(marker);
    });
  }, [safeHavens, alerts, destinationCoords]);

  // 4. Marcador Dinâmico da Usuária (Ponto Verde Pulsante do GPS)
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (!userLocation) {
      if (userMarkerRef.current) {
        userMarkerRef.current.remove();
        userMarkerRef.current = null;
      }
      return;
    }

    if (!userMarkerRef.current) {
      const userEl = document.createElement('div');
      userEl.innerHTML = `
        <div style="position: relative; width: 22px; height: 22px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; inset: -4px; background: rgba(16, 185, 129, 0.3); border-radius: 50%;"></div>
          <div style="position: absolute; inset: 0; background: #10b981; border: 2.5px solid white; border-radius: 50%; box-shadow: 0 2px 8px rgba(16, 185, 129, 0.5);"></div>
        </div>
      `;

      userMarkerRef.current = new maplibregl.Marker({ element: userEl })
        .setLngLat([userLocation.lng, userLocation.lat])
        .addTo(map);
    } else {
      userMarkerRef.current.setLngLat([userLocation.lng, userLocation.lat]);
    }
  }, [userLocation]);

  return (
    <div className="w-full h-full relative z-0 overflow-hidden">
      {/* Contêiner WebGL do Mapa */}
      <div ref={mapContainerRef} className="w-full h-full" />

      {/* Controles Flutuantes do Mapa (Alternar 3D e Estilo) */}
      {!isNavigating && (
        <div className="absolute top-20 right-3.5 z-20 flex flex-col gap-1.5">
          {/* Botão de Perspectiva 3D */}
          <button
            onClick={toggle3DMode}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold shadow-md backdrop-blur-md border transition flex items-center gap-1.5 active:scale-95 ${
              is3D
                ? 'bg-slate-900 text-white border-slate-900'
                : 'bg-white/90 hover:bg-white text-slate-700 border-slate-200'
            }`}
            title="Alternar visão 3D realista / 2D superior"
          >
            <Box className="w-3.5 h-3.5" />
            <span>{is3D ? '3D Ativo' : 'Visão 2D'}</span>
          </button>

          {/* Botão de Estilo do Mapa */}
          <button
            onClick={() => setStyleKey(prev => (prev === 'liberty' ? 'positron' : 'liberty'))}
            className="px-2.5 py-1.5 rounded-full text-[11px] font-semibold bg-white/90 hover:bg-white text-slate-700 border border-slate-200 shadow-md backdrop-blur-md transition flex items-center gap-1.5 active:scale-95"
            title="Alternar estilo visual do mapa"
          >
            <Layers className="w-3.5 h-3.5 text-slate-500" />
            <span>{styleKey === 'liberty' ? 'Vias Claras' : 'Minimalista'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
