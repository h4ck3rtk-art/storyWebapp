import { NextRequest, NextResponse } from 'next/server';
import { getStoryById, updateStory, deleteStory, slugify } from '@/lib/db';

export const dynamic = 'force-dynamic';

interface Params { params: { id: string } }

// GET single story
export async function GET(_req: NextRequest, { params }: Params) {
  const id = parseInt(params.id);
  if (isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

  const story = await getStoryById(id);
  if (!story) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json({ story });
}

// PUT — update story
export async function PUT(req: NextRequest, { params }: Params) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

    const existing = await getStoryById(id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    const body = await req.json();
    const { title, excerpt, content, tags, cover_color, published } = body;

    if (!title?.trim()) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }

    // Re-slug only if title changed
    const slug =
      title.trim() !== existing.title
        ? `${slugify(title)}-${Date.now().toString(36)}`
        : existing.slug;

    const story = await updateStory(id, {
      title: title.trim(),
      slug,
      excerpt: excerpt?.trim() ?? '',
      content: content ?? '',
      tags: Array.isArray(tags) ? tags.map((t: string) => t.trim()).filter(Boolean) : [],
      cover_color: cover_color ?? '#c41a33',
      published: Boolean(published),
    });

    return NextResponse.json({ story });
  } catch (err) {
    console.error('PUT /api/admin/stories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update story' }, { status: 500 });
  }
}

// DELETE
export async function DELETE(_req: NextRequest, { params }: Params) {
  try {
    const id = parseInt(params.id);
    if (isNaN(id)) return NextResponse.json({ error: 'Invalid id' }, { status: 400 });

    const existing = await getStoryById(id);
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 });

    await deleteStory(id);
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/admin/stories/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete story' }, { status: 500 });
  }
}
