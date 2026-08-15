const { PrismaClient } = require('@prisma/client');
const { PrismaNeon } = require('@prisma/adapter-neon');
const ws = require('ws');
const { neonConfig } = require('@neondatabase/serverless');
require('dotenv').config();

neonConfig.webSocketConstructor = ws;
const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function checkPosters() {
  try {
    const movies = await prisma.movie.findMany({
      select: { id: true, title: true, posterUrl: true, backdropUrl: true },
      take: 20
    });
    console.log("Found movies count:", movies.length);
    movies.forEach(m => {
      console.log(`- ${m.title}: ${m.posterUrl}`);
    });
  } catch (err) {
    console.error("Error fetching movies:", err.message);
  } finally {
    await prisma.$disconnect();
  }
}

checkPosters();
