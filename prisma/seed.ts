import { PrismaClient, Role } from "@prisma/client";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import bcrypt from "bcryptjs";
import * as dotenv from "dotenv";

dotenv.config();

// Set webSocketConstructor for local Node environment
neonConfig.webSocketConstructor = ws;

async function main() {
  console.log("Seeding started...");

  const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  try {
    // 1. Create Default Super Admin
    const adminEmail = "admin@packmovieshub.com";
    const existingAdmin = await prisma.user.findUnique({
      where: { email: adminEmail },
    });

    if (!existingAdmin) {
      const hashedPassword = await bcrypt.hash("AdminPassword123", 12);
      await prisma.user.create({
        data: {
          name: "System Admin",
          email: adminEmail,
          password: hashedPassword,
          role: Role.SUPER_ADMIN,
        },
      });
      console.log("Super Admin user created (admin@packmovieshub.com / AdminPassword123)");
    } else {
      console.log("Super Admin already exists");
    }

    // 2. Seed Genres
    const genres = [
      { name: "Action", slug: "action" },
      { name: "Comedy", slug: "comedy" },
      { name: "Drama", slug: "drama" },
      { name: "Sci-Fi", slug: "sci-fi" },
      { name: "Thriller", slug: "thriller" },
      { name: "Horror", slug: "horror" },
      { name: "Romance", slug: "romance" },
      { name: "Anime", slug: "anime" },
      { name: "Adventure", slug: "adventure" },
      { name: "Fantasy", slug: "fantasy" },
      { name: "Mystery", slug: "mystery" },
    ];

    for (const genre of genres) {
      // Create SeoSetting first
      const existing = await prisma.genre.findUnique({ where: { slug: genre.slug } });
      if (!existing) {
        const seo = await prisma.seoSetting.create({
          data: {
            seoTitle: `${genre.name} Movies - Pack Movies Hub`,
            seoDescription: `Watch and download the best ${genre.name} movies in full HD and 4K quality on Pack Movies Hub.`,
            keywords: `${genre.name}, movies, download, watch online`,
          },
        });
        await prisma.genre.create({
          data: {
            name: genre.name,
            slug: genre.slug,
            seoSettingId: seo.id,
          },
        });
      }
    }
    console.log("Genres seeded");

    // 3. Seed Countries
    const countries = [
      { name: "United States", slug: "united-states" },
      { name: "United Kingdom", slug: "united-kingdom" },
      { name: "Japan", slug: "japan" },
      { name: "South Korea", slug: "south-korea" },
      { name: "India", slug: "india" },
      { name: "France", slug: "france" },
    ];

    for (const country of countries) {
      const existing = await prisma.country.findUnique({ where: { slug: country.slug } });
      if (!existing) {
        const seo = await prisma.seoSetting.create({
          data: {
            seoTitle: `Movies from ${country.name} - Pack Movies Hub`,
            seoDescription: `Download movies from ${country.name} in top HD resolutions on Pack Movies Hub.`,
          },
        });
        await prisma.country.create({
          data: {
            name: country.name,
            slug: country.slug,
            seoSettingId: seo.id,
          },
        });
      }
    }
    console.log("Countries seeded");

    // 4. Seed Languages
    const languages = [
      { name: "English", slug: "english" },
      { name: "Japanese", slug: "japanese" },
      { name: "Korean", slug: "korean" },
      { name: "Hindi", slug: "hindi" },
      { name: "Spanish", slug: "spanish" },
    ];

    for (const lang of languages) {
      const existing = await prisma.language.findUnique({ where: { slug: lang.slug } });
      if (!existing) {
        const seo = await prisma.seoSetting.create({
          data: {
            seoTitle: `${lang.name} Movies & Subtitles - Pack Movies Hub`,
            seoDescription: `Download movies dubbed or subtitled in ${lang.name} language on Pack Movies Hub.`,
          },
        });
        await prisma.language.create({
          data: {
            name: lang.name,
            slug: lang.slug,
            seoSettingId: seo.id,
          },
        });
      }
    }
    console.log("Languages seeded");

    // 5. Seed Default Settings
    const defaultSettings = [
      { key: "site_name", value: "Pack Movies Hub" },
      { key: "site_logo", value: "/logo.png" },
      { key: "site_favicon", value: "/favicon.ico" },
      { key: "maintenance_mode", value: "false" },
      { key: "analytics_id", value: "UA-PACKMOVIESHUB-X" },
    ];

    for (const setting of defaultSettings) {
      await prisma.setting.upsert({
        where: { key: setting.key },
        update: {},
        create: setting,
      });
    }
    console.log("Default settings seeded");

    // 6. Seed Movie Categories
    const categories = [
      { name: "🎬 Hollywood Movies", slug: "hollywood-movies" },
      { name: "🎥 Bollywood Movies", slug: "bollywood-movies" },
      { name: "🔊 Dual Audio Movies", slug: "dual-audio-movies" },
      { name: "📺 Web Series", slug: "web-series" },
      { name: "🏮 Anime Portal", slug: "anime-portal" },
      { name: "📦 Pack Collection", slug: "pack-collection" },
    ];

    const categoryMap: Record<string, any> = {};
    for (const cat of categories) {
      let existing = await prisma.movieCategory.findUnique({ where: { slug: cat.slug } });
      if (!existing) {
        const seo = await prisma.seoSetting.create({
          data: {
            seoTitle: `${cat.name} Download - Pack Movies Hub`,
            seoDescription: `Download the latest ${cat.name} in full HD and 4K quality on Pack Movies Hub.`,
          },
        });
        existing = await prisma.movieCategory.create({
          data: {
            name: cat.name,
            slug: cat.slug,
            seoSettingId: seo.id,
          },
        });
      }
      categoryMap[cat.slug] = existing;
    }
    console.log("Categories seeded");

    // 7. Seed Mock Movies
    const actionGenre = await prisma.genre.findUnique({ where: { slug: "action" } });
    const scifiGenre = await prisma.genre.findUnique({ where: { slug: "sci-fi" } });
    const dramaGenre = await prisma.genre.findUnique({ where: { slug: "drama" } });
    const thrillerGenre = await prisma.genre.findUnique({ where: { slug: "thriller" } });
    const animeGenre = await prisma.genre.findUnique({ where: { slug: "anime" } });

    const englishLang = await prisma.language.findUnique({ where: { slug: "english" } });
    const japaneseLang = await prisma.language.findUnique({ where: { slug: "japanese" } });

    const mockMovies = [
      {
        title: "Dune: Part Two",
        slug: "dune-part-two",
        shortDescription: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family.",
        longDescription: "Paul Atreides, now united with Chani and the Fremen, seeks revenge against the conspirators who destroyed his family. Facing a choice between the love of his life and the fate of the universe, he endeavors to prevent a terrible future only he can foresee.",
        posterUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=400",
        backdropUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=1200",
        imdbRating: 8.6,
        quality: "4K UHD",
        featured: true,
        trending: true,
        recommended: true,
        contentType: "MOVIE" as any,
        releaseDate: new Date("2024-03-01"),
        runtime: 166,
        categorySlugs: ["hollywood-movies"],
        genreIds: [actionGenre?.id, scifiGenre?.id].filter(Boolean) as string[],
        languageId: englishLang?.id,
        downloadLinks: [
          { source: "Google Drive", url: "https://drive.google.com", quality: "4K UHD" },
          { source: "Direct Server Link", url: "https://movies-server.com", quality: "1080p FHD" },
        ],
      },
      {
        title: "Oppenheimer",
        slug: "oppenheimer",
        shortDescription: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb.",
        longDescription: "The story of American scientist J. Robert Oppenheimer and his role in the development of the atomic bomb. A cinematic masterpiece detailing the Manhattan Project and the political aftermath.",
        posterUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=400",
        backdropUrl: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?q=80&w=1200",
        imdbRating: 8.9,
        quality: "1080p FHD",
        featured: false,
        trending: true,
        recommended: true,
        contentType: "MOVIE" as any,
        releaseDate: new Date("2023-07-21"),
        runtime: 180,
        categorySlugs: ["hollywood-movies"],
        genreIds: [dramaGenre?.id, thrillerGenre?.id].filter(Boolean) as string[],
        languageId: englishLang?.id,
        downloadLinks: [
          { source: "Google Drive", url: "https://drive.google.com", quality: "1080p FHD" },
        ],
      },
      {
        title: "Demon Slayer: Hashira Training Arc",
        slug: "demon-slayer",
        shortDescription: "Tanjirou goes to see the Stone Hashira, Himejima, who intends to prepare him for the upcoming battles.",
        longDescription: "Tanjirou goes to see the Stone Hashira, Himejima, who intends to prepare him for the upcoming battles. The training to become a Hashira—a high-ranking member of the Demon Slayer Corps—is intense and demanding.",
        posterUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=400",
        backdropUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?q=80&w=1200",
        imdbRating: 8.4,
        quality: "1080p FHD",
        featured: true,
        trending: false,
        recommended: false,
        editorsChoice: true,
        contentType: "ANIME" as any,
        releaseDate: new Date("2024-05-12"),
        runtime: 24,
        categorySlugs: ["anime-portal"],
        genreIds: [animeGenre?.id, actionGenre?.id].filter(Boolean) as string[],
        languageId: japaneseLang?.id,
        downloadLinks: [
          { source: "Direct Server Link", url: "https://movies-server.com", quality: "1080p FHD" },
        ],
      },
    ];

    for (const item of mockMovies) {
      const existing = await prisma.movie.findUnique({ where: { slug: item.slug } });
      if (!existing) {
        const seo = await prisma.seoSetting.create({
          data: {
            seoTitle: `${item.title} Download - Pack Movies Hub`,
            seoDescription: item.shortDescription,
          },
        });

        const { categorySlugs, genreIds, downloadLinks, ...movieData } = item;

        await prisma.movie.create({
          data: {
            ...movieData,
            status: "PUBLISHED",
            seoSettingId: seo.id,
            genres: {
              connect: genreIds.map(id => ({ id })),
            },
            categories: {
              connect: categorySlugs.map(slug => ({ id: categoryMap[slug]?.id })).filter(c => !!c.id),
            },
            downloadLinks: {
              create: downloadLinks,
            },
          },
        });
      }
    }
    console.log("Mock movies seeded successfully in PostgreSQL");

    console.log("Seeding successfully completed!");
  } catch (error) {
    console.error("Seeding error:", error);
    throw error;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
