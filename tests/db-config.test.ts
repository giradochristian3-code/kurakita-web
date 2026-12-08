import test from "node:test";
import assert from "node:assert/strict";
import { buildPgPoolConfig, resolveDatabaseUrl } from "../src/lib/db-config";

test("resolveDatabaseUrl supports Supabase Vercel Marketplace POSTGRES_URL variables", () => {
  const runtimeUrl = resolveDatabaseUrl({
    POSTGRES_URL: "postgres://postgres.ref:pass@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require",
    POSTGRES_URL_NON_POOLING: "postgres://postgres.ref:pass@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require",
  } as unknown as NodeJS.ProcessEnv);

  assert.match(runtimeUrl, /:6543\//);

  const migrationUrl = resolveDatabaseUrl(
    {
      POSTGRES_URL: "postgres://postgres.ref:pass@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require",
      POSTGRES_URL_NON_POOLING: "postgres://postgres.ref:pass@aws-0-ap-southeast-1.pooler.supabase.com:5432/postgres?sslmode=require",
    } as unknown as NodeJS.ProcessEnv,
    { preferNonPooling: true }
  );

  assert.match(migrationUrl, /:5432\//);
});

test("buildPgPoolConfig configures SSL for Supabase pooler and leaves localhost plain", () => {
  const supabaseCfg = buildPgPoolConfig(
    "postgres://postgres.ref:pass@aws-0-ap-southeast-1.pooler.supabase.com:6543/postgres?sslmode=require&supa=base-pooler.x"
  );
  assert.deepEqual(supabaseCfg.ssl, { rejectUnauthorized: false });
  assert.equal(supabaseCfg.connectionString?.includes("sslmode="), false);
  assert.equal(supabaseCfg.connectionString?.includes("supa="), false);

  const localCfg = buildPgPoolConfig("postgres://postgres:postgres@localhost:5432/kurakita");
  assert.equal(localCfg.ssl, undefined);
});
