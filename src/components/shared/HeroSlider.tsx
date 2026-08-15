"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { Star, Play, Download, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { motion, AnimatePresence } from "framer-motion";
import { getOptimizedImageUrl } from "@/lib/images";
import { cn } from "@/utils/cn";

interface HeroMovie {
  id: string;
  title: string;
  slug: string;
  backdropUrl?: string | null;
  posterUrl?: string | null;
  shortDescription: string;
  imdbRating?: number | null;
  quality?: string;
  releaseDate?: Date | string | null;
  runtime?: number | null;
}

interface HeroSliderProps {
  movies: HeroMovie[];
}

export function HeroSlider({ movies }: HeroSliderProps) {
  const [activeIndex, setActiveIndex] = React.useState(0);

  React.useEffect(() => {
    if (movies.length <= 1) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % movies.length);
    }, 7000);
    return () => clearInterval(timer);
  }, [movies.length]);

  if (!movies || movies.length === 0) return null;

  const current = movies[activeIndex];
  const cleanTitle = current.title.split(/[([]/)[0].trim() || current.title;

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + movies.length) % movies.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % movies.length);
  };

  return (
    <div className="relative w-full h-[65vh] sm:h-[75vh] md:h-[85vh] lg:h-[90vh] overflow-hidden bg-stone-950 select-none">
      {/* Background slide */}
      <AnimatePresence mode="wait">
        <motion.div
          key={current.id}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.8 }}
          className="absolute inset-0 w-full h-full"
        >
          <Image
            src={getOptimizedImageUrl(current.backdropUrl || current.posterUrl)}
            alt={current.title}
            fill
            quality={90}
            className="object-cover object-top brightness-[0.45] saturate-125"
            priority
          />
          {/* Edge masking gradients */}
          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-r from-background/80 via-transparent to-transparent" />
        </motion.div>
      </AnimatePresence>

      {/* Main Content Details */}
      <div className="absolute inset-0 z-10 flex items-end pb-12 sm:pb-20 md:pb-24 lg:pb-32 pt-20">
        <div className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-4">
            {/* Meta badges */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap items-center gap-3 text-xs sm:text-sm"
            >
              {current.imdbRating && (
                <div className="flex items-center space-x-1 bg-background/80 backdrop-blur-md px-2.5 py-0.5 rounded-full border border-border/80">
                  <Star className="w-4 h-4 fill-gold text-gold" />
                  <span className="font-bold text-foreground">{current.imdbRating.toFixed(1)}</span>
                </div>
              )}
              {current.quality && (
                <Badge variant="gold">{current.quality}</Badge>
              )}
              {current.runtime && (
                <span className="text-muted-foreground">{current.runtime} min</span>
              )}
              {current.releaseDate && (
                <span className="text-muted-foreground">
                  {new Date(current.releaseDate).getFullYear()}
                </span>
              )}
            </motion.div>

            {/* Title */}
            <motion.h1
              key={`title-${current.id}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-black text-white tracking-tight uppercase"
            >
              {cleanTitle}
            </motion.h1>

            {/* Description */}
            <motion.p
              key={`desc-${current.id}`}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-sm sm:text-base text-stone-300 line-clamp-3 leading-relaxed"
            >
              {current.shortDescription}
            </motion.p>

            {/* Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap items-center gap-4 pt-4"
            >
              <Link href={`/movies/${current.slug}`}>
                <Button variant="primary" size="lg" className="gap-2 text-stone-900 font-bold">
                  <Play className="w-5 h-5 fill-stone-900" /> View Details
                </Button>
              </Link>
              <Link href={`/movies/${current.slug}#downloads`}>
                <Button variant="secondary" size="lg" className="gap-2 glass-panel hover:bg-stone-900/50">
                  <Download className="w-5 h-5 text-gold" /> Direct Downloads
                </Button>
              </Link>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Control Buttons (Left/Right Chevrons) */}
      {movies.length > 1 && (
        <>
          <button
            onClick={handlePrev}
            className="absolute top-1/2 left-4 -translate-y-1/2 z-20 p-2.5 rounded-full bg-background/40 border border-border/30 hover:bg-background/80 hover:border-gold/50 text-foreground transition-all duration-200 cursor-pointer hidden sm:block"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <button
            onClick={handleNext}
            className="absolute top-1/2 right-4 -translate-y-1/2 z-20 p-2.5 rounded-full bg-background/40 border border-border/30 hover:bg-background/80 hover:border-gold/50 text-foreground transition-all duration-200 cursor-pointer hidden sm:block"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </>
      )}

      {/* Navigation Indicators */}
      {movies.length > 1 && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex space-x-2">
          {movies.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "h-1.5 rounded-full transition-all duration-300",
                index === activeIndex ? "w-6 bg-gold" : "w-1.5 bg-stone-600"
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
