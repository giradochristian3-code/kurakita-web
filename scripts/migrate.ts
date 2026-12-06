import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { loadLocalEnv } from "./env-loader";

async function runMigrations() {
  loadLocalEnv();

  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    console.error("DATABASE_URL belum diisi. Salin .env.example ke .env.local lalu isi DATABASE_URL.");
    process.exit(1);
  }

  const migrationsDir = path.join(process.cwd(), "db", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  const pool = new Pool({ connectionString: databaseUrl });
  try {
    for (const file of files) {
      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8");
      await pool.query(sql);
      console.log(`Migrasi selesai: ${file}`);
    }
  } finally {
    await pool.end();
  }
}

runMigrations().catch((error) => {
  console.error("Migrasi gagal:", error instanceof Error ? error.message : error);
  process.exit(1);
});
