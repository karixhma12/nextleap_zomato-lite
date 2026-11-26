// Applies db/schema.sql (tables + seed) to the Neon database, then prints the rows.
import { readFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

process.loadEnvFile(".env.local");
const sql = neon(process.env.DATABASE_URL);

const statements = readFileSync("db/schema.sql", "utf8")
  .split("\n")
  .filter((line) => !line.trim().startsWith("--"))
  .join("\n")
  .split(";")
  .map((s) => s.trim())
  .filter(Boolean);

for (const statement of statements) {
  await sql.query(statement);
}

console.log("restaurants:");
console.table(await sql`SELECT * FROM restaurants`);
console.log("reviews:");
console.table(await sql`SELECT * FROM reviews ORDER BY id`);
