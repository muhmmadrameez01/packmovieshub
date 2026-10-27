require("dotenv").config();
const { PrismaMariaDb } = require("@prisma/adapter-mariadb");
const { PrismaClient } = require("@prisma/client");

async function testPoolConfig() {
  const config = {
    host: process.env.DB_HOST || "srv1536.hstgr.io",
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || "u138406199_qadeer",
    password: process.env.DB_PASSWORD || "Allah@726",
    database: process.env.DB_NAME || "u138406199_entertainment",
    connectionLimit: 5,
    connectTimeout: 10000,
    acquireTimeout: 10000,
    idleTimeout: 30000,
    minimumIdle: 0,
  };

  console.log("Testing PrismaMariaDb with pool config object...");
  const adapter = new PrismaMariaDb(config);
  const prisma = new PrismaClient({ adapter });

  const count = await prisma.movie.count();
  console.log("SUCCESS! Movie count with pool config object:", count);
  await prisma.$disconnect();
}

testPoolConfig().catch(console.error);
