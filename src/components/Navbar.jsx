import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Globe, Menu, X } from 'lucide-react';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/track', label: 'Track' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

const LANGS = [
  ['en', 'English'], ['fr', 'Français'], ['es', 'Español'], ['de', 'Deutsch'], ['ar', 'العربية'],
  ['hi', 'हिन्दी'], ['pt', 'Português'], ['zh-CN', '中文'], ['ru', 'Русский'], ['yo', 'Yorùbá'],
];

function translate(code) {
  const value = code === 'en' ? '' : `/auto/${code}`;
  document.cookie = `googtrans=${value}; path=/`;
  document.cookie = `googtrans=${value}; path=/; domain=.${location.hostname.replace(/^www\./, '')}`;
  location.reload();
}

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-50 bg-primary text-primary-foreground shadow-lg">
      <div className="container-page py-3">
        <div className="flex items-center justify-between gap-3">
          <Link to="/" className="flex min-w-0 items-center gap-2.5" onClick={() => setOpen(false)}>
            <img src="/images/logo.jpeg" alt="Airlink Cargo Agency" className="h-9 w-auto rounded-sm object-contain sm:h-10" />
            <span className="whitespace-nowrap text-lg font-bold tracking-tight sm:text-xl">
              AIRLINK <span className="text-accent">Track</span>
            </span>
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) =>
                  `text-base font-medium transition-colors ${isActive ? 'text-accent' : 'text-primary-foreground/90 hover:text-accent'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-1.5 text-primary-foreground/70 sm:flex" title="Translate this page">
              <Globe className="h-4 w-4 shrink-0" />
              <select
                aria-label="Select Language"
                defaultValue="en"
                onChange={(e) => translate(e.target.value)}
                className="cursor-pointer rounded border border-white/20 bg-primary-soft px-2 py-1 text-xs text-primary-foreground outline-none"
              >
                {LANGS.map(([code, label]) => (
                  <option key={code} value={code}>{label}</option>
                ))}
              </select>
            </div>
            <Link
              to="/track"
              className="rounded-lg bg-accent px-3 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-accent-600 sm:px-4"
            >
              Track Package
            </Link>
            <button
              type="button"
              aria-label="Toggle menu"
              className="rounded-md p-1.5 text-primary-foreground/90 hover:bg-white/10 md:hidden"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {open && (
          <div className="mt-3 flex flex-col gap-1 border-t border-white/15 pt-3 md:hidden">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `rounded px-2 py-2 text-sm font-medium ${isActive ? 'bg-white/10 text-accent' : 'text-primary-foreground/90'}`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}
