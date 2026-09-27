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
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">`;

  try {
    const blogs = await db.blog.findMany({
      where: {
        status: "PUBLISHED",
      },
      select: {
        slug: true,
        title: true,
        publishDate: true,
      },
      orderBy: {
        publishDate: "desc",
      },
      take: 100, // Google news expects articles from the last 2 days, limit to top 100 latest items
    });

    blogs.forEach((blog) => {
      const loc = `${baseUrl}/blogs/${blog.slug}`;
      const title = escapeXml(blog.title);
      const pubDate = blog.publishDate.toISOString();

      xml += `
  <url>
    <loc>${loc}</loc>
    <news:news>
      <news:publication>
        <news:name>Pack Movies Hub</news:name>
        <news:language>en</news:language>
      </news:publication>
      <news:publication_date>${pubDate}</news:publication_date>
      <news:title>${title}</news:title>
    </news:news>
  </url>`;
    });
  } catch (error) {
    console.warn("News sitemap: Database offline or error. Returning base wrapper.");
  }

  xml += `\n</urlset>`;

  return new NextResponse(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
