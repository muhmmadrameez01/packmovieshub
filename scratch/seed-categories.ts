import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

const db = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
});

async function main() {
  console.log("Seeding dynamic movie categories...");

  const categories = [
    { name: "🎬 Hollywood Movies", slug: "hollywood-movies" },
    { name: "🎥 Bollywood Movies", slug: "bollywood-movies" },
    { name: "🔊 Dual Audio Movies", slug: "dual-audio-movies" },
    { name: "📺 Web Series", slug: "web-series" },
    { name: "🏮 Anime Portal", slug: "anime-portal" },
  ];

  for (const cat of categories) {
    const created = await db.movieCategory.upsert({
      where: { slug: cat.slug },
      update: {},
      create: {
        name: cat.name,
        slug: cat.slug,
      },
    });
    console.log(`Seeded category: ${created.name}`);
  }

  // Connect existing seeded movies to categories to show them!
  const movies = await db.movie.findMany();
  for (const m of movies) {
    // Determine category based on title or lang
    const mCats: string[] = [];
    if (m.title.toLowerCase().includes("dual audio") || m.slug.toLowerCase().includes("dual-audio")) {
      mCats.push("dual-audio-movies");
    }
    if (m.title.toLowerCase().includes("hindi") && !m.title.toLowerCase().includes("english")) {
      mCats.push("bollywood-movies");
    }
    if (m.countryId && m.title.toLowerCase().includes("deadpool")) {
      mCats.push("hollywood-movies");
    }

    if (mCats.length > 0) {
      await db.movie.update({
        where: { id: m.id },
        data: {
          categories: {
            connect: mCats.map((slug) => ({ slug })),
          },
        },
      });
      console.log(`Linked movie '${m.title}' to categories: ${mCats.join(", ")}`);
    }
  }

  console.log("Dynamic movie categories seed complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
