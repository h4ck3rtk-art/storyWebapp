import { NextRequest, NextResponse } from 'next/server';
import { getAllStories, createStory, slugify, initDb } from '@/lib/db';

export const dynamic = 'force-dynamic';

// GET — list all stories (admin)
export async function GET() {
  try {
    await initDb();
    const stories = await getAllStories();
    return NextResponse.json({ stories });
  } catch (err) {
    console.error('GET /api/admin/stories error:', err);
    return NextResponse.json({ error: 'Failed to fetch stories' }, { status: 500 });
  }
}

// POST — create story
export async function POST(req: NextRequest) {
  try {
    await initDb();
    const body = await req.json();

    const { title, excerpt, content, tags, cover_color, published } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    const rawSlug = slugify(title);
    // append timestamp to avoid conflicts
    const slug = `${rawSlug}-${Date.now().toString(36)}`;

    const story = await createStory({
      title: title.trim(),
      slug,
      excerpt: excerpt?.trim() ?? '',
      content: content ?? '',
      tags: Array.isArray(tags) ? tags.map((t: string) => t.trim()).filter(Boolean) : [],
      cover_color: cover_color ?? '#c41a33',
      published: Boolean(published),
    });

    return NextResponse.json({ story }, { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/stories error:', err);
    return NextResponse.json({ error: 'Failed to create story' }, { status: 500 });
  }
}
