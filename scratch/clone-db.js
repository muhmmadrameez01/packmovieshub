const mysql = require("mysql2/promise");

async function cloneDatabase() {
  console.log("Connecting to source and destination databases...");
  const src = await mysql.createConnection("mysql://u138406199_root:Packmovieshub%40726@srv1536.hstgr.io:3306/u138406199_movies");
  const dest = await mysql.createConnection("mysql://u138406199_qadeer:Allah%40726@srv1536.hstgr.io:3306/u138406199_entertainment");

  console.log("Connected.");
  const [tablesResult] = await src.query("SHOW FULL TABLES WHERE Table_type = 'BASE TABLE'");
  const tables = tablesResult.map(r => Object.values(r)[0]);

  console.log(`Found ${tables.length} tables to clone.`);

  await dest.query("SET FOREIGN_KEY_CHECKS = 0;");

  for (const table of tables) {
    console.log(`Cloning table: ${table}...`);
    const [createTableResult] = await src.query(`SHOW CREATE TABLE \`${table}\``);
    const createSql = createTableResult[0]["Create Table"];

    await dest.query(`DROP TABLE IF EXISTS \`${table}\``);
    await dest.query(createSql);

    const [rows] = await src.query(`SELECT * FROM \`${table}\``);
    if (rows.length > 0) {
      console.log(`Inserting ${rows.length} rows into ${table}...`);
      for (const row of rows) {
        const keys = Object.keys(row).map(k => `\`${k}\``).join(", ");
        const placeholders = Object.keys(row).map(() => "?").join(", ");
        const values = Object.values(row);
        await dest.query(`INSERT INTO \`${table}\` (${keys}) VALUES (${placeholders})`, values);
      }
    }
  }

  await dest.query("SET FOREIGN_KEY_CHECKS = 1;");
  console.log("Database cloning completed successfully!");

  await src.end();
  await dest.end();
}

cloneDatabase().catch(err => {
  console.error("Clone error:", err);
  process.exit(1);
});
