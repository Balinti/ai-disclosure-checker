import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get('firebase_token');
  const uid = searchParams.get('uid');
  if (!token || !uid) {
    return NextResponse.redirect(new URL('/?auth_error=missing_params', request.url));
  }
  const params = new URLSearchParams({ firebase_token: token, uid });
  return NextResponse.redirect(new URL(`/auth/set-session?${params}`, request.url));
}
