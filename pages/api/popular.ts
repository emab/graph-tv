import { BASE_URL } from "@/api";
import type { NextApiRequest, NextApiResponse } from "next";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

const WEEK = 7 * 24 * 60 * 60 * 1000;
const MIN_TMDB_VOTES = 1000;
const MIN_WEEKLY_SEARCHES = 10;

type DatabaseState = { db: DatabaseSync; cleanup: NodeJS.Timeout };
const globalState = globalThis as typeof globalThis & { graphTVPopularity?: DatabaseState };

type TmdbShow = {
  id: number;
  name: string;
  poster_path: string | null;
  vote_average: number;
};

function initializeSchema(db: DatabaseSync) {
  const version = db.prepare("PRAGMA user_version").get() as { user_version?: number };
  if ((version.user_version || 0) >= 2) return;

  db.exec(`BEGIN IMMEDIATE;
    DROP TABLE IF EXISTS selections;
    DROP TABLE IF EXISTS consents;
    DROP TABLE IF EXISTS revoked;
    DROP TABLE IF EXISTS popular_counts;
    CREATE TABLE popular_counts (
      show_id INTEGER NOT NULL,
      week_start INTEGER NOT NULL,
      count INTEGER NOT NULL,
      name TEXT NOT NULL,
      poster TEXT,
      rating REAL NOT NULL,
      PRIMARY KEY (show_id, week_start)
    );
    PRAGMA user_version = 2;
    COMMIT;`);
}

function database() {
  if (globalState.graphTVPopularity) {
    const db = globalState.graphTVPopularity.db;
    initializeSchema(db);
    db.prepare("DELETE FROM popular_counts WHERE week_start < ?").run(Date.now() - 2 * WEEK);
    return db;
  }
  const dir = process.env.POPULARITY_DATA_DIR || path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });
  const db = new DatabaseSync(path.join(dir, "popularity.sqlite"));
  db.exec("PRAGMA busy_timeout = 5000; PRAGMA secure_delete = ON;");
  initializeSchema(db);
  const cleanup = () => {
    try {
      db.prepare("DELETE FROM popular_counts WHERE week_start < ?").run(Date.now() - 2 * WEEK);
    } catch {
      console.error("Popularity cleanup failed.");
    }
  };
  cleanup();
  const timer = setInterval(cleanup, 60 * 60 * 1000);
  timer.unref();
  globalState.graphTVPopularity = { db, cleanup: timer };
  return db;
}

const shuffle = <T,>(items: T[]) => {
  const shuffled = [...items];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
};

async function getPopularShows(db: DatabaseSync): Promise<TmdbShow[]> {
  const weekStart = Math.floor(Date.now() / WEEK) * WEEK;
  const counts = db
    .prepare("SELECT show_id, count FROM popular_counts WHERE week_start = ? AND count >= ?")
    .all(weekStart, MIN_WEEKLY_SEARCHES) as Array<{ show_id: number; count: number }>;
  const countByShow = new Map(counts.map(({ show_id, count }) => [show_id, count]));

  const url = new URL(`${BASE_URL}/tv/popular`);
  url.searchParams.set("api_key", process.env.API_KEY || "");
  const response = await fetch(url.toString());
  if (!response.ok) throw new Error("TMDB request failed");
  const data = await response.json();
  if (!Array.isArray(data.results)) throw new Error("Invalid TMDB response");

  // Every displayed title is from TMDB's public popular list. Opt-in counts only add a
  // capped ranking signal; random noise and shuffled output obscure individual totals.
  const rankedShows = (data.results as TmdbShow[])
    .filter(
      (show) =>
        Number.isSafeInteger(show.id) &&
        typeof show.name === "string" &&
        Number.isFinite(show.vote_average),
    )
    .map((show) => ({
      show,
      score: Math.random() * 40 + Math.min(countByShow.get(show.id) || 0, 30),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map(({ show }) => show);

  return shuffle(rankedShows);
}

async function handlePost(req: NextApiRequest, res: NextApiResponse, db: DatabaseSync) {
  const origin = req.headers.origin;
  if (!origin || new URL(origin).host !== req.headers.host) {
    return res.status(403).json({ message: "Invalid origin." });
  }
  const { showId, optedIn } = req.body || {};
  if (optedIn !== true) return res.status(403).json({ message: "Opt-in required." });
  if (!Number.isSafeInteger(showId) || showId <= 0) {
    return res.status(400).json({ message: "Invalid show." });
  }

  const url = new URL(`${BASE_URL}/tv/${showId}`);
  url.searchParams.set("api_key", process.env.API_KEY || "");
  const response = await fetch(url.toString());
  if (!response.ok) return res.status(502).json({ message: "Could not verify show." });
  const show = await response.json();
  if (
    !Number.isFinite(show.vote_count) ||
    show.vote_count < MIN_TMDB_VOTES ||
    typeof show.name !== "string" ||
    !Number.isFinite(show.vote_average)
  ) {
    return res.status(200).json({ ok: true, counted: false });
  }

  const weekStart = Math.floor(Date.now() / WEEK) * WEEK;
  db.prepare(`INSERT INTO popular_counts (show_id, week_start, count, name, poster, rating)
    VALUES (?, ?, 1, ?, ?, ?)
    ON CONFLICT(show_id, week_start) DO UPDATE SET
      count = count + 1, name = excluded.name, poster = excluded.poster, rating = excluded.rating`).run(
    showId,
    weekStart,
    show.name,
    typeof show.poster_path === "string" ? show.poster_path : null,
    show.vote_average,
  );
  return res.status(200).json({ ok: true, counted: true });
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ message: "Method not allowed." });
  }

  try {
    const db = database();
    if (req.method === "POST") return await handlePost(req, res, db);

    const shows = await getPopularShows(db);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json(shows);
  } catch (error) {
    console.error(
      "Popularity service error:",
      error instanceof Error ? error.message : "unknown error",
    );
    return res.status(503).json({ message: "Popularity service unavailable." });
  }
}