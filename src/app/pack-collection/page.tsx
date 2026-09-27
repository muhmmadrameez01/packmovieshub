import * as React from "react";
import { db } from "@/lib/db";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import Image from "next/image";
import { Film, Star, Calendar } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/images";

export const dynamic = "force-dynamic";

async function getPackCollectionMovies() {
  try {
    const items = await db.movie.findMany({
      where: {
        downloadLinks: { some: { isPack: true } },
        OR: [
          { status: "PUBLISHED" },
          { status: "SCHEDULED", publishDate: { lte: new Date() } }
        ],
      },
      orderBy: { publishDate: "desc" },
    });
    return items;
  } catch (err) {
    console.warn("Database offline. Returning empty array.");
    return [];
  }
}

export default async function PackCollectionPage() {
  const movies = await getPackCollectionMovies();

  return (
    <div className="flex flex-col min-h-screen bg-[#060608]">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-28 pb-16">
        {/* Page Title */}
        <div className="border-b border-border/40 pb-6 mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
            Pack Collection
          </h1>
          <p className="text-sm text-stone-400 mt-2 pl-4">
            Browse our specially curated full movie collections and packs.
          </p>
        </div>

        {/* Grid listings */}
        {movies.length === 0 ? (
          <div className="text-center py-24 text-stone-500 text-sm border border-dashed border-border/40 rounded-2xl">
            <Film className="w-12 h-12 mx-auto mb-4 text-stone-700" />
            No movies in this collection yet.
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
                      <span className="text-[10px] text-muted-foreground flex items-center gap-1 font-semibold">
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
      </main>

      <Footer />
    </div>
  );
}
