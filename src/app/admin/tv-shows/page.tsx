import * as React from "react";
import { db } from "@/lib/db";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import Link from "next/link";
import Image from "next/image";
import { Tv, Film, Plus, Trash2, Edit2, Play } from "lucide-react";

export const dynamic = "force-dynamic";

async function getTvShowsList() {
  try {
    const shows = await db.movie.findMany({
      where: {
        OR: [
          { contentType: "TV_SHOW" },
          { contentType: "ANIME" },
        ],
      },
      include: {
        seasons: {
          include: { episodes: true },
        },
      },
      orderBy: { publishDate: "desc" },
    });
    return { shows, isFallback: false };
  } catch (error) {
    console.warn("Database offline. Generating mock TV series listing.");
    return {
      shows: [
        {
          id: "tv-1",
          title: "Attack on Titan",
          slug: "attack-on-titan",
          contentType: "ANIME",
          posterUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=400",
          quality: "1080p FHD",
          imdbRating: 9.1,
          seasons: [
            { id: "s1", number: 1, episodes: [{ id: "ep1", number: 1, title: "To You, in 2000 Years" }] },
          ],
        },
      ],
      isFallback: true,
    };
  }
}

export default async function AdminTvShowsPage() {
  const { shows, isFallback } = await getTvShowsList();

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight uppercase border-l-4 border-gold pl-3">
            TV Series & Anime Portal Manager
          </h1>
          <p className="text-sm text-stone-400 mt-1 pl-4">
            Manage seasons, compose episode titles, upload mirror links, and monitor anime portals.
          </p>
        </div>
        <Link href="/admin/movies/new">
          <Button variant="primary" className="font-bold text-stone-900 gap-1.5 px-6">
            <Plus className="w-4 h-4" /> Create Series Entry
          </Button>
        </Link>
      </div>

      {isFallback && (
        <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
          Preview Mode: Showing mock TV / Anime series. Set up the database string in .env to display live entries.
        </div>
      )}

      {/* Grid of shows */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {shows.map((show) => (
          <Card key={show.id} className="p-5 bg-secondary/15 border-border/40 hover:border-gold/20 transition-all flex gap-4">
            
            {/* Thumbnail */}
            <div className="relative w-20 h-28 rounded-lg overflow-hidden shrink-0 border border-border bg-stone-900">
              <Image
                src={show.posterUrl}
                alt={show.title}
                fill
                className="object-cover"
              />
            </div>

            {/* Content Details */}
            <div className="flex-grow flex flex-col justify-between py-1">
              <div>
                <div className="flex items-center space-x-2">
                  <h4 className="font-bold text-sm text-white line-clamp-1">{show.title}</h4>
                  <Badge variant="gold" className="text-[9px] py-0 px-1.5 scale-90">
                    {show.contentType}
                  </Badge>
                </div>
                <p className="text-[10px] text-stone-400 mt-1">
                  Seasons count: <strong className="text-white">{show.seasons.length}</strong> | Total Episodes: <strong className="text-white">{show.seasons.reduce((acc, curr) => acc + curr.episodes.length, 0)}</strong>
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 self-end">
                <Link href={`/admin/tv-shows/seasons?id=${show.id}`}>
                  <Button variant="outline" size="sm" className="p-2 gap-1 text-[11px] h-8">
                    <Tv className="w-3.5 h-3.5" /> Manage Episodes
                  </Button>
                </Link>
              </div>
            </div>

          </Card>
        ))}
      </div>

    </div>
  );
}
