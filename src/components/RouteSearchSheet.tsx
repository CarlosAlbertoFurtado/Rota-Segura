import { useState, useRef, useEffect } from 'react';
import { MapPin, Navigation, ArrowUpDown, Search, Compass, X, Loader2 } from 'lucide-react';
import type { LocationPoint } from '../types';
import { searchAddress } from '../services/routingService';

interface RouteSearchSheetProps {
  origin: LocationPoint | null;
  destination: LocationPoint | null;
  onSelectOrigin: (loc: LocationPoint | null) => void;
  onSelectDestination: (loc: LocationPoint | null) => void;
  onSwapLocations: () => void;
  quickLocations: LocationPoint[];
  onUseCurrentLocation: () => void;
  isLocatingGps?: boolean;
  gpsError?: string | null;
  onSearchOpenChange?: (isOpen: boolean) => void;
}

export const RouteSearchSheet: React.FC<RouteSearchSheetProps> = ({
  origin,
  destination,
  onSelectOrigin,
  onSelectDestination,
  onSwapLocations,
  quickLocations,
  onUseCurrentLocation,
  isLocatingGps = false,
  gpsError = null,
  onSearchOpenChange
}) => {
  const [activeSearchMode, setActiveSearchMode] = useState<'origin' | 'destination' | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<LocationPoint[]>([]);
  const [isLoadingSearch, setIsLoadingSearch] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchRequestRef = useRef(0);

  useEffect(() => {
    onSearchOpenChange?.(activeSearchMode !== null);
  }, [activeSearchMode, onSearchOpenChange]);

  useEffect(() => {
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, []);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    const requestId = ++searchRequestRef.current;
    setSearchError(null);
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.trim().length < 3) {
      setSearchResults([]);
      setIsLoadingSearch(false);
      setHasSearched(false);
      return;
    }

    setIsLoadingSearch(true);
    debounceRef.current = setTimeout(async () => {
      try {
        const results = await searchAddress(query);
        if (requestId !== searchRequestRef.current) return;
        setSearchResults(results);
        setHasSearched(true);
      } catch (error) {
        if (requestId !== searchRequestRef.current) return;
        setSearchResults([]);
        setHasSearched(true);
        setSearchError(error instanceof Error ? error.message : 'Falha ao buscar endereço.');
      } finally {
        if (requestId === searchRequestRef.current) setIsLoadingSearch(false);
      }
    }, 900);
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
    setHasSearched(false);
    setSearchError(null);
    searchRequestRef.current++;
  };

  return (
    <div className="bg-white/95 backdrop-blur-xl border border-slate-200/90 rounded-3xl p-3.5 shadow-xl shadow-slate-200/60 relative z-10 transition-all text-slate-800">
      <div className="flex items-center gap-2">
        {/* Indicadores Visuais da Rota */}
        <div className="flex flex-col items-center justify-between py-1 self-stretch">
          <div className="w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-emerald-100" />
          <div className="w-0.5 flex-1 bg-slate-200 my-1 border-dashed border-l border-slate-300" />
          <div className="w-3 h-3 rounded-full bg-brand-500 ring-4 ring-brand-100" />
        </div>

        {/* Inputs de Origem e Destino com Bordas Bem Arredondadas */}
        <div className="flex-1 space-y-2">
          {/* Origem */}
          <div className="flex items-center justify-between bg-slate-50/90 border border-slate-200 hover:border-emerald-400 rounded-full px-3.5 py-1.5 text-xs transition cursor-pointer shadow-sm">
            <div
              className="flex items-center gap-2 min-w-0 flex-1"
              onClick={() => {
                setActiveSearchMode('origin');
                setSearchQuery('');
              }}
            >
              <span className="text-emerald-600 font-bold shrink-0">De:</span>
              <span className="text-slate-800 truncate font-semibold">{origin?.name || 'Escolha um ponto de partida'}</span>
            </div>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onUseCurrentLocation();
              }}
              disabled={isLocatingGps}
              className="text-emerald-700 hover:text-emerald-800 disabled:opacity-70 flex items-center gap-1 text-[11px] font-bold shrink-0 ml-1 transition bg-emerald-100 hover:bg-emerald-200 px-2.5 py-1 rounded-full border border-emerald-300/60"
              title="Usar minha localização GPS"
            >
              {isLocatingGps ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <Navigation className="w-3 h-3" />
              )}
              <span>{isLocatingGps ? 'Buscando...' : 'GPS'}</span>
            </button>
          </div>

          {/* Destino */}
          <div className="relative">
            <div
              onClick={() => {
                setActiveSearchMode('destination');
                setSearchQuery('');
              }}
              className="flex items-center justify-between bg-slate-50/90 border border-brand-300 hover:border-brand-500 rounded-full px-3.5 py-1.5 text-xs cursor-pointer transition shadow-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-brand-600 font-bold shrink-0">Para:</span>
                <span className="text-slate-800 truncate font-semibold">
                  {destination?.name || 'Escolha um destino'}
                </span>
              </div>
              <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            </div>
          </div>
        </div>

        {/* Botão Inverter Origem e Destino Arredondado */}
        <button
          onClick={onSwapLocations}
          className="p-2.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 transition active:rotate-180 duration-200 shadow-sm border border-slate-200"
          title="Inverter rota"
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>
      </div>

      {/* Aviso amigável caso o GPS tenha sido bloqueado ou falhado */}
      {gpsError && (
        <div className="mt-2.5 bg-amber-50 border border-amber-200 text-amber-900 rounded-2xl px-3 py-2 text-[11px] font-medium leading-snug">
          {gpsError}
        </div>
      )}

      {/* Caixa de Busca com Autocomplete */}
      {activeSearchMode && (
        <div className="mt-3 pt-3 border-t border-slate-100 animate-in fade-in duration-150">
          <div className="flex items-center gap-2 bg-slate-50 border border-brand-400 rounded-full px-3.5 py-2 text-xs">
            <Search className="w-4 h-4 text-brand-600 shrink-0" />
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
              className="bg-transparent text-slate-800 w-full outline-none placeholder:text-slate-400 font-medium"
            />
            <button
              onClick={() => {
                setActiveSearchMode(null);
                setSearchQuery('');
                setSearchResults([]);
                setHasSearched(false);
              }}
              className="text-xs text-slate-400 hover:text-slate-700 p-1 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {isLoadingSearch && (
            <p className="text-xs text-brand-600 py-2.5 text-center animate-pulse font-medium">
              Buscando endereços...
            </p>
          )}

          {!isLoadingSearch && searchError && (
            <p role="alert" className="text-xs text-rose-700 py-2.5 text-center">{searchError}</p>
          )}

          {!isLoadingSearch && hasSearched && !searchError && searchResults.length === 0 && (
            <p className="text-xs text-slate-500 py-2.5 text-center">
              Nenhum endereço encontrado. Tente incluir o bairro ou cidade.
            </p>
          )}

          {searchResults.length > 0 && (
            <div className="mt-2 space-y-1 max-h-48 overflow-y-auto">
              {searchResults.map((loc) => (
                <button
                  key={loc.id}
                  onClick={() => handleSelectLocation(loc)}
                  className="w-full text-left p-2.5 rounded-2xl bg-slate-50 hover:bg-violet-50 text-xs text-slate-800 flex items-start gap-2.5 transition border border-transparent hover:border-violet-200"
                >
                  <MapPin className="w-3.5 h-3.5 text-brand-600 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-900 truncate">{loc.name}</p>
                    <p className="text-[11px] text-slate-500 truncate">{loc.address}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Atalhos Rápidos com Formato Pílula Arredondada */}
      {!activeSearchMode && quickLocations.length > 0 && (
        <div className="mt-2.5 pt-2 border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider shrink-0 mr-1 flex items-center gap-1">
            <Compass className="w-3 h-3 text-brand-600" />
            Atalhos:
          </span>
          {quickLocations.map((loc) => (
            <button
              key={loc.id}
              onClick={() => onSelectDestination(loc)}
              className={`px-3 py-1 rounded-full text-[11px] font-semibold whitespace-nowrap transition border ${destination?.id === loc.id
                ? 'bg-brand-600 text-white border-brand-600 shadow-sm'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200/80'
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
