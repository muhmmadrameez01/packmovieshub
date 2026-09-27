import { NextResponse } from "next/server";
import { db } from "@/lib/db";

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
      xml += `
  <url>
    <loc>${baseUrl}/movies/${movie.slug}</loc>
    <video:video>
      <video:thumbnail_loc>${movie.posterUrl}</video:thumbnail_loc>
      <video:title>${movie.title} Trailer</video:title>
      <video:description>${movie.shortDescription}</video:description>
      <video:content_loc>${movie.trailerUrl}</video:content_loc>
      <video:publication_date>${movie.publishDate.toISOString()}</video:publication_date>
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
