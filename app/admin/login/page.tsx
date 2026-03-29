'use client';

import { useState, FormEvent } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ password }),
    });

    if (res.ok) {
      router.push('/admin/dashboard');
    } else {
      const data = await res.json();
      setError(data.error ?? 'Login failed');
      setLoading(false);
    }
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'var(--ink-950)' }}
    >
      <div className="w-full max-w-sm animate-fade-in">
        {/* Logo mark */}
        <div className="text-center mb-10">
          <div
            className="inline-block w-10 h-10 mb-4 border border-[#c41a33] flex items-center justify-center"
            style={{ background: 'var(--ink-800)' }}
          >
            <span style={{ color: 'var(--crimson-500)', fontFamily: 'var(--font-playfair)', fontSize: '1.25rem' }}>✦</span>
          </div>
          <h1
            className="text-2xl"
            style={{ fontFamily: 'var(--font-playfair)', color: 'var(--parchment-50)' }}
          >
            Admin Access
          </h1>
          <p className="text-xs mt-1 tracking-widest uppercase" style={{ color: 'var(--crimson-500)', opacity: 0.7 }}>
            Restricted Area
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs mb-2 tracking-wider uppercase" style={{ color: 'var(--parchment-300)' }}>
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              autoFocus
              placeholder="Enter admin password"
              className="w-full px-4 py-3 text-sm outline-none border border-[#2e1f27] focus:border-[#c41a33] transition-colors"
              style={{ background: 'var(--ink-800)', color: 'var(--parchment-200)' }}
            />
          </div>

          {error && (
            <p className="text-xs text-center" style={{ color: 'var(--crimson-400)' }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 text-sm tracking-widest uppercase transition-all duration-300 disabled:opacity-50"
            style={{
              background: 'var(--crimson-600)',
              color: 'var(--parchment-50)',
            }}
            onMouseEnter={e => !loading && (e.currentTarget.style.background = 'var(--crimson-500)')}
            onMouseLeave={e => (e.currentTarget.style.background = 'var(--crimson-600)')}
          >
            {loading ? 'Entering…' : 'Enter'}
          </button>
        </form>

        <p className="text-center mt-8 text-xs" style={{ color: 'var(--parchment-300)', opacity: 0.3 }}>
          <a href="/" style={{ textDecoration: 'none', color: 'inherit' }}>← Public site</a>
        </p>
      </div>
    </div>
  );
}
