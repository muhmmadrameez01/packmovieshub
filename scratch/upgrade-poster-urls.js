const { PrismaClient } = require('@prisma/client');
const { PrismaNeon } = require('@prisma/adapter-neon');
const ws = require('ws');
const { neonConfig } = require('@neondatabase/serverless');
require('dotenv').config();

neonConfig.webSocketConstructor = ws;
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function upgradePosters() {
  console.log("Upgrading poster & backdrop URLs in database...");
  try {
    const movies = await prisma.movie.findMany();
    let updatedCount = 0;

    for (const movie of movies) {
      let newPoster = movie.posterUrl;
      let newBackdrop = movie.backdropUrl;
      let needsUpdate = false;

      if (newPoster && newPoster.includes("images.unsplash.com")) {
        const upgraded = newPoster.replace(/w=\d+/, "w=1000").replace(/q=\d+/, "q=90");
        if (upgraded !== newPoster) {
          newPoster = upgraded;
          needsUpdate = true;
        }
      }

      if (newBackdrop && newBackdrop.includes("images.unsplash.com")) {
        const upgraded = newBackdrop.replace(/w=\d+/, "w=1200").replace(/q=\d+/, "q=90");
        if (upgraded !== newBackdrop) {
          newBackdrop = upgraded;
          needsUpdate = true;
        }
      }

      if (needsUpdate) {
        await prisma.movie.update({
          where: { id: movie.id },
          data: { posterUrl: newPoster, backdropUrl: newBackdrop }
        });
        updatedCount++;
      }
    }

    console.log(`Successfully upgraded ${updatedCount} movies with HD image URLs!`);
  } catch (err) {
    console.error("Error upgrading posters:", err);
  } finally {
    await prisma.$disconnect();
  }
}

upgradePosters();
