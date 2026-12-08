import { useState } from 'react';
import { Layers, Plus, Trash2 } from 'lucide-react';
import TrackResult from '../components/TrackResult';
import { api } from '../lib/api';

export default function MultiTrack() {
  const [numbers, setNumbers] = useState(['']);
  const [results, setResults] = useState([]);
  const [missing, setMissing] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function update(index, value) {
    setNumbers((list) => list.map((n, i) => (i === index ? value : n)));
  }

  async function submit(e) {
    e.preventDefault();
    const cleaned = numbers.map((n) => n.trim()).filter(Boolean).slice(0, 25);
    if (!cleaned.length) {
      setError('Add at least one tracking number.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      const data = await api.trackBatch(cleaned);
      setResults(data.results.filter((r) => r.found).map((r) => r.package));
      setMissing(data.results.filter((r) => !r.found).map((r) => r.trackingNumber));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-muted/30">
      <section className="bg-primary py-10 text-white">
        <div className="container-page">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            <Layers className="h-4 w-4" /> Multi-track
          </p>
          <h1 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Track several packages at once</h1>
          <p className="mt-1.5 text-sm text-white/70">Paste up to 25 tracking numbers — one per line.</p>
        </div>
      </section>

      <div className="container-page py-8">
        <form onSubmit={submit} className="rounded-2xl border bg-card p-5">
          <div className="space-y-2">
            {numbers.map((value, i) => (
              <div key={i} className="flex gap-2">
                <input
                  value={value}
                  onChange={(e) => update(i, e.target.value)}
                  placeholder={`Tracking number ${i + 1}`}
                  className="w-full rounded-lg border bg-white px-3 py-2.5 font-mono text-sm outline-none focus:border-accent"
                />
                {numbers.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setNumbers((list) => list.filter((_, idx) => idx !== i))}
                    className="rounded-lg border px-3 text-muted-foreground hover:text-red-600"
                    aria-label="Remove"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="mt-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setNumbers((list) => [...list, ''])}
              className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium hover:border-accent hover:text-accent"
            >
              <Plus className="h-4 w-4" /> Add number
            </button>
            <button
              disabled={busy}
              className="rounded-lg bg-accent px-5 py-2 text-sm font-bold text-white transition hover:bg-accent-600 disabled:opacity-60"
            >
              {busy ? 'Tracking…' : 'Track all'}
            </button>
          </div>
          {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
        </form>

        {missing.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
            No shipment found for: <span className="font-mono">{missing.join(', ')}</span>
          </div>
        )}

        <div className="mt-6 space-y-6">
          {results.map((pkg) => (
            <TrackResult key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </div>
    </div>
  );
}
