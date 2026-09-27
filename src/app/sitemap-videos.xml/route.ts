import { NextResponse } from "next/server";
import { db } from "@/lib/db";

function escapeXml(str: string | null | undefined): string {
  if (!str) return "";
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const rawBaseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "https://packmovieshub.watch";
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">`;

  try {
    const movies = await db.movie.findMany({
      where: {
        status: "PUBLISHED",
        trailerUrl: { not: null },
      },
      select: {
        slug: true,
        title: true,
        shortDescription: true,
        posterUrl: true,
        trailerUrl: true,
        publishDate: true,
      },
    });

    movies.forEach((movie) => {
      const loc = `${baseUrl}/movies/${movie.slug}`;
      const thumb = escapeXml(movie.posterUrl);
      const title = escapeXml(movie.title);
      const desc = escapeXml(movie.shortDescription);
      const contentLoc = escapeXml(movie.trailerUrl);
      const pubDate = movie.publishDate.toISOString();

      xml += `
  <url>
    <loc>${loc}</loc>
    <video:video>
      <video:thumbnail_loc>${thumb}</video:thumbnail_loc>
      <video:title>${title} Trailer</video:title>
      <video:description>${desc}</video:description>
      <video:content_loc>${contentLoc}</video:content_loc>
      <video:publication_date>${pubDate}</video:publication_date>
    </video:video>
  </url>`;
    });
  } catch (error) {
    console.warn("Videos sitemap: Database offline or error. Returning base wrapper.");
  }

  xml += `\n</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
