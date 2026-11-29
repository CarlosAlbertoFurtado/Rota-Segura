import { useState } from 'react';
import { MapPin, Navigation, ArrowUpDown, Search, Compass, X } from 'lucide-react';
import type { LocationPoint } from '../types';
import { searchAddress } from '../services/routingService';

interface RouteSearchSheetProps {
  origin: LocationPoint;
  destination: LocationPoint;
  onSelectOrigin: (loc: LocationPoint) => void;
  onSelectDestination: (loc: LocationPoint) => void;
  onSwapLocations: () => void;
  quickLocations: LocationPoint[];
  onUseCurrentLocation: () => void;
}

export const RouteSearchSheet: React.FC<RouteSearchSheetProps> = ({
  origin,
  destination,
  onSelectOrigin,
  onSelectDestination,
  onSwapLocations,
  quickLocations,
  onUseCurrentLocation
}) => {
  const [activeSearchMode, setActiveSearchMode] = useState<'origin' | 'destination' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationPoint[]>([]);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);

  const handleSearch = async (query: string) => {
    setSearchQuery(query);
    if (query.trim().length < 3) {
      setSearchResults([]);
      return;
    }
    setIsLoadingSearch(true);
    const results = await searchAddress(query);
    setSearchResults(results);
    setIsLoadingSearch(false);
  };

  const handleSelectLocation = (loc: LocationPoint) => {
    if (activeSearchMode === 'origin') {
      onSelectOrigin(loc);
    } else {
      onSelectDestination(loc);
    }
    setActiveSearchMode(null);
    setSearchQuery('');
    setSearchResults([]);
  };

  return (
    <div className="bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-2xl p-3.5 shadow-2xl relative z-10 transition-all">
      <div className="flex items-center gap-2">
        {/* Indicadores Visuais da Rota */}
        <div className="flex flex-col items-center justify-between py-1 self-stretch">
          <div className="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-500/20" />
          <div className="w-0.5 flex-1 bg-slate-700 my-1 border-dashed border-l border-slate-600" />
          <div className="w-3 h-3 rounded-full bg-brand-500 ring-4 ring-brand-500/20" />
        </div>

        {/* Inputs de Origem e Destino */}
        <div className="flex-1 space-y-2">
          {/* Origem */}
          <div className="flex items-center justify-between bg-slate-950/70 border border-slate-800 hover:border-emerald-500/50 rounded-xl px-3 py-2 text-xs transition cursor-pointer">
            <div
              className="flex items-center gap-2 min-w-0 flex-1"
              onClick={() => {
                setActiveSearchMode('origin');
                setSearchQuery('');
              }}
            >
              <span className="text-emerald-400 font-semibold shrink-0">De:</span>
              <span className="text-slate-200 truncate font-medium">{origin.name}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUseCurrentLocation();
              }}
              className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 text-[11px] font-semibold shrink-0 ml-1 transition bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20"
              title="Usar minha localização GPS"
            >
              <Navigation className="w-3 h-3" />
              <span>GPS</span>
            </button>
          </div>

          {/* Destino */}
          <div className="relative">
            <div
              onClick={() => {
                setActiveSearchMode('destination');
                setSearchQuery('');
              }}
              className="flex items-center justify-between bg-slate-950/70 border border-brand-500/40 hover:border-brand-500/70 rounded-xl px-3 py-2 text-xs cursor-pointer transition"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-brand-400 font-semibold shrink-0">Para:</span>
                <span className="text-white truncate font-medium">
                  {destination ? destination.name : 'Onde você quer chegar com segurança?'}
                </span>
              </div>
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
          </div>
        </div>

        {/* Botão Inverter Origem e Destino */}
        <button
          onClick={onSwapLocations}
          className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white transition active:rotate-180 duration-200"
          title="Inverter rota"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>
      </div>

      {/* Caixa de Busca com Autocomplete */}
      {activeSearchMode && (
        <div className="mt-3 pt-3 border-t border-slate-800/80 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 bg-slate-950 border border-brand-500/50 rounded-xl px-3 py-2 text-xs">
            <Search className="w-4 h-4 text-brand-400 shrink-0" />
            <input
              type="text"
              autoFocus
              placeholder={
                activeSearchMode === 'origin'
                  ? 'Buscar ponto de partida (rua, metrô, praça)...'
                  : 'Buscar destino seguro (rua, metrô, endereço)...'
              }
              value={searchQuery}
              onChange={(e) => handleSearch(e.target.value)}
              className="bg-transparent text-white w-full outline-none placeholder:text-slate-500"
            />
            <button
              onClick={() => {
                setActiveSearchMode(null);
                setSearchQuery('');
                setSearchResults([]);
              }}
              className="text-xs text-slate-400 hover:text-white p-1"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isLoadingSearch && (
            <p className="text-xs text-brand-400 py-2.5 text-center animate-pulse">
              🔍 Mapeando rotas seguras e vias iluminadas...
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
              {searchResults.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => handleSelectLocation(loc)}
                  className="w-full text-left p-2 rounded-lg bg-slate-800/50 hover:bg-slate-800 text-xs text-slate-200 flex items-start gap-2 transition"
                >
                  <MapPin className="w-3.5 h-3.5 text-brand-400 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{loc.name}</p>
                    <p className="text-[11px] text-slate-400 truncate">{loc.address}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Atalhos Rápidos */}
      {!activeSearchMode && (
        <div className="mt-2.5 pt-2 border-t border-slate-800/60 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Compass className="w-3 h-3 text-brand-400" />
            Atalhos:
          </span>
          {quickLocations.map((loc) => (
            <button
              key={loc.id}
              onClick={() => onSelectDestination(loc)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap transition border ${
                destination.id === loc.id
                  ? 'bg-brand-500/20 text-brand-300 border-brand-500/40'
                  : 'bg-slate-800/60 text-slate-300 hover:bg-slate-800 border-slate-700/50'
              }`}
            >
              {loc.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
