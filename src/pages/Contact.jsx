import { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { api } from '../lib/api';

export default function Contact() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  function update(key) {
    return (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.contact(form);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-white">
      <section className="bg-primary py-14 text-white">
        <div className="container-page">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Contact Us</h1>
          <p className="mt-2 text-white/75">Got a question? Our team is here to help.</p>
        </div>
      </section>

      <div className="container-page grid gap-8 py-12 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-extrabold tracking-tight">Get in Touch</h2>
          <div className="mt-5 space-y-4">
            {[
              { icon: Mail, label: 'Email', value: 'support@airlinktrack.com', href: 'mailto:support@airlinktrack.com' },
              { icon: Phone, label: 'Phone', value: '+1 (800) AIRLINK', href: 'tel:+18002475465' },
              { icon: MapPin, label: 'Office', value: 'Dubai, UAE · Mumbai, India' },
              { icon: Clock, label: 'Response time', value: 'We aim to reply within 24 business hours.' },
            ].map((item) => (
              <div key={item.label} className="flex gap-3 rounded-xl border bg-card p-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
                  <item.icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">{item.label}</p>
                  {item.href ? (
                    <a href={item.href} className="break-words text-sm font-semibold hover:text-accent">{item.value}</a>
                  ) : (
                    <p className="text-sm font-semibold">{item.value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="mt-4 text-xs text-muted-foreground">
            For urgent tracking issues, please include your tracking number.
          </p>
        </div>

        <div className="lg:col-span-3">
          {sent ? (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-8 text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-green-600" />
              <h2 className="mt-3 text-lg font-bold text-green-900">Message sent</h2>
              <p className="mt-1 text-sm text-green-800">Thank you — our team will reply within 24 business hours.</p>
              <button onClick={() => setSent(false)} className="mt-4 rounded-lg bg-green-700 px-4 py-2 text-sm font-semibold text-white">
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="rounded-2xl border bg-card p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="text-sm font-medium">Name *</span>
                  <input required value={form.name} onChange={update('name')} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-accent" />
                </label>
                <label className="block">
                  <span className="text-sm font-medium">Email *</span>
                  <input required type="email" value={form.email} onChange={update('email')} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-accent" />
                </label>
              </div>
              <label className="mt-4 block">
                <span className="text-sm font-medium">Subject</span>
                <input value={form.subject} onChange={update('subject')} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-accent" />
              </label>
              <label className="mt-4 block">
                <span className="text-sm font-medium">Message *</span>
                <textarea required rows={6} value={form.message} onChange={update('message')} className="mt-1 w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-accent" />
              </label>
              {error && <p className="mt-3 text-sm text-red-600">{error}</p>}
              <button disabled={busy} className="mt-5 w-full rounded-lg bg-accent px-5 py-3 text-sm font-bold text-white transition hover:bg-accent-600 disabled:opacity-60 sm:w-auto">
                {busy ? 'Sending…' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
