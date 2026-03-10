import Link from 'next/link';
import Header from '@/components/Header';
import { ShieldCheck, Zap, CheckSquare, BookOpen, ArrowRight, AlertTriangle, Youtube, Tv } from 'lucide-react';

const FEATURES = [
  {
    icon: Zap,
    title: 'Instant Disclosure Generator',
    description: 'Answer a few questions about your AI usage and get platform-ready caption text in seconds.',
    color: 'text-violet-400',
    bg: 'bg-violet-600/10',
  },
  {
    icon: CheckSquare,
    title: 'Platform-Specific Checklists',
    description: 'Tailored compliance checklists for YouTube, TikTok, Instagram, and X — with exact step-by-step instructions.',
    color: 'text-emerald-400',
    bg: 'bg-emerald-600/10',
  },
  {
    icon: AlertTriangle,
    title: 'Risk Flag Detection',
    description: 'Automatic risk flags for high-stakes combinations — AI cloning + elections, synthetic conflict footage, minors.',
    color: 'text-amber-400',
    bg: 'bg-amber-600/10',
  },
  {
    icon: BookOpen,
    title: '50 Compliance Drills',
    description: 'Scenario-based practice drills to master AI disclosure rules across all content types and platforms.',
    color: 'text-blue-400',
    bg: 'bg-blue-600/10',
  },
];

const PLATFORMS = [
  { name: 'YouTube', color: 'text-red-400', requirement: '"Altered or synthetic content" label in Studio' },
  { name: 'TikTok', color: 'text-pink-400', requirement: 'AI-generated content label during upload' },
  { name: 'Instagram', color: 'text-purple-400', requirement: '"AI info" label in Advanced Settings' },
  { name: 'X (Twitter)', color: 'text-sky-400', requirement: '[AI-Generated] text tag in post caption' },
];

const HOW_IT_WORKS = [
  { step: '1', title: 'Describe your AI usage', desc: 'Select which AI tools and techniques you used — voice, visuals, upscaling, translation, cloning.' },
  { step: '2', title: 'Flag sensitive topics', desc: 'Mark if your content involves elections, medical info, finance, conflict, or minors.' },
  { step: '3', title: 'Get your disclosure kit', desc: 'Receive caption text, platform labels checklist, risk flags, and attestation checklist — all in one place.' },
];

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-950">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden pt-20 pb-24">
        <div className="absolute inset-0 bg-gradient-to-br from-violet-950/40 via-gray-950 to-gray-950 pointer-events-none" />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-violet-600/20 border border-violet-500/30 rounded-full text-violet-300 text-xs font-medium mb-6">
            <ShieldCheck className="w-3.5 h-3.5" />
            Covers YouTube • TikTok • Instagram • X
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 leading-tight">
            AI Disclosure,{' '}
            <span className="bg-gradient-to-r from-violet-400 to-pink-400 bg-clip-text text-transparent">
              Done Right
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed">
            Generate platform-compliant AI content disclosures in seconds. Stop guessing which labels are required — get exact caption text, platform toggles, and compliance checklists for every post.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/app/new"
              className="inline-flex items-center gap-2 px-8 py-4 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-all hover:scale-105 hover:shadow-lg hover:shadow-violet-500/25"
            >
              Generate Disclosure
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/app/drills"
              className="inline-flex items-center gap-2 px-8 py-4 bg-gray-800 hover:bg-gray-700 text-gray-200 font-semibold rounded-xl transition-all hover:scale-105"
            >
              <BookOpen className="w-4 h-4" />
              Practice Drills
            </Link>
          </div>

          <p className="text-xs text-gray-600 mt-4">Free for up to 10 disclosures/month. No account required.</p>
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 border-t border-gray-800/50">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-white text-center mb-12">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {HOW_IT_WORKS.map(s => (
              <div key={s.step} className="text-center">
                <div className="w-12 h-12 rounded-full bg-violet-600 text-white font-bold text-lg flex items-center justify-center mx-auto mb-4">
                  {s.step}
                </div>
                <h3 className="font-semibold text-white mb-2">{s.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 bg-gray-900/30">
        <div className="max-w-6xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-white text-center mb-12">Everything you need for AI compliance</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {FEATURES.map(f => (
              <div key={f.title} className="p-6 bg-gray-900 border border-gray-800 rounded-xl hover:border-gray-700 transition-colors">
                <div className={`w-10 h-10 rounded-lg ${f.bg} flex items-center justify-center mb-4`}>
                  <f.icon className={`w-5 h-5 ${f.color}`} />
                </div>
                <h3 className="font-semibold text-white mb-2">{f.title}</h3>
                <p className="text-sm text-gray-400 leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Platform requirements */}
      <section className="py-16 border-t border-gray-800/50">
        <div className="max-w-5xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-white text-center mb-4">Platform-specific requirements</h2>
          <p className="text-gray-400 text-center mb-12 max-w-xl mx-auto text-sm">Each platform has its own AI labeling system. We track them all and tell you exactly what to do on each one.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {PLATFORMS.map(p => (
              <div key={p.name} className="p-5 bg-gray-900 border border-gray-800 rounded-xl flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center shrink-0">
                  {p.name === 'YouTube' ? <Youtube className="w-5 h-5 text-red-400" /> :
                   p.name === 'TikTok' ? <Tv className="w-5 h-5 text-pink-400" /> :
                   p.name === 'Instagram' ? <span className="text-purple-400 font-bold text-sm">IG</span> :
                   <span className="text-sky-400 font-bold text-sm">X</span>}
                </div>
                <div>
                  <p className={`font-semibold text-sm mb-1 ${p.color}`}>{p.name}</p>
                  <p className="text-xs text-gray-400">{p.requirement}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 border-t border-gray-800/50">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to stay compliant?</h2>
          <p className="text-gray-400 mb-8">Generate your first AI disclosure in under 2 minutes.</p>
          <Link
            href="/app/new"
            className="inline-flex items-center gap-2 px-8 py-4 bg-violet-600 hover:bg-violet-700 text-white font-semibold rounded-xl transition-all hover:scale-105"
          >
            Start Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-7xl mx-auto px-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-gray-500">
          <p>© 2025 AI Disclosure Checker. Not legal advice.</p>
          <div className="flex gap-4">
            <Link href="/pricing" className="hover:text-gray-300 transition-colors">Pricing</Link>
            <Link href="/account" className="hover:text-gray-300 transition-colors">Account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
