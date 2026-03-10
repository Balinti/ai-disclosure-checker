import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ai-disclosure-checker.vercel.app';

export async function GET(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return NextResponse.redirect(new URL('/account?error=stripe_not_configured', request.url));
  }

  const { searchParams } = new URL(request.url);
  const customerId = searchParams.get('customer_id');
  if (!customerId) {
    return NextResponse.redirect(new URL('/account?error=no_customer', request.url));
  }

  try {
    const stripe = new Stripe(stripeKey, { apiVersion: '2026-02-25.clover' });
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${APP_URL}/account`,
    });
    return NextResponse.redirect(session.url);
  } catch (e) {
    console.error('stripe portal error', e);
    return NextResponse.redirect(new URL('/account?error=portal_failed', request.url));
  }
}
