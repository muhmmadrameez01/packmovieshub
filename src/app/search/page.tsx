import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { MovieCard } from "@/components/shared/MovieCard";
import { Search as SearchIcon, SlidersHorizontal, Clock, Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { db } from "@/lib/db";
import Link from "next/link";
import { MovieStatus } from "@prisma/client";

export const dynamic = "force-dynamic";

interface SearchPageProps {
  searchParams: Promise<{
    q?: string;
    genre?: string;
    quality?: string;
    year?: string;
  }>;
}

const POPULAR_SEARCHES = ["Dune", "Oppenheimer", "Spider-Man", "Anime", "Action"];

async function getSearchFilterOptions() {
  try {
    const genres = await db.genre.findMany({ select: { name: true, slug: true } });
    return { genres };
  } catch (err) {
    return { genres: [] };
  }
}

async function searchMovies(params: Awaited<SearchPageProps["searchParams"]>) {
  const { q, genre, quality, year } = params;

  const where: any = {
    AND: [
      {
        OR: [
          { status: MovieStatus.PUBLISHED as any },
          { status: MovieStatus.SCHEDULED as any, publishDate: { lte: new Date() } }
        ]
      }
    ]
  };

  console.log("searchMovies parameters received:", { q, genre, quality, year });

  if (q) {
    const cleanQuery = q.trim();
    const words = cleanQuery.split(/\s+/).filter(Boolean);
    if (words.length > 0) {
      const wordConditions = words.map((word) => ({
        OR: [
          { title: { contains: word, mode: "insensitive" } },
          { shortDescription: { contains: word, mode: "insensitive" } },
          { genres: { some: { name: { contains: word, mode: "insensitive" } } } },
          { actors: { some: { name: { contains: word, mode: "insensitive" } } } },
          { directors: { some: { name: { contains: word, mode: "insensitive" } } } },
        ]
      }));
      where.AND.push(...wordConditions);
    }
  }

  if (genre) {
    where.AND.push({ genres: { some: { slug: genre } } });
  }

  if (quality) {
    where.AND.push({ quality: { contains: quality, mode: "insensitive" } });
  }

  if (year) {
    where.AND.push({
      releaseDate: {
        gte: new Date(`${year}-01-01`),
        lte: new Date(`${year}-12-31`),
      }
    });
  }

  console.log("Prisma Search where clause:", JSON.stringify(where, null, 2));

  try {
    const movies = await db.movie.findMany({
      where,
      orderBy: { publishDate: "desc" },
    });
    return movies;
  } catch (err) {
    console.error("Search API error:", err);
    return [];
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const resolvedSearchParams = await searchParams;
  const { q, genre, quality, year } = resolvedSearchParams;

  const { genres } = await getSearchFilterOptions();
  const movies = await searchMovies(resolvedSearchParams);

  // Build filter query strings
  const getFilterUrl = (key: string, value: string | null) => {
    const params = new URLSearchParams();
    Object.entries(resolvedSearchParams).forEach(([k, v]) => {
      if (v && k !== key) params.set(k, v);
    });
    if (value) params.set(key, value);
    return `/search?${params.toString()}`;
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#060608]">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex-grow space-y-8">
        
        {/* Search Header Input Banner */}
        <div className="max-w-3xl mx-auto space-y-4">
          <form action="/search" method="GET" className="relative">
            <Input
              name="q"
              type="text"
              placeholder="Search by title, keywords, actors..."
              defaultValue={q || ""}
              className="pl-12 pr-24 py-6 text-base rounded-xl bg-secondary/30 focus-visible:ring-gold border-border/80 shadow-lg text-white"
            />
            <SearchIcon className="w-5 h-5 text-muted absolute left-4 top-4.5" />
            <Button
              type="submit"
              variant="primary"
              className="absolute right-2 top-2 h-9 text-stone-900 font-bold text-xs px-4"
            >
              Search
            </Button>
          </form>

          {/* Popular Search tags */}
          <div className="flex flex-wrap items-center gap-6 text-xs text-stone-400">
            <div className="flex items-center gap-2">
              <span className="font-bold flex items-center gap-1"><Heart className="w-3.5 h-3.5 text-red-500" /> Popular Searches:</span>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <Link
                    key={term}
                    href={`/search?q=${encodeURIComponent(term)}`}
                    className="hover:text-gold transition-colors underline underline-offset-2"
                  >
                    {term}
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-6">
          
          {/* Left Column: Filter panel sidebar */}
          <aside className="lg:col-span-1 p-5 bg-secondary/15 rounded-2xl border border-border/40 space-y-6 h-fit">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4.5 h-4.5 text-gold" /> Filter Portal
              </h3>
              {(genre || quality || year || q) && (
                <Link
                  href="/search"
                  className="text-[10px] text-gold hover:underline font-bold"
                >
                  Clear All
                </Link>
              )}
            </div>

            {/* Genre filter block */}
            {genres.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">Genre</h4>
                <div className="flex flex-wrap gap-2">
                  {genres.map((g) => {
                    const isSelected = genre === g.slug;
                    return (
                      <Link
                        key={g.slug}
                        href={getFilterUrl("genre", isSelected ? null : g.slug)}
                        className={`text-[11px] font-semibold py-1 px-3.5 rounded-full border transition-all ${
                          isSelected
                            ? "bg-gold border-transparent text-stone-900 font-bold"
                            : "border-border/85 text-muted-foreground hover:border-gold/50"
                        }`}
                      >
                        {g.name}
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quality filter block */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">Video Quality</h4>
              <div className="flex flex-wrap gap-2">
                {["4K", "1080p", "720p", "CAM"].map((qTag) => {
                  const isSelected = quality === qTag;
                  return (
                    <Link
                      key={qTag}
                      href={getFilterUrl("quality", isSelected ? null : qTag)}
                      className={`text-[11px] font-semibold py-1 px-3.5 rounded-full border transition-all ${
                        isSelected
                          ? "bg-gold border-transparent text-stone-900 font-bold"
                          : "border-border/85 text-muted-foreground hover:border-gold/50"
                      }`}
                    >
                      {qTag}
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* Year filter block */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">Release Year</h4>
              <div className="flex flex-wrap gap-2">
                {["2026", "2025", "2024", "2023", "2022", "2021"].map((yr) => {
                  const isSelected = year === yr;
                  return (
                    <Link
                      key={yr}
                      href={getFilterUrl("year", isSelected ? null : yr)}
                      className={`text-[11px] font-semibold py-1 px-3.5 rounded-full border transition-all ${
                        isSelected
                          ? "bg-gold border-transparent text-stone-900 font-bold"
                          : "border-border/85 text-muted-foreground hover:border-gold/50"
                      }`}
                    >
                      {yr}
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>

          {/* Right Column: Search Results Grid */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex justify-between items-center text-xs text-muted-foreground border-b border-border/20 pb-3">
              <span>Found <strong className="text-white font-bold">{movies.length}</strong> matches</span>
              <span>Showing all results</span>
            </div>

            {movies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {movies.map((movie) => (
                  <MovieCard
                    key={movie.id}
                    id={movie.id}
                    title={movie.title}
                    slug={movie.slug}
                    posterUrl={movie.posterUrl}
                    imdbRating={movie.imdbRating}
                    quality={movie.quality}
                    releaseDate={movie.releaseDate}
                  />
                ))}
              </div>
            ) : (
              <div className="bg-secondary/10 p-12 text-center rounded-2xl border border-border/20 text-stone-400">
                No matches found matching your filters. Try clearing some selections or typing a different query.
              </div>
            )}
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
