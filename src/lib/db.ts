import { PrismaClient } from "@prisma/client";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

function getDatabaseUrl(): string {
  if (process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) {
    const user = process.env.DB_USER;
    const pass = encodeURIComponent(process.env.DB_PASSWORD || "");
    const host = process.env.DB_HOST;
    const port = process.env.DB_PORT || 3306;
    const dbName = process.env.DB_NAME;
    return `mysql://${user}:${pass}@${host}:${port}/${dbName}?connectionLimit=5&connectTimeout=10000`;
  }

  let url = process.env.DATABASE_URL || "";
  if (url && !url.includes("connectionLimit")) {
    url += (url.includes("?") ? "&" : "?") + "connectionLimit=5&connectTimeout=10000";
  }
  return url;
}

function createPrismaClient(): PrismaClient {
  const url = getDatabaseUrl();
  const adapter = new PrismaMariaDb(url);
  return new PrismaClient({ adapter });
}

// Declare global variable to maintain a single Prisma instance across serverless warm lambdas
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

// Re-use connection pool in both development and production (serverless) environments
globalForPrisma.prisma = db;
