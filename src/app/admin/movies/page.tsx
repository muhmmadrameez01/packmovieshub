import * as React from "react";
import { db } from "@/lib/db";
import { deleteMovie } from "@/actions/movies";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import Image from "next/image";
import { Film, Trash2, Edit2, Eye, Download, Star } from "lucide-react";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export const dynamic = "force-dynamic";

async function getMoviesList() {
  try {
    const movies = await db.movie.findMany({
      orderBy: { publishDate: "desc" },
    });
    return { movies, isFallback: false };
  } catch (error) {
    console.warn("Database offline. Generating mock movies listing for admin manager.");
    return {
      movies: [
        { id: "1", title: "Dune: Part Two", slug: "dune-part-two", posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400", quality: "4K UHD", imdbRating: 8.6, views: 12000, downloadsCount: 4000 },
        { id: "2", title: "Oppenheimer", slug: "oppenheimer", posterUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=400", quality: "1080p FHD", imdbRating: 8.9, views: 9400, downloadsCount: 3200 },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminMoviesPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role;
  const { movies, isFallback } = await getMoviesList();

  return (
    <div className="space-y-8">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
            Movies Portal Manager
          </h1>
          <p className="text-sm text-stone-400 mt-1 pl-4">
            Create, update, and manage entries for films, TV series, or anime records, and adjust featured tags.
          </p>
        </div>
        <Link href="/admin/movies/new" className="self-start sm:self-auto">
          <Button variant="primary" className="font-bold text-stone-900 gap-1.5 px-6">
            <Film className="w-4 h-4 fill-stone-900" /> + Add New Entry
          </Button>
        </Link>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock movie entries. Set up the database string in .env to display live entries.
        </div>
      )}

      {/* Movies List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {movies.map((movie) => (
          <Card key={movie.id} className="p-4 bg-secondary/15 border-border/40 hover:border-gold/20 transition-all flex gap-4">
            {/* Poster thumbnail */}
            <div className="relative w-20 h-28 rounded-lg overflow-hidden shrink-0 border border-border bg-stone-900">
              <img
                src={movie.posterUrl || "/placeholder-poster.png"}
                alt={movie.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Info details */}
            <div className="flex-grow flex flex-col justify-between py-1">
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-bold text-sm text-white line-clamp-1">{movie.title}</h4>
                  <Badge variant="gold" className="text-[9px] py-0 px-1.5 scale-90 shrink-0">
                    {movie.quality}
                  </Badge>
                </div>

                {/* Info ratings and counters */}
                <div className="flex flex-wrap items-center gap-3 text-[10px] text-muted-foreground mt-1">
                  {movie.imdbRating && (
                    <span className="flex items-center gap-0.5 text-gold/95 font-semibold">
                      <Star className="w-3 h-3 fill-gold text-gold" /> {movie.imdbRating.toFixed(1)}
                    </span>
                  )}
                  <span className="flex items-center gap-0.5">
                    <Eye className="w-3.5 h-3.5" /> {movie.views.toLocaleString()}
                  </span>
                  <span className="flex items-center gap-0.5">
                    <Download className="w-3 h-3" /> {movie.downloadsCount.toLocaleString()}
                  </span>
                </div>
              </div>

               {/* Action buttons */}
              {role !== "EDITOR" && (
                <div className="flex gap-2 self-end">
                  <Link href={`/admin/movies/new?id=${movie.id}`}>
                    <Button variant="outline" size="sm" className="p-2 gap-1 text-[11px]">
                      <Edit2 className="w-3.5 h-3.5" /> Edit
                    </Button>
                  </Link>
                  <form action={async () => {
                    "use server";
                    await deleteMovie(movie.id);
                  }}>
                    <Button type="submit" variant="danger" size="sm" className="p-2">
                      <Trash2 className="w-3.5 h-3.5 text-white" />
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

    </div>
  );
}
