require('dotenv').config();
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
const { PrismaClient } = require('@prisma/client');

async function test() {
  const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
  const prisma = new PrismaClient({ adapter });
  const movies = await prisma.movie.findMany({
    take: 5,
    orderBy: { publishDate: 'desc' },
    select: { title: true, status: true, publishDate: true }
  });
  console.log("Top 5 page 1 movies:", movies);
  await prisma.$disconnect();
}

test();
