import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const rawBaseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "https://packmovieshub.watch";
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");

  let rss = `<?xml version="1.0" encoding="UTF-8" ?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Pack Movies Hub - Premium Movie Portal Feed</title>
  <link>${baseUrl}</link>
  <description>Explore and download latest Movies, TV Shows, Anime, and Cinema blogs on Pack Movies Hub.</description>
  <language>en-us</language>
  <atom:link href="${baseUrl}/feed.xml" rel="self" type="application/rss+xml" />`;

  try {
    // 1. Fetch latest movies
    const movies = await db.movie.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishDate: "desc" },
      take: 10,
    });

    movies.forEach((movie) => {
      rss += `
  <item>
    <title>[Movie] ${movie.title} (${movie.quality})</title>
    <link>${baseUrl}/movies/${movie.slug}</link>
    <guid>${baseUrl}/movies/${movie.slug}</guid>
    <description>${movie.shortDescription}</description>
    <pubDate>${movie.publishDate.toUTCString()}</pubDate>
  </item>`;
    });

    // 2. Fetch latest blogs
    const blogs = await db.blog.findMany({
      where: { status: "PUBLISHED" },
      orderBy: { publishDate: "desc" },
      take: 10,
    });

    blogs.forEach((blog) => {
      rss += `
  <item>
    <title>[Blog] ${blog.title}</title>
    <link>${baseUrl}/blogs/${blog.slug}</link>
    <guid>${baseUrl}/blogs/${blog.slug}</guid>
    <description>${blog.title} - Pack Movies Hub Editorial review</description>
    <pubDate>${blog.publishDate.toUTCString()}</pubDate>
  </item>`;
    });
  } catch (error) {
    console.warn("RSS Feed: Database offline or error. Returning base wrapper.");
  }

  rss += `\n</channel>\n</rss>`;

  return new NextResponse(rss, {
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
    },
  });
}
