import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, BarChart3, Boxes, Check, CheckCircle2, ChevronRight, Eye, KeyRound, LayoutDashboard,
  Loader2, LogOut, Mail, MapPin, Package, Pencil, Plus, RefreshCw, Search, Settings, ShieldCheck,
  Trash2, TriangleAlert, X,
} from 'lucide-react';
import { api, getToken, setToken } from '../lib/api';
import { CARRIERS, STATUS_FLOW, formatDateTime } from '../lib/tracking';
import build from '../buildInfo.json';

const emptyForm = {
  trackingNumber: '', carrierCode: 'AI', status: 'Order Placed', statusLabel: '',
  statusDescription: '', currentLocation: '', departureLocation: '', departureCountry: '',
  departureDate: '', destinationLocation: '', destinationCountry: '', estimatedDelivery: '',
  weight: '', service: 'Door to Door', description: '', notes: '',
  departureLat: '', departureLng: '', arrivalLat: '', arrivalLng: '', photos: '',
};

function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted-foreground">{hint}</span>}
    </label>
  );
}

const inputClass = 'mt-1 w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-accent';

function Login({ onDone }) {
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const data = await api.login(password);
      setToken(data.token);
      onDone();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-muted/40 px-4 py-12">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border bg-card p-7 shadow-lg">
        <div className="flex items-center gap-2.5">
          <img src="/images/logo.jpeg" alt="Airlink" className="h-9 w-auto rounded-sm" />
          <span className="text-lg font-bold tracking-tight">AIRLINK <span className="text-accent">Admin</span></span>
        </div>
        <h1 className="mt-5 text-xl font-extrabold tracking-tight">Admin Portal</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign in to manage shipments and tracking data.</p>

        <div className="mt-5">
          <Field label="Password">
            <input
              type="password"
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              placeholder="Enter admin password"
            />
          </Field>
        </div>
        {error && (
          <p className="mt-3 flex items-center gap-1.5 text-sm text-red-600">
            <TriangleAlert className="h-4 w-4" /> {error}
          </p>
        )}
        <button disabled={busy} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-bold text-white transition hover:bg-primary-soft disabled:opacity-60">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />} {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <Link to="/" className="mt-4 block text-center text-xs text-muted-foreground hover:text-accent">← Back to website</Link>
        <p className="mt-6 text-center font-mono text-[10px] text-muted-foreground/60">build {build.label}</p>
      </form>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, accent }) {
  return (
    <div className="rounded-xl border bg-card p-4">
      <div className={`flex h-9 w-9 items-center justify-center rounded-lg ${accent ? 'bg-accent/10 text-accent' : 'bg-primary/5 text-primary'}`}>
        <Icon className="h-4.5 w-4.5" />
      </div>
      <p className="mt-3 text-2xl font-extrabold">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}

function PackageForm({ initial, onClose, onSaved }) {
  const [form, setForm] = useState(() => {
    if (!initial) return emptyForm;
    return {
      trackingNumber: initial.trackingNumber || '',
      carrierCode: initial.carrier?.code || 'AI',
      status: initial.status || 'Order Placed',
      statusLabel: initial.statusLabel || '',
      statusDescription: initial.statusDescription || '',
      currentLocation: initial.currentLocation || '',
      departureLocation: initial.departureLocation || '',
      departureCountry: initial.departureCountry || '',
      departureDate: initial.departureDate || '',
      destinationLocation: initial.destinationLocation || '',
      destinationCountry: initial.destinationCountry || '',
      estimatedDelivery: initial.estimatedDelivery || '',
      weight: initial.weight || '',
      service: initial.service || 'Door to Door',
      description: initial.description || '',
      notes: initial.notes || '',
      departureLat: initial.departureCoords?.lat ?? '',
      departureLng: initial.departureCoords?.lng ?? '',
      arrivalLat: initial.arrivalCoords?.lat ?? '',
      arrivalLng: initial.arrivalCoords?.lng ?? '',
      photos: (initial.photos || []).join('\n'),
    };
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    const carrier = CARRIERS.find((c) => c.code === form.carrierCode) || CARRIERS[0];
    const number = (v) => (v === '' || v == null ? null : Number(v));
    const payload = {
      trackingNumber: form.trackingNumber,
      carrierName: carrier.name,
      carrierCode: carrier.code,
      carrierColor: carrier.bgColor,
      carrierTextColor: carrier.textColor,
      status: form.status,
      statusLabel: form.statusLabel || form.status,
      statusDescription: form.statusDescription,
      currentLocation: form.currentLocation,
      departureLocation: form.departureLocation,
      departureCountry: form.departureCountry,
      departureDate: form.departureDate,
      destinationLocation: form.destinationLocation,
      destinationCountry: form.destinationCountry,
      estimatedDelivery: form.estimatedDelivery,
      weight: form.weight,
      service: form.service,
      description: form.description,
      notes: form.notes,
      departureLat: number(form.departureLat),
      departureLng: number(form.departureLng),
      arrivalLat: number(form.arrivalLat),
      arrivalLng: number(form.arrivalLng),
      photos: form.photos.split('\n').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (initial) await api.updatePackage(initial.id, payload);
      else await api.createPackage(payload);
      onSaved();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:p-6">
      <form onSubmit={submit} className="my-4 w-full max-w-3xl rounded-2xl bg-card shadow-2xl">
        <div className="flex items-center justify-between border-b p-5">
          <h2 className="text-lg font-bold">{initial ? 'Edit shipment' : 'New shipment'}</h2>
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>

        <div className="max-h-[70vh] space-y-5 overflow-y-auto p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tracking number" hint="Leave blank to auto-generate an AL number.">
              <input value={form.trackingNumber} onChange={set('trackingNumber')} className={`${inputClass} font-mono uppercase`} placeholder="AL1000000001" />
            </Field>
            <Field label="Carrier">
              <select value={form.carrierCode} onChange={set('carrierCode')} className={inputClass}>
                {CARRIERS.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
              </select>
            </Field>
            <Field label="Status">
              <select value={form.status} onChange={set('status')} className={inputClass}>
                {STATUS_FLOW.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Status label" hint="Shown as the headline on the tracking page.">
              <input value={form.statusLabel} onChange={set('statusLabel')} className={inputClass} placeholder="In Transit" />
            </Field>
          </div>

          <Field label="Status description">
            <textarea rows={2} value={form.statusDescription} onChange={set('statusDescription')} className={inputClass} />
          </Field>

          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Current location"><input value={form.currentLocation} onChange={set('currentLocation')} className={inputClass} /></Field>
            <Field label="Origin city"><input value={form.departureLocation} onChange={set('departureLocation')} className={inputClass} /></Field>
            <Field label="Origin country"><input value={form.departureCountry} onChange={set('departureCountry')} className={inputClass} /></Field>
            <Field label="Destination city"><input value={form.destinationLocation} onChange={set('destinationLocation')} className={inputClass} /></Field>
            <Field label="Destination country"><input value={form.destinationCountry} onChange={set('destinationCountry')} className={inputClass} /></Field>
            <Field label="Weight"><input value={form.weight} onChange={set('weight')} className={inputClass} placeholder="4.2 kg" /></Field>
            <Field label="Departure date"><input type="date" value={form.departureDate} onChange={set('departureDate')} className={inputClass} /></Field>
            <Field label="Estimated delivery"><input type="date" value={form.estimatedDelivery} onChange={set('estimatedDelivery')} className={inputClass} /></Field>
            <Field label="Service"><input value={form.service} onChange={set('service')} className={inputClass} /></Field>
          </div>

          <div className="rounded-xl border bg-muted/40 p-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <MapPin className="h-3.5 w-3.5" /> Route coordinates (map)
            </p>
            <div className="mt-2 grid gap-3 sm:grid-cols-4">
              <Field label="Origin lat"><input value={form.departureLat} onChange={set('departureLat')} className={inputClass} placeholder="25.25" /></Field>
              <Field label="Origin lng"><input value={form.departureLng} onChange={set('departureLng')} className={inputClass} placeholder="55.36" /></Field>
              <Field label="Dest. lat"><input value={form.arrivalLat} onChange={set('arrivalLat')} className={inputClass} placeholder="51.47" /></Field>
              <Field label="Dest. lng"><input value={form.arrivalLng} onChange={set('arrivalLng')} className={inputClass} placeholder="-0.45" /></Field>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Package description"><textarea rows={2} value={form.description} onChange={set('description')} className={inputClass} /></Field>
            <Field label="Internal notes"><textarea rows={2} value={form.notes} onChange={set('notes')} className={inputClass} /></Field>
          </div>

          <Field label="Photo URLs" hint="One image URL per line (shown on the customer tracking page).">
            <textarea rows={2} value={form.photos} onChange={set('photos')} className={`${inputClass} font-mono text-xs`} />
          </Field>

          {error && <p className="text-sm text-red-600">{error}</p>}
        </div>

        <div className="flex justify-end gap-2 border-t p-5">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 text-sm font-semibold">Cancel</button>
          <button disabled={busy} className="flex items-center gap-2 rounded-lg bg-accent px-5 py-2 text-sm font-bold text-white transition hover:bg-accent-600 disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} {initial ? 'Save changes' : 'Create shipment'}
          </button>
        </div>
      </form>
    </div>
  );
}

function DetailPanel({ id, onClose, onChanged }) {
  const [pkg, setPkg] = useState(null);
  const [error, setError] = useState('');
  const [event, setEvent] = useState({ status: 'Shipped', label: '', description: '', location: '', occurredAt: '' });
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api.package(id);
      setPkg(data.package);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);

  async function addEvent(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.addEvent(id, event);
      setEvent({ status: event.status, label: '', description: '', location: '', occurredAt: '' });
      await load();
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function removeEvent(eventId) {
    await api.deleteEvent(eventId);
    await load();
    onChanged();
  }

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-black/40">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-card shadow-2xl">
        <div className="sticky top-0 flex items-center justify-between border-b bg-card/95 p-4 backdrop-blur">
          <h2 className="font-bold">Shipment details</h2>
          <button onClick={onClose} className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"><X className="h-5 w-5" /></button>
        </div>
        {error && <p className="m-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        {!pkg ? (
          <div className="p-4"><div className="h-40 animate-pulse rounded-xl bg-muted" /></div>
        ) : (
          <div className="space-y-5 p-4">
            <div>
              <p className="font-mono text-lg font-bold">{pkg.trackingNumber}</p>
              <p className="text-sm text-muted-foreground">{pkg.carrier.name} · {pkg.status}</p>
              <p className="mt-1 text-xs text-muted-foreground">{pkg.description || 'No description'}</p>
            </div>

            <dl className="grid grid-cols-2 gap-3 text-sm">
              {[
                ['Current location', pkg.currentLocation],
                ['Origin', `${pkg.departureLocation}${pkg.departureCountry ? `, ${pkg.departureCountry}` : ''}`],
                ['Destination', `${pkg.destinationLocation}${pkg.destinationCountry ? `, ${pkg.destinationCountry}` : ''}`],
                ['Est. delivery', pkg.estimatedDelivery || '—'],
                ['Weight', pkg.weight || '—'],
                ['Registered', formatDateTime(pkg.registeredAt)],
              ].map(([label, value]) => (
                <div key={label} className="rounded-lg border bg-muted/30 p-2.5">
                  <dt className="text-[11px] uppercase tracking-wide text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 font-medium">{value || '—'}</dd>
                </div>
              ))}
            </dl>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Tracking events</h3>
              <ul className="mt-2 space-y-2">
                {pkg.events.map((ev) => (
                  <li key={ev.id} className="flex items-start justify-between gap-2 rounded-lg border p-2.5 text-sm">
                    <div>
                      <p className="font-semibold">{ev.label}</p>
                      <p className="text-xs text-muted-foreground">{formatDateTime(ev.occurredAt)} · {ev.location || '—'}</p>
                      {ev.description && <p className="mt-0.5 text-xs text-muted-foreground">{ev.description}</p>}
                    </div>
                    <button onClick={() => removeEvent(ev.id)} className="rounded p-1 text-muted-foreground hover:text-red-600" aria-label="Delete event">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
                {pkg.events.length === 0 && <li className="text-sm text-muted-foreground">No events yet.</li>}
              </ul>
            </div>

            <form onSubmit={addEvent} className="rounded-xl border bg-muted/30 p-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Add tracking event</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <select value={event.status} onChange={(e) => setEvent((s) => ({ ...s, status: e.target.value }))} className={inputClass}>
                  {STATUS_FLOW.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                <input value={event.location} onChange={(e) => setEvent((s) => ({ ...s, location: e.target.value }))} className={inputClass} placeholder="Location" />
                <input value={event.label} onChange={(e) => setEvent((s) => ({ ...s, label: e.target.value }))} className={`${inputClass} sm:col-span-2`} placeholder="Label (e.g. Arrived at London hub)" />
                <input value={event.description} onChange={(e) => setEvent((s) => ({ ...s, description: e.target.value }))} className={`${inputClass} sm:col-span-2`} placeholder="Description" />
                <input type="datetime-local" value={event.occurredAt} onChange={(e) => setEvent((s) => ({ ...s, occurredAt: e.target.value }))} className={inputClass} />
                <button disabled={busy} className="rounded-lg bg-primary px-3 py-2 text-sm font-semibold text-white disabled:opacity-60">
                  {busy ? 'Adding…' : 'Add event'}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

function Dashboard({ onLogout }) {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [packages, setPackages] = useState([]);
  const [messages, setMessages] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [detailId, setDetailId] = useState(null);
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [s, p, m] = await Promise.all([api.stats(), api.packages(), api.messages()]);
      setStats(s);
      setPackages(p.packages);
      setMessages(m.messages);
    } catch (err) {
      if (err.status === 401) onLogout();
      else setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [onLogout]);

  useEffect(() => { loadAll(); }, [loadAll]);

  async function search(e) {
    e.preventDefault();
    try {
      const data = await api.packages(query);
      setPackages(data.packages);
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(pkg) {
    if (!confirm(`Delete shipment ${pkg.trackingNumber}? This cannot be undone.`)) return;
    await api.deletePackage(pkg.id);
    loadAll();
  }

  async function changePassword(e) {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) {
      setPwMsg('New passwords do not match.');
      return;
    }
    try {
      await api.changePassword({ currentPassword: pw.currentPassword, newPassword: pw.newPassword });
      setPwMsg('Password updated. Please sign in again.');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setTimeout(() => onLogout(), 1200);
    } catch (err) {
      setPwMsg(err.message);
    }
  }

  const unread = useMemo(() => messages.filter((m) => !m.is_read).length, [messages]);

  const TABS = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'packages', label: 'Shipments', icon: Boxes },
    { id: 'messages', label: `Messages${unread ? ` (${unread})` : ''}`, icon: Mail },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="min-h-[80vh] bg-muted/40">
      <div className="border-b bg-primary text-white">
        <div className="container-page flex flex-wrap items-center justify-between gap-3 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-accent" />
            <div>
              <p className="text-sm font-bold">AIRLINK Admin Panel</p>
              <p className="font-mono text-[10px] text-white/50">{build.label}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={loadAll} className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} /> Refresh
            </button>
            <Link to="/" className="inline-flex items-center gap-1.5 rounded-lg border border-white/20 px-3 py-1.5 text-xs font-semibold hover:bg-white/10">
              <ArrowLeft className="h-3.5 w-3.5" /> Site
            </Link>
            <button onClick={onLogout} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white">
              <LogOut className="h-3.5 w-3.5" /> Sign out
            </button>
          </div>
        </div>
      </div>

      <div className="container-page py-6">
        <div className="mb-5 flex gap-1 overflow-x-auto rounded-xl border bg-card p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition ${
                tab === t.id ? 'bg-primary text-white' : 'text-muted-foreground hover:bg-muted'
              }`}
            >
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </div>

        {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Total shipments" value={stats?.packages ?? '—'} icon={Boxes} accent />
              <StatCard label="In transit" value={stats?.inTransit ?? '—'} icon={Package} />
              <StatCard label="Delivered" value={stats?.delivered ?? '—'} icon={CheckCircle2} />
              <StatCard label="New messages" value={stats?.messages ?? '—'} icon={Mail} />
            </div>

            <div className="rounded-xl border bg-card">
              <div className="flex items-center justify-between border-b p-4">
                <h2 className="font-bold">Recent shipments</h2>
                <button onClick={() => { setEditing(null); setFormOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3 py-1.5 text-xs font-bold text-white">
                  <Plus className="h-3.5 w-3.5" /> New shipment
                </button>
              </div>
              <div className="divide-y">
                {packages.slice(0, 6).map((pkg) => (
                  <button key={pkg.id} onClick={() => setDetailId(pkg.id)} className="flex w-full items-center justify-between gap-3 p-3.5 text-left hover:bg-muted/50">
                    <div className="min-w-0">
                      <p className="truncate font-mono text-sm font-semibold">{pkg.trackingNumber}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {pkg.departureLocation || '—'} → {pkg.destinationLocation || '—'}
                      </p>
                    </div>
                    <span className="flex items-center gap-2 text-xs">
                      <span className="rounded-full bg-muted px-2 py-0.5 font-medium">{pkg.status}</span>
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </span>
                  </button>
                ))}
                {packages.length === 0 && !loading && (
                  <p className="p-6 text-center text-sm text-muted-foreground">No shipments yet. Create your first one.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {tab === 'packages' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <form onSubmit={search} className="relative flex-1 min-w-[220px]">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search tracking number, city…" className="w-full rounded-lg border bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent" />
              </form>
              <button onClick={() => loadAll()} className="rounded-lg border bg-white px-3 py-2.5 text-sm font-semibold">Reset</button>
              <button onClick={() => { setEditing(null); setFormOpen(true); }} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-white">
                <Plus className="h-4 w-4" /> New shipment
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border bg-card">
              <table className="w-full min-w-[720px] text-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="p-3">Tracking</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Route</th>
                    <th className="p-3">Registered</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {packages.map((pkg) => (
                    <tr key={pkg.id} className="hover:bg-muted/30">
                      <td className="p-3"><span className="font-mono font-semibold">{pkg.trackingNumber}</span><span className="ml-2 text-xs text-muted-foreground">{pkg.carrier.name}</span></td>
                      <td className="p-3"><span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium">{pkg.status}</span></td>
                      <td className="p-3 text-xs text-muted-foreground">{pkg.departureLocation || '—'} → {pkg.destinationLocation || '—'}</td>
                      <td className="p-3 text-xs text-muted-foreground">{formatDateTime(pkg.registeredAt)}</td>
                      <td className="p-3">
                        <div className="flex justify-end gap-1">
                          <button onClick={() => setDetailId(pkg.id)} title="View" className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><Eye className="h-4 w-4" /></button>
                          <button onClick={() => { setEditing(pkg); setFormOpen(true); }} title="Edit" className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground"><Pencil className="h-4 w-4" /></button>
                          <button onClick={() => remove(pkg)} title="Delete" className="rounded p-1.5 text-muted-foreground hover:bg-muted hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {packages.length === 0 && !loading && (
                    <tr><td colSpan={5} className="p-8 text-center text-muted-foreground">No shipments found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'messages' && (
          <div className="space-y-3">
            {messages.length === 0 && <p className="rounded-xl border bg-card p-8 text-center text-sm text-muted-foreground">No messages yet.</p>}
            {messages.map((msg) => (
              <div key={msg.id} className={`rounded-xl border bg-card p-4 ${msg.is_read ? '' : 'border-l-4 border-l-accent'}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold">{msg.subject || '(no subject)'} <span className="text-xs font-normal text-muted-foreground">from {msg.name}</span></p>
                    <a href={`mailto:${msg.email}`} className="text-xs text-accent">{msg.email}</a>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-muted-foreground">{formatDateTime(msg.created_at)}</span>
                    {!msg.is_read && (
                      <button onClick={async () => { await api.readMessage(msg.id); loadAll(); }} title="Mark read" className="rounded p-1.5 text-muted-foreground hover:bg-muted"><Check className="h-4 w-4" /></button>
                    )}
                    <button onClick={async () => { await api.deleteMessage(msg.id); loadAll(); }} title="Delete" className="rounded p-1.5 text-muted-foreground hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{msg.message}</p>
              </div>
            ))}
          </div>
        )}

        {tab === 'settings' && (
          <div className="grid gap-5 lg:grid-cols-2">
            <form onSubmit={changePassword} className="rounded-xl border bg-card p-5">
              <h2 className="flex items-center gap-2 font-bold"><KeyRound className="h-4 w-4 text-accent" /> Admin password</h2>
              <p className="mt-1 text-xs text-muted-foreground">Use at least 8 characters. All sessions are signed out after a change.</p>
              <div className="mt-4 space-y-3">
                <Field label="Current password"><input type="password" value={pw.currentPassword} onChange={(e) => setPw((s) => ({ ...s, currentPassword: e.target.value }))} className={inputClass} /></Field>
                <Field label="New password"><input type="password" value={pw.newPassword} onChange={(e) => setPw((s) => ({ ...s, newPassword: e.target.value }))} className={inputClass} /></Field>
                <Field label="Confirm new password"><input type="password" value={pw.confirm} onChange={(e) => setPw((s) => ({ ...s, confirm: e.target.value }))} className={inputClass} /></Field>
              </div>
              {pwMsg && <p className="mt-3 text-sm text-muted-foreground">{pwMsg}</p>}
              <button className="mt-4 rounded-lg bg-primary px-4 py-2 text-sm font-bold text-white">Update password</button>
            </form>

            <div className="rounded-xl border bg-card p-5">
              <h2 className="flex items-center gap-2 font-bold"><BarChart3 className="h-4 w-4 text-accent" /> Deployment</h2>
              <dl className="mt-4 space-y-2 text-sm">
                {[
                  ['App URL', typeof window !== 'undefined' ? window.location.origin : 'https://package-tracking-a7z.pages.dev'],
                  ['Build', build.label],
                  ['Build number', String(build.buildNumber)],
                  ['Commit', build.commit],
                  ['Built at', formatDateTime(build.builtAt)],
                  ['Database', 'Cloudflare D1 · airlink-db'],
                  ['Hosting', 'Cloudflare Pages'],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3 border-b pb-2 last:border-0">
                    <dt className="text-muted-foreground">{k}</dt>
                    <dd className="text-right font-medium break-all">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        )}
      </div>

      {formOpen && (
        <PackageForm
          initial={editing}
          onClose={() => { setFormOpen(false); setEditing(null); }}
          onSaved={() => { setFormOpen(false); setEditing(null); loadAll(); }}
        />
      )}
      {detailId && <DetailPanel id={detailId} onClose={() => setDetailId(null)} onChanged={loadAll} />}
    </div>
  );
}

export default function Admin() {
  const [checking, setChecking] = useState(Boolean(getToken()));
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    let active = true;
    if (!getToken()) {
      setChecking(false);
      return;
    }
    api.session()
      .then(() => { if (active) setAuthed(true); })
      .catch(() => { if (active) { setToken(''); setAuthed(false); } })
      .finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, []);

  function logout() {
    api.logout().catch(() => {});
    setToken('');
    setAuthed(false);
  }

  if (checking) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center text-muted-foreground">
        <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Checking session…
      </div>
    );
  }

  if (!authed) return <Login onDone={() => setAuthed(true)} />;
  return <Dashboard onLogout={logout} />;
}
