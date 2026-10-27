const ws = require("ws");
const { Pool, neonConfig } = require("@neondatabase/serverless");
neonConfig.webSocketConstructor = ws;

async function checkAll() {
  const url = "postgresql://neondb_owner:npg_7oStGgC9IUxN@ep-empty-pond-aw7lz9ra-pooler.c-12.us-east-1.aws.neon.tech/neondb?sslmode=require";
  const pool = new Pool({ connectionString: url });
  
  const tables = [
    "User", "Account", "Session", "VerificationToken",
    "Movie", "GalleryImage", "Season", "Episode", "EpisodeDownloadLink",
    "DownloadLink", "Genre", "Actor", "Director", "Writer",
    "Studio", "Country", "Language", "Blog", "BlogCategory", "BlogTag",
    "Comment", "SeoSetting", "Ad", "Setting", "AuditLog", "SearchKeyword",
    "VisitorLog", "MovieCategory",
    "_MovieGenres", "_MovieActors", "_MovieDirectors", "_MovieWriters",
    "_MovieCategories", "_RelatedMovies", "_BlogToBlogCategory", "_BlogToBlogTag"
  ];

  console.log("=== NEON TABLE COUNTS ===");
  for (const t of tables) {
    try {
      const res = await pool.query(`SELECT count(*) FROM "${t}"`);
      if (parseInt(res.rows[0].count) > 0) {
        console.log(`${t}: ${res.rows[0].count}`);
      }
    } catch (e) {
      // table might not exist
    }
  }

  await pool.end();
}

checkAll();
