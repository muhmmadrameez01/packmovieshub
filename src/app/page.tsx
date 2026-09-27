import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { db } from "@/lib/db";
import Link from "next/link";
import Image from "next/image";
import { Film, Calendar, Star, ChevronLeft, ChevronRight } from "lucide-react";
import { AdSlot } from "@/components/shared/AdSlot";
import { AdPosition, MovieStatus } from "@prisma/client";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { getOptimizedImageUrl } from "@/lib/images";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{
    page?: string;
  }>;
}

async function getHomepageGridData(page: number) {
  const pageSize = 20;
  const skip = (page - 1) * pageSize;

  const where = {
    OR: [
      { status: MovieStatus.PUBLISHED as any },
      { status: MovieStatus.SCHEDULED as any, publishDate: { lte: new Date() } }
    ]
  };

  try {
    let [movies, totalCount] = await Promise.all([
      db.movie.findMany({
        where,
        orderBy: { publishDate: "desc" },
        skip,
        take: pageSize,
      }),
      db.movie.count({ where }),
    ]);

    // Fallback: If no published movies exist yet, fetch any available movies so home page is never empty
    if (movies.length === 0) {
      [movies, totalCount] = await Promise.all([
        db.movie.findMany({
          orderBy: { createdAt: "desc" },
          skip,
          take: pageSize,
        }),
        db.movie.count(),
      ]);
    }

    return {
      movies,
      totalCount,
      totalPages: Math.ceil(totalCount / pageSize),
      currentPage: page,
      isFallback: false,
    };
  } catch (err) {
    console.warn("Database offline. Returning mockup grid data.");
    const mockMovies = Array.from({ length: 20 }, (_, i) => ({
      id: `mock-${i}`,
      title: `Mock Movie ${i + 1}`,
      slug: `mock-movie-${i + 1}`,
      posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400",
      imdbRating: 8.0,
      quality: "1080p FHD",
      releaseDate: new Date(),
    }));
    return {
      movies: mockMovies,
      totalCount: 20,
      totalPages: 1,
      currentPage: 1,
      isFallback: true,
    };
  }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const resolvedParams = await searchParams;
  const currentPage = Number(resolvedParams.page) || 1;
  const { movies, totalPages, isFallback } = await getHomepageGridData(currentPage);

  return (
    <div className="flex flex-col min-h-screen bg-[#060608]">
      <Header />
      
      {/* Main Container */}
      <main className="flex-grow pt-28 pb-16 space-y-8 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
        
        {/* Header Ad Slot */}
        <AdSlot position={AdPosition.HEADER} />

        {isFallback && (
          <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
            Note: System is currently running in Preview Mode using mock items. Configure the database string in .env and run migrations to display live entries.
          </div>
        )}

        {/* Unified 4-Column Grid Listings */}
        {movies.length === 0 ? (
          <div className="text-center py-24 text-stone-500 text-sm border border-dashed border-border/40 rounded-2xl">
            <Film className="w-12 h-12 mx-auto mb-4 text-stone-700" />
            No movies available in the database.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-6">
            {movies.map((movie, index) => (
              <Link key={movie.id} href={`/movies/${movie.slug}`} className="group select-none">
                <Card className="p-0 bg-transparent border-0 overflow-hidden relative space-y-2">
                  <div className="relative aspect-[2/3] w-full overflow-hidden rounded-xl border border-border/60 bg-stone-900 group-hover:border-gold/50 group-hover:scale-[1.02] transition-all duration-300">
                    <Image
                      src={getOptimizedImageUrl(movie.posterUrl, 400)}
                      alt={movie.title}
                      fill
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover"
                      priority={index < 4}
                    />
                    
                    <div className="absolute top-2 left-2 z-10">
                      <Badge variant="gold" className="text-[9px] uppercase font-bold py-0.5 px-2">
                        {movie.quality}
                      </Badge>
                    </div>

                    {movie.imdbRating && (
                      <div className="absolute bottom-2 right-2 z-10 flex items-center space-x-1 bg-stone-950/80 px-2 py-0.5 rounded text-[10px] text-gold font-bold">
                        <Star className="w-3 h-3 fill-gold text-gold" />
                        <span>{movie.imdbRating.toFixed(1)}</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1 py-1">
                    <h3 className="font-bold text-xs sm:text-sm text-stone-200 group-hover:text-gold transition-colors duration-200 line-clamp-1">
                      {movie.title}
                    </h3>
                    {movie.releaseDate && (
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-semibold" suppressHydrationWarning>
                        <Calendar className="w-3.5 h-3.5" />
                        {new Date(movie.releaseDate).getFullYear()}
                      </span>
                    )}
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}

        {/* Footer Ad Slot */}
        <AdSlot position={AdPosition.FOOTER} />

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center space-x-2 pt-8 border-t border-border/30">
            {currentPage > 1 ? (
              <Link href={`/?page=${currentPage - 1}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border/60 bg-secondary/20 hover:border-gold/50 text-stone-300 text-xs font-semibold hover:text-gold transition-all">
                <ChevronLeft className="w-4 h-4" /> Previous
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border/20 bg-secondary/5 text-stone-600 text-xs font-semibold cursor-not-allowed">
                <ChevronLeft className="w-4 h-4" /> Previous
              </span>
            )}

            <div className="flex items-center space-x-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => {
                const isCurrent = p === currentPage;
                // Only show a limited page window for clean interface if totalPages is large
                if (totalPages > 6 && Math.abs(p - currentPage) > 2 && p !== 1 && p !== totalPages) {
                  if (p === 2 || p === totalPages - 1) return <span key={p} className="text-stone-600 text-xs">...</span>;
                  return null;
                }
                return (
                  <Link
                    key={p}
                    href={`/?page=${p}`}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all border ${
                      isCurrent
                        ? "bg-gold border-gold text-stone-900 shadow-md shadow-gold/20"
                        : "border-border/60 bg-secondary/10 text-stone-400 hover:border-gold/40 hover:text-white"
                    }`}
                  >
                    {p}
                  </Link>
                );
              })}
            </div>

            {currentPage < totalPages ? (
              <Link href={`/?page=${currentPage + 1}`} className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border/60 bg-secondary/20 hover:border-gold/50 text-stone-300 text-xs font-semibold hover:text-gold transition-all">
                Next <ChevronRight className="w-4 h-4" />
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border/20 bg-secondary/5 text-stone-600 text-xs font-semibold cursor-not-allowed">
                Next <ChevronRight className="w-4 h-4" />
              </span>
            )}
          </div>
        )}

      </main>

      <Footer />
    </div>
  );
}
