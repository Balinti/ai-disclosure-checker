'use client';
import { useEffect } from 'react';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ai-disclosure-checker.vercel.app';

export default function SignInPage() {
  useEffect(() => {
    const returnUrl = `${APP_URL}/auth/callback`;
    window.location.href = `https://therobots.io/auth/login.html?app=ai-disclosure-checker&return_url=${encodeURIComponent(returnUrl)}`;
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="text-center">
        <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
        <p className="text-gray-400">Redirecting to sign in...</p>
      </div>
    </div>
  );
}
