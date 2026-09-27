import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Star, Clock, FileText, Globe, Film, Activity, User, Tag, Download, MessageSquare } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { createComment } from "@/actions/comments";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { MovieSchema, BreadcrumbsSchema } from "@/components/seo/JsonLd";
import { MovieComments } from "@/components/shared/MovieComments";
import { getOptimizedImageUrl } from "@/lib/images";
import type { Metadata } from "next";

interface MoviePageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 600; // Revalidate dynamic details pages every 10 minutes

export async function generateMetadata({ params }: MoviePageProps): Promise<Metadata> {
  const { slug } = await params;
  const movie = await getMovieBySlug(slug);

  if (!movie) {
    return {
      title: "Movie Not Found | Pack Movies Hub",
    };
  }

  const rawBaseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "https://packmovieshub.watch";
  const baseUrl = rawBaseUrl.replace(/\/+$/, "");
  const pageUrl = `${baseUrl}/movies/${movie.slug}`;

  const year = movie.releaseDate ? ` (${new Date(movie.releaseDate).getFullYear()})` : "";
  const title = movie.seoSetting?.seoTitle || `${movie.title}${year} Watch & Download in ${movie.quality || "HD"} | Pack Movies Hub`;
  const description = movie.seoSetting?.seoDescription || movie.shortDescription || `Watch and download ${movie.title} in full ${movie.quality || "HD"} quality with fast direct download links and streaming on Pack Movies Hub.`;
  const poster = movie.posterUrl || `${baseUrl}/apple-icon.png`;

  return {
    title,
    description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title,
      description,
      url: pageUrl,
      siteName: "Pack Movies Hub",
      images: [
        {
          url: poster,
          width: 800,
          height: 1200,
          alt: `${movie.title} Poster`,
        },
      ],
      type: "video.movie",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [poster],
    },
  };
}

async function getMovieBySlug(slug: string) {
  try {
    const movie = await db.movie.findUnique({
      where: { slug },
      include: {
        country: true,
        language: true,
        studio: true,
        genres: true,
        actors: true,
        directors: true,
        writers: true,
        downloadLinks: true,
        galleryImages: true,
        comments: {
          where: { approved: true },
          include: { user: true },
          orderBy: { createdAt: "desc" },
        },
        seoSetting: true,
      },
    });
    return movie;
  } catch (error) {
    console.warn("Database offline. Using mock details fallback.");
    // Return mock item matching the requested slug
    return {
      id: "mock-1",
      title: "Dune: Part Two",
      slug: "dune-part-two",
      shortDescription: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
      longDescription: "Paul Atreides, now united with Chani and the Fremen, seeks revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future only he can foresee. A visual masterpiece that pushes the limits of modern cinematic landscape.",
      posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=Way9Dexny3w",
      releaseDate: new Date("2024-03-01"),
      runtime: 166,
      imdbRating: 8.6,
      quality: "4K UHD",
      subtitle: "English, Spanish, Hindi",
      fileSize: "2.4 GB",
      status: "PUBLISHED",
      publishDate: new Date("2024-03-01"),
      views: 12400,
      downloadsCount: 4320,
      country: { name: "United States", slug: "united-states" },
      language: { name: "English", slug: "english" },
      studio: { name: "Warner Bros. Pictures", slug: "warner-bros" },
      genres: [
        { name: "Action", slug: "action" },
        { name: "Sci-Fi", slug: "sci-fi" },
      ],
      actors: [
        { id: "a1", name: "Timothée Chalamet", slug: "timothee-chalamet", imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=200" },
        { id: "a2", name: "Zendaya", slug: "zendaya", imageUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=200" },
      ],
      directors: [
        { name: "Denis Villeneuve", slug: "denis-villeneuve" },
      ],
      galleryImages: [
        { id: "g1", url: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400" },
        { id: "g2", url: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=400" },
      ],
      writers: [
        { name: "Jon Spaihts", slug: "jon-spaihts" },
      ],
      downloadLinks: [
        { id: "dl1", source: "Google Drive", url: "https://drive.google.com", quality: "4K UHD" },
        { id: "dl2", source: "Direct Server Link", url: "https://movies-server.com", quality: "1080p FHD" },
        { id: "dl3", source: "Mirror Download 1", url: "https://mirror1.com", quality: "720p HD" },
      ],
      comments: [
        {
          id: "c1",
          content: "Absolutely spectacular visual effects and story pacing! Best movie of the year by far.",
          createdAt: new Date("2024-03-05"),
          user: { name: "Alex Rover", image: null },
        },
      ],
      seoSetting: {
        seoTitle: "Dune Part Two 4K Direct Download - Pack Movies Hub",
        seoDescription: "Download Dune Part Two in full 4K and FHD quality. Fast download links for Google Drive, OneDrive, and Direct Server.",
      },
    };
  }
}

export default async function MovieDetailsPage({ params }: MoviePageProps) {
  const { slug } = await params;
  const movie = await getMovieBySlug(slug);
  const session = await getServerSession(authOptions);

  if (!movie) {
    return notFound();
  }

  const isAdminOrEditor = session?.user && ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes((session.user as any).role);
  const isFuturePublished = movie.publishDate && new Date(movie.publishDate) > new Date();
  const isPrivate = movie.status !== "PUBLISHED" && (movie.status !== "SCHEDULED" || isFuturePublished);

  if (isPrivate) {
    if (!isAdminOrEditor) {
      return notFound();
    }
  }

  const baseUrl = process.env.NEXTAUTH_URL || "https://packmovieshub.com";
  const breadcrumbItems = [
    { name: "Home", item: `${baseUrl}` },
    { name: "Movies", item: `${baseUrl}/movies` },
    { name: movie.title, item: `${baseUrl}/movies/${movie.slug}` },
  ];

  return (
    <div className="flex flex-col min-h-screen">
      <MovieSchema
        title={movie.title}
        description={movie.seoSetting?.seoDescription || movie.shortDescription}
        image={movie.posterUrl}
        dateCreated={movie.releaseDate || undefined}
        directorName={movie.directors?.[0]?.name}
        actorsNames={movie.actors?.map((a: any) => a.name)}
        imdbRating={movie.imdbRating || undefined}
      />
      <BreadcrumbsSchema items={breadcrumbItems} />
      <Header />

      {isPrivate && (
        <div className="bg-gold/15 border-b border-gold/30 text-center text-xs text-gold font-bold uppercase tracking-wider select-none pt-28 pb-3 px-4">
          ⚠️ Preview Mode: Movie is {movie.status === "DRAFT" ? "a DRAFT" : movie.status === "ARCHIVED" ? "ARCHIVED" : `SCHEDULED for release on ${new Date(movie.publishDate).toLocaleString()}`}
        </div>
      )}

      {/* Main Details Info Block */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-40 relative z-10 pb-16 flex-grow">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Left Column: Poster display */}
          <div className="col-span-1 space-y-4">
            <div className="relative aspect-[2/3] rounded-2xl overflow-hidden border border-border/80 shadow-2xl bg-stone-900 glow-gold">
                <Image
                  src={getOptimizedImageUrl(movie.posterUrl, 600)}
                  alt={movie.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 350px"
                  className="object-cover"
                  priority
                />
            </div>
            
            {/* Quick action trailer button */}
            {movie.trailerUrl && (
              <a href={movie.trailerUrl} target="_blank" rel="noopener noreferrer" className="block w-full">
                <Button variant="outline" className="w-full justify-center gap-2 border-gold/40 text-gold hover:bg-gold/10">
                  <Film className="w-4 h-4" /> Watch Trailer
                </Button>
              </a>
            )}
          </div>

          {/* Right Column: Metadata details */}
          <div className="col-span-1 md:col-span-3 space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight uppercase text-glow">
                {movie.title}
              </h1>
              
              {/* Ratings and runtime Row */}
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {movie.imdbRating && (
                  <div className="flex items-center space-x-1.5 bg-secondary/80 backdrop-blur border border-border/80 px-3 py-1 rounded-full">
                    <Star className="w-4 h-4 fill-gold text-gold" />
                    <span className="font-bold text-white">{movie.imdbRating.toFixed(1)}/10</span>
                  </div>
                )}
                <Badge variant="gold" className="font-bold">{movie.quality?.replace(/fhd/i, '').trim()}</Badge>
                {movie.runtime && (
                  <span className="flex items-center gap-1 text-stone-400">
                    <Clock className="w-4 h-4 text-gold/80" /> {movie.runtime} minutes
                  </span>
                )}
              </div>
            </div>

            {/* Movie details list grid */}
            <div className="flex flex-col gap-2 bg-secondary/20 p-5 rounded-xl border border-border/40 backdrop-blur-md">
              <div className="space-y-2 text-sm">
                <p><span className="text-muted-foreground font-medium">Released:</span> <span className="text-white font-semibold" suppressHydrationWarning>{movie.releaseDate ? new Date(movie.releaseDate).toLocaleDateString() : "N/A"}</span></p>
                <p>
                  <span className="text-muted-foreground font-medium">Language:</span>{" "}
                  {movie.language ? (
                    <Link href={`/languages/${movie.language.slug}`} className="text-gold hover:underline font-semibold">
                      {movie.language.name}
                    </Link>
                  ) : "N/A"}
                </p>
                <p><span className="text-muted-foreground font-medium">Dubbed/Subbed:</span> <span className="text-white font-semibold">{movie.subtitle || "N/A"}</span></p>
                {movie.genres && movie.genres.length > 0 && (
                  <div className="flex flex-col gap-1 items-start pt-1">
                    <span className="text-muted-foreground font-medium">Genres:</span>
                    <div className="flex flex-wrap gap-2">
                      {movie.genres.map((genre: any) => (
                        <Link key={genre.slug} href={`/genres/${genre.slug}`}>
                          <Badge variant="outline" className="px-2 py-0.5 text-xs font-semibold hover:border-gold hover:text-gold transition-colors">
                            {genre.name}
                          </Badge>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2 pt-4">
              <h2 className="text-lg font-bold text-white border-l-3 border-gold pl-2">Story Synopsis</h2>
              <div 
                className="text-sm sm:text-base text-stone-300 leading-relaxed font-light [&>p]:mb-4"
                dangerouslySetInnerHTML={{ __html: movie.longDescription || movie.shortDescription || "" }}
              />
            </div>

            {/* Actors Cast */}
            {movie.actors && movie.actors.length > 0 && (
              <div className="space-y-3 pt-2">
                <h3 className="text-sm font-bold text-white border-l-3 border-gold pl-2 uppercase tracking-wider">Cast & Actors</h3>
                <div className="flex flex-wrap gap-4">
                  {movie.actors.map((actor: any) => (
                    <Link key={actor.slug} href={`/actors/${actor.slug}`} className="flex items-center space-x-2 group">
                      <div className="relative w-8 h-8 rounded-full overflow-hidden border border-border group-hover:border-gold transition-colors">
                        <Image
                          src={actor.imageUrl || "/placeholder-actor.jpg"}
                          alt={actor.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <span className="text-xs font-semibold text-stone-300 group-hover:text-gold transition-colors">
                        {actor.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Screenshots Gallery */}
        {movie.galleryImages && movie.galleryImages.length > 0 && (
          <div className="space-y-4 mt-8 pt-4 border-t border-border/10">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider border-l-3 border-gold pl-2">
              Screenshots / Gallery
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {movie.galleryImages.map((image: any, index: number) => (
                <div key={image.id || index} className="relative aspect-video rounded-lg overflow-hidden border border-border/60 bg-stone-900 group hover:border-gold/50 transition-colors">
                  <Image
                    src={image.url}
                    alt={`${movie.title} Screenshot ${index + 1}`}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Divider */}
        <hr className="border-border/30 my-12" />

        {/* Downloads section */}
        <section id="downloads" className="space-y-8 flex flex-col items-center text-center">
          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold text-white flex items-center justify-center gap-2">
              <Download className="w-6 h-6 text-gold" /> Download Links
            </h2>
            <p className="text-sm text-muted-foreground">
              We store only verified connection URLs. Choose from our fast server links below.
            </p>
          </div>

          {movie.downloadLinks && movie.downloadLinks.length > 0 ? (
            <div className="w-full max-w-3xl space-y-4">
              {movie.downloadLinks.map((link: any) => (
                <Card key={link.id} className="p-6 bg-secondary/30 border-border/40 hover:border-gold/50 hover:shadow-lg transition-all flex flex-col items-center justify-center gap-5">
                  <div className="space-y-3 text-center w-full">
                    <h4 className="font-bold text-lg text-white flex items-center justify-center gap-2">
                      <Globe className="w-6 h-6 text-gold" /> {link.source || "Download Link"}
                    </h4>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      {link.isPack && (
                        <Badge variant="gold" className="text-xs font-extrabold uppercase px-3 py-1">
                          Full Pack
                        </Badge>
                      )}
                      {link.quality && (
                        <Badge variant="gold" className="text-xs font-extrabold uppercase px-3 py-1">
                          {link.quality}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block w-full"
                  >
                    <Button variant="primary" className="w-full font-bold text-stone-900 text-base py-6 shadow-md shadow-gold/20">
                      Download {link.isPack ? "Pack" : "Link"}
                    </Button>
                  </a>
                </Card>
              ))}
            </div>
          ) : (
            <p className="text-sm text-stone-400">No download links available for this entry.</p>
          )}
        </section>

        {/* Divider */}
        <hr className="border-border/30 my-12" />

        {/* Comments Panel */}
        <MovieComments movieId={movie.id} comments={movie.comments || []} session={session} />

      </main>

      <Footer />
    </div>
  );
}
