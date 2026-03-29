import { sql } from '@vercel/postgres';

export interface Story {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  cover_color: string;
  published: boolean;
  created_at: string;
  updated_at: string;
  read_count: number;
}

// ── Schema bootstrap ─────────────────────────────────────────────────────────
export async function initDb() {
  await sql`
    CREATE TABLE IF NOT EXISTS stories (
      id           SERIAL PRIMARY KEY,
      title        TEXT        NOT NULL,
      slug         TEXT        NOT NULL UNIQUE,
      excerpt      TEXT        NOT NULL DEFAULT '',
      content      TEXT        NOT NULL DEFAULT '',
      tags         TEXT[]      NOT NULL DEFAULT '{}',
      cover_color  TEXT        NOT NULL DEFAULT '#c41a33',
      published    BOOLEAN     NOT NULL DEFAULT FALSE,
      created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      read_count   INTEGER     NOT NULL DEFAULT 0
    );
  `;
}

// ── Slug helper ───────────────────────────────────────────────────────────────
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

// ── Public queries ────────────────────────────────────────────────────────────
export async function getPublishedStories(): Promise<Story[]> {
  const result = await sql<Story>`
    SELECT id, title, slug, excerpt, tags, cover_color, created_at, read_count
    FROM stories
    WHERE published = TRUE
    ORDER BY created_at DESC;
  `;
  return result.rows;
}

export async function getPublishedStoryBySlug(slug: string): Promise<Story | null> {
  const result = await sql<Story>`
    SELECT * FROM stories
    WHERE slug = ${slug} AND published = TRUE
    LIMIT 1;
  `;
  return result.rows[0] ?? null;
}

export async function incrementReadCount(id: number) {
  await sql`UPDATE stories SET read_count = read_count + 1 WHERE id = ${id};`;
}

// ── Admin queries ─────────────────────────────────────────────────────────────
export async function getAllStories(): Promise<Story[]> {
  const result = await sql<Story>`
    SELECT id, title, slug, excerpt, tags, cover_color, published, created_at, updated_at, read_count
    FROM stories
    ORDER BY created_at DESC;
  `;
  return result.rows;
}

export async function getStoryById(id: number): Promise<Story | null> {
  const result = await sql<Story>`
    SELECT * FROM stories WHERE id = ${id} LIMIT 1;
  `;
  return result.rows[0] ?? null;
}

export async function createStory(data: {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  tags: string[];
  cover_color: string;
  published: boolean;
}): Promise<Story> {
  const result = await sql<Story>`
    INSERT INTO stories (title, slug, excerpt, content, tags, cover_color, published)
    VALUES (
      ${data.title},
      ${data.slug},
      ${data.excerpt},
      ${data.content},
      ${data.tags as unknown as string},
      ${data.cover_color},
      ${data.published}
    )
    RETURNING *;
  `;
  return result.rows[0];
}

export async function updateStory(
  id: number,
  data: {
    title: string;
    slug: string;
    excerpt: string;
    content: string;
    tags: string[];
    cover_color: string;
    published: boolean;
  }
): Promise<Story> {
  const result = await sql<Story>`
    UPDATE stories SET
      title       = ${data.title},
      slug        = ${data.slug},
      excerpt     = ${data.excerpt},
      content     = ${data.content},
      tags        = ${data.tags as unknown as string},
      cover_color = ${data.cover_color},
      published   = ${data.published},
      updated_at  = NOW()
    WHERE id = ${id}
    RETURNING *;
  `;
  return result.rows[0];
}

export async function deleteStory(id: number): Promise<void> {
  await sql`DELETE FROM stories WHERE id = ${id};`;
}
