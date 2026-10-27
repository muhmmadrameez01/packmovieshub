require('dotenv').config();
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
const { PrismaClient } = require('@prisma/client');

async function test() {
  try {
    const adapter = new PrismaMariaDb(process.env.DATABASE_URL);
    const prisma = new PrismaClient({ adapter });
    const count = await prisma.movie.count();
    console.log("SUCCESS! Movie count with PrismaMariaDb:", count);
    const sample = await prisma.movie.findMany({ take: 2, select: { title: true, slug: true } });
    console.log("Sample movies:", sample);
    await prisma.$disconnect();
  } catch (err) {
    console.error("Adapter error:", err);
  }
}

test();
