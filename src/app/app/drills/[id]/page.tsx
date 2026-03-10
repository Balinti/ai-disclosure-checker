'use client';
import { useState, use } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import { localStore } from '@/lib/localStore';
import { DRILLS } from '@/data/drills';
import { ArrowLeft, CheckCircle2, XCircle, Star, ChevronRight, RotateCcw } from 'lucide-react';

export default function DrillDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const drill = DRILLS.find(d => d.id === id);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  if (!drill) {
    router.push('/app/drills');
    return null;
  }

  const isCorrect = selectedOption === drill.correctOptionId;

  function handleSubmit() {
    if (!selectedOption) return;
    setSubmitted(true);
    const score = selectedOption === drill!.correctOptionId ? drill!.points : 0;
    localStore.saveDrillProgress(drill!.id, score);
  }

  function handleReset() {
    setSelectedOption(null);
    setSubmitted(false);
  }

  const drillIndex = DRILLS.findIndex(d => d.id === id);
  const nextDrill = DRILLS[drillIndex + 1];
  const prevDrill = DRILLS[drillIndex - 1];

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <div className="max-w-2xl mx-auto px-6 py-10">
        {/* Back */}
        <Link href="/app/drills" className="flex items-center gap-2 text-sm text-gray-400 hover:text-white transition-colors mb-6">
          <ArrowLeft className="w-4 h-4" />
          All drills
        </Link>

        {/* Drill header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-3">
            <span className="text-xs bg-gray-800 border border-gray-700 text-gray-400 px-2.5 py-1 rounded-full">{drill.category}</span>
            <span className="text-xs text-violet-400 flex items-center gap-1">
              <Star className="w-3 h-3" />
              {drill.points} points
            </span>
            <span className="text-xs text-gray-600">#{drillIndex + 1} of {DRILLS.length}</span>
          </div>
          <h1 className="text-xl font-bold text-white mb-1">{drill.title}</h1>
          <p className="text-sm text-gray-400">{drill.description}</p>
        </div>

        {/* Scenario */}
        <div className="p-5 bg-gray-900 border border-gray-800 rounded-xl mb-6">
          <p className="text-xs font-semibold text-violet-400 uppercase tracking-wider mb-3">Scenario</p>
          <p className="text-sm text-gray-200 leading-relaxed">{drill.scenario}</p>
        </div>

        {/* Options */}
        <div className="space-y-3 mb-6">
          {drill.options.map(opt => {
            let borderColor = 'border-gray-700 hover:border-gray-600';
            let bgColor = 'bg-gray-900/50';
            let textColor = 'text-gray-300';
            let icon = null;

            if (submitted) {
              if (opt.id === drill.correctOptionId) {
                borderColor = 'border-emerald-500/60';
                bgColor = 'bg-emerald-950/30';
                textColor = 'text-emerald-300';
                icon = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
              } else if (opt.id === selectedOption && !isCorrect) {
                borderColor = 'border-red-500/60';
                bgColor = 'bg-red-950/30';
                textColor = 'text-red-300';
                icon = <XCircle className="w-5 h-5 text-red-400 shrink-0" />;
              }
            } else if (selectedOption === opt.id) {
              borderColor = 'border-violet-500/60';
              bgColor = 'bg-violet-950/20';
              textColor = 'text-violet-300';
            }

            return (
              <button
                key={opt.id}
                onClick={() => !submitted && setSelectedOption(opt.id)}
                disabled={submitted}
                className={`w-full text-left flex items-center gap-3 p-4 rounded-xl border transition-all ${borderColor} ${bgColor} ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
              >
                <span className={`w-6 h-6 rounded-full border shrink-0 flex items-center justify-center text-xs font-bold transition-colors ${
                  selectedOption === opt.id && !submitted
                    ? 'border-violet-500 bg-violet-600 text-white'
                    : submitted && opt.id === drill.correctOptionId
                    ? 'border-emerald-500 bg-emerald-500 text-white'
                    : submitted && opt.id === selectedOption && !isCorrect
                    ? 'border-red-500 bg-red-500 text-white'
                    : 'border-gray-600 text-gray-500'
                }`}>
                  {opt.id.toUpperCase()}
                </span>
                {icon}
                <span className={`text-sm ${textColor}`}>{opt.text}</span>
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {submitted && (
          <div className={`p-5 rounded-xl border mb-6 animate-fade-in ${
            isCorrect
              ? 'bg-emerald-950/30 border-emerald-500/40'
              : 'bg-amber-950/30 border-amber-500/40'
          }`}>
            <div className="flex items-center gap-2 mb-2">
              {isCorrect
                ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                : <XCircle className="w-5 h-5 text-amber-400" />}
              <span className={`font-semibold text-sm ${isCorrect ? 'text-emerald-300' : 'text-amber-300'}`}>
                {isCorrect ? `Correct! +${drill.points} points` : 'Incorrect — review the explanation'}
              </span>
            </div>
            <p className="text-sm text-gray-300 leading-relaxed">{drill.explanation}</p>
          </div>
        )}

        {/* Actions */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-2">
            {prevDrill && (
              <Link
                href={`/app/drills/${prevDrill.id}`}
                className="px-4 py-2 bg-gray-900 border border-gray-700 text-gray-400 hover:text-white text-sm rounded-xl transition-colors"
              >
                ← Previous
              </Link>
            )}
          </div>
          <div className="flex gap-2">
            {submitted ? (
              <>
                <button
                  onClick={handleReset}
                  className="flex items-center gap-2 px-4 py-2 bg-gray-800 hover:bg-gray-700 text-gray-300 text-sm rounded-xl transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry
                </button>
                {nextDrill ? (
                  <Link
                    href={`/app/drills/${nextDrill.id}`}
                    className="flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-xl transition-all hover:scale-105"
                  >
                    Next drill
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : (
                  <Link
                    href="/app/drills"
                    className="flex items-center gap-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-medium rounded-xl transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    All done!
                  </Link>
                )}
              </>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={!selectedOption}
                className="px-6 py-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white text-sm font-medium rounded-xl transition-all hover:scale-105"
              >
                Submit Answer
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
