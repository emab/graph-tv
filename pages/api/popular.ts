import { BASE_URL } from '@/api';
import type { NextApiRequest, NextApiResponse } from 'next';
import { createHash } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { getPrivacyConfig } from '@/utils/privacyConfig';

const DAY = 24 * 60 * 60 * 1000;
const WEEK = 7 * DAY;
const TOKEN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

type DatabaseState = { db: DatabaseSync; cleanup: NodeJS.Timeout };
const globalState = globalThis as typeof globalThis & { graphTVPopularity?: DatabaseState };

function database() {
  if (globalState.graphTVPopularity) {
    const db = globalState.graphTVPopularity.db;
    db.prepare('DELETE FROM selections WHERE seen < ?').run(Date.now() - WEEK);
    db.prepare('DELETE FROM revoked WHERE expires < ?').run(Date.now());
    return db;
  }
  const dir = process.env.POPULARITY_DATA_DIR || path.join(process.cwd(), 'data');
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, 'popularity.sqlite'));
  db.exec(`PRAGMA busy_timeout = 5000; PRAGMA secure_delete = ON;
    CREATE TABLE IF NOT EXISTS selections (
      browser TEXT NOT NULL, show_id INTEGER NOT NULL, seen INTEGER NOT NULL,
      name TEXT NOT NULL, poster TEXT, rating REAL NOT NULL,
      PRIMARY KEY (browser, show_id)
    );
    CREATE TABLE IF NOT EXISTS revoked (browser TEXT PRIMARY KEY, expires INTEGER NOT NULL);
    CREATE INDEX IF NOT EXISTS selections_seen ON selections(seen);`);
  const cleanup = () => {
    const now = Date.now();
    db.prepare('DELETE FROM selections WHERE seen < ?').run(now - WEEK);
    db.prepare('DELETE FROM revoked WHERE expires < ?').run(now);
  };
  cleanup();
  const timer = setInterval(() => {
    try { cleanup(); } catch { console.error('Popularity cleanup failed.'); }
  }, 60 * 60 * 1000);
  timer.unref();
  globalState.graphTVPopularity = { db, cleanup: timer };
  return db;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET' && req.method !== 'POST' && req.method !== 'DELETE') {
    res.setHeader('Allow', 'GET, POST, DELETE');
    return res.status(405).json({ message: 'Method not allowed.' });
  }
  try {
    if (req.method === 'GET') {
      const now = Date.now();
      const shows = database().prepare(`SELECT show_id AS id, name, poster AS poster_path, rating AS vote_average
        FROM selections WHERE seen >= ? AND seen <= ?
        GROUP BY show_id HAVING COUNT(DISTINCT browser) >= 5
        ORDER BY COUNT(DISTINCT browser) DESC, show_id ASC LIMIT 6`).all(now - WEEK, now - DAY);
      return res.status(200).json(shows);
    }

    // Browsers send Origin for these JSON requests; reject cross-origin submissions.
    const origin = req.headers.origin;
    if (!origin || new URL(origin).host !== req.headers.host) return res.status(403).json({ message: 'Invalid origin.' });
    const { token, showId } = req.body || {};
    if (typeof token !== 'string' || !TOKEN.test(token)) return res.status(400).json({ message: 'Invalid request.' });
    const browser = createHash('sha256').update(token).digest('hex');
    if (req.method === 'DELETE') {
      const db = database();
      db.exec('BEGIN IMMEDIATE');
      try {
        db.prepare('DELETE FROM selections WHERE browser = ?').run(browser);
        db.prepare('INSERT OR REPLACE INTO revoked (browser, expires) VALUES (?, ?)').run(browser, Date.now() + WEEK);
        db.exec('COMMIT');
      } catch (error) { db.exec('ROLLBACK'); throw error; }
      return res.status(200).json({ ok: true });
    }
    if (!getPrivacyConfig()) return res.status(503).json({ message: 'Popularity collection is not configured.' });
    if (!Number.isSafeInteger(showId) || showId <= 0) return res.status(400).json({ message: 'Invalid show.' });
    const url = new URL(`${BASE_URL}/tv/${showId}`);
    url.searchParams.set('api_key', process.env.API_KEY || '');
    const response = await fetch(url.toString());
    if (!response.ok) return res.status(502).json({ message: 'Could not verify show.' });
    const show = await response.json();
    if (!Number.isFinite(show.vote_count) || show.vote_count < 100 || typeof show.name !== 'string' || !Number.isFinite(show.vote_average)) {
      return res.status(200).json({ ok: true });
    }
    const db = database();
    db.prepare(`INSERT OR IGNORE INTO selections (browser, show_id, seen, name, poster, rating)
      SELECT ?, ?, ?, ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM revoked WHERE browser = ?)`)
      .run(browser, showId, Date.now(), show.name, typeof show.poster_path === 'string' ? show.poster_path : null, show.vote_average, browser);
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Popularity service error:', error instanceof Error ? error.message : 'unknown error');
    return res.status(503).json({ message: 'Popularity service unavailable.' });
  }
}