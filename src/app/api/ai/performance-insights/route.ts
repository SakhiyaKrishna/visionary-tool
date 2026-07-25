import { NextResponse } from 'next/server';
import { generatePerformanceInsights } from '@/src/backend/gemini';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { teamMetrics } = body;

    const result = await generatePerformanceInsights(teamMetrics);
    return NextResponse.json(result);
  } catch (err: any) {
    console.error('Error in performance-insights route:', err);
    return NextResponse.json(
      { error: 'Failed to generate performance insights', details: err.message },
      { status: 500 }
    );
  }
}
