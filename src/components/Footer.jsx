import { Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import { BadgeCheck, Lock, ShieldOff } from 'lucide-react';
import build from '../buildInfo.json';

const SITE_URL =
  typeof window !== 'undefined' ? window.location.origin : 'https://package-tracking-a7z.pages.dev';

export default function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container-page py-12">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <img src="/images/logo.jpeg" alt="Airlink" className="h-9 w-auto rounded-sm object-contain" />
              <span className="text-lg font-bold tracking-tight">
                AIRLINK <span className="text-accent">Track</span>
              </span>
            </div>
            <p className="mt-4 max-w-sm text-sm text-primary-foreground/75">
              Professional package tracking across all major carriers worldwide. Door to Door Service.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                <BadgeCheck className="h-3.5 w-3.5" /> 10,000+ shipments daily
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                <Lock className="h-3.5 w-3.5" /> SSL Secured
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5">
                <ShieldOff className="h-3.5 w-3.5" /> We don&apos;t store your data
              </span>
            </div>

            <div className="mt-6 flex max-w-sm items-center gap-4 rounded-xl bg-white/5 p-4">
              <div className="rounded-lg bg-white p-2">
                <QRCodeSVG value={SITE_URL} size={68} level="M" />
              </div>
              <p className="text-xs text-primary-foreground/70">
                Scan with your phone camera to open this site
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-accent">Company</h3>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              <li><Link className="hover:text-accent" to="/">Home</Link></li>
              <li><Link className="hover:text-accent" to="/about">About Us</Link></li>
              <li><Link className="hover:text-accent" to="/contact">Contact</Link></li>
              <li><Link className="hover:text-accent" to="/privacy">Privacy Policy</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-widest text-accent">Services</h3>
            <ul className="mt-4 space-y-2 text-sm text-primary-foreground/80">
              <li><Link className="hover:text-accent" to="/track">Track Package</Link></li>
              <li><Link className="hover:text-accent" to="/multi-track">Multi-Track</Link></li>
              <li><Link className="hover:text-accent" to="/admin">Admin Portal</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-5 text-xs text-primary-foreground/60 sm:flex-row sm:items-center">
          <span>© {new Date().getFullYear()} AIRLINK Cargo Agency. All rights reserved.</span>
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span>Door to Door Service · Trusted Worldwide</span>
            <span className="font-mono text-[10px] text-primary-foreground/40">{build.label}</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
