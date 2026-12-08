import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  ArrowRight, Building2, CheckCircle2, ClipboardCheck, Globe2, Headphones, MapPinned, PackageCheck,
  Plane, Search, ShieldCheck, Star, Warehouse, Zap,
} from 'lucide-react';

const STATS = [
  ['10,000+', 'Shipments monthly'],
  ['200+', 'Countries served'],
  ['98.7%', 'On-time delivery'],
  ['24/7', 'Customer support'],
];

const STEPS = [
  { title: 'Order Placed', text: 'Your package is received, inspected and registered into the Airlink network.', icon: PackageCheck },
  { title: 'Shipped', text: 'Your parcel departs on a scheduled air-cargo flight to its destination country.', icon: Plane },
  { title: 'Arrived', text: 'The package lands at the destination and is handed over for door-to-door delivery.', icon: MapPinned },
];

const WHY = [
  { title: 'Global Network', text: 'Partner airlines and agents across every continent.', icon: Globe2 },
  { title: 'Real-Time Updates', text: 'Live status and map as your package moves.', icon: Zap },
  { title: 'Safe & Secure', text: 'Every parcel handled with care and verified at each checkpoint.', icon: ShieldCheck },
];

const SERVICES = [
  { title: 'International Air Freight', text: 'Fast, scheduled air cargo to over 200 countries with full customs handling.', icon: Plane },
  { title: 'Door-to-Door Delivery', text: 'We collect from the sender and deliver straight to the receiver’s doorstep.', icon: Building2 },
  { title: 'Secure Warehousing', text: 'Monitored storage facilities keep your goods safe between transit legs.', icon: Warehouse },
  { title: 'Customs Clearance', text: 'Our specialists prepare documentation so shipments clear without delays.', icon: ClipboardCheck },
  { title: 'Insured Shipments', text: 'Optional cover protects high-value goods from pickup to delivery.', icon: ShieldCheck },
  { title: 'Dedicated Support', text: 'Real people ready to help with every question, around the clock.', icon: Headphones },
];

const TESTIMONIALS = [
  { quote: 'My shipments to the UK arrive on time every single month. Being able to watch the plane move on the map is reassuring.', name: 'Grace O.', role: 'Small business owner' },
  { quote: 'Professional team and honest updates. The tracking page tells my customers exactly where their parcels are.', name: 'Daniel M.', role: 'Online retailer' },
  { quote: 'I sent a gift to family abroad and it arrived safely. Customer support kept me informed the whole way.', name: 'Aisha K.', role: 'Personal sender' },
];

export default function Home() {
  const [number, setNumber] = useState('');
  const navigate = useNavigate();

  function submit(e) {
    e.preventDefault();
    navigate(number.trim() ? `/track?number=${encodeURIComponent(number.trim())}` : '/track');
  }

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-primary text-white">
        <img
          src="/images/hero-aircraft.jpeg"
          alt="Airlink cargo aircraft being loaded"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/40" />
        <div className="container-page relative py-16 sm:py-24">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            Airlink Cargo Agency · Door to Door Service
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
            Delivering Your World,
            <br />
            <span className="text-accent">One Package</span> at a Time
          </h1>
          <p className="mt-5 max-w-xl text-base text-white/80 sm:text-lg">
            Reliable international air cargo with live tracking from the moment your package is registered until it
            reaches its destination.
          </p>

          <form onSubmit={submit} className="mt-8 flex w-full max-w-xl flex-col gap-2 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-muted-foreground" />
              <input
                value={number}
                onChange={(e) => setNumber(e.target.value)}
                placeholder="Enter your tracking number"
                aria-label="Tracking number"
                className="w-full rounded-xl border-0 bg-white py-3.5 pl-11 pr-4 text-sm text-foreground shadow-lg outline-none ring-2 ring-transparent focus:ring-accent"
              />
            </div>
            <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-accent-600">
              Track a Package <ArrowRight className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-white/70">
            {['No account required', 'Live map tracking', 'Voice status updates', 'Works on any device'].map((f) => (
              <span key={f} className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-accent" /> {f}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b bg-white">
        <div className="container-page grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
          {STATS.map(([value, label]) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-extrabold text-primary sm:text-3xl">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16">
        <div className="container-page">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">How it works</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Your package’s journey</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {STEPS.map((step, i) => (
              <div key={step.title} className="relative rounded-2xl border bg-card p-6 shadow-sm">
                <span className="absolute right-5 top-4 text-3xl font-extrabold text-border">0{i + 1}</span>
                <step.icon className="h-8 w-8 text-accent" />
                <h3 className="mt-4 text-lg font-bold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why */}
      <section className="bg-muted/50 py-16">
        <div className="container-page grid items-center gap-10 lg:grid-cols-2">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Why Airlink</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Packed with care. Delivered with pride.</h2>
            <p className="mt-4 text-sm text-muted-foreground sm:text-base">
              Every parcel is professionally packed, labelled and registered before it leaves our facility. From personal
              gifts to commercial freight, our team treats each shipment as if it were our own.
            </p>
            <div className="mt-6 space-y-4">
              {WHY.map((item) => (
                <div key={item.title} className="flex gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <img
            src="/images/packaging.jpeg"
            alt="Airlink packaging"
            className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xl"
          />
        </div>
      </section>

      {/* Services */}
      <section className="bg-white py-16">
        <div className="container-page">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Our services</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Complete logistics, end to end</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((service) => (
              <div key={service.title} className="rounded-2xl border bg-card p-6 shadow-sm transition hover:border-accent/50 hover:shadow-md">
                <service.icon className="h-7 w-7 text-accent" />
                <h3 className="mt-4 font-bold">{service.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{service.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="bg-white pb-16">
        <div className="container-page">
          <h2 className="text-center text-3xl font-extrabold tracking-tight sm:text-4xl">Trusted by customers worldwide</h2>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="rounded-2xl border bg-card p-6 shadow-sm">
                <span className="font-serif text-3xl leading-none text-accent">“</span>
                <blockquote className="mt-2 text-sm leading-relaxed text-muted-foreground">{t.quote}</blockquote>
                <div className="mt-4 flex gap-0.5 text-accent">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className="h-3.5 w-3.5 fill-current" />
                  ))}
                </div>
                <figcaption className="mt-2">
                  <p className="text-sm font-bold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-primary py-16 text-center text-white">
        <div className="container-page">
          <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Ready to Track Your Package?</h2>
          <p className="mt-3 text-white/75">Get instant, real-time results with live map and voice updates.</p>
          <Link
            to="/track"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white shadow-lg transition hover:bg-accent-600"
          >
            Track a Package <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
