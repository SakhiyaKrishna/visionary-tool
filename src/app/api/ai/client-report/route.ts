import { NextResponse } from 'next/server';
import { generateClientReport } from '@/src/backend/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clientName, activeTasks, usedHours, retainerHours, nps } = body;

    const result = await generateClientReport(clientName, activeTasks, usedHours, retainerHours, nps);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Error in client-report route:', err);
    return NextResponse.json(
      { error: 'Failed to generate client report', details: err.message },
      { status: 500 }
    );
  }
}
