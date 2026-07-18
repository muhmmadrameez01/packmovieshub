const { PrismaClient } = require("@prisma/client");
const { PrismaNeon } = require("@prisma/adapter-neon");
const ws = require("ws");
const dotenv = require("dotenv");

dotenv.config();

const { neonConfig } = require("@neondatabase/serverless");
neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const movie = await prisma.movie.findFirst({
    where: { title: { contains: "House of the Dragon" } },
    include: {
      genres: true,
      actors: true,
      directors: true,
    }
  });

  if (!movie) {
    console.log("Movie not found");
    return;
  }

  console.log("Movie Title:", movie.title);
  console.log("Short Description:", movie.shortDescription);
  console.log("Long Description:", movie.longDescription);
  console.log("Genres:", movie.genres.map(g => g.name));
  console.log("Actors:", movie.actors.map(a => a.name));
  console.log("Directors:", movie.directors.map(d => d.name));

  // Test match query for "fast"
  const word = "fast";
  const matchTitle = movie.title.toLowerCase().includes(word);
  const matchShort = movie.shortDescription.toLowerCase().includes(word);
  const matchLong = movie.longDescription.toLowerCase().includes(word);
  const matchGenres = movie.genres.some(g => g.name.toLowerCase().includes(word));
  const matchActors = movie.actors.some(a => a.name.toLowerCase().includes(word));
  const matchDirectors = movie.directors.some(d => d.name.toLowerCase().includes(word));

  console.log("\nMatches 'fast' in:");
  console.log("- Title:", matchTitle);
  console.log("- Short Description:", matchShort);
  console.log("- Long Description:", matchLong);
  console.log("- Genres:", matchGenres);
  console.log("- Actors:", matchActors);
  console.log("- Directors:", matchDirectors);
}

main().finally(async () => {
  await prisma.$disconnect();
});
