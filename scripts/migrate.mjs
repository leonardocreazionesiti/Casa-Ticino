// Applica lib/schema.sql al database indicato da DATABASE_URL.
import { readFileSync } from "node:fs";
import { Pool } from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL non impostata.");
  process.exit(1);
}

const sql = readFileSync(new URL("../lib/schema.sql", import.meta.url), "utf8");
const pool = new Pool({ connectionString: url });

try {
  await pool.query(sql);
  console.log("Schema applicato correttamente.");
} catch (e) {
  console.error("Errore applicando lo schema:", e.message);
  process.exit(1);
} finally {
  await pool.end();
}
