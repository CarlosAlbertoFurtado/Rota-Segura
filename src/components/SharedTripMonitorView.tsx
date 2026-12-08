import { useEffect, useState } from 'react';
import { MapPin, PhoneCall, RefreshCw } from 'lucide-react';
import { InteractiveMap } from './InteractiveMap';
import { loadSharedTrip, type SharedTripSnapshot } from '../services/sharedTrips';

interface SharedTripMonitorViewProps { token: string }

function formatAge(iso: string): string {
  const minutes = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 60000));
  return minutes === 0 ? 'agora mesmo' : `há ${minutes} min`;
}

export const SharedTripMonitorView: React.FC<SharedTripMonitorViewProps> = ({ token }) => {
  const [trip, setTrip] = useState<SharedTripSnapshot | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const refresh = async () => {
      try {
        const current = await loadSharedTrip(token);
        if (!cancelled) { setTrip(current); setError(null); }
      } catch {
        if (!cancelled) setError('Não foi possível atualizar a localização. Confira sua conexão ou o link.');
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void refresh();
    const interval = window.setInterval(() => void refresh(), 10000);
    return () => { cancelled = true; window.clearInterval(interval); };
  }, [token]);

  if (isLoading && !trip) return <main className="grid h-screen place-items-center bg-slate-50 p-6 text-center text-sm text-slate-600">Carregando o acompanhamento compartilhado…</main>;
  if (!trip) return <main className="grid h-screen place-items-center bg-slate-50 p-6"><div className="max-w-sm space-y-3 rounded-3xl bg-white p-6 text-center shadow-xl"><MapPin className="mx-auto h-9 w-9 text-slate-400"/><h1 className="text-lg font-extrabold text-slate-900">Link indisponível</h1><p className="text-sm text-slate-600">{error || 'Este link expirou ou a caminhada já foi removida.'}</p></div></main>;

  const isActive = trip.status === 'active';
  const origin = trip.route.coordinates[0];
  return (
    <main className="flex h-screen w-screen flex-col overflow-hidden bg-slate-50 text-slate-800">
      <header className="z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 shadow-sm">
        <div>
          <h1 className="text-sm font-extrabold text-slate-900">Acompanhamento compartilhado</h1>
          <p className={`text-xs font-bold ${isActive ? 'text-emerald-700' : 'text-amber-700'}`} role="status">
            {isActive ? `Localização atualizada ${formatAge(trip.lastLocationAt)}` : trip.status === 'stale' ? `Sem atualização recente · última posição ${formatAge(trip.lastLocationAt)}` : 'A caminhada foi encerrada'}
          </p>
        </div>
        <a href="tel:190" className="inline-flex min-h-11 items-center gap-2 rounded-full bg-red-700 px-4 text-xs font-extrabold text-white" aria-label="Ligar para a Polícia Militar no 190"><PhoneCall className="h-4 w-4"/>190</a>
      </header>
      <section className="relative min-h-0 flex-1" aria-label="Mapa da rota compartilhada">
        <InteractiveMap
          routes={[trip.route]} selectedRouteId={trip.route.id} onSelectRoute={() => {}}
          safeHavens={[]} alerts={[]}
          originCoords={origin ? { lat: origin[0], lng: origin[1] } : undefined}
          destinationCoords={trip.destination} userLocation={trip.currentLocation} isNavigating={isActive}
        />
        <div className="absolute bottom-4 left-3 right-3 z-[450] mx-auto max-w-md rounded-2xl border border-slate-200 bg-white/95 p-4 shadow-xl">
          <p className="text-[10px] font-bold uppercase tracking-wide text-teal-800">Rota planejada · não é garantia de segurança</p>
          <p className="mt-1 text-sm font-bold text-slate-900">{trip.originName} → {trip.destinationName}</p>
          <p className="mt-1 text-xs text-slate-600">{trip.route.distanceKm.toFixed(1)} km · estimativa inicial de {trip.route.durationMinutes} min · {trip.route.alertsCount} sinal(is) de atenção no cálculo.</p>
          <p className="mt-2 flex items-center gap-1 text-[11px] text-slate-500"><RefreshCw className="h-3 w-3"/>A página consulta atualizações a cada 10 segundos. A posição só muda enquanto a pessoa mantém o compartilhamento ativo.</p>
          {error && <p role="status" className="mt-2 text-xs text-amber-800">{error}</p>}
          {trip.status === 'stale' && <p className="mt-2 text-xs font-bold text-amber-800">A posição pode estar desatualizada. Ligue ou fale diretamente com a pessoa.</p>}
        </div>
      </section>
    </main>
  );
};
