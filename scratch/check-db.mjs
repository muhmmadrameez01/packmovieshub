import { PrismaClient } from "@prisma/client";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";
import dotenv from "dotenv";

dotenv.config();
neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const moviesCount = await prisma.movie.count();
  const movies = await prisma.movie.findMany({ select: { id: true, title: true, status: true, publishDate: true } });
  console.log("=== DB STATS ===");
  console.log("Total Movies:", moviesCount);
  console.log("Movies List:", movies);
}

main().finally(() => prisma.$disconnect());
