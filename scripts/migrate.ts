import fs from "node:fs";
import path from "node:path";
import { Pool } from "pg";
import { buildPgPoolConfig, resolveDatabaseUrl } from "../src/lib/db-config";
import { loadLocalEnv } from "./env-loader";

async function runMigrations() {
  loadLocalEnv();

  const databaseUrl = resolveDatabaseUrl(process.env, { preferNonPooling: true });
  if (!databaseUrl) {
    console.error(
      "DATABASE_URL / POSTGRES_URL belum diisi. Salin .env.example ke .env.local lalu isi koneksi Postgres."
    );
    process.exit(1);
  }

  const migrationsDir = path.join(process.cwd(), "db", "migrations");
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith(".sql"))
    .sort();

  const pool = new Pool(buildPgPoolConfig(databaseUrl));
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
