"use client";

import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { MovieCard } from "@/components/shared/MovieCard";
import { Search as SearchIcon, SlidersHorizontal, Star, Clock, Heart } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";

// Fallback mockup data when database search is not connected
const ALL_MOCK_MOVIES = [
  {
    id: "1",
    title: "Dune: Part Two",
    slug: "dune-part-two",
    posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400",
    imdbRating: 8.6,
    quality: "4K UHD",
    releaseDate: "2024-03-01",
    genre: "sci-fi",
    year: "2024",
  },
  {
    id: "2",
    title: "Oppenheimer",
    slug: "oppenheimer",
    posterUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=400",
    imdbRating: 8.9,
    quality: "1080p FHD",
    releaseDate: "2023-07-21",
    genre: "drama",
    year: "2023",
  },
  {
    id: "3",
    title: "Spider-Man: Across the Spider-Verse",
    slug: "spider-man-across-the-spider-verse",
    posterUrl: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=400",
    imdbRating: 8.7,
    quality: "2160p HDR",
    releaseDate: "2023-06-02",
    genre: "action",
    year: "2023",
  },
];

const POPULAR_SEARCHES = ["Dune", "Oppenheimer", "Spider-Man", "Anime", "Action"];

export default function SearchPage() {
  const [query, setQuery] = React.useState("");
  const [selectedGenre, setSelectedGenre] = React.useState<string | null>(null);
  const [selectedQuality, setSelectedQuality] = React.useState<string | null>(null);
  const [selectedYear, setSelectedYear] = React.useState<string | null>(null);
  const [recentSearches, setRecentSearches] = React.useState<string[]>([]);
  const [filteredMovies, setFilteredMovies] = React.useState(ALL_MOCK_MOVIES);

  // Load recent searches from local storage on mount
  React.useEffect(() => {
    const saved = localStorage.getItem("recentSearches");
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  // Sync search and filters
  React.useEffect(() => {
    let result = ALL_MOCK_MOVIES;

    if (query) {
      result = result.filter((m) =>
        m.title.toLowerCase().includes(query.toLowerCase())
      );
    }

    if (selectedGenre) {
      result = result.filter((m) => m.genre === selectedGenre);
    }

    if (selectedQuality) {
      result = result.filter((m) => m.quality.toLowerCase().includes(selectedQuality.toLowerCase()));
    }

    if (selectedYear) {
      result = result.filter((m) => m.year === selectedYear);
    }

    setFilteredMovies(result);
  }, [query, selectedGenre, selectedQuality, selectedYear]);

  const handleSearchSubmit = (searchVal: string) => {
    if (!searchVal.trim()) return;
    setQuery(searchVal);
    
    // Update local storage
    const updated = [searchVal, ...recentSearches.filter((s) => s !== searchVal)].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem("recentSearches", JSON.stringify(updated));
  };

  const handleClearFilters = () => {
    setQuery("");
    setSelectedGenre(null);
    setSelectedQuality(null);
    setSelectedYear(null);
  };

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex-grow space-y-8">
        
        {/* Search Header Input Banner */}
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="relative">
            <Input
              type="text"
              placeholder="Search by title, keywords, actors..."
              className="pl-12 pr-24 py-6 text-base rounded-xl bg-secondary/30 focus-visible:ring-gold border-border/80 shadow-lg"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSearchSubmit(query);
              }}
            />
            <SearchIcon className="w-5 h-5 text-muted absolute left-4 top-4.5" />
            <Button
              variant="primary"
              className="absolute right-2 top-2 h-9 text-stone-900 font-bold text-xs px-4"
              onClick={() => handleSearchSubmit(query)}
            >
              Search
            </Button>
          </div>

          {/* Popular and recent queries rows */}
          <div className="flex flex-wrap items-center gap-6 text-xs text-stone-400">
            {recentSearches.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="font-bold flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> Recent:</span>
                <div className="flex gap-2">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      onClick={() => setQuery(term)}
                      className="hover:text-gold transition-colors underline underline-offset-2"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="flex items-center gap-2">
              <span className="font-bold flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> Popular:</span>
              <div className="flex gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      setQuery(term);
                      handleSearchSubmit(term);
                    }}
                    className="hover:text-gold transition-colors underline underline-offset-2"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Filter Drawer / Columns */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pt-6">
          
          {/* Left Column: Filter panel sidebar */}
          <aside className="lg:col-span-1 p-5 bg-secondary/15 rounded-2xl border border-border/40 space-y-6 h-fit">
            <div className="flex items-center justify-between border-b border-border/40 pb-3">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <SlidersHorizontal className="w-4.5 h-4.5 text-gold" /> Filter Portal
              </h3>
              {(selectedGenre || selectedQuality || selectedYear || query) && (
                <button
                  onClick={handleClearFilters}
                  className="text-[10px] text-gold hover:underline font-bold"
                >
                  Clear All
                </button>
              )}
            </div>

            {/* Genre filter block */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">Genre</h4>
              <div className="flex flex-wrap gap-2">
                {["action", "sci-fi", "drama", "comedy", "thriller", "horror"].map((genre) => (
                  <button
                    key={genre}
                    onClick={() => setSelectedGenre(selectedGenre === genre ? null : genre)}
                    className={`text-[11px] font-semibold py-1 px-3.5 rounded-full border transition-all cursor-pointer ${
                      selectedGenre === genre
                        ? "bg-gold border-transparent text-stone-900"
                        : "border-border/80 text-muted-foreground hover:border-gold/50"
                    }`}
                  >
                    {genre.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Quality filter block */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">Video Quality</h4>
              <div className="flex flex-wrap gap-2">
                {["4K", "1080p", "720p"].map((quality) => (
                  <button
                    key={quality}
                    onClick={() => setSelectedQuality(selectedQuality === quality ? null : quality)}
                    className={`text-[11px] font-semibold py-1 px-3.5 rounded-full border transition-all cursor-pointer ${
                      selectedQuality === quality
                        ? "bg-gold border-transparent text-stone-900"
                        : "border-border/80 text-muted-foreground hover:border-gold/50"
                    }`}
                  >
                    {quality}
                  </button>
                ))}
              </div>
            </div>

            {/* Year filter block */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-stone-300 uppercase tracking-wider">Release Year</h4>
              <div className="flex flex-wrap gap-2">
                {["2024", "2023", "2022", "2021"].map((year) => (
                  <button
                    key={year}
                    onClick={() => setSelectedYear(selectedYear === year ? null : year)}
                    className={`text-[11px] font-semibold py-1 px-3.5 rounded-full border transition-all cursor-pointer ${
                      selectedYear === year
                        ? "bg-gold border-transparent text-stone-900"
                        : "border-border/80 text-muted-foreground hover:border-gold/50"
                    }`}
                  >
                    {year}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Right Column: Search Results Grid */}
          <div className="lg:col-span-3 space-y-6">
            <div className="flex justify-between items-center text-xs text-muted-foreground border-b border-border/20 pb-3">
              <span>Found <strong className="text-white font-bold">{filteredMovies.length}</strong> matches</span>
              <span>Showing all results</span>
            </div>

            {filteredMovies.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {filteredMovies.map((movie) => (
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
                No matches found matching your filters. Try clearing some selections.
              </div>
            )}
          </div>
        </div>

      </main>

      <Footer />
    </div>
  );
}
