import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Search, TriangleAlert } from 'lucide-react';
import TrackResult from '../components/TrackResult';
import { api } from '../lib/api';

export default function Track() {
  const [params, setParams] = useSearchParams();
  const initial = params.get('number') || '';
  const [number, setNumber] = useState(initial);
  const [pkg, setPkg] = useState(null);
  const [state, setState] = useState('idle'); // idle | loading | error | notfound | found
  const [error, setError] = useState('');

  async function lookup(value) {
    const query = value.trim();
    if (!query) {
      setState('error');
      setError('Enter a tracking number to get started.');
      return;
    }
    setState('loading');
    setError('');
    try {
      const data = await api.track(query);
      setPkg(data.package);
      setState('found');
    } catch (err) {
      if (err.status === 404) {
        setPkg(null);
        setState('notfound');
      } else {
        setState('error');
        setError(err.message || 'Something went wrong. Please try again.');
      }
    }
  }

  useEffect(() => {
    if (initial) lookup(initial);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function submit(e) {
    e.preventDefault();
    setParams(number.trim() ? { number: number.trim() } : {});
    lookup(number);
  }

  return (
    <div className="bg-muted/30">
      <section className="bg-primary py-10 text-white">
        <div className="container-page">
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Track your shipment</h1>
          <p className="mt-1.5 text-sm text-white/70">
            Enter your tracking number to see live status, route map and delivery estimate.
          </p>
          <form onSubmit={submit} className="mt-5 flex max-w-2xl flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="e.g. AL1000000001"
                aria-label="Tracking number"
                className="w-full rounded-xl border-0 bg-white py-3.5 pl-11 pr-4 font-mono text-sm text-foreground shadow-lg outline-none ring-2 ring-transparent focus:ring-accent"
              />
            </div>
            <button
              disabled={state === 'loading'}
              className="rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-accent-600 disabled:opacity-60"
            >
              {state === 'loading' ? 'Tracking…' : 'Track'}
            </button>
          </form>
        </div>
      </section>

      <div className="container-page py-8">
        {state === 'idle' && (
          <div className="rounded-2xl border bg-card p-10 text-center">
            <PackageSearch className="mx-auto h-10 w-10 text-muted-foreground/60" />
            <h2 className="mt-3 text-lg font-bold">No tracking number entered</h2>
            <p className="mt-1 text-sm text-muted-foreground">Enter a tracking number in the bar above to get started.</p>
          </div>
        )}

        {state === 'loading' && (
          <div className="space-y-3">
            <div className="h-28 animate-pulse rounded-2xl border bg-card" />
            <div className="h-64 animate-pulse rounded-2xl border bg-card" />
          </div>
        )}

        {state === 'error' && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" /> {error}
          </div>
        )}

        {state === 'notfound' && (
          <div className="rounded-2xl border bg-card p-10 text-center">
            <TriangleAlert className="mx-auto h-10 w-10 text-accent" />
            <h2 className="mt-3 text-lg font-bold">No shipment found for “{number}”</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Check the number and try again. New shipments can take up to 24 hours to appear.
            </p>
          </div>
        )}

        {state === 'found' && pkg && <TrackResult pkg={pkg} />}
      </div>
    </div>
  );
}
