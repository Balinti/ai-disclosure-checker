import { NextRequest, NextResponse } from 'next/server';
import { evaluateIntake } from '@/lib/rules/engine';
import { Intake } from '@/lib/localStore';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const intake = body as Intake;
    if (!intake || !intake.id) {
      return NextResponse.json({ error: 'Invalid intake' }, { status: 400 });
    }
    const outputs = evaluateIntake(intake);
    return NextResponse.json({ outputs });
  } catch (e) {
    console.error('evaluate error', e);
    return NextResponse.json({ error: 'Evaluation failed' }, { status: 500 });
  }
}
