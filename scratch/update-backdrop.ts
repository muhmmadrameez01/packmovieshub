import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import "dotenv/config";

const db = new PrismaClient({
  adapter: new PrismaMariaDb(process.env.DATABASE_URL!),
});

async function main() {
  console.log("Updating Spider-Man and Avengers backdrop URLs...");

  // Update Spider-Man backdrop
  await db.movie.updateMany({
    where: { slug: "spider-man-into-the-spider-verse-2018-dual-audio" },
    data: {
      backdropUrl: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=1200",
    },
  });

  // Update Avengers backdrop
  await db.movie.updateMany({
    where: { slug: "avengers-endgame-2019-dual-audio-1080p" },
    data: {
      backdropUrl: "https://images.unsplash.com/photo-1635805737707-575885ab0820?q=80&w=1200",
    },
  });

  console.log("Backdrops updated successfully!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
