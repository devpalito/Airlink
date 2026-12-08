import { Lock } from 'lucide-react';

const SECTIONS = [
  {
    title: 'Information We Collect',
    body: [
      'AIRLINK Track is designed with privacy as a core principle. We collect minimal information necessary to provide the tracking service:',
      '• Tracking numbers you enter (used only for the current session, never persisted)',
      '• Notification email/phone when you opt in for alerts',
      '• Basic usage analytics (page views, not personal data)',
      'We do NOT collect or store your tracking history, personal identity, or location data.',
    ],
  },
  {
    title: 'How We Use Your Information',
    body: [
      'Tracking numbers are used exclusively to retrieve shipment status from carrier networks. They are processed in real-time and immediately discarded — we maintain zero tracking history on our servers.',
      'Notification contacts (email/phone) are stored only to deliver the alerts you requested. You can unsubscribe at any time.',
    ],
  },
  {
    title: 'Data Sharing',
    body: [
      'We do not sell, trade, or share your personal information with third parties for marketing purposes. Tracking queries are forwarded to the respective carrier’s API solely to retrieve shipment status. These are governed by each carrier’s own privacy policy.',
    ],
  },
  {
    title: 'Cookies & Tracking',
    body: [
      'We use minimal, functional cookies to maintain session state (e.g., keeping you logged in to the admin portal). We do not use advertising cookies or behavioral tracking pixels. You can disable cookies in your browser settings.',
    ],
  },
  {
    title: 'Data Security',
    body: [
      'All connections to AIRLINK Track are encrypted via SSL/TLS. We implement industry-standard security practices including HTTPS enforcement, input sanitization, and regular security reviews.',
    ],
  },
  {
    title: 'Your Rights',
    body: [
      'You have the right to:',
      '• Access any personal data we hold about you',
      '• Request deletion of your data at any time',
      '• Opt out of notification communications',
      '• Know what data we collect and why',
      'To exercise these rights, contact us at privacy@airlinktrack.com.',
    ],
  },
  {
    title: 'Changes to This Policy',
    body: [
      'We may update this Privacy Policy occasionally. Any changes will be posted on this page with an updated effective date. Continued use of AIRLINK Track after changes constitutes acceptance of the revised policy.',
    ],
  },
];

export default function Privacy() {
  return (
    <div className="bg-white">
      <section className="bg-primary py-14 text-white">
        <div className="container-page">
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy Policy</h1>
          <p className="mt-2 text-sm text-white/70">Last updated: 8 December 2026</p>
        </div>
      </section>

      <div className="container-page max-w-3xl py-12">
        <div className="rounded-2xl border bg-muted/40 p-6">
          <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-accent">
            <Lock className="h-4 w-4" /> Our Core Promise
          </p>
          <h2 className="mt-2 text-xl font-extrabold tracking-tight">We don’t store your tracking data.</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Tracking numbers you enter are used only to fetch the current status and are never saved to our servers.
            Your privacy is not a feature — it’s fundamental to how we’re built.
          </p>
        </div>

        <div className="mt-8 space-y-8">
          {SECTIONS.map((section, i) => (
            <section key={section.title}>
              <h2 className="flex items-center gap-3 text-lg font-bold">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white">
                  {i + 1}
                </span>
                {section.title}
              </h2>
              <div className="mt-2 space-y-2 pl-10 text-sm leading-relaxed text-muted-foreground">
                {section.body.map((p, idx) => (
                  <p key={idx}>{p}</p>
                ))}
              </div>
            </section>
          ))}
        </div>

        <p className="mt-10 border-t pt-6 text-sm text-muted-foreground">
          Questions about this policy? Contact us at{' '}
          <a href="mailto:privacy@airlinktrack.com" className="font-semibold text-accent">privacy@airlinktrack.com</a>
        </p>
      </div>
    </div>
  );
}
