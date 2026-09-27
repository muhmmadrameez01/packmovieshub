import { MetadataRoute } from "next";
import { db } from "@/lib/db";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const rawBaseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "https://packmovieshub.watch";
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");

  // Static routes
  const routes = [
    "",
    "/movies",
    "/tv-shows",
    "/blogs",
    "/pack-collection",
    "/dmca",
    "/privacy",
    "/contact",
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date().toISOString(),
    changeFrequency: "daily" as const,
    priority: route === "" ? 1.0 : route.startsWith("/movies") || route.startsWith("/tv-shows") ? 0.9 : 0.7,
  }));

  try {
    // 1. Fetch movies slug list
    const movies = await db.movie.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    });

    const movieRoutes = movies.map((movie) => ({
      url: `${baseUrl}/movies/${movie.slug}`,
      lastModified: movie.updatedAt.toISOString(),
      changeFrequency: "weekly" as const,
      priority: 0.7,
    }));

    // 2. Fetch blogs slug list
    const blogs = await db.blog.findMany({
      where: { status: "PUBLISHED" },
      select: { slug: true, updatedAt: true },
    });

    const blogRoutes = blogs.map((blog) => ({
      url: `${baseUrl}/blogs/${blog.slug}`,
      lastModified: blog.updatedAt.toISOString(),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    }));

    // 3. Fetch actors list
    const actors = await db.actor.findMany({
      select: { slug: true },
    });

    const actorRoutes = actors.map((actor) => ({
      url: `${baseUrl}/actors/${actor.slug}`,
      lastModified: new Date().toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));

    // 4. Fetch directors list
    const directors = await db.director.findMany({
      select: { slug: true },
    });

    const directorRoutes = directors.map((dir) => ({
      url: `${baseUrl}/directors/${dir.slug}`,
      lastModified: new Date().toISOString(),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    }));

    return [...routes, ...movieRoutes, ...blogRoutes, ...actorRoutes, ...directorRoutes];
  } catch (error) {
    console.warn("Sitemap builder: Database offline, generating static-only sitemap.");
    return routes;
  }
}
