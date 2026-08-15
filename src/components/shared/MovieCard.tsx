"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Download } from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/images";
import { Badge } from "@/components/ui/Badge";
import { motion } from "framer-motion";

interface MovieCardProps {
  id: string;
  title: string;
  slug: string;
  posterUrl: string;
  imdbRating?: number | null;
  quality?: string;
  releaseDate?: Date | string | null;
}

export function MovieCard({ title, slug, posterUrl, imdbRating, quality, releaseDate }: MovieCardProps) {
  const releaseYear = releaseDate ? new Date(releaseDate).getFullYear() : "";

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4 }}
      className="group relative rounded-xl overflow-hidden glass-panel border border-border/30 hover:border-gold/30 transition-all duration-300 shadow-md hover:shadow-gold/5 flex flex-col h-full cursor-pointer"
    >
      {/* Poster image container */}
      <Link href={`/movies/${slug}`}>
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-stone-900">
          <Image
            src={getOptimizedImageUrl(posterUrl)}
            alt={title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            quality={90}
            className="object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
            priority={false}
          />
          
          {/* Gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-90 group-hover:opacity-85 transition-opacity" />

          {/* Badges Overlays */}
          <div className="absolute top-2 left-2 flex flex-col gap-1 z-10">
            {quality && (
              <Badge variant="gold" className="text-[10px] py-0.5 px-2 font-bold shadow-md">
                {quality}
              </Badge>
            )}
          </div>

          {/* IMDb Rating Badge */}
          {imdbRating && (
            <div className="absolute top-2 right-2 flex items-center space-x-1 bg-background/80 backdrop-blur-md px-2 py-0.5 rounded-full border border-border/60 z-10">
              <Star className="w-3.5 h-3.5 fill-gold text-gold" />
              <span className="text-[10px] font-bold text-foreground">{imdbRating.toFixed(1)}</span>
            </div>
          )}

          {/* Download Action Trigger (Hover display) */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10 bg-black/40 backdrop-blur-[2px]">
            <div className="w-12 h-12 rounded-full bg-gradient-to-r from-gold to-accent text-accent-foreground flex items-center justify-center shadow-lg active:scale-95 transition-transform">
              <Download className="w-5 h-5 text-stone-900" />
            </div>
          </div>
        </div>
      </Link>

      {/* Info Content */}
      <div className="p-3 flex flex-col flex-grow justify-between bg-stone-950/20">
        <Link href={`/movies/${slug}`} className="hover:text-gold transition-colors">
          <h3 className="font-semibold text-sm line-clamp-1 text-foreground hover:text-glow">
            {title}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-1 text-[11px] text-muted-foreground">
          <span>{releaseYear || "N/A"}</span>
          <span className="text-gold/80 group-hover:text-gold transition-colors">Download Now</span>
        </div>
      </div>
    </motion.div>
  );
}
