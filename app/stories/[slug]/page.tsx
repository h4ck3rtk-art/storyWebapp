import { getPublishedStoryBySlug, incrementReadCount } from '@/lib/db';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const story = await getPublishedStoryBySlug(params.slug);
  if (!story) return {};
  return {
    title: story.title,
    description: story.excerpt || `Read "${story.title}"`,
    robots: { index: false, follow: false },
  };
}

export default async function StoryPage({ params }: Props) {
  const story = await getPublishedStoryBySlug(params.slug);
  if (!story) notFound();

  // fire-and-forget read count
  incrementReadCount(story.id).catch(() => {});

  return (
    <div className="min-h-screen" style={{ background: 'var(--ink-950)' }}>
      {/* ── Thin top bar ── */}
      <div className="border-b border-[#2e1f27] px-6 py-3 flex items-center gap-4">
        <Link
          href="/"
          className="text-xs tracking-widest uppercase hover:text-[#e8ceac] transition-colors"
          style={{ color: 'var(--parchment-300)', opacity: 0.6 }}
        >
          ← {process.env.NEXT_PUBLIC_SITE_NAME ?? 'Dark Ink'}
        </Link>
      </div>

      <article className="max-w-2xl mx-auto px-6 md:px-8 py-14">
        {/* ── Tags ── */}
        {story.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-6 animate-fade-in">
            {story.tags.map(tag => (
              <span
                key={tag}
                className="text-[10px] px-2 py-0.5 uppercase tracking-wider"
                style={{ background: 'var(--ink-700)', color: 'var(--parchment-300)' }}
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* ── Title ── */}
        <h1
          className="text-3xl md:text-4xl leading-tight mb-4 animate-fade-in delay-100"
          style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-50)' }}
        >
          {story.title}
        </h1>

        {/* ── Meta ── */}
        <div
          className="flex items-center gap-4 text-xs mb-10 pb-8 animate-fade-in delay-200"
          style={{
            color: 'var(--parchment-300)',
            opacity: 0.6,
            borderBottom: '1px solid var(--ink-600)',
          }}
        >
          <span>
            {new Date(story.created_at).toLocaleDateString('en-IN', {
              day: 'numeric', month: 'long', year: 'numeric',
            })}
          </span>
          <span style={{ color: 'var(--crimson-600)' }}>·</span>
          <span>{story.read_count} reads</span>
        </div>

        {/* ── Content ── */}
        <div
          className="story-prose animate-fade-in delay-300"
          dangerouslySetInnerHTML={{ __html: story.content }}
        />

        {/* ── End decoration ── */}
        <div className="mt-16 text-center animate-fade-in delay-400">
          <span style={{ color: 'var(--crimson-500)', letterSpacing: '0.5em', fontSize: '0.75rem' }}>✦ ✦ ✦</span>
        </div>

        {/* ── Back ── */}
        <div className="mt-12 pt-8 border-t border-[#2e1f27] animate-fade-in delay-500">
          <Link
            href="/"
            className="text-sm tracking-wider hover:text-[#e8ceac] transition-colors"
            style={{ color: 'var(--parchment-300)', opacity: 0.6 }}
          >
            ← Back to all stories
          </Link>
        </div>
      </article>
    </div>
  );
}
