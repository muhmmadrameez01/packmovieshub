import { PrismaClient } from "@prisma/client";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import ws from "ws";

// Set webSocketConstructor for local Node environment
neonConfig.webSocketConstructor = ws;

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

let prismaClient: PrismaClient;

if (process.env.NODE_ENV === "production") {
  const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
  prismaClient = new PrismaClient({ adapter });
} else {
  if (!global.prisma) {
    const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
    global.prisma = new PrismaClient({ adapter });
  }
  prismaClient = global.prisma;
}

export const db = prismaClient;
