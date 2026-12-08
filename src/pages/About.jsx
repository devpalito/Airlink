import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, HeartHandshake, PackageCheck, ShieldCheck, Timer, Globe2, Zap, Lock } from 'lucide-react';
import { CARRIERS } from '../lib/tracking';

const STATS = [
  ['10,000+', 'Shipments Tracked Daily'],
  ['7+', 'Carriers Supported'],
  ['200+', 'Countries Covered'],
  ['24/7', 'Availability'],
];

const COMMITMENTS = [
  { title: 'Handled with care', text: 'Every package is inspected, sealed and registered before it leaves our facility.' },
  { title: 'Transparent updates', text: 'You can follow your shipment at each stage — Order Placed, Shipped and Arrived.' },
  { title: 'On-time delivery', text: 'Scheduled flights and planned routes keep 98.7% of shipments on time.' },
  { title: 'Real human support', text: 'Our customer support team is available 24/7 to answer your questions.' },
];

const VALUES = [
  { title: 'Universal Reach', text: 'We connect with every major carrier worldwide to give you a single source of truth for all your shipments.', icon: Globe2 },
  { title: 'Speed First', text: 'Tracking results in seconds. No page bloat, no unnecessary steps. Enter a number, get results.', icon: Zap },
  { title: 'Privacy by Design', text: 'We never store your tracking numbers or personal data. What you track stays private.', icon: Lock },
];

export default function About() {
  return (
    <div className="bg-white">
      <section className="bg-primary py-14 text-white">
        <div className="container-page">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">About AIRLINK Track</h1>
          <p className="mt-2 max-w-2xl text-white/75">
            Professional package tracking trusted by businesses and individuals worldwide.
          </p>
        </div>
      </section>

      <section className="border-b">
        <div className="container-page grid grid-cols-2 gap-6 py-8 sm:grid-cols-4">
          {STATS.map(([value, label]) => (
            <div key={label} className="text-center">
              <p className="text-2xl font-extrabold text-primary sm:text-3xl">{value}</p>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-page grid gap-10 py-14 lg:grid-cols-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Our Mission</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">One place for every parcel</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            AIRLINK Track was built to solve a simple problem: tracking packages across different carriers is messy.
            Each carrier has a different website, different format, different experience.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            We built a unified platform where you can track any package from any major carrier in one place — fast,
            clean, and with zero data retention. Backed by the trusted name of{' '}
            <span className="font-semibold text-foreground">Airlink Cargo Agency</span>, we bring Door to Door
            reliability to tracking.
          </p>
        </div>
        <div className="rounded-2xl border bg-muted/40 p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Who We Are</p>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight">Airlink Cargo Agency</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Airlink Cargo Agency is an international freight and courier company specialising in fast, secure air cargo
            and door-to-door delivery. We work with trusted airline partners and local delivery agents to move personal
            parcels and commercial goods across more than 200 countries.
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {['Licensed international cargo agent', 'Professional packing and labelling', 'Full customs documentation support', 'Live tracking with map and voice updates'].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="bg-muted/50 py-14">
        <div className="container-page">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Our Commitment to You</p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Four promises on every shipment</h2>
          <div className="mt-8 grid gap-5 sm:grid-cols-2">
            {COMMITMENTS.map((item, i) => (
              <div key={item.title} className="flex gap-4 rounded-2xl border bg-card p-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="font-bold">{item.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{item.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page grid items-center gap-8 py-14 lg:grid-cols-2">
        <img src="/images/packaging.jpeg" alt="Airlink branded packaging" className="aspect-[4/3] w-full rounded-2xl object-cover shadow-xl" />
        <div>
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            <PackageCheck className="h-4 w-4" /> Packed with Pride
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">Built to protect your goods</h2>
          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            Our branded Airlink boxes are built to protect your goods on long-haul flights. Each shipment is weighed,
            photographed and logged so you always know exactly what was sent and where it is.
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5"><HeartHandshake className="h-3.5 w-3.5 text-accent" /> Handled personally</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5"><ShieldCheck className="h-3.5 w-3.5 text-accent" /> Insured options</span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5"><Timer className="h-3.5 w-3.5 text-accent" /> On-time 98.7%</span>
          </div>
        </div>
      </section>

      <section className="bg-muted/50 py-14">
        <div className="container-page">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Our Values</p>
          <div className="mt-6 grid gap-5 md:grid-cols-3">
            {VALUES.map((v) => (
              <div key={v.title} className="rounded-2xl border bg-card p-6">
                <v.icon className="h-7 w-7 text-accent" />
                <h3 className="mt-4 font-bold">{v.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-white py-14">
        <div className="container-page">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Supported Carriers</p>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            We currently support tracking for the following carriers with more being added regularly:
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {CARRIERS.map((c) => (
              <div key={c.code} className="flex items-center gap-3 rounded-xl border bg-card p-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-lg text-sm font-extrabold" style={{ background: c.bgColor, color: c.textColor }}>
                  {c.code}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold">{c.name}</p>
                  <p className="truncate text-xs text-muted-foreground">{c.name === 'AIRLINK' ? 'Airlink Cargo Agency — Door to Door' : c.name}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-primary py-14 text-center text-white">
        <div className="container-page">
          <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">Start Tracking Today</h2>
          <p className="mt-2 text-white/75">No account needed. Just enter your tracking number.</p>
          <Link to="/track" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-6 py-3.5 text-sm font-bold text-white transition hover:bg-accent-600">
            Track a Package <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
