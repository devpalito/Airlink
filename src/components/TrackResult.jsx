import { useMemo, useState } from 'react';
import {
  ArrowRight, Bell, CheckCircle2, ClipboardCopy, MapPin, Package, Plane, PlaneLanding,
  Truck, Volume2, VolumeX, Weight, CalendarDays, Boxes,
} from 'lucide-react';
import MapView from './MapView';
import { api } from '../lib/api';
import { STATUS_FLOW, carrierBadge, formatDate, formatDateTime, statusIndex } from '../lib/tracking';

const STEP_ICONS = [Package, Plane, PlaneLanding, Truck, CheckCircle2];

function StatusPill({ status }) {
  const done = status === 'Delivered';
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        done ? 'bg-green-100 text-green-800' : 'bg-accent/10 text-accent-600'
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${done ? 'bg-green-600' : 'bg-accent animate-pulse'}`} />
      {status}
    </span>
  );
}

function Progress({ status }) {
  const idx = statusIndex(status);
  return (
    <div className="flex items-start gap-1">
      {STATUS_FLOW.map((step, i) => {
        const Icon = STEP_ICONS[i] || Package;
        const active = i <= idx;
        return (
          <div key={step} className="flex flex-1 flex-col items-center text-center">
            <div className="flex w-full items-center">
              <div className={`h-0.5 flex-1 ${i === 0 ? 'opacity-0' : active ? 'bg-accent' : 'bg-border'}`} />
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 ${
                  active ? 'border-accent bg-accent text-white' : 'border-border bg-white text-muted-foreground'
                }`}
              >
                <Icon className="h-4 w-4" />
              </div>
              <div className={`h-0.5 flex-1 ${i === STATUS_FLOW.length - 1 ? 'opacity-0' : i < idx ? 'bg-accent' : 'bg-border'}`} />
            </div>
            <span className={`mt-2 text-[10px] font-medium leading-tight sm:text-xs ${active ? 'text-foreground' : 'text-muted-foreground'}`}>
              {step}
            </span>
          </div>
        );
      })}
    </div>
  );
}

function NotifyForm({ trackingNumber }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (!email && !phone) {
      setError('Enter an email or phone number.');
      return;
    }
    setBusy(true);
    setError('');
    try {
      await api.notify({ trackingNumber, email, phone });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    return (
      <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
        <p className="font-semibold">Notifications enabled</p>
        <p className="mt-1 text-green-700">We&apos;ll let you know when this shipment&apos;s status changes.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="rounded-xl border bg-muted/50 p-4">
      <p className="flex items-center gap-2 text-sm font-semibold">
        <Bell className="h-4 w-4 text-accent" /> Get status notifications
      </p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email address"
          className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-accent"
        />
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Phone (optional)"
          className="w-full rounded-lg border bg-white px-3 py-2 text-sm outline-none focus:border-accent"
        />
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="mt-3 w-full rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-soft disabled:opacity-60 sm:w-auto"
      >
        {busy ? 'Saving…' : 'Notify me'}
      </button>
    </form>
  );
}

export default function TrackResult({ pkg }) {
  const [speaking, setSpeaking] = useState(false);
  const badge = carrierBadge(pkg);
  const idx = statusIndex(pkg.status);
  const progress = idx / (STATUS_FLOW.length - 1);
  const events = useMemo(() => pkg.events || [], [pkg]);

  function speak() {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    if (speaking) {
      setSpeaking(false);
      return;
    }
    const text = `Tracking ${pkg.trackingNumber}. Status: ${pkg.status}. ${pkg.statusDescription || ''} ${
      pkg.currentLocation ? `Current location: ${pkg.currentLocation}.` : ''
    } ${pkg.estimatedDelivery ? `Estimated delivery ${formatDate(pkg.estimatedDelivery)}.` : ''}`;
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.98;
    utter.onend = () => setSpeaking(false);
    utter.onerror = () => setSpeaking(false);
    setSpeaking(true);
    window.speechSynthesis.speak(utter);
  }

  return (
    <div className="animate-fade-up space-y-5">
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b bg-muted/40 p-5">
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-sm font-extrabold"
              style={{ background: badge.bg, color: badge.fg }}
            >
              {badge.code}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{badge.name}</p>
              <div className="flex items-center gap-2">
                <p className="truncate font-mono text-xl font-bold tracking-wide">{pkg.trackingNumber}</p>
                <button
                  type="button"
                  title="Copy tracking number"
                  onClick={() => navigator.clipboard?.writeText(pkg.trackingNumber)}
                  className="rounded p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  <ClipboardCopy className="h-4 w-4" />
                </button>
              </div>
              {pkg.isAdminManaged && (
                <p className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-accent">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Airlink Verified Shipment
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusPill status={pkg.status} />
            <button
              type="button"
              onClick={speak}
              title="Voice status update"
              className="rounded-lg border p-2 text-muted-foreground transition hover:border-accent hover:text-accent"
            >
              {speaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="p-5">
          <Progress status={pkg.status} />
          {pkg.statusDescription && (
            <p className="mt-4 rounded-lg bg-muted/60 p-3 text-sm text-muted-foreground">{pkg.statusDescription}</p>
          )}
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {pkg.departureCoords && pkg.arrivalCoords ? (
            <MapView
              departure={pkg.departureCoords}
              arrival={pkg.arrivalCoords}
              progress={progress}
              departureLabel={pkg.departureLocation}
              arrivalLabel={pkg.destinationLocation}
            />
          ) : (
            <div className="flex h-[340px] flex-col items-center justify-center rounded-xl border bg-muted/40 text-center text-sm text-muted-foreground">
              <MapPin className="mb-2 h-6 w-6" />
              Route map unavailable for this shipment.
            </div>
          )}

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ['Last location', pkg.currentLocation || pkg.lastLocation || '—', MapPin],
              ['Estimated delivery', formatDate(pkg.estimatedDelivery), CalendarDays],
              ['Weight', pkg.weight || '—', Weight],
              ['Service', pkg.service || '—', Boxes],
            ].map(([label, value, Icon]) => (
              <div key={label} className="rounded-xl border bg-card p-3">
                <Icon className="h-4 w-4 text-accent" />
                <p className="mt-2 text-[11px] uppercase tracking-wide text-muted-foreground">{label}</p>
                <p className="mt-0.5 text-sm font-semibold leading-snug">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="rounded-xl border bg-card p-4">
            <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Shipment journey</h3>
            <ol className="mt-4 space-y-4">
              {events.length === 0 && <li className="text-sm text-muted-foreground">No tracking events yet.</li>}
              {events.map((event, i) => (
                <li key={event.id || i} className="relative flex gap-3 pl-1">
                  <div className="flex flex-col items-center">
                    <span className={`mt-1 h-2.5 w-2.5 rounded-full ${i === 0 ? 'bg-accent' : 'bg-border'}`} />
                    {i < events.length - 1 && <span className="mt-1 w-px flex-1 bg-border" />}
                  </div>
                  <div className="pb-3">
                    <p className="text-sm font-semibold leading-snug">{event.label}</p>
                    {event.description && <p className="mt-0.5 text-xs text-muted-foreground">{event.description}</p>}
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
                      <span>{formatDateTime(event.occurredAt)}</span>
                      {event.location && <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" />{event.location}</span>}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className="mt-4 rounded-xl border bg-card p-4 text-sm">
            <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Route</h3>
            <div className="mt-3 flex items-center gap-2 text-sm">
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{pkg.departureLocation || 'Origin'}</p>
                <p className="text-xs text-muted-foreground">{pkg.departureCountry} {pkg.departureDate && `· ${formatDate(pkg.departureDate)}`}</p>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-accent" />
              <div className="min-w-0 flex-1 text-right">
                <p className="truncate font-semibold">{pkg.destinationLocation || 'Destination'}</p>
                <p className="text-xs text-muted-foreground">{pkg.destinationCountry}</p>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">Registered {formatDateTime(pkg.registeredAt)}</p>
          </div>

          <div className="mt-4">
            <NotifyForm trackingNumber={pkg.trackingNumber} />
          </div>
        </div>
      </div>

      {pkg.photos?.length > 0 && (
        <div className="rounded-2xl border bg-card p-4">
          <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Package photos</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {pkg.photos.map((src) => (
              <a key={src} href={src} target="_blank" rel="noreferrer" className="overflow-hidden rounded-lg border">
                <img src={src} alt="Package" className="h-32 w-full object-cover transition hover:scale-105" />
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
