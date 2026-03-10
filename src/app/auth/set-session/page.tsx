'use client';
import { useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { trackLogin } from '@/lib/firebase/client';

function SetSessionContent() {
  const router = useRouter();
  const params = useSearchParams();

  useEffect(() => {
    const token = params.get('firebase_token');
    const uid = params.get('uid');
    if (!token || !uid) {
      router.replace('/');
      return;
    }
    try {
      const decoded = JSON.parse(atob(token.split('.')[1]));
      const userInfo = {
        uid,
        email: decoded.email || '',
        name: decoded.name || decoded.email || 'User',
        photo: decoded.picture || '',
        token,
      };
      localStorage.setItem('user_info', JSON.stringify(userInfo));
      trackLogin(uid, userInfo.email, userInfo.name).catch(console.error);
    } catch (e) {
      console.error('set-session error', e);
    }
    router.replace('/app');
  }, [params, router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Signing you in...</p>
      </div>
    </div>
  );
}

export default function SetSessionPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-950" />}>
      <SetSessionContent />
    </Suspense>
  );
}
