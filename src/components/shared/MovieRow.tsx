"use client";

import * as React from "react";
import { MovieCard } from "./MovieCard";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface MovieRowProps {
  title: string;
  movies: Array<{
    id: string;
    title: string;
    slug: string;
    posterUrl: string;
    imdbRating?: number | null;
    quality?: string;
    releaseDate?: Date | string | null;
  }>;
}

export function MovieRow({ title, movies }: MovieRowProps) {
  const rowRef = React.useRef<HTMLDivElement>(null);

  const scroll = (direction: "left" | "right") => {
    if (rowRef.current) {
      const { scrollLeft, clientWidth } = rowRef.current;
      const scrollAmount = clientWidth * 0.75;
      rowRef.current.scrollTo({
        left: direction === "left" ? scrollLeft - scrollAmount : scrollLeft + scrollAmount,
        behavior: "smooth",
      });
    }
  };

  if (!movies || movies.length === 0) return null;

  return (
    <div className="relative group/row space-y-4 my-8">
      <div className="flex items-center justify-between px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2 border-l-4 border-gold pl-3">
          {title}
        </h2>
      </div>

      <div className="relative px-4 sm:px-6 lg:px-8">
        {/* Left Arrow */}
        <button
          onClick={() => scroll("left")}
          className="absolute left-6 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-background/70 border border-border/40 text-foreground opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 shadow-lg hover:bg-background cursor-pointer hover:border-gold hidden md:block"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Scroll Container */}
        <div
          ref={rowRef}
          className="flex space-x-4 overflow-x-auto pb-4 scrollbar-none scroll-smooth snap-x snap-mandatory"
          style={{ scrollbarWidth: "none" }}
        >
          {movies.map((movie) => (
            <div key={movie.id} className="w-[160px] sm:w-[200px] md:w-[220px] shrink-0 snap-start">
              <MovieCard
                id={movie.id}
                title={movie.title}
                slug={movie.slug}
                posterUrl={movie.posterUrl}
                imdbRating={movie.imdbRating}
                quality={movie.quality}
                releaseDate={movie.releaseDate}
              />
            </div>
          ))}
        </div>

        {/* Right Arrow */}
        <button
          onClick={() => scroll("right")}
          className="absolute right-6 top-1/2 -translate-y-1/2 z-20 p-2 rounded-full bg-background/70 border border-border/40 text-foreground opacity-0 group-hover/row:opacity-100 transition-opacity duration-200 shadow-lg hover:bg-background cursor-pointer hover:border-gold hidden md:block"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
