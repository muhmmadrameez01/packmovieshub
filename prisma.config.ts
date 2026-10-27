import "dotenv/config";
import { defineConfig } from "prisma/config";

function getDatasourceUrl(): string {
  if (process.env.DATABASE_URL) {
    return process.env.DATABASE_URL;
  }
  if (process.env.DB_HOST && process.env.DB_USER && process.env.DB_NAME) {
    const user = process.env.DB_USER;
    const pass = encodeURIComponent(process.env.DB_PASSWORD || "");
    const host = process.env.DB_HOST;
    const port = process.env.DB_PORT || 3306;
    const dbName = process.env.DB_NAME;
    return `mysql://${user}:${pass}@${host}:${port}/${dbName}`;
  }
  return "";
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: getDatasourceUrl(),
  },
  migrations: {
    seed: "ts-node prisma/seed.ts",
  },
});
