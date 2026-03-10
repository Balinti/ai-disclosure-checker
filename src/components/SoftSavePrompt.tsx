'use client';
import { useEffect, useState } from 'react';
import { getCurrentUser } from '@/lib/firebase/client';
import { useRouter } from 'next/navigation';
import { Cloud } from 'lucide-react';

export default function SoftSavePrompt() {
  const [show, setShow] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const user = getCurrentUser();
    if (user) return;
    const dismissed = sessionStorage.getItem('soft_save_dismissed');
    if (dismissed) return;
    const timer = setTimeout(() => setShow(true), 15000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div className="fixed bottom-6 left-6 z-40 max-w-sm bg-gray-900 border border-violet-500/40 rounded-xl p-4 shadow-2xl animate-fade-in">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-violet-600/20 flex items-center justify-center shrink-0">
          <Cloud className="w-5 h-5 text-violet-400" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-white mb-1">Save your work</p>
          <p className="text-xs text-gray-400 mb-3">Sign in to sync your disclosures across devices and unlock full compliance history.</p>
          <div className="flex gap-2">
            <button
              onClick={() => router.push('/signin')}
              className="flex-1 px-3 py-1.5 bg-violet-600 hover:bg-violet-700 text-white text-xs font-medium rounded-md transition-colors"
            >
              Sign in free
            </button>
            <button
              onClick={() => { setShow(false); sessionStorage.setItem('soft_save_dismissed', '1'); }}
              className="px-3 py-1.5 text-gray-500 hover:text-gray-300 text-xs rounded-md transition-colors"
            >
              Not now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
