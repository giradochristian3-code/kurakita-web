import type { PoolConfig } from "pg";

export function resolveDatabaseUrl(
  env: NodeJS.ProcessEnv = process.env,
  options: { preferNonPooling?: boolean } = {}
): string {
  const candidates = options.preferNonPooling
    ? [
        env.POSTGRES_URL_NON_POOLING,
        env.DATABASE_URL,
        env.POSTGRES_URL,
        env.POSTGRES_PRISMA_URL,
      ]
    : [
        env.DATABASE_URL,
        env.POSTGRES_URL,
        env.POSTGRES_PRISMA_URL,
        env.POSTGRES_URL_NON_POOLING,
      ];

  for (const candidate of candidates) {
    const trimmed = candidate?.trim();
    if (trimmed) return trimmed;
  }

  return "";
}

function isLocalHostname(hostname: string): boolean {
  const lower = hostname.toLowerCase();
  return lower === "localhost" || lower === "127.0.0.1" || lower === "::1";
}

export function buildPgPoolConfig(
  rawUrl: string,
  extra: Omit<PoolConfig, "connectionString" | "ssl"> = {}
): PoolConfig {
  const trimmed = rawUrl.trim();

  try {
    const parsed = new URL(trimmed);
    const sslMode = parsed.searchParams.get("sslmode")?.toLowerCase() ?? "";
    const shouldUseSsl =
      sslMode !== "disable" &&
      (sslMode.length > 0 || !isLocalHostname(parsed.hostname));

    if (shouldUseSsl) {
      // Remove sslmode/supa so pg-connection-string does not override ssl config
      // on Supabase Supavisor/Vercel Marketplace pooler certificates.
      parsed.searchParams.delete("sslmode");
      parsed.searchParams.delete("supa");
      return {
        ...extra,
        connectionString: parsed.toString(),
        ssl: { rejectUnauthorized: false },
      };
    }

    return {
      ...extra,
      connectionString: trimmed,
    };
  } catch {
    return {
      ...extra,
      connectionString: trimmed,
    };
  }
}
