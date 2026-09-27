import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const rawBaseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "https://packmovieshub.watch";
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");
  
  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">`;

  try {
    const movies = await db.movie.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, title: true, posterUrl: true, backdropUrl: true },
    });

    movies.forEach((movie) => {
      xml += `
  <url>
    <loc>${baseUrl}/movies/${movie.slug}</loc>
    <image:image>
      <image:loc>${movie.posterUrl}</image:loc>
      <image:title>${movie.title} Poster</image:title>
    </image:image>
    <image:image>
      <image:loc>${movie.backdropUrl || movie.posterUrl}</image:loc>
      <image:title>${movie.title} Image</image:title>
    </image:image>
  </url>`;
    });
  } catch (error) {
    console.warn("Images sitemap: Database offline or error. Returning base wrapper.");
  }

  xml += `\n</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
