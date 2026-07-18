import { PrismaClient, ContentType, MovieStatus } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

const db = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
});

async function main() {
  console.log("Seeding full list of 10 movies...");

  // 1. Create or Find Genres
  const action = await db.genre.upsert({ where: { slug: "action" }, update: {}, create: { name: "Action", slug: "action" } });
  const scifi = await db.genre.upsert({ where: { slug: "sci-fi" }, update: {}, create: { name: "Sci-Fi", slug: "sci-fi" } });
  const thriller = await db.genre.upsert({ where: { slug: "thriller" }, update: {}, create: { name: "Thriller", slug: "thriller" } });
  const comedy = await db.genre.upsert({ where: { slug: "comedy" }, update: {}, create: { name: "Comedy", slug: "comedy" } });
  const drama = await db.genre.upsert({ where: { slug: "drama" }, update: {}, create: { name: "Drama", slug: "drama" } });
  const horror = await db.genre.upsert({ where: { slug: "horror" }, update: {}, create: { name: "Horror", slug: "horror" } });

  // 2. Find or Create Countries & Languages
  const india = await db.country.upsert({ where: { slug: "india" }, update: {}, create: { name: "India", slug: "india" } });
  const usa = await db.country.upsert({ where: { slug: "united-states" }, update: {}, create: { name: "United States", slug: "united-states" } });

  const hindi = await db.language.upsert({ where: { slug: "hindi" }, update: {}, create: { name: "Hindi", slug: "hindi" } });
  const english = await db.language.upsert({ where: { slug: "english" }, update: {}, create: { name: "English", slug: "english" } });
  const dual = await db.language.upsert({ where: { slug: "hindi-english-dual" }, update: {}, create: { name: "Hindi - English (Dual Audio)", slug: "hindi-english-dual" } });

  // 3. Find or Create Studios
  const marvel = await db.studio.upsert({ where: { slug: "marvel-studios" }, update: {}, create: { name: "Marvel Studios", slug: "marvel-studios" } });
  const redchillies = await db.studio.upsert({ where: { slug: "red-chillies-entertainment" }, update: {}, create: { name: "Red Chillies Entertainment", slug: "red-chillies-entertainment" } });

  const moviesToSeed = [
    {
      title: "Deadpool & Wolverine (2024) [Dual Audio] [Hindi - English] 1080p WEB-DL",
      slug: "deadpool-and-wolverine-2024-dual-audio-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "Wade Wilson joins forces with Wolverine to save his universe from destruction.",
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
        { source: "Google Drive High Speed", url: "https://drive.google.com/drive/folders/mock-deadpool" },
        { source: "Direct Mirror Link 1080p", url: "https://ssrmovies.luxe/download-deadpool" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400"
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
      featured: true,
      trending: true,
      countryId: india.id,
      languageId: hindi.id,
      genres: [comedy.id, horror.id],
      downloads: [
        { source: "GDrive Mirror Link", url: "https://drive.google.com/drive/folders/mock-stree2" }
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
      featured: true,
      trending: true,
      countryId: india.id,
      languageId: hindi.id,
      studioId: redchillies.id,
      genres: [action.id, thriller.id, drama.id],
      downloads: [
        { source: "Google Drive High Speed", url: "https://drive.google.com/drive/folders/mock-jawan" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=400"
      ]
    },
    {
      title: "Animal (2023) Hindi Org WEB-DL 1080p",
      slug: "animal-2023-hindi-web-dl-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "A father-son drama filled with extreme actions, exploring the depths of obsessive love and vengeance.",
      longDescription: "A son undergoes a transformation from a mild-mannered boy to a violent gangster out of his deep-seated desire to seek his father's validation and love, setting off on a collision course with a formidable rival.",
      posterUrl: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=Dydmpfo68DA",
      releaseDate: new Date("2023-12-01"),
      runtime: 201,
      imdbRating: 6.8,
      quality: "1080p WEB-DL",
      subtitle: "Hindi",
      fileSize: "2.5 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: india.id,
      languageId: hindi.id,
      genres: [action.id, thriller.id, drama.id],
      downloads: [
        { source: "High Speed Server Link", url: "https://ssrmovies.luxe/download-animal" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1618336753974-aae8e04506aa?q=80&w=400"
      ]
    },
    {
      title: "Leo (2023) [Dual Audio] [Hindi - Tamil] 1080p WEB-DL",
      slug: "leo-2023-dual-audio-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "An action-thriller following a mild-mannered cafe owner who becomes a target of local drug lords who mistake him for a former gang member.",
      longDescription: "Parthiban is a mild-mannered cafe owner in Shimla who becomes a local hero after saving his family. However, drug lords trace him down, claiming he is Leo Das, the long-lost son of an influential gang leader.",
      posterUrl: "https://images.unsplash.com/photo-1533928298208-27ff66555d8d?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1533928298208-27ff66555d8d?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=Po3jVh4fcxg",
      releaseDate: new Date("2023-10-19"),
      runtime: 164,
      imdbRating: 7.2,
      quality: "1080p WEB-DL",
      subtitle: "Hindi - Tamil",
      fileSize: "2.2 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: india.id,
      languageId: dual.id,
      genres: [action.id, thriller.id],
      downloads: [
        { source: "GDrive High Speed Link", url: "https://drive.google.com/drive/folders/mock-leo" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1533928298208-27ff66555d8d?q=80&w=400"
      ]
    },
    {
      title: "Salaar: Part 1 - Ceasefire (2023) Hindi Dubbed 1080p WEB-DL",
      slug: "salaar-part-1-ceasefire-2023-hindi-web-dl",
      contentType: ContentType.MOVIE,
      shortDescription: "A gang leader makes a promise to a dying friend and takes on other criminal gangs in a dystopian empire.",
      longDescription: "A tale of two friends, Deva and Vardha, who become bitter rivals amidst the power struggle in Khansaar, a dystopian city-state ruled by ruthless tribal clans.",
      posterUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=H7Z7Q_1Jt6M",
      releaseDate: new Date("2023-12-22"),
      runtime: 175,
      imdbRating: 6.5,
      quality: "1080p WEB-DL",
      subtitle: "Hindi",
      fileSize: "2.3 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: india.id,
      languageId: hindi.id,
      genres: [action.id, thriller.id, drama.id],
      downloads: [
        { source: "Mega Fast server", url: "https://mega.nz/folder/mock-salaar" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=400"
      ]
    },
    {
      title: "Pathaan (2023) Hindi Org 1080p WEB-DL x264",
      slug: "pathaan-2023-hindi-web-dl-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "An exiled RAW agent must prevent a deadly virus attack on India coordinated by a rogue outfit.",
      longDescription: "Pathaan, an exiled RAW agent, goes head-to-head with Jim, a former RAW agent who turned rogue after being betrayed. Jim plans to release a deadly mutated virus across India, and Pathaan must stop him.",
      posterUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=vqu4z34wENw",
      releaseDate: new Date("2023-01-25"),
      runtime: 146,
      imdbRating: 5.9,
      quality: "1080p WEB-DL",
      subtitle: "Hindi",
      fileSize: "2.0 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: india.id,
      languageId: hindi.id,
      studioId: redchillies.id,
      genres: [action.id, thriller.id],
      downloads: [
        { source: "Direct Fast Download", url: "https://ssrmovies.luxe/download-pathaan" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?q=80&w=400"
      ]
    },
    {
      title: "Spider-Man: Into the Spider-Verse (2018) [Dual Audio] [Hindi - English] 1080p BluRay",
      slug: "spider-man-into-the-spider-verse-2018-dual-audio",
      contentType: ContentType.MOVIE,
      shortDescription: "Teen Miles Morales becomes the Spider-Man of his universe, and must join with five spider-powered individuals from other dimensions.",
      longDescription: "Miles Morales, a Brooklyn teen, is bitten by a radioactive spider and gains superpowers. After witnessing the death of Peter Parker, he must team up with other Spider-heroes from different dimensions to stop a threat to reality.",
      posterUrl: "https://images.unsplash.com/photo-1608889175123-8ec330b86f84?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1608889175123-8ec330b86f84?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=g4Hbz2jLxLk",
      releaseDate: new Date("2018-12-14"),
      runtime: 117,
      imdbRating: 8.4,
      quality: "1080p BluRay",
      subtitle: "Hindi - English",
      fileSize: "1.6 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: usa.id,
      languageId: dual.id,
      genres: [action.id, scifi.id, comedy.id],
      downloads: [
        { source: "GDrive High Speed Link", url: "https://drive.google.com/drive/folders/mock-spiderman" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1608889175123-8ec330b86f84?q=80&w=400"
      ]
    },
    {
      title: "Avengers: Endgame (2019) [Dual Audio] [Hindi - English] 1080p BluRay",
      slug: "avengers-endgame-2019-dual-audio-1080p",
      contentType: ContentType.MOVIE,
      shortDescription: "The remaining Avengers assemble once more in order to reverse Thanos' actions and restore balance to the universe.",
      longDescription: "After the devastating events of Avengers: Infinity War, the universe is in ruins. With the help of remaining allies, the Avengers assemble once more in order to reverse Thanos' actions and restore balance to the universe by traversing back through time.",
      posterUrl: "https://images.unsplash.com/photo-1608889175250-c3b0c1667d3a?q=80&w=400",
      backdropUrl: "https://images.unsplash.com/photo-1608889175250-c3b0c1667d3a?q=80&w=1200",
      trailerUrl: "https://www.youtube.com/watch?v=TcMBFSGVi1c",
      releaseDate: new Date("2019-04-26"),
      runtime: 181,
      imdbRating: 8.4,
      quality: "1080p BluRay",
      subtitle: "Hindi - English",
      fileSize: "2.9 GB",
      status: MovieStatus.PUBLISHED,
      featured: true,
      trending: true,
      countryId: usa.id,
      languageId: dual.id,
      studioId: marvel.id,
      genres: [action.id, scifi.id, drama.id],
      downloads: [
        { source: "GDrive Multi Mirror", url: "https://drive.google.com/drive/folders/mock-endgame" }
      ],
      screenshots: [
        "https://images.unsplash.com/photo-1608889175250-c3b0c1667d3a?q=80&w=400"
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
      // Update existing to make sure featured/trending is true to fill lists
      await db.movie.update({
        where: { slug: m.slug },
        data: {
          featured: m.featured,
          trending: m.trending,
        }
      });
      console.log(`Updated existing: ${m.title}`);
    }
  }

  console.log("Full seeding completed successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
