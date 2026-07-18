import { PrismaClient, ContentType, MovieStatus } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

const db = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
});

async function main() {
  console.log("Seeding Fast & Furious series...");

  // 1. Find Categories/Genres/Languages
  const action = await db.genre.upsert({ where: { slug: "action" }, update: {}, create: { name: "Action", slug: "action" } });
  const thriller = await db.genre.upsert({ where: { slug: "thriller" }, update: {}, create: { name: "Thriller", slug: "thriller" } });
  const usa = await db.country.upsert({ where: { slug: "united-states" }, update: {}, create: { name: "United States", slug: "united-states" } });
  const dual = await db.language.upsert({ where: { slug: "hindi-english-dual" }, update: {}, create: { name: "Hindi - English (Dual Audio)", slug: "hindi-english-dual" } });

  // 2. Seed Combined Complete Collection (Parts 1 to 10)
  const collection = await db.movie.upsert({
    where: { slug: "fast-and-furious-complete-collection-1-to-10-dual-audio" },
    update: {},
    create: {
      title: "Fast & Furious Complete Series Collection (Part 1 to 10) [Dual Audio] [Hindi-English] 1080p BluRay",
      slug: "fast-and-furious-complete-collection-1-to-10-dual-audio",
      contentType: ContentType.MOVIE,
      shortDescription: "The complete collection of Fast & Furious saga from Part 1 to 10 in Dual Audio Hindi-English.",
      longDescription: "Get access to the ultimate street-racing and heist action franchise. This comprehensive pack contains download mirrors for all 10 individual movies, starting from the original The Fast and the Furious (2001) all the way up to Fast X (2023). Available in dual audio (Hindi Dubbed and English).",
      posterUrl: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?q=80&w=1200",
      releaseDate: new Date("2023-05-19"),
      runtime: 1140, // Sum of runtimes
      imdbRating: 7.3,
      quality: "1080p BluRay",
      subtitle: "Hindi - English",
      fileSize: "22.5 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: usa.id,
      languageId: dual.id,
      genres: { connect: [{ id: action.id }, { id: thriller.id }] },
      downloadLinks: {
        create: [
          { source: "Part 1: The Fast and the Furious (2001)", url: "https://drive.google.com/drive/folders/mock-fast1" },
          { source: "Part 2: 2 Fast 2 Furious (2003)", url: "https://drive.google.com/drive/folders/mock-fast2" },
          { source: "Part 3: Tokyo Drift (2006)", url: "https://drive.google.com/drive/folders/mock-fast3" },
          { source: "Part 4: Fast & Furious (2009)", url: "https://drive.google.com/drive/folders/mock-fast4" },
          { source: "Part 5: Fast Five (2011)", url: "https://drive.google.com/drive/folders/mock-fast5" },
          { source: "Part 6: Fast & Furious 6 (2013)", url: "https://drive.google.com/drive/folders/mock-fast6" },
          { source: "Part 7: Furious 7 (2015)", url: "https://drive.google.com/drive/folders/mock-fast7" },
          { source: "Part 8: The Fate of the Furious (2017)", url: "https://drive.google.com/drive/folders/mock-fast8" },
          { source: "Part 9: F9: The Fast Saga (2021)", url: "https://drive.google.com/drive/folders/mock-fast9" },
          { source: "Part 10: Fast X (2023) 1080p", url: "https://drive.google.com/drive/folders/mock-fast10" }
        ]
      }
    }
  });

  console.log(`Seeded complete collection: ${collection.title}`);

  // 3. Seed Separate Parts (e.g. Fast X and F9) as standalone releases
  const fastX = await db.movie.upsert({
    where: { slug: "fast-x-2023-dual-audio-web-dl-1080p" },
    update: {},
    create: {
      title: "Fast X (2023) [Dual Audio] [Hindi - English] 1080p WEB-DL",
      slug: "fast-x-2023-dual-audio-web-dl-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "Dom Toretto and his family face the most lethal opponent they have ever met: Dante Reyes.",
      longDescription: "Dante Reyes, the son of drug lord Hernan Reyes, seeks revenge against Dominic Toretto and his crew for the death of his father and the loss of his family fortune during the events of Fast Five. An explosive action-thriller starring Vin Diesel and Jason Momoa.",
      posterUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200",
      releaseDate: new Date("2023-05-19"),
      runtime: 141,
      imdbRating: 5.8,
      quality: "1080p WEB-DL",
      subtitle: "Hindi - English",
      fileSize: "2.3 GB",
      status: MovieStatus.PUBLISHED,
      featured: false,
      trending: true,
      countryId: usa.id,
      languageId: dual.id,
      genres: { connect: [{ id: action.id }, { id: thriller.id }] },
      downloadLinks: {
        create: [
          { source: "Google Drive Fast Speed", url: "https://drive.google.com/drive/folders/mock-fast10-gdrive" },
          { source: "High Speed Server Direct Link", url: "https://ssrmovies.luxe/download-fastx" }
        ]
      }
    }
  });

  console.log(`Seeded standalone movie: ${fastX.title}`);
  console.log("Fast & Furious seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
