import { BASE_URL } from "@/api";
import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method not allowed." });
  }

  const path =
    req.query.list === "trending"
      ? "/trending/tv/week"
      : req.query.list === "top-rated"
        ? "/tv/top_rated"
        : null;
  if (!path) return res.status(400).json({ message: "Unknown show list." });

  try {
    const url = new URL(BASE_URL + path);
    url.searchParams.set("api_key", process.env.API_KEY || "");
    const response = await fetch(url.toString());
    if (!response.ok) throw new Error("TMDB request failed");
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error("Invalid TMDB response");
    res.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=3600");
    return res.status(200).json(data.results.slice(0, 6));
  } catch {
    return res.status(502).json({ message: "Could not load shows from TMDB." });
  }
}
