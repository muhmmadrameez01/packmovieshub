require('dotenv').config();
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');
const { PrismaClient } = require('@prisma/client');

async function test() {
  const url = process.env.DATABASE_URL + '?connectionLimit=5';
  console.log("Connecting with URL:", url.replace(/:[^:@]+@/, ":****@"));
  const adapter = new PrismaMariaDb(url);
  const prisma = new PrismaClient({ adapter });
  const count = await prisma.movie.count();
  console.log("SUCCESS! Movie count:", count);
  await prisma.$disconnect();
}

test().catch(console.error);
