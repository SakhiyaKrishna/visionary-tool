import { NextResponse } from 'next/server';
import { decomposeTaskGoal } from '@/src/backend/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { goal, clientName } = body;
    if (!goal) {
      return NextResponse.json({ error: 'Goal description is required' }, { status: 400 });
    }

    const result = await decomposeTaskGoal(goal, clientName);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Error in task-decompose route:', err);
    return NextResponse.json(
      { error: 'Failed to generate task breakdown', details: err.message },
      { status: 500 }
    );
  }
}
