import Link from 'next/link';
import Header from '@/components/Header';
import { CheckCircle2, Zap, Shield, Star } from 'lucide-react';

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    description: 'Get started with AI disclosure generation',
    features: [
      '10 disclosures per month',
      'All 4 platforms (YouTube, TikTok, Instagram, X)',
      'Caption text generation',
      'Compliance checklists',
      'Risk flag detection',
      '50 compliance drills',
      '22 disclosure presets',
      'Local storage (no account needed)',
    ],
    cta: 'Get started free',
    ctaHref: '/app/new',
    highlighted: false,
    icon: Zap,
    iconColor: 'text-gray-400',
    iconBg: 'bg-gray-800',
  },
  {
    name: 'Pro',
    price: '$9',
    period: '/month',
    description: 'Unlimited disclosures for active creators',
    features: [
      'Unlimited disclosures',
      'Cloud sync across devices',
      'PDF export & compliance receipts',
      'Full audit log history',
      'Team workspace (up to 3 seats)',
      'Priority rule updates',
      'Custom AI tool library',
      'Email compliance reports',
    ],
    cta: 'Upgrade to Pro',
    ctaHref: '/api/stripe/checkout?plan=pro',
    highlighted: true,
    icon: Shield,
    iconColor: 'text-violet-400',
    iconBg: 'bg-violet-600/20',
  },
  {
    name: 'Studio',
    price: '$29',
    period: '/month',
    description: 'For agencies and production teams',
    features: [
      'Everything in Pro',
      'Unlimited team seats',
      'Multi-brand workspaces',
      'API access',
      'Bulk disclosure generation',
      'White-label PDF receipts',
      'Priority support',
      'Custom policy rules',
    ],
    cta: 'Contact for Studio',
    ctaHref: 'mailto:hello@therobots.io?subject=Studio Plan',
    highlighted: false,
    icon: Star,
    iconColor: 'text-amber-400',
    iconBg: 'bg-amber-600/10',
  },
];

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <div className="max-w-5xl mx-auto px-6 py-16">
        <div className="text-center mb-14">
          <h1 className="text-3xl font-bold text-white mb-4">Simple, transparent pricing</h1>
          <p className="text-gray-400 max-w-xl mx-auto">
            Start free with 10 disclosures per month. Upgrade when you need unlimited access, cloud sync, and team features.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PLANS.map(plan => (
            <div
              key={plan.name}
              className={`relative p-6 rounded-2xl border flex flex-col ${
                plan.highlighted
                  ? 'border-violet-500/60 bg-gradient-to-b from-violet-950/40 to-gray-900'
                  : 'border-gray-800 bg-gray-900'
              }`}
            >
              {plan.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-violet-600 text-white text-xs font-bold rounded-full">
                  MOST POPULAR
                </div>
              )}
              <div className={`w-10 h-10 rounded-xl ${plan.iconBg} flex items-center justify-center mb-4`}>
                <plan.icon className={`w-5 h-5 ${plan.iconColor}`} />
              </div>
              <h2 className="text-lg font-bold text-white mb-1">{plan.name}</h2>
              <p className="text-gray-400 text-sm mb-4">{plan.description}</p>
              <div className="mb-6">
                <span className="text-3xl font-bold text-white">{plan.price}</span>
                {plan.period && <span className="text-gray-400 text-sm">{plan.period}</span>}
              </div>
              <ul className="space-y-3 mb-8 flex-1">
                {plan.features.map(f => (
                  <li key={f} className="flex items-start gap-2 text-sm text-gray-300">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href={plan.ctaHref}
                className={`w-full text-center py-3 rounded-xl font-medium text-sm transition-all ${
                  plan.highlighted
                    ? 'bg-violet-600 hover:bg-violet-700 text-white hover:scale-105'
                    : 'bg-gray-800 hover:bg-gray-700 text-gray-200'
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-16 p-6 bg-gray-900 border border-gray-800 rounded-2xl">
          <h3 className="text-lg font-bold text-white mb-4">Frequently asked questions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              { q: 'What counts as a disclosure?', a: 'Each time you fill out the intake form and generate a disclosure package counts as one disclosure toward your monthly limit.' },
              { q: 'Do I need an account?', a: 'No. The free tier works without an account using browser localStorage. Sign in to sync across devices and access cloud features.' },
              { q: 'How current are the platform rules?', a: 'We update platform rules when major policy changes are announced by YouTube, TikTok, Instagram, and X. Rule version is shown on each disclosure.' },
              { q: 'Is this legal advice?', a: 'No. AI Disclosure Checker provides compliance guidance based on publicly available platform policies. Consult a lawyer for legal advice.' },
            ].map(faq => (
              <div key={faq.q}>
                <p className="text-sm font-semibold text-white mb-1">{faq.q}</p>
                <p className="text-sm text-gray-400 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
