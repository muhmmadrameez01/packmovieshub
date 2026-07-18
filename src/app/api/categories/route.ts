import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const list = await db.movieCategory.findMany({
      orderBy: { name: "asc" },
      select: {
        name: true,
        slug: true,
      },
    });
    return NextResponse.json(list);
  } catch (error) {
    console.error("Fetch categories API error:", error);
    // Return standard fallback categories if database offline
    return NextResponse.json([
      { name: "🎬 Hollywood Movies", slug: "hollywood-movies" },
      { name: "🎥 Bollywood Movies", slug: "bollywood-movies" },
      { name: "🔊 Dual Audio Movies", slug: "dual-audio-movies" },
      { name: "📺 Web Series", slug: "web-series" },
      { name: "🏮 Anime Portal", slug: "anime-portal" },
    ]);
  }
}
