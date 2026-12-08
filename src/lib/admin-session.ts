import crypto from "node:crypto";
import {
  MIN_ADMIN_TOKEN_LENGTH,
  verifyAdminWriteToken,
  type TokenCheckResult,
} from "./security";

export const ADMIN_SESSION_COOKIE = "kurakita_admin_session";
export const ADMIN_SESSION_SECONDS = 8 * 60 * 60;
const SESSION_DURATION_MS = ADMIN_SESSION_SECONDS * 1000;

function sessionSignature(payload: string, token: string): Buffer {
  const key = crypto.createHash("sha256").update(`KuraKita admin session:${token}`).digest();
  return crypto.createHmac("sha256", key).update(payload).digest();
}

export function createAdminSession(token: string, now = Date.now()): string {
  const secret = token.trim();
  if (secret.length < MIN_ADMIN_TOKEN_LENGTH) {
    throw new Error("Kode akses pengelola belum dikonfigurasi.");
  }
  const payload = `v1.${now + SESSION_DURATION_MS}`;
  return `${payload}.${sessionSignature(payload, secret).toString("hex")}`;
}

export function verifyAdminSession(
  cookieValue: string | undefined,
  configuredToken: string | undefined = process.env.ADMIN_WRITE_TOKEN,
  now = Date.now()
): boolean {
  const secret = configuredToken?.trim() ?? "";
  if (secret.length < MIN_ADMIN_TOKEN_LENGTH || !cookieValue) return false;

  const match = /^v1\.(\d{13})\.([a-f0-9]{64})$/.exec(cookieValue);
  if (!match) return false;
  const expiresAt = Number(match[1]);
  if (expiresAt <= now || expiresAt > now + SESSION_DURATION_MS) return false;

  const payload = `v1.${match[1]}`;
  const expected = sessionSignature(payload, secret);
  const received = Buffer.from(match[2], "hex");
  return crypto.timingSafeEqual(expected, received);
}

export function verifyAdminRequest(
  providedToken: unknown,
  sessionCookie: string | undefined,
  configuredToken: string | undefined = process.env.ADMIN_WRITE_TOKEN,
  now = Date.now()
): TokenCheckResult {
  if (verifyAdminSession(sessionCookie, configuredToken, now)) return { ok: true };
  return verifyAdminWriteToken(providedToken, configuredToken);
}
