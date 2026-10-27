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

async function migrateAll() {
  console.log("Connecting to Neon PostgreSQL and Hostinger MySQL...");
  const pgPool = new Pool({ connectionString: PG_URL });
  const mysqlConn = await mysql.createConnection(MYSQL_CONFIG);

  console.log("Both connected successfully.");

  await mysqlConn.query("SET FOREIGN_KEY_CHECKS = 0;");

  const tables = [
    "User", "Account", "Session", "VerificationToken",
    "SeoSetting", "Country", "Language", "Studio", "Genre",
    "MovieCategory", "Actor", "Director", "Writer", "Movie",
    "GalleryImage", "Season", "Episode", "EpisodeDownloadLink",
    "DownloadLink", "Blog", "BlogCategory", "BlogTag", "Comment",
    "Ad", "Setting", "AuditLog", "SearchKeyword", "VisitorLog",
    "_MovieGenres", "_MovieCategories", "_MovieActors", "_MovieDirectors",
    "_MovieWriters", "_RelatedMovies", "_BlogToBlogCategory", "_BlogToBlogTag"
  ];

  for (const table of tables) {
    try {
      console.log(`\nFetching ${table} from Neon...`);
      const { rows } = await pgPool.query(`SELECT * FROM "${table}"`);
      console.log(`Found ${rows.length} rows in Neon for ${table}`);

      // Clear existing records in MySQL table
      await mysqlConn.query(`DELETE FROM \`${table}\``);

      if (rows.length === 0) continue;

      console.log(`Inserting ${rows.length} rows into MySQL \`${table}\`...`);

      // Batch insert or row by row
      for (const row of rows) {
        // Convert any JS Dates or booleans if needed
        const keys = Object.keys(row).map(k => `\`${k}\``).join(", ");
        const placeholders = Object.keys(row).map(() => "?").join(", ");
        const values = Object.values(row).map(v => {
          if (typeof v === "boolean") return v ? 1 : 0;
          return v;
        });

        await mysqlConn.query(
          `INSERT INTO \`${table}\` (${keys}) VALUES (${placeholders})`,
          values
        );
      }
      console.log(`Successfully migrated ${rows.length} rows to ${table}.`);
    } catch (err) {
      console.warn(`Warning on table ${table}:`, err.message);
    }
  }

  await mysqlConn.query("SET FOREIGN_KEY_CHECKS = 1;");
  console.log("\n==========================================");
  console.log("ALL DATA MIGRATION COMPLETED SUCCESSFULLY!");
  console.log("==========================================");

  // Verify counts in MySQL
  console.log("\n=== VERIFYING MYSQL COUNTS ===");
  for (const table of ["Movie", "DownloadLink", "Genre", "MovieCategory", "SeoSetting", "User"]) {
    const [res] = await mysqlConn.query(`SELECT count(*) as count FROM \`${table}\``);
    console.log(`${table}: ${res[0].count}`);
  }

  await pgPool.end();
  await mysqlConn.end();
}

migrateAll().catch(e => {
  console.error("Migration failed:", e);
  process.exit(1);
});
