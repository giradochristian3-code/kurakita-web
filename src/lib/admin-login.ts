import crypto from "node:crypto";

export function verifyAdminCredentials(
  email: unknown,
  password: unknown,
  configured = { email: process.env.ADMIN_EMAIL, password: process.env.ADMIN_PASSWORD }
): boolean {
  if (!configured.email || !configured.password || typeof email !== "string" || typeof password !== "string") return false;
  if (email.length > 254 || password.length > 256) return false;
  const digest = (value: string) => crypto.createHash("sha256").update(value).digest();
  const emailMatches = crypto.timingSafeEqual(digest(email.trim().toLowerCase()), digest(configured.email.trim().toLowerCase()));
  const passwordMatches = crypto.timingSafeEqual(digest(password), digest(configured.password));
  return emailMatches && passwordMatches;
}
