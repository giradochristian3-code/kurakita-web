import crypto from "node:crypto";
import { Pool, type QueryResultRow } from "pg";
import { buildPgPoolConfig, resolveDatabaseUrl } from "@/lib/db-config";
import type { Product, ProductWritePayload } from "@/lib/types";
import { slugifyProductName } from "@/lib/validation";

const globalForDb = globalThis as unknown as {
  kurakitaPool?: Pool;
  kurakitaPoolUrl?: string;
};

export class DatabaseConfigError extends Error {
  constructor() {
    super("DATABASE_URL / POSTGRES_URL belum dikonfigurasi.");
    this.name = "DatabaseConfigError";
  }
}

export function getDatabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  return resolveDatabaseUrl(env);
}

export function getPool(): Pool {
  const connectionString = getDatabaseUrl();
  if (!connectionString) {
    throw new DatabaseConfigError();
  }

  if (globalForDb.kurakitaPool && globalForDb.kurakitaPoolUrl === connectionString) {
    return globalForDb.kurakitaPool;
  }

  const pool = new Pool(
    buildPgPoolConfig(connectionString, {
      max: 5,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 5_000,
    })
  );

  globalForDb.kurakitaPool = pool;
  globalForDb.kurakitaPoolUrl = connectionString;
  return pool;
}

interface ProductRow extends QueryResultRow {
  id: string;
  slug: string;
  name: string;
  category: "turtle" | "equipment";
  price_rupiah: string | number;
  description: string;
  image_path: string | null;
  availability: "available" | "unavailable";
  species_name: string | null;
  scientific_name: string | null;
  size_note: string | null;
  origin_note: string | null;
  function_text: string | null;
  usage_text: string | null;
  compatibility_note: string | null;
  guide_key: string | null;
  is_demo: boolean;
  created_at: Date | string;
  updated_at: Date | string;
}

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    price_rupiah: Number(row.price_rupiah),
    description: row.description,
    image_path: row.image_path,
    availability: row.availability,
    species_name: row.species_name,
    scientific_name: row.scientific_name,
    size_note: row.size_note,
    origin_note: row.origin_note,
    function_text: row.function_text,
    usage_text: row.usage_text,
    compatibility_note: row.compatibility_note,
    guide_key: row.guide_key,
    is_demo: Boolean(row.is_demo),
    created_at:
      row.created_at instanceof Date
        ? row.created_at.toISOString()
        : String(row.created_at),
    updated_at:
      row.updated_at instanceof Date
        ? row.updated_at.toISOString()
        : String(row.updated_at),
  };
}

const PRODUCT_COLUMNS = `
  id, slug, name, category, price_rupiah, description, image_path,
  availability, species_name, scientific_name, size_note, origin_note,
  function_text, usage_text, compatibility_note, guide_key, is_demo,
  created_at, updated_at
`;

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function listProducts(): Promise<Product[]> {
  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products
     ORDER BY created_at DESC, name ASC`
  );
  return result.rows.map(mapProductRow);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const cleanSlug = slug.trim();
  if (!cleanSlug) return null;

  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `SELECT ${PRODUCT_COLUMNS}
     FROM products
     WHERE slug = $1
     LIMIT 1`,
    [cleanSlug]
  );
  return result.rows[0] ? mapProductRow(result.rows[0]) : null;
}

export async function createProduct(payload: ProductWritePayload): Promise<Product> {
  const pool = getPool();
  const baseSlug = slugifyProductName(payload.name);

  for (let attempt = 0; attempt < 6; attempt += 1) {
    const candidateSlug =
      attempt === 0
        ? baseSlug
        : `${baseSlug}-${crypto.randomBytes(3).toString("hex")}`;

    try {
      const result = await pool.query<ProductRow>(
        `INSERT INTO products (
          slug, name, category, price_rupiah, description, image_path,
          availability, species_name, scientific_name, size_note, origin_note,
          function_text, usage_text, compatibility_note, guide_key, is_demo
        ) VALUES (
          $1, $2, $3, $4, $5, $6,
          $7, $8, $9, $10, $11,
          $12, $13, $14, $15, $16
        )
        RETURNING ${PRODUCT_COLUMNS}`,
        [
          candidateSlug,
          payload.name,
          payload.category,
          payload.price_rupiah,
          payload.description,
          payload.image_path,
          payload.availability,
          payload.species_name,
          payload.scientific_name,
          payload.size_note,
          payload.origin_note,
          payload.function_text,
          payload.usage_text,
          payload.compatibility_note,
          payload.guide_key,
          payload.is_demo,
        ]
      );
      return mapProductRow(result.rows[0]);
    } catch (error: unknown) {
      const pgCode =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code)
          : "";
      if (pgCode === "23505" && attempt < 5) {
        continue;
      }
      throw error;
    }
  }

  throw new Error("Gagal membuat slug unik untuk produk.");
}

export async function updateProduct(
  id: string,
  payload: ProductWritePayload
): Promise<Product | null> {
  if (!UUID_REGEX.test(id)) {
    return null;
  }

  const pool = getPool();
  const result = await pool.query<ProductRow>(
    `UPDATE products
     SET
       name = $2,
       category = $3,
       price_rupiah = $4,
       description = $5,
       image_path = $6,
       availability = $7,
       species_name = $8,
       scientific_name = $9,
       size_note = $10,
       origin_note = $11,
       function_text = $12,
       usage_text = $13,
       compatibility_note = $14,
       guide_key = $15,
       is_demo = $16,
       updated_at = NOW()
     WHERE id = $1
     RETURNING ${PRODUCT_COLUMNS}`,
    [
      id,
      payload.name,
      payload.category,
      payload.price_rupiah,
      payload.description,
      payload.image_path,
      payload.availability,
      payload.species_name,
      payload.scientific_name,
      payload.size_note,
      payload.origin_note,
      payload.function_text,
      payload.usage_text,
      payload.compatibility_note,
      payload.guide_key,
      payload.is_demo,
    ]
  );

  return result.rows[0] ? mapProductRow(result.rows[0]) : null;
}

export async function pingDatabase(timeoutMs = 3_000): Promise<void> {
  const pool = getPool();
  let timer: NodeJS.Timeout | undefined;
  let timedOut = false;

  const clientPromise = pool.connect();

  try {
    const client = await Promise.race([
      clientPromise,
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          timedOut = true;
          reject(new Error("Database connection timeout"));
        }, timeoutMs);
      }),
    ]);

    try {
      await client.query(`SET LOCAL statement_timeout = ${Math.trunc(timeoutMs)}`);
    } catch {
      // Ignore if pooler does not support SET LOCAL outside a transaction.
    }

    try {
      await Promise.race([
        client.query("SELECT 1"),
        new Promise<never>((_, reject) => {
          if (timer) clearTimeout(timer);
          timer = setTimeout(() => {
            timedOut = true;
            reject(new Error("Database query timeout"));
          }, timeoutMs);
        }),
      ]);
    } finally {
      client.release(timedOut);
    }
  } catch (error) {
    // Release late connection if connect() resolved after timeout.
    clientPromise
      .then((lateClient) => lateClient.release(true))
      .catch(() => {});
    throw error;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
