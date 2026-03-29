import { NextResponse } from 'next/server';
import { getPublishedStories, initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await initDb();
    const stories = await getPublishedStories();
    return NextResponse.json({ stories });
  } catch (err) {
    console.error('GET /api/stories error:', err);
    return NextResponse.json({ error: 'Failed to fetch stories' }, { status: 500 });
  }
}
