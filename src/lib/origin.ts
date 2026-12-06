export function resolveRequestOrigin(headers: Headers): string {
  const host = (
    headers.get("x-forwarded-host") ||
    headers.get("host") ||
    "localhost:3000"
  )
    .split(",")[0]
    .trim();

  const forwardedProto = headers
    .get("x-forwarded-proto")
    ?.split(",")[0]
    .trim();

  const proto =
    forwardedProto ||
    (host.startsWith("localhost") || host.startsWith("127.0.0.1")
      ? "http"
      : "https");

  return `${proto}://${host}`;
}
