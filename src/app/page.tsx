import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { MovieRow } from "@/components/shared/MovieRow";
import { db } from "@/lib/db";
import Link from "next/link";
import Image from "next/image";
import { Film, Calendar, Star, BookOpen } from "lucide-react";
import { AdSlot } from "@/components/shared/AdSlot";
import { AdPosition } from "@prisma/client";

export const dynamic = "force-dynamic";

// Safe database fetch with fallback mock data for bootstrap demo
async function getHomepageData() {
  try {
    const [mostDownloaded, trending, latestMovies, latestTvShows, latestAnime, blogs, categories, packCollection] = await Promise.all([
      // Hero: most downloaded movies
      db.movie.findMany({
        where: {
          OR: [
            { status: "PUBLISHED" },
            { status: "SCHEDULED", publishDate: { lte: new Date() } },
          ],
        },
        take: 5,
        orderBy: { downloadsCount: "desc" },
      }),
      db.movie.findMany({
        where: {
          trending: true,
          OR: [
            { status: "PUBLISHED" },
            { status: "SCHEDULED", publishDate: { lte: new Date() } },
          ],
        },
        take: 10,
        orderBy: { publishDate: "desc" },
      }),
      db.movie.findMany({
        where: {
          contentType: "MOVIE",
          OR: [
            { status: "PUBLISHED" },
            { status: "SCHEDULED", publishDate: { lte: new Date() } },
          ],
        },
        take: 10,
        orderBy: { publishDate: "desc" },
      }),
      db.movie.findMany({
        where: {
          contentType: "TV_SHOW",
          OR: [
            { status: "PUBLISHED" },
            { status: "SCHEDULED", publishDate: { lte: new Date() } },
          ],
        },
        take: 10,
        orderBy: { publishDate: "desc" },
      }),
      db.movie.findMany({
        where: {
          contentType: "ANIME",
          OR: [
            { status: "PUBLISHED" },
            { status: "SCHEDULED", publishDate: { lte: new Date() } },
          ],
        },
        take: 10,
        orderBy: { publishDate: "desc" },
      }),
      db.blog.findMany({
        where: { status: "PUBLISHED" },
        take: 3,
        orderBy: { publishDate: "desc" },
        include: { author: true },
      }),
      db.movieCategory.findMany({
        orderBy: { name: "asc" },
      }),
      // Pack Collection category movies
      db.movie.findMany({
        where: {
          categories: { some: { slug: "pack-collection" } },
          OR: [
            { status: "PUBLISHED" },
            { status: "SCHEDULED", publishDate: { lte: new Date() } },
          ],
        },
        take: 12,
        orderBy: { publishDate: "desc" },
      }),
    ]);

    return {
      mostDownloaded,
      trending,
      latestMovies,
      latestTvShows,
      latestAnime,
      blogs,
      categories,
      packCollection,
      isFallback: false,
    };
  } catch (error) {
    console.warn("Database connection offline. Using Pack Movies Hub premium fallback mock data.");
    
    // Premium Mock Data
    const mockMovies = [
      {
        id: "1",
        title: "Dune: Part Two",
        slug: "dune-part-two",
        posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400",
        backdropUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200",
        shortDescription: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
        imdbRating: 8.6,
        quality: "4K UHD",
        releaseDate: new Date("2024-03-01"),
        runtime: 166,
      },
      {
        id: "2",
        title: "Oppenheimer",
        slug: "oppenheimer",
        posterUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=400",
        backdropUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=1200",
        shortDescription: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
        imdbRating: 8.9,
        quality: "1080p FHD",
        releaseDate: new Date("2023-07-21"),
        runtime: 180,
      },
      {
        id: "3",
        title: "Spider-Man: Across the Spider-Verse",
        slug: "spider-man-across-the-spider-verse",
        posterUrl: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=400",
        backdropUrl: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=1200",
        shortDescription: "Miles Morales catapults across the Multiverse, where he encounters a team of Spider-People charged with protecting its very existence.",
        imdbRating: 8.7,
        quality: "2160p HDR",
        releaseDate: new Date("2023-06-02"),
        runtime: 140,
      },
    ];

    const mockBlogs = [
      {
        id: "b1",
        title: "Why 'Dune: Part Two' is a Cinematographic Masterpiece",
        slug: "why-dune-2-is-a-masterpiece",
        featuredImage: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=600",
        publishDate: new Date("2024-03-10"),
        readingTime: 6,
        content: "",
        author: { name: "Aria Thorne" },
      },
      {
        id: "b2",
        title: "The Ultimate Guide to 4K Blu-ray HDR Formats",
        slug: "guide-to-4k-hdr-formats",
        featuredImage: "https://images.unsplash.com/photo-1485846234645-a62644f84728?q=80&w=600",
        publishDate: new Date("2024-02-18"),
        readingTime: 8,
        content: "",
        author: { name: "Marcus Gold" },
      },
    ];

    return {
      mostDownloaded: mockMovies,
      trending: mockMovies,
      latestMovies: mockMovies,
      latestTvShows: mockMovies,
      latestAnime: mockMovies,
      blogs: mockBlogs,
      categories: [
        { name: "🎬 Hollywood Movies", slug: "hollywood-movies" },
        { name: "🎥 Bollywood Movies", slug: "bollywood-movies" },
        { name: "🔊 Dual Audio Movies", slug: "dual-audio-movies" },
        { name: "📺 TV Series", slug: "web-series" },
        { name: "🏮 Anime Portal", slug: "anime-portal" },
      ],
      packCollection: mockMovies,
      isFallback: true,
    };
  }
}

export default async function HomePage() {
  const { mostDownloaded, trending, latestMovies, latestTvShows, latestAnime, blogs, categories, packCollection, isFallback } = await getHomepageData();

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      
      {/* Main Container */}
      <main className="flex-grow pt-24 pb-8 space-y-12">
        {/* Header Ad Slot */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <AdSlot position={AdPosition.HEADER} />
        </div>

        {isFallback && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gold/10 border border-gold/20 rounded-lg p-3 text-xs text-gold/90 text-center glow-gold">
              Note: System is currently running in Preview Mode using mock items. Configure the database string in .env and run migrations to display live entries.
            </div>
          </div>
        )}

        {/* Rows sections */}
        <MovieRow title="Trending Content" movies={trending} />
        
        <MovieRow title="Latest Movies" movies={latestMovies} />

        <MovieRow title="Latest TV Series" movies={latestTvShows} />

        <MovieRow title="Latest Anime" movies={latestAnime} />

        {/* Pack Collection Grid */}
        {packCollection && packCollection.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-16">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white border-l-4 border-gold pl-3">
                📦 Pack Collection
              </h2>
              <Link href="/pack-collection" className="text-xs text-gold hover:underline font-semibold">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {packCollection.map((movie) => (
                <Link key={movie.id} href={`/movies/${movie.slug}`} className="group">
                  <div className="relative aspect-[2/3] rounded-xl overflow-hidden border border-border/40 bg-stone-900 hover:border-gold/60 transition-all duration-300 shadow-md hover:scale-[1.03]">
                    <img
                      src={movie.posterUrl || "/placeholder-poster.png"}
                      alt={movie.title}
                      className="w-full h-full object-cover group-hover:brightness-110 transition-all"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 to-transparent p-2">
                      <p className="text-[10px] sm:text-xs font-bold text-white line-clamp-2 leading-tight">{movie.title}</p>
                      {movie.quality && <span className="text-[9px] text-gold/90 font-semibold">{movie.quality}</span>}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Footer Ad Slot */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-8">
          <AdSlot position={AdPosition.FOOTER} />
        </div>

        {/* Latest Blogs Row */}
        {blogs && blogs.length > 0 && (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-16">
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white mb-8 border-l-4 border-gold pl-3">
              Editorial & Cinema News
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {blogs.map((blog) => (
                <div
                  key={blog.id}
                  className="group flex flex-col sm:flex-row gap-6 items-start bg-secondary/20 p-4 rounded-xl border border-border/30 hover:border-gold/30 transition-all"
                >
                  <div className="relative aspect-[16/10] w-full sm:w-48 overflow-hidden rounded-lg shrink-0">
                    <Image
                      src={blog.featuredImage}
                      alt={blog.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="space-y-2 flex-grow flex flex-col justify-between h-full py-1">
                    <div>
                      <div className="flex items-center space-x-3 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          {new Date(blog.publishDate).toLocaleDateString()}
                        </span>
                        <span>•</span>
                        <span>{blog.readingTime} min read</span>
                      </div>
                      <Link href={`/blogs/${blog.slug}`}>
                        <h3 className="font-bold text-base text-white mt-1 group-hover:text-gold transition-colors line-clamp-2">
                          {blog.title}
                        </h3>
                      </Link>
                    </div>
                    <span className="text-xs text-gold font-medium inline-flex items-center gap-1 group-hover:underline mt-4">
                      Read Article <BookOpen className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
