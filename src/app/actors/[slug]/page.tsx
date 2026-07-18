import * as React from "react";
import { Header } from "@/components/shared/Header";
import { Footer } from "@/components/shared/Footer";
import { MovieCard } from "@/components/shared/MovieCard";
import { db } from "@/lib/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Film, User, ChevronRight } from "lucide-react";

interface ActorPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export const revalidate = 1800; // Revalidate actor pages every 30 minutes

async function getActorBySlug(slug: string) {
  try {
    const actor = await db.actor.findUnique({
      where: { slug },
      include: {
        movies: {
          where: { status: "PUBLISHED" },
          orderBy: { publishDate: "desc" },
        },
        seoSetting: true,
      },
    });
    return actor;
  } catch (error) {
    console.warn("Database offline. Using mock actor details fallback.");
    return {
      id: "mock-a1",
      name: "Timothée Chalamet",
      slug: "timothee-chalamet",
      imageUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=400",
      bio: "Timothée Hal Chalamet is an American and French actor. He has received various accolades, including nominations for an Academy Award, two Golden Globe Awards, and three BAFTA Film Awards.",
      movies: [
        {
          id: "1",
          title: "Dune: Part Two",
          slug: "dune-part-two",
          posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400",
          imdbRating: 8.6,
          quality: "4K UHD",
          releaseDate: new Date("2024-03-01"),
        },
      ],
    };
  }
}

export default async function ActorDetailsPage({ params }: ActorPageProps) {
  const { slug } = await params;
  const actor = await getActorBySlug(slug);

  if (!actor) {
    return notFound();
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 flex-grow">
        
        {/* Breadcrumbs */}
        <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-8">
          <Link href="/" className="hover:text-gold">Home</Link>
          <ChevronRight className="w-3 h-3" />
          <span>Actors</span>
          <ChevronRight className="w-3 h-3" />
          <span className="text-stone-300 font-medium">{actor.name}</span>
        </div>

        {/* Actor Profile Info Banner */}
        <div className="flex flex-col md:flex-row gap-8 items-start mb-16 bg-secondary/10 p-6 rounded-2xl border border-border/40 backdrop-blur-sm">
          {/* Avatar */}
          <div className="relative aspect-[3/4] w-full md:w-52 rounded-xl overflow-hidden border border-border bg-stone-900 shadow-lg shrink-0">
            <Image
              src={actor.imageUrl || "/placeholder-actor.jpg"}
              alt={actor.name}
              fill
              className="object-cover"
            />
          </div>

          {/* Details */}
          <div className="space-y-4 flex-grow py-1">
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white flex items-center gap-2">
              <User className="w-8 h-8 text-gold" /> {actor.name}
            </h1>
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">Biography</h3>
              <p className="text-sm text-stone-300 leading-relaxed font-light">
                {actor.bio || "Biography details are not currently available for this actor."}
              </p>
            </div>
          </div>
        </div>

        {/* Movies List filmography */}
        <section className="space-y-6">
          <h2 className="text-xl sm:text-2xl font-bold text-white flex items-center gap-2 border-l-4 border-gold pl-3 mb-6">
            <Film className="w-5.5 h-5.5 text-gold" /> Filmography & Movies
          </h2>
          
          {actor.movies && actor.movies.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
              {actor.movies.map((movie: any) => (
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
            <p className="text-sm text-stone-400">No movies found linked to this actor.</p>
          )}
        </section>

      </main>

      <Footer />
    </div>
  );
}
