import { PrismaClient, ContentType, MovieStatus } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

const db = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
});

async function main() {
  console.log("Seeding real SSRMovies-style movies...");

  // 1. Create or Find Genres
  const action = await db.genre.upsert({ where: { slug: "action" }, update: {}, create: { name: "Action", slug: "action" } });
  const scifi = await db.genre.upsert({ where: { slug: "sci-fi" }, update: {}, create: { name: "Sci-Fi", slug: "sci-fi" } });
  const thriller = await db.genre.upsert({ where: { slug: "thriller" }, update: {}, create: { name: "Thriller", slug: "thriller" } });
  const comedy = await db.genre.upsert({ where: { slug: "comedy" }, update: {}, create: { name: "Comedy", slug: "comedy" } });
  const drama = await db.genre.upsert({ where: { slug: "drama" }, update: {}, create: { name: "Drama", slug: "drama" } });
  const horror = await db.genre.upsert({ where: { slug: "horror" }, update: {}, create: { name: "Horror", slug: "horror" } });

  // 2. Create or Find Countries & Languages
  const india = await db.country.upsert({ where: { slug: "india" }, update: {}, create: { name: "India", slug: "india" } });
  const usa = await db.country.upsert({ where: { slug: "united-states" }, update: {}, create: { name: "United States", slug: "united-states" } });

  const hindi = await db.language.upsert({ where: { slug: "hindi" }, update: {}, create: { name: "Hindi", slug: "hindi" } });
  const english = await db.language.upsert({ where: { slug: "english" }, update: {}, create: { name: "English", slug: "english" } });
  const dual = await db.language.upsert({ where: { slug: "hindi-english-dual" }, update: {}, create: { name: "Hindi - English (Dual Audio)", slug: "hindi-english-dual" } });

  // 3. Create or Find Studios
  const marvel = await db.studio.upsert({ where: { slug: "marvel-studios" }, update: {}, create: { name: "Marvel Studios", slug: "marvel-studios" } });
  const redchillies = await db.studio.upsert({ where: { slug: "red-chillies-entertainment" }, update: {}, create: { name: "Red Chillies Entertainment", slug: "red-chillies-entertainment" } });

  // 4. Create real dummy movies
  const moviesToSeed = [
    {
      title: "Deadpool & Wolverine (2024) [Dual Audio] [Hindi - English] 1080p WEB-DL",
      slug: "deadpool-and-wolverine-2024-dual-audio-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "Deadpool & Wolverine is a 2024 American superhero film based on Marvel Comics featuring the characters Deadpool and Wolverine.",
      longDescription: "A listless Wade Wilson toils in civilian life. His days as the morally flexible mercenary, Deadpool, behind him. When his homeworld faces an existential threat, Wade must reluctantly suit-up again with an even more reluctant Wolverine. Together they traverse dimensions to fight the ultimate threat.",
      posterUrl: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=73_1biulkYk",
      releaseDate: new Date("2024-07-26"),
      runtime: 127,
      imdbRating: 7.9,
      quality: "1080p WEB-DL",
      subtitle: "English, Hindi Msub",
      fileSize: "2.1 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: usa.id,
      languageId: dual.id,
      studioId: marvel.id,
      genres: [action.id, scifi.id, comedy.id],
      downloads: [
        { source: "Google Drive High Speed", url: "https://drive.google.com/drive/folders/mock-deadpool-gdrive" },
        { source: "Direct Mirror Link 1080p", url: "https://ssrmovies.luxe/download-deadpool-mirror" },
        { source: "Torrent Magnet link", url: "magnet:?xt=urn:btih:mockdeadpoolmagnet" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400",
        "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=400"
      ]
    },
    {
      title: "Kalki 2898 AD (2024) [Hindi Dubbed] 1080p HDRip",
      slug: "kalki-2898-ad-2024-hindi-hdrip-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "A modern-day avatar of Vishnu, a Hindu god, who is believed to have descended to earth to protect the world from evil forces.",
      longDescription: "When the world is overrun by dark forces and greed in the year 2898 AD, a technological oasis is ruled by a tyrant. A small rebel faction attempts to rescue a pregnant woman who is carrying the divine avatar destined to bring balance back to the world. A futuristic science-fiction saga directed by Nag Ashwin.",
      posterUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=kQDd1AhGIHk",
      releaseDate: new Date("2024-06-27"),
      runtime: 181,
      imdbRating: 7.8,
      quality: "1080p HQ HDRip",
      subtitle: "Hindi (Cleaned)",
      fileSize: "2.4 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: india.id,
      languageId: hindi.id,
      genres: [action.id, scifi.id, drama.id],
      downloads: [
        { source: "Mega Direct Link", url: "https://mega.nz/folder/mock-kalki" },
        { source: "Google Drive Hub", url: "https://drive.google.com/drive/folders/mock-kalki-gdrive" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=400"
      ]
    },
    {
      title: "Stree 2 (2024) Hindi Org WEB-DL 720p & 1080p",
      slug: "stree-2-2024-hindi-web-dl",
      contentType: ContentType.MOVIE,
      shortDescription: "The town of Chanderi is haunted again, but this time by a headless entity named Sarkata, who abducts independent women.",
      longDescription: "Sarkata, a headless demon, emerges to terrorize the village of Chanderi by kidnapping modern women. To defeat this evil force, the villagers must call upon Stree, the female spirit who previously haunted them. An outstanding comedy-horror movie starring Rajkummar Rao and Shraddha Kapoor.",
      posterUrl: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=KVnheGfwEsY",
      releaseDate: new Date("2024-08-15"),
      runtime: 147,
      imdbRating: 7.7,
      quality: "1080p WEB-DL",
      subtitle: "Hindi",
      fileSize: "1.8 GB",
      status: MovieStatus.PUBLISHED,
      featured: false,
      trending: true,
      countryId: india.id,
      languageId: hindi.id,
      genres: [comedy.id, horror.id],
      downloads: [
        { source: "GDrive Mirror Link", url: "https://drive.google.com/drive/folders/mock-stree2-gdrive" },
        { source: "Direct Fast server link", url: "https://ssrmovies.luxe/download-stree2" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1509248961158-e54f6934749c?q=80&w=400"
      ]
    },
    {
      title: "Jawan (2023) Hindi Org 1080p BluRay x264 DTS",
      slug: "jawan-2023-hindi-bluray-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "A high-octane action thriller which outlines the emotional journey of a man who is set to rectify the wrongs in the society.",
      longDescription: "Azad, the jailer of a women's prison in Mumbai, hijacks a metro train with a group of female inmates to demand a massive waiver for farmers. He is driven by a deep personal vendetta to clear the name of his father, Vikram Rathore, an ex-commando who was betrayed. A record-breaking action blockbuster directed by Atlee.",
      posterUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=COv5273Hz6I",
      releaseDate: new Date("2023-09-07"),
      runtime: 169,
      imdbRating: 7.1,
      quality: "1080p BluRay",
      subtitle: "Hindi (English Subtitles)",
      fileSize: "2.8 GB",
      status: MovieStatus.PUBLISHED,
      featured: false,
      trending: false,
      countryId: india.id,
      languageId: hindi.id,
      studioId: redchillies.id,
      genres: [action.id, thriller.id, drama.id],
      downloads: [
        { source: "Google Drive High Speed", url: "https://drive.google.com/drive/folders/mock-jawan-gdrive" },
        { source: "OneDrive High Speed Link", url: "https://onedrive.live.com/mock-jawan" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=400"
      ]
    }
  ];

  for (const m of moviesToSeed) {
    // Check if exists
    const existing = await db.movie.findUnique({ where: { slug: m.slug } });
    if (!existing) {
      const created = await db.movie.create({
        data: {
          title: m.title,
          slug: m.slug,
          contentType: m.contentType,
          shortDescription: m.shortDescription,
          longDescription: m.longDescription,
          posterUrl: m.posterUrl,
          backdropUrl: m.backdropUrl,
          trailerUrl: m.trailerUrl,
          releaseDate: m.releaseDate,
          runtime: m.runtime,
          imdbRating: m.imdbRating,
          quality: m.quality,
          subtitle: m.subtitle,
          fileSize: m.fileSize,
          status: m.status,
          featured: m.featured,
          trending: m.trending,
          countryId: m.countryId,
          languageId: m.languageId,
          studioId: m.studioId,
          genres: {
            connect: m.genres.map((id) => ({ id }))
          },
          downloadLinks: {
            create: m.downloads
          },
          galleryImages: {
            create: m.screenshots.map((url) => ({ url }))
          }
        }
      });
      console.log(`Seeded movie: ${created.title}`);
    } else {
      console.log(`Skipped (already exists): ${m.title}`);
    }
  }

  console.log("SSRMovies seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
