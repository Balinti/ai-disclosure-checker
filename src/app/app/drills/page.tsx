'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import { localStore } from '@/lib/localStore';
import { DRILLS } from '@/data/drills';
import { BookOpen, CheckCircle2, Star, BarChart3, ChevronRight, Filter } from 'lucide-react';

const CATEGORIES = ['All', ...Array.from(new Set(DRILLS.map(d => d.category)))];

export default function DrillsPage() {
  const [progress, setProgress] = useState<Record<string, { score: number; completedAt: string }>>({});
  const [filter, setFilter] = useState('All');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    setProgress(localStore.getDrillProgress());
  }, []);

  const filtered = filter === 'All' ? DRILLS : DRILLS.filter(d => d.category === filter);
  const completedCount = DRILLS.filter(d => progress[d.id]).length;
  const totalPoints = Object.entries(progress).reduce((sum, [id, p]) => {
    const drill = DRILLS.find(d => d.id === id);
    return sum + (p.score > 0 && drill ? drill.points : 0);
  }, 0);
  const maxPoints = DRILLS.reduce((sum, d) => sum + d.points, 0);

  if (!mounted) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Header />
        <div className="max-w-5xl mx-auto px-6 py-12 animate-pulse space-y-4">
          {[1, 2, 3].map(i => <div key={i} className="h-20 bg-gray-900 rounded-xl" />)}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-start justify-between mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-white">Compliance Drills</h1>
            <p className="text-gray-400 text-sm mt-1">Scenario-based exercises to master AI disclosure rules</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl text-center">
            <p className="text-2xl font-bold text-white">{completedCount}/{DRILLS.length}</p>
            <p className="text-xs text-gray-400 mt-1">Completed</p>
          </div>
          <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl text-center">
            <p className="text-2xl font-bold text-violet-400">{totalPoints}</p>
            <p className="text-xs text-gray-400 mt-1">Points earned</p>
          </div>
          <div className="p-4 bg-gray-900 border border-gray-800 rounded-xl text-center">
            <p className="text-2xl font-bold text-emerald-400">{maxPoints > 0 ? Math.round((totalPoints / maxPoints) * 100) : 0}%</p>
            <p className="text-xs text-gray-400 mt-1">Score</p>
          </div>
        </div>

        {/* Progress bar */}
        {completedCount > 0 && (
          <div className="mb-8 p-4 bg-gray-900 border border-gray-800 rounded-xl">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-white flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-violet-400" />
                Overall progress
              </span>
              <span className="text-sm text-gray-400">{Math.round((completedCount / DRILLS.length) * 100)}%</span>
            </div>
            <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-violet-500 rounded-full transition-all"
                style={{ width: `${Math.round((completedCount / DRILLS.length) * 100)}%` }}
              />
            </div>
          </div>
        )}

        {/* Category filter */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <Filter className="w-4 h-4 text-gray-500 shrink-0" />
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setFilter(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                filter === cat
                  ? 'bg-violet-600 text-white'
                  : 'bg-gray-900 border border-gray-700 text-gray-400 hover:border-gray-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Drills list */}
        <div className="space-y-3">
          {filtered.map(drill => {
            const done = !!progress[drill.id];
            const wasCorrect = done && progress[drill.id].score > 0;
            return (
              <Link
                key={drill.id}
                href={`/app/drills/${drill.id}`}
                className="block p-5 bg-gray-900 border border-gray-800 rounded-xl hover:border-violet-500/40 transition-all group"
              >
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                    done
                      ? wasCorrect ? 'bg-emerald-600/20' : 'bg-red-600/20'
                      : 'bg-gray-800 group-hover:bg-violet-600/20'
                  } transition-colors`}>
                    {done
                      ? wasCorrect
                        ? <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                        : <BookOpen className="w-5 h-5 text-red-400" />
                      : <BookOpen className="w-5 h-5 text-gray-400 group-hover:text-violet-400 transition-colors" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-medium text-white text-sm">{drill.title}</p>
                        <p className="text-xs text-gray-400 mt-0.5 line-clamp-1">{drill.description}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded">{drill.category}</span>
                        <span className="text-xs text-violet-400 flex items-center gap-0.5">
                          <Star className="w-3 h-3" />{drill.points}
                        </span>
                        {done && (
                          <span className={`text-xs font-medium ${wasCorrect ? 'text-emerald-400' : 'text-red-400'}`}>
                            {wasCorrect ? '✓' : '✗'}
                          </span>
                        )}
                        <ChevronRight className="w-4 h-4 text-gray-600 group-hover:text-violet-400 transition-colors" />
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
