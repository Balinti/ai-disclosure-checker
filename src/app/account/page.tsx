'use client';
import { useState, useEffect } from 'react';
import Header from '@/components/Header';
import { getCurrentUser, signOut, UserInfo } from '@/lib/firebase/client';
import { localStore } from '@/lib/localStore';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, Download, Trash2, LogOut, Shield, BarChart3 } from 'lucide-react';

export default function AccountPage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [stats, setStats] = useState({ intakes: 0, drills: 0, usage: 0 });
  const [mounted, setMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setMounted(true);
    setUser(getCurrentUser());
    setStats({
      intakes: localStore.getIntakes().length,
      drills: Object.keys(localStore.getDrillProgress()).length,
      usage: localStore.getMonthlyUsageCount(),
    });
  }, []);

  function handleExportData() {
    const data = {
      intakes: localStore.getIntakes(),
      auditEvents: localStore.getAuditEvents(),
      drillProgress: localStore.getDrillProgress(),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ai-disclosure-data-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleClearData() {
    if (confirm('Clear all local data? This cannot be undone.')) {
      ['aidcheck_intakes', 'aidcheck_audit', 'aidcheck_templates', 'aidcheck_drills', 'aidcheck_usage_month', 'aidcheck_usage_count'].forEach(k => localStorage.removeItem(k));
      setStats({ intakes: 0, drills: 0, usage: 0 });
    }
  }

  async function handleSignOut() {
    await signOut();
    setUser(null);
    router.push('/');
  }

  if (!mounted) return <div className="min-h-screen bg-gray-950"><Header /></div>;

  return (
    <div className="min-h-screen bg-gray-950">
      <Header />
      <div className="max-w-2xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold text-white mb-8">Account</h1>

        {/* User card */}
        {user ? (
          <div className="p-6 bg-gray-900 border border-gray-800 rounded-2xl mb-6">
            <div className="flex items-center gap-4 mb-4">
              {user.photo
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={user.photo} alt="" className="w-14 h-14 rounded-full ring-2 ring-violet-500/40" />
                : <div className="w-14 h-14 rounded-full bg-violet-600 flex items-center justify-center"><User className="w-7 h-7 text-white" /></div>}
              <div>
                <p className="font-semibold text-white">{user.name}</p>
                <p className="text-sm text-gray-400">{user.email}</p>
              </div>
            </div>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 text-sm text-gray-400 hover:text-red-400 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign out
            </button>
          </div>
        ) : (
          <div className="p-6 bg-gray-900 border border-gray-800 rounded-2xl mb-6">
            <p className="text-white font-medium mb-2">Not signed in</p>
            <p className="text-sm text-gray-400 mb-4">Sign in to sync your disclosures across devices.</p>
            <Link href="/signin" className="inline-flex items-center gap-2 px-4 py-2 bg-violet-600 hover:bg-violet-700 text-white text-sm font-medium rounded-lg transition-colors">
              <Shield className="w-4 h-4" />
              Sign in with Google
            </Link>
          </div>
        )}

        {/* Stats */}
        <div className="p-6 bg-gray-900 border border-gray-800 rounded-2xl mb-6">
          <div className="flex items-center gap-2 mb-4">
            <BarChart3 className="w-5 h-5 text-violet-400" />
            <h2 className="font-semibold text-white">Your usage</h2>
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{stats.intakes}</p>
              <p className="text-xs text-gray-400 mt-1">Disclosures</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-white">{stats.drills}</p>
              <p className="text-xs text-gray-400 mt-1">Drills done</p>
            </div>
            <div className="text-center">
              <p className={`text-2xl font-bold ${stats.usage >= 10 ? 'text-red-400' : 'text-white'}`}>{stats.usage}/10</p>
              <p className="text-xs text-gray-400 mt-1">This month</p>
            </div>
          </div>
          {stats.usage >= 10 && (
            <div className="mt-4 p-3 bg-red-900/20 border border-red-500/30 rounded-lg text-xs text-red-400">
              Monthly limit reached.{' '}
              <Link href="/pricing" className="underline">Upgrade to Pro</Link> for unlimited disclosures.
            </div>
          )}
        </div>

        {/* Data management */}
        <div className="p-6 bg-gray-900 border border-gray-800 rounded-2xl">
          <h2 className="font-semibold text-white mb-4">Data management</h2>
          <div className="space-y-3">
            <button
              onClick={handleExportData}
              className="w-full flex items-center gap-3 p-4 bg-gray-800 hover:bg-gray-700 rounded-xl transition-colors text-sm text-gray-300 text-left"
            >
              <Download className="w-4 h-4 text-gray-400" />
              <div>
                <p className="font-medium">Export all data</p>
                <p className="text-xs text-gray-500">Download your disclosures, audits, and drill progress as JSON</p>
              </div>
            </button>
            <button
              onClick={handleClearData}
              className="w-full flex items-center gap-3 p-4 bg-gray-800 hover:bg-red-900/20 rounded-xl transition-colors text-sm text-gray-300 hover:text-red-400 text-left"
            >
              <Trash2 className="w-4 h-4" />
              <div>
                <p className="font-medium">Clear all local data</p>
                <p className="text-xs text-gray-500">Permanently delete all locally stored disclosures and progress</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
