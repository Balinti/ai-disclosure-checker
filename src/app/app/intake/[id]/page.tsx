'use client';
import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import { useToast } from '@/components/Toast';
import { localStore, Intake, Platform, ChecklistItem, RiskFlag } from '@/lib/localStore';
import { evaluateIntake } from '@/lib/rules/engine';
import {
  ArrowLeft, Copy, CheckCircle2, AlertTriangle, AlertOctagon, Info,
  RefreshCw, FileDown, ChevronDown, ChevronUp, ExternalLink
} from 'lucide-react';

const PLATFORM_LABELS: Record<Platform, string> = {
  youtube: 'YouTube',
  tiktok: 'TikTok',
  instagram: 'Instagram',
  x: 'X (Twitter)',
};

const RISK_STYLES: Record<RiskFlag['level'], { bg: string; border: string; icon: React.ReactNode; label: string }> = {
  critical: {
    bg: 'bg-red-950/40',
    border: 'border-red-500/40',
    icon: <AlertOctagon className="w-4 h-4 text-red-400 shrink-0" />,
    label: 'CRITICAL',
  },
  warning: {
    bg: 'bg-amber-950/30',
    border: 'border-amber-500/40',
    icon: <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />,
    label: 'WARNING',
  },
  info: {
    bg: 'bg-blue-950/30',
    border: 'border-blue-500/40',
    icon: <Info className="w-4 h-4 text-blue-400 shrink-0" />,
    label: 'INFO',
  },
};

export default function IntakePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { showToast } = useToast();
  const [intake, setIntake] = useState<Intake | null>(null);
  const [activePlatform, setActivePlatform] = useState<Platform | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [expandedGuidance, setExpandedGuidance] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const found = localStore.getIntake(id);
    if (!found) {
      router.push('/app');
      return;
    }
    if (!found.outputs) {
      const outputs = evaluateIntake(found);
      found.outputs = outputs;
      localStore.saveIntake(found);
    }
    setIntake(found);
    setActivePlatform(found.platforms[0]);
  }, [id, router]);

  function handleRegenerate() {
    if (!intake) return;
    const outputs = evaluateIntake(intake);
    const updated = { ...intake, outputs, updatedAt: new Date().toISOString() };
    localStore.saveIntake(updated);
    localStore.addAuditEvent({ intakeId: intake.id, type: 'output_generated', ruleVersion: outputs.ruleVersion });
    setIntake(updated);
    showToast('Disclosure regenerated', 'success');
  }

  function handleCopy(text: string, key: string) {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedKey(key);
      showToast('Copied to clipboard', 'success');
      setTimeout(() => setCopiedKey(null), 2000);
    });
  }

  function handleAttest(platform: Platform, itemId: string) {
    if (!intake?.outputs) return;
    const updated = { ...intake };
    const checklist = updated.outputs!.platforms[platform].checklist.map(item =>
      item.id === itemId
        ? { ...item, attested: !item.attested, attestedAt: !item.attested ? new Date().toISOString() : undefined }
        : item
    );
    updated.outputs!.platforms[platform].checklist = checklist;
    updated.updatedAt = new Date().toISOString();

    const allAttested = Object.values(updated.outputs!.platforms).every(p =>
      p.checklist.every((c: ChecklistItem) => c.attested)
    );
    if (allAttested) updated.status = 'published';

    localStore.saveIntake(updated);
    setIntake(updated);
  }

  function handleExportPDF() {
    if (!intake) return;
    const url = `/api/pdf/receipt?id=${intake.id}`;
    window.open(url, '_blank');
    localStore.addAuditEvent({ intakeId: intake.id, type: 'exported_pdf' });
    showToast('Opening PDF receipt...', 'info');
  }

  if (!mounted || !intake || !intake.outputs) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Header />
        <div className="max-w-4xl mx-auto px-6 py-12 animate-pulse space-y-4">
          <div className="h-8 bg-gray-900 rounded-xl w-1/3" />
          <div className="h-48 bg-gray-900 rounded-xl" />
        </div>
      </div>
    );
  }

  const currentOutput = activePlatform ? intake.outputs.platforms[activePlatform] : null;
  const totalChecklist = Object.values(intake.outputs.platforms).flatMap(p => p.checklist);
  const attestedCount = totalChecklist.filter(c => c.attested).length;
  const progress = totalChecklist.length > 0 ? Math.round((attestedCount / totalChecklist.length) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <div className="max-w-4xl mx-auto px-6 py-10">
        {/* Back + title */}
        <div className="flex items-center gap-4 mb-6">
          <Link href="/app" className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-white truncate">{intake.title || 'Untitled disclosure'}</h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Generated {new Date(intake.outputs.generatedAt).toLocaleString()} · Rule v{intake.outputs.ruleVersion}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              onClick={handleRegenerate}
              className="p-2 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors"
              title="Regenerate"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleExportPDF}
              className="flex items-center gap-1.5 px-3 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-lg transition-colors"
            >
              <FileDown className="w-4 h-4" />
              <span className="hidden sm:block">Export</span>
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-6 p-4 bg-gray-900 border border-gray-800 rounded-xl">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-white">Compliance progress</span>
            <span className="text-sm text-gray-400">{attestedCount}/{totalChecklist.length} items</span>
          </div>
          <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${progress === 100 ? 'bg-emerald-500' : 'bg-violet-500'}`}
              style={{ width: `${progress}%` }}
            />
          </div>
          {progress === 100 && (
            <p className="text-xs text-emerald-400 mt-2 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> All items attested — content is ready to publish
            </p>
          )}
        </div>

        {/* Platform tabs */}
        <div className="flex gap-2 mb-6 flex-wrap">
          {intake.platforms.map(p => (
            <button
              key={p}
              onClick={() => setActivePlatform(p)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activePlatform === p
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-900 border border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              {PLATFORM_LABELS[p]}
            </button>
          ))}
        </div>

        {currentOutput && activePlatform && (
          <div className="space-y-6">
            {/* Risk flags */}
            {currentOutput.riskFlags.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-white">Risk Flags</h3>
                {currentOutput.riskFlags.map((flag, i) => {
                  const style = RISK_STYLES[flag.level];
                  return (
                    <div key={i} className={`p-4 rounded-xl border ${style.bg} ${style.border}`}>
                      <div className="flex items-start gap-2 mb-2">
                        {style.icon}
                        <div>
                          <span className={`text-xs font-bold uppercase tracking-wide ${
                            flag.level === 'critical' ? 'text-red-400' : flag.level === 'warning' ? 'text-amber-400' : 'text-blue-400'
                          }`}>{style.label}</span>
                          <p className="text-sm text-white mt-0.5">{flag.message}</p>
                        </div>
                      </div>
                      <p className="text-xs text-gray-400 ml-6">{flag.suggestion}</p>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Caption texts */}
            <div className="space-y-4">
              <h3 className="text-sm font-semibold text-white">Caption Disclosure</h3>
              <div className="p-5 bg-gray-900 border border-gray-800 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">Short version</span>
                  <button
                    onClick={() => handleCopy(currentOutput.captionShort, `short_${activePlatform}`)}
                    className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    {copiedKey === `short_${activePlatform}` ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                </div>
                <p className="text-sm text-gray-300 font-mono bg-gray-800 rounded-lg p-3 leading-relaxed">
                  {currentOutput.captionShort}
                </p>
              </div>
              <div className="p-5 bg-gray-900 border border-gray-800 rounded-xl">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs text-gray-400 font-medium uppercase tracking-wide">Full disclosure block</span>
                  <button
                    onClick={() => handleCopy(currentOutput.captionLong, `long_${activePlatform}`)}
                    className="flex items-center gap-1.5 text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    {copiedKey === `long_${activePlatform}` ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copy
                  </button>
                </div>
                <pre className="text-sm text-gray-300 font-mono bg-gray-800 rounded-lg p-3 leading-relaxed whitespace-pre-wrap">
                  {currentOutput.captionLong}
                </pre>
              </div>
            </div>

            {/* Label guidance */}
            <div className="p-5 bg-gray-900 border border-gray-800 rounded-xl">
              <button
                onClick={() => setExpandedGuidance(!expandedGuidance)}
                className="w-full flex items-center justify-between text-sm font-semibold text-white"
              >
                <span>Platform Label Guidance</span>
                {expandedGuidance ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>
              {expandedGuidance && (
                <ul className="mt-4 space-y-2">
                  {currentOutput.labelGuidance.map((g, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                      <ExternalLink className="w-3.5 h-3.5 text-violet-400 shrink-0 mt-0.5" />
                      {g}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Checklist */}
            <div>
              <h3 className="text-sm font-semibold text-white mb-3">Compliance Checklist — {PLATFORM_LABELS[activePlatform]}</h3>
              <div className="space-y-2">
                {currentOutput.checklist.map(item => (
                  <button
                    key={item.id}
                    onClick={() => handleAttest(activePlatform, item.id)}
                    className={`w-full flex items-start gap-3 p-4 rounded-xl border text-left transition-all ${
                      item.attested
                        ? 'border-emerald-500/40 bg-emerald-950/30'
                        : 'border-gray-700 bg-gray-900/50 hover:border-gray-600'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 shrink-0 flex items-center justify-center mt-0.5 transition-colors ${
                      item.attested ? 'border-emerald-500 bg-emerald-500' : 'border-gray-600'
                    }`}>
                      {item.attested && <CheckCircle2 className="w-3 h-3 text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${item.attested ? 'text-emerald-300 line-through opacity-70' : 'text-gray-300'}`}>
                        {item.text}
                      </p>
                      {item.attestedAt && (
                        <p className="text-xs text-gray-600 mt-0.5">
                          Attested {new Date(item.attestedAt).toLocaleString()}
                        </p>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
