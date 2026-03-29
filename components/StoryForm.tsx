'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Story } from '@/lib/db';

interface StoryFormProps {
  story?: Story;
  mode: 'create' | 'edit';
}

const ACCENT_COLORS = [
  '#c41a33', '#9b0f24', '#e8435a',
  '#7c3aed', '#5b21b6',
  '#1d4ed8', '#1e40af',
  '#065f46', '#047857',
  '#92400e', '#b45309',
  '#374151', '#1f2937',
];

export default function StoryForm({ story, mode }: StoryFormProps) {
  const router = useRouter();
  const [title, setTitle] = useState(story?.title ?? '');
  const [excerpt, setExcerpt] = useState(story?.excerpt ?? '');
  const [content, setContent] = useState(story?.content ?? '');
  const [tagInput, setTagInput] = useState(story?.tags?.join(', ') ?? '');
  const [coverColor, setCoverColor] = useState(story?.cover_color ?? '#c41a33');
  const [published, setPublished] = useState(story?.published ?? false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [EditorComp, setEditorComp] = useState<any>(null);
  const editorLoaded = useRef(false);

  // Dynamically import ReactQuill (SSR-safe)
  useEffect(() => {
    if (editorLoaded.current) return;
    editorLoaded.current = true;
    import('react-quill').then(mod => {
      setEditorComp(() => mod.default);
    });
    // load quill styles
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/react-quill@2.0.0/dist/quill.snow.css';
    document.head.appendChild(link);
  }, []);

  async function handleSave(publish?: boolean) {
    setSaving(true);
    setError('');

    const tags = tagInput.split(',').map(t => t.trim()).filter(Boolean);
    const body = {
      title,
      excerpt,
      content,
      tags,
      cover_color: coverColor,
      published: publish !== undefined ? publish : published,
    };

    const url = mode === 'edit' && story
      ? `/api/admin/stories/${story.id}`
      : '/api/admin/stories';
    const method = mode === 'edit' ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });

    if (res.ok) {
      router.push('/admin/dashboard');
      router.refresh();
    } else {
      const data = await res.json();
      setError(data.error ?? 'Failed to save');
      setSaving(false);
    }
  }

  const quillModules = {
    toolbar: [
      [{ header: [2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ list: 'ordered' }, { list: 'bullet' }],
      ['blockquote', 'hr'],
      ['clean'],
    ],
  };

  return (
    <div className="min-h-screen" style={{ background: 'var(--ink-950)' }}>
      {/* ── Top bar ── */}
      <header className="border-b border-[#2e1f27] px-6 md:px-10 py-4 flex items-center justify-between sticky top-0 z-10" style={{ background: 'var(--ink-950)' }}>
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.push('/admin/dashboard')}
            className="text-xs hover:opacity-100 transition-opacity"
            style={{ color: 'var(--parchment-300)', opacity: 0.5 }}
          >
            ← Dashboard
          </button>
          <span
            className="text-sm"
            style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-100)' }}
          >
            {mode === 'create' ? 'New Story' : 'Edit Story'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {error && (
            <span className="text-xs mr-2" style={{ color: 'var(--crimson-400)' }}>{error}</span>
          )}
          <button
            onClick={() => handleSave(false)}
            disabled={saving}
            className="text-xs px-4 py-2 border border-[#2e1f27] hover:border-[#3d2935] transition-all disabled:opacity-40"
            style={{ color: 'var(--parchment-300)' }}
          >
            {saving ? '…' : 'Save draft'}
          </button>
          <button
            onClick={() => handleSave(true)}
            disabled={saving}
            className="text-xs px-4 py-2 transition-all disabled:opacity-40"
            style={{ background: 'var(--crimson-600)', color: 'var(--parchment-50)' }}
            onMouseEnter={e => !saving && (e.currentTarget.style.background = 'var(--crimson-500)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'var(--crimson-600)')}
          >
            {saving ? '…' : 'Publish'}
          </button>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 md:px-10 py-10 grid md:grid-cols-[1fr_240px] gap-8">
        {/* ── Main editor column ── */}
        <div className="space-y-6">
          {/* Title */}
          <div>
            <label className="block text-xs mb-2 tracking-wider uppercase" style={{ color: 'var(--parchment-300)', opacity: 0.6 }}>
              Title *
            </label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Story title…"
              className="w-full px-4 py-3 text-xl outline-none border border-[#2e1f27] focus:border-[#c41a33] transition-colors"
              style={{
                background: 'var(--ink-800)',
                color: 'var(--parchment-50)',
                fontFamily: 'var(--font-playfair)',
              }}
            />
          </div>

          {/* Excerpt */}
          <div>
            <label className="block text-xs mb-2 tracking-wider uppercase" style={{ color: 'var(--parchment-300)', opacity: 0.6 }}>
              Excerpt / teaser
            </label>
            <textarea
              value={excerpt}
              onChange={e => setExcerpt(e.target.value)}
              rows={3}
              placeholder="A short description shown on the home page…"
              className="w-full px-4 py-3 text-sm outline-none border border-[#2e1f27] focus:border-[#c41a33] transition-colors resize-none"
              style={{ background: 'var(--ink-800)', color: 'var(--parchment-200)' }}
            />
          </div>

          {/* Rich text editor */}
          <div>
            <label className="block text-xs mb-2 tracking-wider uppercase" style={{ color: 'var(--parchment-300)', opacity: 0.6 }}>
              Story content
            </label>
            {EditorComp ? (
              <EditorComp
                theme="snow"
                value={content}
                onChange={setContent}
                modules={quillModules}
                placeholder="Write your story here…"
              />
            ) : (
              <div
                className="border border-[#2e1f27] p-4 text-sm"
                style={{ background: 'var(--ink-800)', color: 'var(--parchment-300)', minHeight: '400px' }}
              >
                Loading editor…
              </div>
            )}
          </div>
        </div>

        {/* ── Sidebar settings ── */}
        <div className="space-y-6">
          {/* Publish status */}
          <div className="p-4 border border-[#2e1f27]" style={{ background: 'var(--ink-800)' }}>
            <p className="text-xs mb-3 tracking-wider uppercase" style={{ color: 'var(--parchment-300)', opacity: 0.6 }}>Status</p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setPublished(!published)}
                className={`relative w-10 h-5 rounded-full transition-colors ${published ? 'bg-[#c41a33]' : 'bg-[#2e1f27]'}`}
              >
                <span
                  className="absolute top-0.5 w-4 h-4 rounded-full transition-transform"
                  style={{
                    background: 'var(--parchment-200)',
                    left: published ? '1.25rem' : '0.125rem',
                  }}
                />
              </button>
              <span className="text-sm" style={{ color: published ? 'var(--crimson-300)' : 'var(--parchment-300)' }}>
                {published ? 'Published' : 'Draft'}
              </span>
            </div>
          </div>

          {/* Tags */}
          <div className="p-4 border border-[#2e1f27]" style={{ background: 'var(--ink-800)' }}>
            <label className="block text-xs mb-2 tracking-wider uppercase" style={{ color: 'var(--parchment-300)', opacity: 0.6 }}>
              Tags
            </label>
            <input
              type="text"
              value={tagInput}
              onChange={e => setTagInput(e.target.value)}
              placeholder="romance, thriller, fantasy…"
              className="w-full px-3 py-2 text-xs outline-none border border-[#2e1f27] focus:border-[#c41a33] transition-colors"
              style={{ background: 'var(--ink-700)', color: 'var(--parchment-200)' }}
            />
            <p className="text-xs mt-1.5" style={{ color: 'var(--parchment-300)', opacity: 0.4 }}>Comma-separated</p>
          </div>

          {/* Accent colour */}
          <div className="p-4 border border-[#2e1f27]" style={{ background: 'var(--ink-800)' }}>
            <label className="block text-xs mb-3 tracking-wider uppercase" style={{ color: 'var(--parchment-300)', opacity: 0.6 }}>
              Accent colour
            </label>
            <div className="grid grid-cols-7 gap-1.5">
              {ACCENT_COLORS.map(c => (
                <button
                  key={c}
                  onClick={() => setCoverColor(c)}
                  className="w-7 h-7 rounded-sm transition-transform hover:scale-110"
                  style={{
                    background: c,
                    outline: coverColor === c ? `2px solid var(--parchment-200)` : 'none',
                    outlineOffset: '2px',
                  }}
                />
              ))}
            </div>
            <div className="mt-3 flex items-center gap-2">
              <input
                type="color"
                value={coverColor}
                onChange={e => setCoverColor(e.target.value)}
                className="w-7 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
              <span className="text-xs font-mono" style={{ color: 'var(--parchment-300)' }}>{coverColor}</span>
            </div>
          </div>

          {/* Preview strip */}
          <div
            className="p-4 border border-[#2e1f27] relative overflow-hidden"
            style={{ background: 'var(--ink-800)' }}
          >
            <div
              className="absolute left-0 top-0 bottom-0 w-1"
              style={{ background: coverColor }}
            />
            <p className="pl-3 text-xs" style={{ color: 'var(--parchment-300)', opacity: 0.5 }}>Card preview</p>
            <p
              className="pl-3 mt-1 text-sm leading-snug"
              style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-100)' }}
            >
              {title || 'Untitled story'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
