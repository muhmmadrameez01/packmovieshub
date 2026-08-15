import * as React from "react";
import { db } from "@/lib/db";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Image from "next/image";
import Link from "next/link";
import { Tv, Star, Calendar, Filter, X } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/images";

export const dynamic = "force-dynamic";

interface TvShowsPageProps {
  searchParams: Promise<{
    genre?: string;
    country?: string;
    language?: string;
    quality?: string;
    type?: string;
  }>;
}

async function getFilterOptions() {
  try {
    const genres = await db.genre.findMany({ select: { name: true, slug: true } });
    const countries = await db.country.findMany({ select: { name: true, slug: true } });
    const languages = await db.language.findMany({ select: { name: true, slug: true } });
    return { genres, countries, languages };
  } catch (err) {
    return { genres: [], countries: [], languages: [] };
  }
}

async function getFilteredTvShows(filters: Awaited<TvShowsPageProps["searchParams"]>) {
  const { genre, country, language, quality, type } = filters;

  const where: any = {
    AND: [
      {
        OR: [
          { status: "PUBLISHED" },
          { status: "SCHEDULED", publishDate: { lte: new Date() } }
        ]
      },
      {
        OR: [
          { contentType: "TV_SHOW" },
          { contentType: "ANIME" },
        ]
      }
    ]
  };

  // If specific contentType is filtered
  if (type) {
    where.AND[1] = {
      contentType: type.toUpperCase() === "ANIME" ? "ANIME" : "TV_SHOW"
    };
  }

  if (genre) {
    where.genres = { some: { slug: genre } };
  }
  if (country) {
    where.country = { slug: country };
  }
  if (language) {
    where.language = { slug: language };
  }
  if (quality) {
    where.quality = { contains: quality };
  }

  try {
    const items = await db.movie.findMany({
      where,
      orderBy: { publishDate: "desc" },
    });
    return items;
  } catch (err) {
    console.warn("Database offline. Returning mockup list.");
    return [];
  }
}

export default async function TvShowsPage({ searchParams }: TvShowsPageProps) {
  const resolvedSearchParams = await searchParams;
  const { genres, countries, languages } = await getFilterOptions();
  const shows = await getFilteredTvShows(resolvedSearchParams);

  const activeFilters = Object.entries(resolvedSearchParams).filter(([_, val]) => !!val);

  // Build filter query strings
  const getFilterUrl = (key: string, value: string | null) => {
    const params = new URLSearchParams();
    Object.entries(resolvedSearchParams).forEach(([k, v]) => {
      if (v && k !== key) params.set(k, v);
    });
    if (value) params.set(key, value);
    return `/tv-shows?${params.toString()}`;
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Page Title */}
        <div className="border-b border-border/40 pb-6 mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
            TV & Anime Portal
          </h1>
          <p className="text-sm text-stone-400 mt-2 pl-4">
            Filter through our high-speed TV Series and Anime database releases.
          </p>
        </div>

        {/* Filters and Grid layout */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Left Column: Sidebar Filters */}
          <Card className="lg:col-span-1 p-5 bg-secondary/15 border-border/40 space-y-6 h-fit">
            <h3 className="font-bold text-xs uppercase tracking-wider text-gold flex items-center gap-2 border-b border-border/20 pb-3">
              <Filter className="w-4 h-4 text-gold" /> Filter Criteria
            </h3>

            {/* Content Type Filter */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-stone-400 uppercase block tracking-wider">Format Type</label>
              <div className="flex flex-wrap gap-1.5">
                <Link href={getFilterUrl("type", null)}>
                  <Badge variant={!resolvedSearchParams.type ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                    All
                  </Badge>
                </Link>
                <Link href={getFilterUrl("type", "tv_show")}>
                  <Badge variant={resolvedSearchParams.type === "tv_show" ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                    TV Series
                  </Badge>
                </Link>
                <Link href={getFilterUrl("type", "anime")}>
                  <Badge variant={resolvedSearchParams.type === "anime" ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                    Anime
                  </Badge>
                </Link>
              </div>
            </div>

            {/* Genres list filter */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-stone-400 uppercase block tracking-wider">Genres</label>
              <div className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto pr-1">
                <Link href={getFilterUrl("genre", null)}>
                  <Badge variant={!resolvedSearchParams.genre ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                    All
                  </Badge>
                </Link>
                {genres.map((g) => (
                  <Link key={g.slug} href={getFilterUrl("genre", g.slug)}>
                    <Badge variant={resolvedSearchParams.genre === g.slug ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                      {g.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>

            {/* Language filter */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-stone-400 uppercase block tracking-wider">Languages</label>
              <div className="flex flex-wrap gap-1.5">
                <Link href={getFilterUrl("language", null)}>
                  <Badge variant={!resolvedSearchParams.language ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                    All
                  </Badge>
                </Link>
                {languages.map((l) => (
                  <Link key={l.slug} href={getFilterUrl("language", l.slug)}>
                    <Badge variant={resolvedSearchParams.language === l.slug ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                      {l.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>

            {/* Quality filter */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-stone-400 uppercase block tracking-wider">Quality</label>
              <div className="flex flex-wrap gap-1.5">
                <Link href={getFilterUrl("quality", null)}>
                  <Badge variant={!resolvedSearchParams.quality ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                    All
                  </Badge>
                </Link>
                {["4K", "1080p", "720p"].map((q) => (
                  <Link key={q} href={getFilterUrl("quality", q)}>
                    <Badge variant={resolvedSearchParams.quality === q ? "gold" : "outline"} className="cursor-pointer text-[10px]">
                      {q}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          </Card>

          {/* Right Column: Grid listings */}
          <div className="lg:col-span-3 space-y-6">
            {/* Active Filter chips bar */}
            {activeFilters.length > 0 && (
              <div className="flex flex-wrap gap-2 items-center bg-secondary/10 border border-border/40 p-3 rounded-xl">
                <span className="text-xs text-muted-foreground font-semibold mr-1">Active filters:</span>
                {activeFilters.map(([key, val]) => (
                  <Badge key={key} variant="secondary" className="gap-1 pr-1.5 text-[10px] font-semibold">
                    {key}: {val}
                    <Link href={getFilterUrl(key, null)}>
                      <X className="w-3 h-3 hover:text-red-500 cursor-pointer" />
                    </Link>
                  </Badge>
                ))}
                <Link href="/tv-shows" className="text-xs text-gold hover:underline font-bold ml-auto pr-1">
                  Reset All
                </Link>
              </div>
            )}

            {shows.length === 0 ? (
              <div className="text-center py-24 text-stone-500 text-sm border border-dashed border-border/40 rounded-2xl">
                <Tv className="w-12 h-12 mx-auto mb-4 text-stone-700" />
                No TV shows match the selected filter criteria.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {shows.map((show) => (
                  <Link key={show.id} href={`/movies/${show.slug}`} className="group select-none">
                    <Card className="p-0 bg-transparent border-0 overflow-hidden relative space-y-2">
                      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-border/60 bg-stone-900 group-hover:border-gold/50 group-hover:scale-[1.02] transition-all duration-300">
                        <Image
                          src={getOptimizedImageUrl(show.posterUrl)}
                          alt={show.title}
                          fill
                          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                          quality={90}
                          className="object-cover"
                        />
                        
                        <div className="absolute top-2 left-2 z-10 flex gap-1">
                          <Badge variant="gold" className="text-[9px] uppercase font-bold py-0.5 px-2">
                            {show.contentType}
                          </Badge>
                        </div>

                        {show.imdbRating && (
                          <div className="absolute bottom-2 right-2 z-10 flex items-center space-x-1 bg-stone-950/80 px-2 py-0.5 rounded text-[10px] text-gold font-bold">
                            <Star className="w-3 h-3 fill-gold text-gold" />
                            <span>{show.imdbRating.toFixed(1)}</span>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1 py-1">
                        <h3 className="font-bold text-xs sm:text-sm text-stone-200 group-hover:text-gold transition-colors duration-200 line-clamp-1">
                          {show.title}
                        </h3>
                        {show.releaseDate && (
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-semibold">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(show.releaseDate).getFullYear()}
                          </span>
                        )}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
