const { PrismaClient } = require("@prisma/client");
const { PrismaNeon } = require("@prisma/adapter-neon");
const ws = require("ws");
const dotenv = require("dotenv");

dotenv.config();

// Ensure websocket for Neon adapter in Node
const { neonConfig } = require("@neondatabase/serverless");
neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Checking and seeding Pack Collection category...");

  // 1. Upsert the Pack Collection category
  let category = await prisma.movieCategory.findUnique({
    where: { slug: "pack-collection" }
  });

  if (!category) {
    const seo = await prisma.seoSetting.create({
      data: {
        seoTitle: "Pack Collection Download - Pack Movies Hub",
        seoDescription: "Download the latest Pack Collection movies in full HD and 4K quality on Pack Movies Hub.",
      }
    });

    category = await prisma.movieCategory.create({
      data: {
        name: "📦 Pack Collection",
        slug: "pack-collection",
        seoSettingId: seo.id,
      }
    });
    console.log("Created Pack Collection category.");
  } else {
    console.log("Pack Collection category already exists.");
  }

  // 2. Find first 3 movies and connect them to this category
  const movies = await prisma.movie.findMany({
    take: 3,
    orderBy: { createdAt: "desc" }
  });

  if (movies.length === 0) {
    console.log("No movies found in database to link. Please add movies from admin panel first.");
    return;
  }

  for (const movie of movies) {
    await prisma.movie.update({
      where: { id: movie.id },
      data: {
        categories: {
          connect: { id: category.id }
        }
      }
    });
    console.log(`Successfully linked '${movie.title}' to Pack Collection.`);
  }

  console.log("Done! Refresh your browser page to see the changes.");
}

main()
  .catch(e => {
    console.error("Error executing script:", e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
