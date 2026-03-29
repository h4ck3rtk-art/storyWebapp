'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Story } from '@/lib/db';

function StatCard({ label, value, accent }: { label: string; value: number | string; accent?: boolean }) {
  return (
    <div
      className="p-5 border border-[#2e1f27]"
      style={{ background: 'var(--ink-800)' }}
    >
      <p className="text-xs uppercase tracking-widest mb-1" style={{ color: accent ? 'var(--crimson-400)' : 'var(--parchment-300)', opacity: 0.7 }}>
        {label}
      </p>
      <p
        className="text-3xl"
        style={{ fontFamily: 'var(--font-playfair)', color: accent ? 'var(--crimson-300)' : 'var(--parchment-50)' }}
      >
        {value}
      </p>
    </div>
  );
}

export default function AdminDashboard() {
  const [stories, setStories] = useState<Story[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [toggling, setToggling] = useState<number | null>(null);
  const router = useRouter();

  async function loadStories() {
    const res = await fetch('/api/admin/stories');
    if (res.status === 401) { router.push('/admin/login'); return; }
    const data = await res.json();
    setStories(data.stories ?? []);
    setLoading(false);
  }

  useEffect(() => { loadStories(); }, []);

  async function handleLogout() {
    await fetch('/api/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  }

  async function handleDelete(id: number, title: string) {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    setDeleting(id);
    await fetch(`/api/admin/stories/${id}`, { method: 'DELETE' });
    setStories(prev => prev.filter(s => s.id !== id));
    setDeleting(null);
  }

  async function handleTogglePublish(story: Story) {
    setToggling(story.id);
    const res = await fetch(`/api/admin/stories/${story.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...story, published: !story.published }),
    });
    if (res.ok) {
      const data = await res.json();
      setStories(prev => prev.map(s => s.id === story.id ? data.story : s));
    }
    setToggling(null);
  }

  const published = stories.filter(s => s.published).length;
  const drafts = stories.filter(s => !s.published).length;
  const totalReads = stories.reduce((sum, s) => sum + (s.read_count ?? 0), 0);

  return (
    <div className="min-h-screen" style={{ background: 'var(--ink-950)' }}>
      {/* ── Top bar ── */}
      <header className="border-b border-[#2e1f27] px-6 md:px-10 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-50)', fontSize: '1.1rem' }}>
            ✦ Admin
          </span>
          <Link
            href="/"
            target="_blank"
            className="text-xs tracking-wider hover:opacity-100 transition-opacity"
            style={{ color: 'var(--parchment-300)', opacity: 0.4 }}
          >
            View public site ↗
          </Link>
        </div>
        <button
          onClick={handleLogout}
          className="text-xs px-4 py-2 border border-[#2e1f27] hover:border-[#c41a33] hover:text-[#f87185] transition-all"
          style={{ color: 'var(--parchment-300)' }}
        >
          Sign out
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6 md:px-10 py-10">
        {/* ── Stats ── */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          <StatCard label="Total stories" value={stories.length} />
          <StatCard label="Published" value={published} accent />
          <StatCard label="Total reads" value={totalReads.toLocaleString()} />
        </div>

        {/* ── Actions ── */}
        <div className="flex items-center justify-between mb-6">
          <h2
            className="text-xl"
            style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-100)' }}
          >
            Stories
            {drafts > 0 && (
              <span className="ml-2 text-xs px-2 py-0.5 align-middle" style={{ background: 'var(--ink-700)', color: 'var(--parchment-300)' }}>
                {drafts} draft{drafts !== 1 ? 's' : ''}
              </span>
            )}
          </h2>
          <Link
            href="/admin/stories/new"
            className="text-xs px-5 py-2.5 tracking-widest uppercase transition-all"
            style={{ background: 'var(--crimson-600)', color: 'var(--parchment-50)' }}
            onMouseEnter={e => (e.currentTarget.style.background = 'var(--crimson-500)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'var(--crimson-600)')}
          >
            + New story
          </Link>
        </div>

        {/* ── Table ── */}
        {loading ? (
          <div className="py-20 text-center" style={{ color: 'var(--parchment-300)', opacity: 0.4 }}>
            Loading…
          </div>
        ) : stories.length === 0 ? (
          <div className="py-20 text-center border border-dashed border-[#2e1f27]">
            <p style={{ color: 'var(--parchment-300)', opacity: 0.4 }}>No stories yet.</p>
            <Link
              href="/admin/stories/new"
              className="inline-block mt-4 text-xs"
              style={{ color: 'var(--crimson-400)' }}
            >
              Write your first story →
            </Link>
          </div>
        ) : (
          <div className="border border-[#2e1f27] overflow-hidden">
            {/* Header row */}
            <div
              className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 px-5 py-3 text-xs uppercase tracking-wider border-b border-[#2e1f27]"
              style={{ background: 'var(--ink-800)', color: 'var(--parchment-300)', opacity: 0.7 }}
            >
              <span>Title</span>
              <span>Status</span>
              <span>Reads</span>
              <span>Date</span>
              <span>Actions</span>
            </div>

            {stories.map((story, i) => (
              <div
                key={story.id}
                className="grid grid-cols-[1fr_auto_auto_auto_auto] gap-4 items-center px-5 py-4 border-b border-[#1e1419] hover:bg-[#1e1419] transition-colors"
                style={{ borderBottomColor: i === stories.length - 1 ? 'transparent' : undefined }}
              >
                {/* Title */}
                <div>
                  <p
                    className="text-sm leading-snug"
                    style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-100)' }}
                  >
                    {story.title}
                  </p>
                  {story.tags?.length > 0 && (
                    <p className="text-xs mt-0.5" style={{ color: 'var(--parchment-300)', opacity: 0.4 }}>
                      {story.tags.slice(0, 3).join(', ')}
                    </p>
                  )}
                </div>

                {/* Status toggle */}
                <button
                  onClick={() => handleTogglePublish(story)}
                  disabled={toggling === story.id}
                  className="text-xs px-2.5 py-1 transition-all disabled:opacity-50"
                  style={{
                    background: story.published ? 'rgba(196,26,51,0.15)' : 'var(--ink-700)',
                    color: story.published ? 'var(--crimson-300)' : 'var(--parchment-300)',
                    border: story.published ? '1px solid rgba(196,26,51,0.3)' : '1px solid var(--ink-600)',
                  }}
                >
                  {toggling === story.id ? '…' : story.published ? 'Published' : 'Draft'}
                </button>

                {/* Reads */}
                <span className="text-xs text-right" style={{ color: 'var(--parchment-300)', opacity: 0.5 }}>
                  {story.read_count}
                </span>

                {/* Date */}
                <span className="text-xs whitespace-nowrap" style={{ color: 'var(--parchment-300)', opacity: 0.5 }}>
                  {new Date(story.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                </span>

                {/* Actions */}
                <div className="flex items-center gap-2">
                  <Link
                    href={`/admin/stories/${story.id}/edit`}
                    className="text-xs px-3 py-1.5 border border-[#2e1f27] hover:border-[#c41a33] transition-colors"
                    style={{ color: 'var(--parchment-300)' }}
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(story.id, story.title)}
                    disabled={deleting === story.id}
                    className="text-xs px-3 py-1.5 border border-[#2e1f27] hover:border-red-900 hover:text-red-400 transition-colors disabled:opacity-50"
                    style={{ color: 'var(--parchment-300)' }}
                  >
                    {deleting === story.id ? '…' : 'Del'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
