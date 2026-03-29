'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Story } from '@/lib/db';

/* ── Age Gate ─────────────────────────────────────────────────────────────── */
function AgeGate({ onConfirm }: { onConfirm: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0a0608]">
      <div className="text-center max-w-md px-8 animate-flicker">
        {/* candle SVG */}
        <div className="mb-8 flex justify-center">
          <svg width="40" height="60" viewBox="0 0 40 60" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="20" cy="50" rx="10" ry="4" fill="#3d2935" />
            <rect x="13" y="20" width="14" height="32" rx="2" fill="#e8ceac" />
            <rect x="13" y="20" width="14" height="6" rx="1" fill="#d4ae84" />
            <line x1="20" y1="20" x2="20" y2="12" stroke="#3d2935" strokeWidth="1.5" />
            <ellipse cx="20" cy="9" rx="4" ry="6" fill="#e8435a" opacity="0.9">
              <animate attributeName="rx" values="4;3;5;4" dur="1.5s" repeatCount="indefinite" />
              <animate attributeName="ry" values="6;8;5;6" dur="1.5s" repeatCount="indefinite" />
            </ellipse>
            <ellipse cx="20" cy="9" rx="2" ry="3" fill="#fdf6ee" opacity="0.8">
              <animate attributeName="ry" values="3;4;2;3" dur="1.5s" repeatCount="indefinite" />
            </ellipse>
          </svg>
        </div>

        <h1
          className="text-3xl mb-2"
          style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-50)' }}
        >
          {process.env.NEXT_PUBLIC_SITE_NAME ?? 'Dark Ink'}
        </h1>
        <p className="mb-8 text-sm" style={{ color: 'var(--parchment-300)' }}>
          This site contains adult content. You must be 18 or older to enter.
        </p>

        <div className="border border-[#3d2935] p-6 rounded mb-6" style={{ background: 'var(--ink-800)' }}>
          <p className="text-sm mb-4" style={{ color: 'var(--parchment-200)' }}>
            By entering you confirm that:
          </p>
          <ul className="text-left text-xs space-y-2 mb-6" style={{ color: 'var(--parchment-300)' }}>
            <li>✦ You are 18 years of age or older</li>
            <li>✦ Adult content is legal in your jurisdiction</li>
            <li>✦ You consent to viewing explicit material</li>
          </ul>
          <button
            onClick={onConfirm}
            className="w-full py-3 text-sm font-medium tracking-widest uppercase transition-all duration-300"
            style={{
              background: 'var(--crimson-500)',
              color: 'var(--parchment-50)',
              letterSpacing: '0.15em',
            }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--crimson-400)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'var(--crimson-500)')}
          >
            I am 18+ — Enter
          </button>
        </div>

        <Link href="https://www.google.com" className="text-xs" style={{ color: 'var(--parchment-300)', opacity: 0.5 }}>
          ← Leave this site
        </Link>
      </div>
    </div>
  );
}

/* ── Story Card ───────────────────────────────────────────────────────────── */
function StoryCard({ story, index }: { story: Story; index: number }) {
  const delay = Math.min(index * 100, 500);
  return (
    <Link href={`/stories/${story.slug}`}>
      <article
        className="group border border-[#2e1f27] hover:border-[#c41a33] transition-all duration-500 p-6 relative overflow-hidden animate-fade-in"
        style={{
          background: 'var(--ink-800)',
          animationDelay: `${delay}ms`,
          opacity: 0,
        }}
      >
        {/* colour accent strip */}
        <div
          className="absolute left-0 top-0 bottom-0 w-0.5 transition-all duration-500 group-hover:w-1"
          style={{ background: story.cover_color }}
        />

        <div className="pl-4">
          <div className="flex items-start justify-between gap-4 mb-3">
            <h2
              className="text-xl leading-snug group-hover:text-[#f5e6d3] transition-colors"
              style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-100)' }}
            >
              {story.title}
            </h2>
            <span className="text-xs mt-1 shrink-0" style={{ color: 'var(--parchment-300)', opacity: 0.5 }}>
              {new Date(story.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          </div>

          {story.excerpt && (
            <p className="text-sm leading-relaxed mb-4 line-clamp-2" style={{ color: 'var(--parchment-300)' }}>
              {story.excerpt}
            </p>
          )}

          <div className="flex items-center justify-between">
            <div className="flex flex-wrap gap-1.5">
              {story.tags?.slice(0, 4).map(tag => (
                <span
                  key={tag}
                  className="text-[10px] px-2 py-0.5 uppercase tracking-wider"
                  style={{ background: 'var(--ink-700)', color: 'var(--parchment-300)' }}
                >
                  {tag}
                </span>
              ))}
            </div>
            <span className="text-xs" style={{ color: 'var(--parchment-300)', opacity: 0.4 }}>
              {story.read_count} reads
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}

/* ── Main page ────────────────────────────────────────────────────────────── */
export default function HomePage() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [search, setSearch] = useState('');
  const [activeTag, setActiveTag] = useState('');

  useEffect(() => {
    const confirmed = sessionStorage.getItem('age_confirmed') === 'true';
    setAgeConfirmed(confirmed || process.env.NEXT_PUBLIC_AGE_GATE !== 'true');
  }, []);

  useEffect(() => {
    if (!ageConfirmed) return;
    fetch('/api/stories')
      .then(r => r.json())
      .then(d => { setStories(d.stories ?? []); setLoading(false); });
  }, [ageConfirmed]);

  const handleConfirmAge = () => {
    sessionStorage.setItem('age_confirmed', 'true');
    setAgeConfirmed(true);
  };

  const allTags = [...new Set(stories.flatMap(s => s.tags ?? []))];

  const filtered = stories.filter(s => {
    const matchSearch = !search || s.title.toLowerCase().includes(search.toLowerCase()) || s.excerpt?.toLowerCase().includes(search.toLowerCase());
    const matchTag = !activeTag || s.tags?.includes(activeTag);
    return matchSearch && matchTag;
  });

  if (!ageConfirmed) return <AgeGate onConfirm={handleConfirmAge} />;

  return (
    <div className="min-h-screen" style={{ background: 'var(--ink-950)' }}>
      {/* ── Header ── */}
      <header className="border-b border-[#2e1f27] py-8 px-6 md:px-12 relative">
        <div className="max-w-4xl mx-auto">
          <div className="animate-flicker">
            <h1
              className="text-4xl md:text-5xl mb-1"
              style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-50)' }}
            >
              {process.env.NEXT_PUBLIC_SITE_NAME ?? 'Dark Ink'}
            </h1>
            <p className="text-xs tracking-[0.3em] uppercase" style={{ color: 'var(--crimson-500)' }}>
              {process.env.NEXT_PUBLIC_SITE_TAGLINE ?? 'Stories that leave a mark.'}
            </p>
          </div>
          {/* decorative line */}
          <div className="mt-4 flex items-center gap-3">
            <div className="h-px flex-1" style={{ background: 'var(--ink-600)' }} />
            <span style={{ color: 'var(--crimson-500)', fontSize: '0.6rem', letterSpacing: '0.3em' }}>✦ ADULT FICTION ✦</span>
            <div className="h-px flex-1" style={{ background: 'var(--ink-600)' }} />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 md:px-12 py-10">
        {/* ── Search & Filter ── */}
        <div className="mb-8 animate-fade-in delay-100">
          <input
            type="text"
            placeholder="Search stories…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full px-4 py-3 text-sm outline-none border border-[#2e1f27] focus:border-[#c41a33] transition-colors"
            style={{ background: 'var(--ink-800)', color: 'var(--parchment-200)' }}
          />
        </div>

        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-8 animate-fade-in delay-200">
            <button
              onClick={() => setActiveTag('')}
              className="text-xs px-3 py-1 uppercase tracking-wider transition-all"
              style={{
                background: !activeTag ? 'var(--crimson-600)' : 'var(--ink-700)',
                color: 'var(--parchment-200)',
              }}
            >
              All
            </button>
            {allTags.map(tag => (
              <button
                key={tag}
                onClick={() => setActiveTag(activeTag === tag ? '' : tag)}
                className="text-xs px-3 py-1 uppercase tracking-wider transition-all"
                style={{
                  background: activeTag === tag ? 'var(--crimson-600)' : 'var(--ink-700)',
                  color: 'var(--parchment-200)',
                }}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {/* ── Stories grid ── */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="flex gap-2" style={{ color: 'var(--crimson-500)' }}>
              {[0, 1, 2].map(i => (
                <span key={i} className="text-2xl animate-pulse" style={{ animationDelay: `${i * 200}ms` }}>·</span>
              ))}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20">
            <p style={{ color: 'var(--parchment-300)', opacity: 0.5 }}>
              {stories.length === 0 ? 'No stories yet. Check back soon.' : 'No stories match your search.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map((story, i) => (
              <StoryCard key={story.id} story={story} index={i} />
            ))}
          </div>
        )}
      </main>

      <footer className="border-t border-[#2e1f27] py-8 text-center">
        <p className="text-xs" style={{ color: 'var(--parchment-300)', opacity: 0.3 }}>
          For adults 18+ only · All stories are fiction · {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}
