import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Polyline, CircleMarker } from 'react-leaflet';
import { ShieldCheck, Volume2, HeartHandshake, MapPin } from 'lucide-react';

type Stage = 0 | 1 | 2;

const SAFE_ROUTE_COORDS: [number, number][] = [
  [-23.5583, -46.6601], // Metrô Consolação
  [-23.5571, -46.6589],
  [-23.5558, -46.6578],
  [-23.5539, -46.6572]  // Rua Augusta, 1400
];

const STAGES = [
  {
    id: 0 as Stage,
    label: 'Rota Iluminada',
    badge: '96% Segura',
    title: 'Via Iluminada (Recomendada)',
    detail: 'Desvio de rua escura • 3 apoios 24h no caminho'
  },
  {
    id: 1 as Stage,
    label: 'Voz no Fone',
    badge: 'Áudio Ativo',
    title: '"Siga pela Av. Paulista..."',
    detail: 'Droga Raia 24h aberta a 80m à sua direita'
  },
  {
    id: 2 as Stage,
    label: 'Mural Real',
    badge: 'Há 18 min',
    title: 'Camila R. • Rua Augusta',
    detail: '"Calçada da esquerda tem vigia até 01h."'
  }
];

export const AppPreviewShowcase: React.FC = () => {
  const [stage, setStage] = useState<Stage>(0);
  const [stepIdx, setStepIdx] = useState<number>(0);

  useEffect(() => {
    const stageTimer = setInterval(() => {
      setStage((prev) => ((prev + 1) % 3) as Stage);
    }, 4200);

    const gpsTimer = setInterval(() => {
      setStepIdx((prev) => (prev + 1) % SAFE_ROUTE_COORDS.length);
    }, 2200);

    return () => {
      clearInterval(stageTimer);
      clearInterval(gpsTimer);
    };
  }, []);

  const current = STAGES[stage];
  const livePos = SAFE_ROUTE_COORDS[stepIdx];

  return (
    <div className="relative mx-auto w-full max-w-[300px] sm:max-w-[350px]">
      {/* Brilho sutil atrás do aparelho */}
      <div
        aria-hidden="true"
        className="absolute -inset-3 rounded-[44px] bg-gradient-to-tr from-teal-400/25 via-purple-500/20 to-rose-400/20 blur-2xl pointer-events-none"
      />

      {/* Moldura elegante do Smartphone */}
      <div className="relative bg-slate-950 p-2 rounded-[38px] shadow-2xl ring-1 ring-white/20">
        <div className="bg-white rounded-[30px] overflow-hidden">
          {/* Topo Real do App */}
          <div className="bg-white px-4 py-2.5 border-b border-slate-100 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <img
                src="/logo.jpg"
                alt="Rota Segura"
                width={24}
                height={24}
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="font-display font-extrabold text-xs text-[#041B2D]">
                Rota<span className="text-teal-700">Segura</span>
              </span>
            </div>
            <span className="text-[10px] font-bold bg-rose-600 text-white px-2.5 py-0.5 rounded-full">
              SOS 190
            </span>
          </div>

          {/* Mapa Real (Leaflet + OpenStreetMap) */}
          <div className="relative h-44 sm:h-56 w-full bg-slate-100 overflow-hidden">
            <MapContainer
              center={[-23.5562, -46.6585]}
              zoom={15}
              zoomControl={false}
              scrollWheelZoom={false}
              dragging={false}
              doubleClickZoom={false}
              attributionControl={false}
              className="w-full h-full pointer-events-none"
            >
              <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

              {/* Contorno branco + Rota Segura turquesa */}
              <Polyline
                positions={SAFE_ROUTE_COORDS}
                pathOptions={{ color: '#FFFFFF', weight: 8, opacity: 0.95 }}
              />
              <Polyline
                positions={SAFE_ROUTE_COORDS}
                pathOptions={{ color: '#0D9488', weight: 4.5, opacity: 1 }}
              />

              {/* Ponto de Apoio 24h */}
              <CircleMarker
                center={[-23.5565, -46.6583]}
                radius={6}
                pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#0284C7', fillOpacity: 1 }}
              />

              {/* Destino */}
              <CircleMarker
                center={SAFE_ROUTE_COORDS[3]}
                radius={6}
                pathOptions={{ color: '#FFFFFF', weight: 2, fillColor: '#3B0764', fillOpacity: 1 }}
              />

              {/* Ponto Verde do GPS ao Vivo */}
              <CircleMarker
                center={livePos}
                radius={11}
                pathOptions={{ color: 'transparent', fillColor: '#10B981', fillOpacity: 0.3 }}
              />
              <CircleMarker
                center={livePos}
                radius={5.5}
                pathOptions={{ color: '#FFFFFF', weight: 2.5, fillColor: '#10B981', fillOpacity: 1 }}
              />
            </MapContainer>

            {/* Pílula flutuante no topo do mapa */}
            <div className="absolute top-2.5 left-2.5 right-2.5 z-[400] flex items-center justify-between pointer-events-none">
              <span className="bg-white/95 backdrop-blur-sm border border-slate-200/80 text-[10px] font-bold text-[#041B2D] px-2.5 py-1 rounded-full shadow-sm flex items-center gap-1.5">
                <MapPin className="w-3 h-3 text-teal-600" />
                Metrô Consolação &rarr; R. Augusta
              </span>
            </div>
          </div>

          {/* Painel Inferior Dinâmico do App */}
          <div className="p-4 bg-white space-y-3">
            <div
              key={current.id}
              className="bg-[#FAF8FC] border border-purple-100 rounded-2xl p-3.5 space-y-1.5 animate-fade-up"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  {current.id === 0 && <ShieldCheck className="w-4 h-4 text-teal-700" />}
                  {current.id === 1 && <Volume2 className="w-4 h-4 text-teal-700" />}
                  {current.id === 2 && <HeartHandshake className="w-4 h-4 text-purple-800" />}
                  <span className="text-xs font-extrabold text-[#041B2D]">{current.title}</span>
                </div>
                <span className="text-[10px] font-bold bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded-full">
                  {current.badge}
                </span>
              </div>

              <p className="text-[11px] text-slate-600 leading-snug">{current.detail}</p>

              {current.id === 1 && (
                <div className="flex items-center gap-1 pt-1">
                  {[0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.45].map((h, i) => (
                    <span
                      key={i}
                      className="w-1 bg-teal-600 rounded-full animate-pulse"
                      style={{
                        height: `${Math.round(h * 14)}px`,
                        animationDelay: `${i * 0.12}s`
                      }}
                    />
                  ))}
                  <span className="text-[10px] font-semibold text-teal-700 ml-1.5">
                    Orientando em português...
                  </span>
                </div>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {STAGES.map((item) => {
                const active = stage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setStage(item.id)}
                    className={`py-1.5 px-2 rounded-xl text-[10px] font-bold transition ${
                      active
                        ? 'bg-[#041B2D] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
