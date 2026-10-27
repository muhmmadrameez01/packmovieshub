import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

declare global {
  // eslint-disable-next-line no-var
  var prisma: PrismaClient | undefined;
}

let prismaClient: PrismaClient;

function getPrismaClient(): PrismaClient {
  const adapter = new PrismaMariaDb(process.env.DATABASE_URL!);
  return new PrismaClient({ adapter });
}

if (process.env.NODE_ENV === "production") {
  prismaClient = getPrismaClient();
} else {
  if (!global.prisma) {
    global.prisma = getPrismaClient();
  }
  prismaClient = global.prisma;
}

export const db = prismaClient;
