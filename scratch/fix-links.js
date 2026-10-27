const ws = require("ws");
const { Pool, neonConfig } = require("@neondatabase/serverless");
const mysql = require("mysql2/promise");
neonConfig.webSocketConstructor = ws;

const PG_URL = "postgresql://neondb_owner:npg_7oStGgC9IUxN@ep-empty-pond-aw7lz9ra-pooler.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require";
const MYSQL_CONFIG = {
  host: "srv1536.hstgr.io",
  port: 3306,
  user: "u138406199_qadeer",
  password: "Allah@726",
  database: "u138406199_entertainment",
};

async function fixDownloadLinks() {
  const pgPool = new Pool({ connectionString: PG_URL });
  const mysqlConn = await mysql.createConnection(MYSQL_CONFIG);

  try {
    await mysqlConn.query("ALTER TABLE `DownloadLink` ADD COLUMN `isPack` TINYINT(1) NOT NULL DEFAULT 0;");
    console.log("Added column isPack to DownloadLink");
  } catch (e) {
    console.log("Column isPack might already exist:", e.message);
  }

  const { rows } = await pgPool.query('SELECT * FROM "DownloadLink"');
  console.log(`Fetched ${rows.length} DownloadLinks from Neon.`);

  await mysqlConn.query("DELETE FROM `DownloadLink`");

  for (const row of rows) {
    const keys = Object.keys(row).map(k => `\`${k}\``).join(", ");
    const placeholders = Object.keys(row).map(() => "?").join(", ");
    const values = Object.values(row).map(v => typeof v === "boolean" ? (v ? 1 : 0) : v);
    await mysqlConn.query(`INSERT INTO \`DownloadLink\` (${keys}) VALUES (${placeholders})`, values);
  }

  const [res] = await mysqlConn.query("SELECT count(*) as count FROM `DownloadLink`");
  console.log("SUCCESS! Total DownloadLinks in Hostinger MySQL:", res[0].count);

  await pgPool.end();
  await mysqlConn.end();
}

fixDownloadLinks().catch(console.error);
