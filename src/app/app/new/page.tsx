'use client';
import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import { useToast } from '@/components/Toast';
import { localStore, Intake, Platform, Format } from '@/lib/localStore';
import { evaluateIntake } from '@/lib/rules/engine';
import { POLICY_PACKS } from '@/data/policyPacks';
import { ChevronRight, ChevronLeft, Zap, Youtube, Tv, Instagram, Twitter, CheckSquare, Square } from 'lucide-react';

const STEPS = ['Content Info', 'AI Usage', 'Sensitive Topics', 'Review'];

const PLATFORM_ICONS: Record<Platform, React.ReactNode> = {
  youtube: <Youtube className="w-4 h-4" />,
  tiktok: <Tv className="w-4 h-4" />,
  instagram: <Instagram className="w-4 h-4" />,
  x: <Twitter className="w-4 h-4" />,
};

const PLATFORM_COLORS: Record<Platform, string> = {
  youtube: 'border-red-500/60 bg-red-900/20 text-red-300',
  tiktok: 'border-pink-500/60 bg-pink-900/20 text-pink-300',
  instagram: 'border-purple-500/60 bg-purple-900/20 text-purple-300',
  x: 'border-sky-500/60 bg-sky-900/20 text-sky-300',
};

type AIUsageBooleanKey = 'aiVoice' | 'aiGeneratedVisuals' | 'aiUpscalingEnhancement' | 'syntheticReenactment' | 'subtitlesTranslation' | 'faceVoiceCloningImpersonation';

const AI_USAGE_ITEMS: { key: AIUsageBooleanKey; label: string; desc: string }[] = [
  { key: 'aiVoice', label: 'AI Voice Narration', desc: 'ElevenLabs, Murf, HeyGen voice' },
  { key: 'aiGeneratedVisuals', label: 'AI-Generated Visuals', desc: 'Midjourney, Sora, DALL-E, RunwayML' },
  { key: 'aiUpscalingEnhancement', label: 'AI Upscaling / Enhancement', desc: 'Topaz, color grading, sharpening' },
  { key: 'syntheticReenactment', label: 'Synthetic Reenactment', desc: 'AI recreation of events or scenes' },
  { key: 'subtitlesTranslation', label: 'AI Subtitles / Translation', desc: 'Whisper, DeepL, AI dubbing' },
  { key: 'faceVoiceCloningImpersonation', label: 'Face / Voice Cloning', desc: 'Cloned likeness or voice of a person' },
];

type SensitiveCategoryKey = 'electionsPolitics' | 'medicalHealth' | 'armedConflict' | 'finance' | 'minors';

const SENSITIVE_ITEMS: { key: SensitiveCategoryKey; label: string; desc: string; color: string }[] = [
  { key: 'electionsPolitics', label: 'Elections / Politics', desc: 'Electoral, political candidates, voting', color: 'text-amber-400' },
  { key: 'medicalHealth', label: 'Medical / Health', desc: 'Health info, diagnoses, treatments', color: 'text-blue-400' },
  { key: 'armedConflict', label: 'Armed Conflict / War', desc: 'Combat, military operations, conflict zones', color: 'text-red-400' },
  { key: 'finance', label: 'Finance / Investing', desc: 'Investment advice, financial products', color: 'text-emerald-400' },
  { key: 'minors', label: 'Minors / Children', desc: 'Content featuring or directed at children', color: 'text-pink-400' },
];

function ToggleBox({ checked, label, desc, color, onChange }: { checked: boolean; label: string; desc?: string; color?: string; onChange: () => void }) {
  return (
    <button
      type="button"
      onClick={onChange}
      className={`w-full text-left p-4 rounded-xl border transition-all ${
        checked
          ? 'border-violet-500/60 bg-violet-900/20'
          : 'border-gray-700 bg-gray-900/50 hover:border-gray-600'
      }`}
    >
      <div className="flex items-center gap-3">
        {checked
          ? <CheckSquare className={`w-5 h-5 shrink-0 ${color || 'text-violet-400'}`} />
          : <Square className="w-5 h-5 shrink-0 text-gray-600" />}
        <div>
          <p className={`text-sm font-medium ${checked ? (color || 'text-violet-300') : 'text-gray-300'}`}>{label}</p>
          {desc && <p className="text-xs text-gray-500 mt-0.5">{desc}</p>}
        </div>
      </div>
    </button>
  );
}

function NewIntakeContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const presetId = searchParams.get('preset');

  const [step, setStep] = useState(0);
  const [intake, setIntake] = useState<Partial<Intake>>({
    title: '',
    contentUrl: '',
    platforms: ['youtube'],
    format: 'long',
    publishDate: '',
    aiUsage: {
      aiVoice: false,
      aiGeneratedVisuals: false,
      aiUpscalingEnhancement: false,
      syntheticReenactment: false,
      subtitlesTranslation: false,
      faceVoiceCloningImpersonation: false,
      toolsUsed: [],
      notes: '',
    },
    sensitiveCategories: {
      electionsPolitics: false,
      medicalHealth: false,
      armedConflict: false,
      finance: false,
      minors: false,
    },
  });
  const [toolInput, setToolInput] = useState('');

  useEffect(() => {
    if (presetId) {
      const pack = POLICY_PACKS.find(p => p.id === presetId);
      if (pack) {
        setIntake(prev => ({
          ...prev,
          title: pack.name,
          platforms: pack.platforms,
          format: pack.format,
          aiUsage: {
            aiVoice: pack.aiUsage.aiVoice || false,
            aiGeneratedVisuals: pack.aiUsage.aiGeneratedVisuals || false,
            aiUpscalingEnhancement: pack.aiUsage.aiUpscalingEnhancement || false,
            syntheticReenactment: pack.aiUsage.syntheticReenactment || false,
            subtitlesTranslation: pack.aiUsage.subtitlesTranslation || false,
            faceVoiceCloningImpersonation: pack.aiUsage.faceVoiceCloningImpersonation || false,
            toolsUsed: pack.aiUsage.toolsUsed || [],
            notes: pack.aiUsage.notes || '',
          },
          sensitiveCategories: {
            electionsPolitics: pack.sensitiveCategories.electionsPolitics || false,
            medicalHealth: pack.sensitiveCategories.medicalHealth || false,
            armedConflict: pack.sensitiveCategories.armedConflict || false,
            finance: pack.sensitiveCategories.finance || false,
            minors: pack.sensitiveCategories.minors || false,
          },
        }));
        if (pack.aiUsage.toolsUsed) {
          setToolInput(pack.aiUsage.toolsUsed.join(', '));
        }
        showToast(`Preset loaded: ${pack.name}`, 'info');
      }
    }
  }, [presetId, showToast]);

  function togglePlatform(p: Platform) {
    setIntake(prev => {
      const current = prev.platforms || [];
      const updated = current.includes(p) ? current.filter(x => x !== p) : [...current, p];
      return { ...prev, platforms: updated.length > 0 ? updated : [p] };
    });
  }

  function toggleAI(key: AIUsageBooleanKey) {
    setIntake(prev => ({
      ...prev,
      aiUsage: { ...prev.aiUsage!, [key]: !prev.aiUsage![key] },
    }));
  }

  function toggleSensitive(key: SensitiveCategoryKey) {
    setIntake(prev => ({
      ...prev,
      sensitiveCategories: { ...prev.sensitiveCategories!, [key]: !prev.sensitiveCategories![key] },
    }));
  }

  function addTool(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const tool = toolInput.trim().replace(/,$/, '');
      if (tool && !(intake.aiUsage?.toolsUsed || []).includes(tool)) {
        setIntake(prev => ({
          ...prev,
          aiUsage: { ...prev.aiUsage!, toolsUsed: [...(prev.aiUsage?.toolsUsed || []), tool] },
        }));
      }
      setToolInput('');
    }
  }

  function removeTool(tool: string) {
    setIntake(prev => ({
      ...prev,
      aiUsage: { ...prev.aiUsage!, toolsUsed: (prev.aiUsage?.toolsUsed || []).filter(t => t !== tool) },
    }));
  }

  function handleGenerate() {
    if (!localStore.canCreateIntake()) {
      showToast('Monthly limit reached (10/mo). Upgrade for unlimited.', 'warning');
      router.push('/pricing');
      return;
    }
    const created = localStore.createIntake({ ...intake, status: 'ready' });
    const outputs = evaluateIntake(created);
    created.outputs = outputs;
    localStore.saveIntake(created);
    localStore.addAuditEvent({ intakeId: created.id, type: 'output_generated', ruleVersion: outputs.ruleVersion });
    localStore.incrementUsage();
    showToast('Disclosure generated!', 'success');
    router.push(`/app/intake/${created.id}`);
  }

  const canProceed = step === 0
    ? !!(intake.title?.trim() && (intake.platforms?.length ?? 0) > 0)
    : true;

  const hasAnyAI = Object.entries(intake.aiUsage || {})
    .filter(([k]) => k !== 'toolsUsed' && k !== 'notes')
    .some(([, v]) => v === true);

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Steps */}
        <div className="flex items-center gap-2 mb-8">
          {STEPS.map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`flex items-center gap-2 ${i <= step ? 'text-white' : 'text-gray-600'}`}>
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                  i < step ? 'bg-violet-600' : i === step ? 'bg-violet-600' : 'bg-gray-800'
                }`}>
                  {i < step ? '✓' : i + 1}
                </div>
                <span className="text-xs font-medium hidden sm:block">{s}</span>
              </div>
              {i < STEPS.length - 1 && <div className={`flex-1 h-px w-4 sm:w-8 ${i < step ? 'bg-violet-600' : 'bg-gray-800'}`} />}
            </div>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6 sm:p-8">
          {step === 0 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Content Information</h2>
                <p className="text-sm text-gray-400">Tell us about the content you are disclosing.</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Content title <span className="text-red-400">*</span></label>
                <input
                  type="text"
                  value={intake.title || ''}
                  onChange={e => setIntake(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g. 'AI Voice Documentary – WWII'"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Content URL (optional)</label>
                <input
                  type="url"
                  value={intake.contentUrl || ''}
                  onChange={e => setIntake(prev => ({ ...prev, contentUrl: e.target.value }))}
                  placeholder="https://..."
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Publishing platforms <span className="text-red-400">*</span></label>
                <div className="grid grid-cols-2 gap-3">
                  {(['youtube', 'tiktok', 'instagram', 'x'] as Platform[]).map(p => {
                    const selected = intake.platforms?.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePlatform(p)}
                        className={`flex items-center gap-2 px-4 py-3 rounded-xl border text-sm font-medium transition-all ${
                          selected ? PLATFORM_COLORS[p] : 'border-gray-700 text-gray-400 hover:border-gray-600'
                        }`}
                      >
                        {PLATFORM_ICONS[p]}
                        <span className="capitalize">{p === 'x' ? 'X (Twitter)' : p}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Format</label>
                  <select
                    value={intake.format}
                    onChange={e => setIntake(prev => ({ ...prev, format: e.target.value as Format }))}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-violet-500 text-sm"
                  >
                    <option value="short">Short-form</option>
                    <option value="long">Long-form</option>
                    <option value="thread">Thread</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Publish date</label>
                  <input
                    type="date"
                    value={intake.publishDate || ''}
                    onChange={e => setIntake(prev => ({ ...prev, publishDate: e.target.value }))}
                    className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white focus:outline-none focus:border-violet-500 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white mb-1">AI Usage</h2>
                <p className="text-sm text-gray-400">Select all AI techniques used in this content.</p>
              </div>
              <div className="space-y-3">
                {AI_USAGE_ITEMS.map(item => (
                  <ToggleBox
                    key={item.key}
                    checked={!!(intake.aiUsage?.[item.key])}
                    label={item.label}
                    desc={item.desc}
                    onChange={() => toggleAI(item.key)}
                  />
                ))}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">AI Tools Used</label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {(intake.aiUsage?.toolsUsed || []).map(tool => (
                    <span key={tool} className="inline-flex items-center gap-1.5 px-3 py-1 bg-violet-900/40 border border-violet-500/40 text-violet-300 text-xs rounded-full">
                      {tool}
                      <button onClick={() => removeTool(tool)} className="text-violet-400 hover:text-white">×</button>
                    </span>
                  ))}
                </div>
                <input
                  type="text"
                  value={toolInput}
                  onChange={e => setToolInput(e.target.value)}
                  onKeyDown={addTool}
                  placeholder="Type tool name + Enter (e.g. ElevenLabs)"
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm"
                />
                <p className="text-xs text-gray-600 mt-1">Press Enter or comma to add a tool</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Additional notes</label>
                <textarea
                  value={intake.aiUsage?.notes || ''}
                  onChange={e => setIntake(prev => ({ ...prev, aiUsage: { ...prev.aiUsage!, notes: e.target.value } }))}
                  placeholder="Any other AI usage details..."
                  rows={3}
                  className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-violet-500 text-sm resize-none"
                />
              </div>
              {!hasAnyAI && (
                <div className="p-3 bg-amber-900/20 border border-amber-500/30 rounded-lg text-xs text-amber-400">
                  No AI usage selected. You can still generate a disclosure, but it will note no AI modifications detected.
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Sensitive Topics</h2>
                <p className="text-sm text-gray-400">Does your content touch any of these high-sensitivity areas?</p>
              </div>
              <div className="space-y-3">
                {SENSITIVE_ITEMS.map(item => (
                  <ToggleBox
                    key={item.key}
                    checked={!!(intake.sensitiveCategories?.[item.key])}
                    label={item.label}
                    desc={item.desc}
                    color={item.color}
                    onChange={() => toggleSensitive(item.key)}
                  />
                ))}
              </div>
              <div className="p-4 bg-gray-800/50 rounded-xl border border-gray-700 text-xs text-gray-400">
                Sensitive topic detection enables additional risk flags and compliance steps specific to those categories.
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white mb-1">Review & Generate</h2>
                <p className="text-sm text-gray-400">Confirm your details before generating the disclosure.</p>
              </div>
              <div className="space-y-3">
                <ReviewRow label="Title" value={intake.title || '—'} />
                <ReviewRow label="Platforms" value={(intake.platforms || []).join(', ')} />
                <ReviewRow label="Format" value={intake.format || '—'} />
                <ReviewRow label="AI Voice" value={(intake.aiUsage?.aiVoice ? 'Yes' : 'No')} />
                <ReviewRow label="AI Visuals" value={(intake.aiUsage?.aiGeneratedVisuals ? 'Yes' : 'No')} />
                <ReviewRow label="AI Upscaling" value={(intake.aiUsage?.aiUpscalingEnhancement ? 'Yes' : 'No')} />
                <ReviewRow label="Synthetic Reenactment" value={(intake.aiUsage?.syntheticReenactment ? 'Yes' : 'No')} />
                <ReviewRow label="AI Translation" value={(intake.aiUsage?.subtitlesTranslation ? 'Yes' : 'No')} />
                <ReviewRow label="Face/Voice Cloning" value={(intake.aiUsage?.faceVoiceCloningImpersonation ? 'Yes' : 'No')} highlight={!!intake.aiUsage?.faceVoiceCloningImpersonation} />
                {(intake.aiUsage?.toolsUsed || []).length > 0 && (
                  <ReviewRow label="Tools" value={(intake.aiUsage?.toolsUsed || []).join(', ')} />
                )}
                {Object.entries(intake.sensitiveCategories || {}).some(([, v]) => v) && (
                  <ReviewRow
                    label="Sensitive topics"
                    value={Object.entries(intake.sensitiveCategories || {})
                      .filter(([, v]) => v)
                      .map(([k]) => k.replace(/([A-Z])/g, ' $1').trim())
                      .join(', ')}
                    highlight
                  />
                )}
              </div>
              <div className="p-4 bg-violet-900/20 border border-violet-500/30 rounded-xl">
                <p className="text-sm text-violet-300 font-medium mb-1">Ready to generate</p>
                <p className="text-xs text-violet-400/70">Your disclosure will include: platform-specific caption text, compliance checklist, label guidance, and risk flags.</p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-800">
            <button
              onClick={() => step === 0 ? router.push('/app') : setStep(s => s - 1)}
              className="flex items-center gap-2 px-4 py-2 text-gray-400 hover:text-white transition-colors text-sm"
            >
              <ChevronLeft className="w-4 h-4" />
              {step === 0 ? 'Cancel' : 'Back'}
            </button>
            {step < STEPS.length - 1 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                disabled={!canProceed}
                className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-all hover:scale-105"
              >
                Continue
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={handleGenerate}
                className="flex items-center gap-2 px-6 py-2.5 bg-violet-600 hover:bg-violet-700 text-white text-sm font-semibold rounded-xl transition-all hover:scale-105 animate-pulse-glow"
              >
                <Zap className="w-4 h-4" />
                Generate Disclosure
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewRow({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-4 py-2 border-b border-gray-800 last:border-0">
      <span className="text-xs text-gray-500 shrink-0">{label}</span>
      <span className={`text-xs text-right ${highlight ? 'text-amber-400 font-medium' : 'text-gray-300'}`}>{value}</span>
    </div>
  );
}

export default function NewIntakePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-950"><Header /></div>}>
      <NewIntakeContent />
    </Suspense>
  );
}
