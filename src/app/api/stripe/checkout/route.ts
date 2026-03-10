import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://ai-disclosure-checker.vercel.app';

export async function GET(request: NextRequest) {
  const stripeKey = process.env.STRIPE_SECRET_KEY;
  if (!stripeKey) {
    return NextResponse.redirect(new URL('/pricing?error=stripe_not_configured', request.url));
  }

  const { searchParams } = new URL(request.url);
  const plan = searchParams.get('plan') || 'pro';

  const priceId = plan === 'pro'
    ? process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID
    : process.env.NEXT_PUBLIC_STRIPE_STUDIO_PRICE_ID;

  if (!priceId) {
    return NextResponse.redirect(new URL('/pricing?error=price_not_configured', request.url));
  }

  try {
    const stripe = new Stripe(stripeKey, { apiVersion: '2026-02-25.clover' });
    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      payment_method_types: ['card'],
      line_items: [{ price: priceId, quantity: 1 }],
      success_url: `${APP_URL}/account?upgraded=1`,
      cancel_url: `${APP_URL}/pricing`,
      metadata: { plan },
    });
    if (session.url) {
      return NextResponse.redirect(session.url);
    }
    return NextResponse.redirect(new URL('/pricing?error=session_failed', request.url));
  } catch (e) {
    console.error('stripe checkout error', e);
    return NextResponse.redirect(new URL('/pricing?error=checkout_failed', request.url));
  }
}
