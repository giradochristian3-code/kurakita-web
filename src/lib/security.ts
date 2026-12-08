import crypto from "node:crypto";

export const MIN_ADMIN_TOKEN_LENGTH = 32;

export type TokenCheckResult =
  | { ok: true }
  | { ok: false; status: number; message: string };

function sha256Buffer(value: string): Buffer {
  return crypto.createHash("sha256").update(value, "utf8").digest();
}

export function verifyAdminWriteToken(
  providedToken: unknown,
  configuredToken: string | undefined = process.env.ADMIN_WRITE_TOKEN
): TokenCheckResult {
  const expected = configuredToken?.trim() ?? "";
  if (expected.length < MIN_ADMIN_TOKEN_LENGTH) {
    return {
      ok: false,
      status: 503,
      message:
        "Operasi tulis pengelola dinonaktifkan karena kode akses server belum dikonfigurasi dengan benar.",
    };
  }

  if (typeof providedToken !== "string" || providedToken.trim().length === 0) {
    return {
      ok: false,
      status: 401,
      message: "Kode akses pengelola wajib diisi.",
    };
  }

  // Compare SHA-256 digests so timingSafeEqual runs on fixed 32-byte buffers.
  const expectedDigest = sha256Buffer(expected);
  const providedDigest = sha256Buffer(providedToken.trim());

  if (!crypto.timingSafeEqual(expectedDigest, providedDigest)) {
    return {
      ok: false,
      status: 403,
      message: "Kode akses pengelola tidak valid.",
    };
  }

  return { ok: true };
}

export function verifySameOriginRequest(headers: {
  get(name: string): string | null;
}): boolean {
  const expectedHost = (
    headers.get("x-forwarded-host") ||
    headers.get("host") ||
    ""
  )
    .split(",")[0]
    .trim()
    .toLowerCase();

  if (!expectedHost) {
    return false;
  }

  const origin = headers.get("origin")?.trim();
  if (origin) {
    try {
      return new URL(origin).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  const referer = headers.get("referer")?.trim();
  if (referer) {
    try {
      return new URL(referer).host.toLowerCase() === expectedHost;
    } catch {
      return false;
    }
  }

  return false;
}
