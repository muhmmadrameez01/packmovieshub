const ws = require("ws");
const { Pool, neonConfig } = require("@neondatabase/serverless");
neonConfig.webSocketConstructor = ws;

async function testNeon() {
  const urls = [
    "postgresql://neondb_owner:npg_7oStGgC9IUxN@ep-empty-pond-aw7lz9ra-pooler.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require",
    "postgresql://neondb_owner:npg_7oStGgC9IUxN@ep-empty-pond-aw7lz9ra.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require"
  ];

  for (const url of urls) {
    console.log("Testing:", url.includes("-pooler") ? "POOLED" : "DIRECT");
    const pool = new Pool({ connectionString: url });
    try {
      const res = await pool.query('SELECT count(*) FROM "Movie"');
      console.log("SUCCESS! Movie count in Neon:", res.rows[0]);
      await pool.end();
      return;
    } catch (e) {
      console.error("Failed:", e.message);
      await pool.end().catch(() => {});
    }
  }
}

testNeon();
