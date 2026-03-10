'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import SoftSavePrompt from '@/components/SoftSavePrompt';
import { localStore, Intake } from '@/lib/localStore';
import { POLICY_PACKS } from '@/data/policyPacks';
import { Plus, FileText, Clock, CheckCircle2, AlertTriangle, ChevronRight, Trash2, BookOpen } from 'lucide-react';

const STATUS_COLORS = {
  draft: 'text-gray-400 bg-gray-800',
  ready: 'text-emerald-400 bg-emerald-900/30',
  published: 'text-blue-400 bg-blue-900/30',
};

const STATUS_LABELS = {
  draft: 'Draft',
  ready: 'Ready',
  published: 'Published',
};

function getRiskLevel(intake: Intake): 'high' | 'medium' | 'low' {
  const { aiUsage, sensitiveCategories } = intake;
  if (aiUsage.faceVoiceCloningImpersonation && (sensitiveCategories.electionsPolitics || sensitiveCategories.minors)) return 'high';
  if (aiUsage.syntheticReenactment && sensitiveCategories.armedConflict) return 'high';
  if (sensitiveCategories.electionsPolitics || sensitiveCategories.medicalHealth || sensitiveCategories.finance) return 'medium';
  return 'low';
}

export default function AppPage() {
  const [intakes, setIntakes] = useState<Intake[]>([]);
  const [usageCount, setUsageCount] = useState(0);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIntakes(localStore.getIntakes());
    setUsageCount(localStore.getMonthlyUsageCount());
  }, []);

  function handleDelete(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Delete this disclosure?')) {
      localStore.deleteIntake(id);
      setIntakes(localStore.getIntakes());
    }
  }

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Header />
        <div className="max-w-5xl mx-auto px-6 py-12">
          <div className="animate-pulse space-y-4">
            {[1, 2, 3].map(i => <div key={i} className="h-24 bg-gray-900 rounded-xl" />)}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <div className="max-w-5xl mx-auto px-6 py-10">
        {/* Stats bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
            <p className="text-2xl font-bold text-white">{intakes.length}</p>
            <p className="text-xs text-gray-400 mt-1">Total disclosures</p>
          </div>
          <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
            <p className="text-2xl font-bold text-white">{intakes.filter(i => i.status === 'published').length}</p>
            <p className="text-xs text-gray-400 mt-1">Published</p>
          </div>
          <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
            <p className={`text-2xl font-bold ${usageCount >= 10 ? 'text-red-400' : 'text-white'}`}>{usageCount}/10</p>
            <p className="text-xs text-gray-400 mt-1">Monthly usage</p>
          </div>
          <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl">
            <p className="text-2xl font-bold text-violet-400">{POLICY_PACKS.length}</p>
            <p className="text-xs text-gray-400 mt-1">Policy presets</p>
          </div>
        </div>

        {/* Header row */}
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-xl font-bold text-white">Your Disclosures</h1>
          <div className="flex gap-3">
            <Link
              href="/app/drills"
              className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm font-medium rounded-lg transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              Drills
            </Link>
            <Link
              href="/app/new"
              className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-all hover:scale-105"
            >
              <Plus className="w-4 h-4" />
              New Disclosure
            </Link>
          </div>
        </div>

        {intakes.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-16 h-16 rounded-2xl bg-violet-600/10 flex items-center justify-center mx-auto mb-4">
              <FileText className="w-8 h-8 text-violet-400" />
            </div>
            <h2 className="text-lg font-semibold text-white mb-2">No disclosures yet</h2>
            <p className="text-gray-400 text-sm mb-6">Create your first AI content disclosure to get started.</p>
            <Link href="/app/new" className="inline-flex items-center gap-2 px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white font-medium rounded-xl transition-all hover:scale-105">
              <Plus className="w-4 h-4" />
              Create first disclosure
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {intakes.map(intake => {
              const risk = getRiskLevel(intake);
              const hasOutputs = !!intake.outputs;
              const platforms = intake.platforms;
              return (
                <Link
                  key={intake.id}
                  href={`/app/intake/${intake.id}`}
                  className="block p-5 bg-gray-900 border border-gray-800 rounded-xl hover:border-violet-500/40 transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-gray-800 flex items-center justify-center shrink-0 group-hover:bg-violet-600/20 transition-colors">
                      <FileText className="w-5 h-5 text-gray-400 group-hover:text-violet-400 transition-colors" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-white truncate">{intake.title || 'Untitled disclosure'}</p>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${STATUS_COLORS[intake.status]}`}>
                              {STATUS_LABELS[intake.status]}
                            </span>
                            {platforms.map(p => (
                              <span key={p} className="text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded capitalize">{p}</span>
                            ))}
                            {risk === 'high' && (
                              <span className="text-xs text-red-400 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> High risk
                              </span>
                            )}
                            {risk === 'medium' && (
                              <span className="text-xs text-amber-400 flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3" /> Review needed
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            onClick={(e) => handleDelete(intake.id, e)}
                            className="p-1.5 text-gray-600 hover:text-red-400 rounded-md transition-colors opacity-0 group-hover:opacity-100"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                          <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-violet-400 transition-colors" />
                        </div>
                      </div>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {new Date(intake.updatedAt).toLocaleDateString()}
                        </span>
                        {hasOutputs ? (
                          <span className="flex items-center gap-1 text-emerald-500">
                            <CheckCircle2 className="w-3 h-3" /> Disclosure generated
                          </span>
                        ) : (
                          <span className="text-gray-600">Disclosure pending</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Policy packs section */}
        <div className="mt-12">
          <h2 className="text-lg font-bold text-white mb-4">Disclosure Presets</h2>
          <p className="text-sm text-gray-400 mb-6">Start from a common scenario template.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {POLICY_PACKS.slice(0, 6).map(pack => (
              <Link
                key={pack.id}
                href={`/app/new?preset=${pack.id}`}
                className="p-4 bg-gray-900 border border-gray-800 rounded-xl hover:border-violet-500/40 transition-colors group"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <p className="font-medium text-white text-sm group-hover:text-violet-300 transition-colors">{pack.name}</p>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${
                    pack.difficulty === 'beginner' ? 'bg-emerald-900/40 text-emerald-400' :
                    pack.difficulty === 'intermediate' ? 'bg-amber-900/40 text-amber-400' :
                    'bg-red-900/40 text-red-400'
                  }`}>{pack.difficulty}</span>
                </div>
                <p className="text-xs text-gray-400 mb-3 leading-relaxed line-clamp-2">{pack.description}</p>
                <div className="flex gap-1 flex-wrap">
                  {pack.platforms.slice(0, 3).map(p => (
                    <span key={p} className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded capitalize">{p}</span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-4 text-center">
            <Link href="/app/new" className="text-sm text-violet-400 hover:text-violet-300 transition-colors">
              View all {POLICY_PACKS.length} presets →
            </Link>
          </div>
        </div>
      </div>
      <SoftSavePrompt />
    </div>
  );
}
