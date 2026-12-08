import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE, ADMIN_SESSION_SECONDS, createAdminSession } from "@/lib/admin-session";
import { verifySameOriginRequest } from "@/lib/security";
import { verifyAdminCredentials } from "@/lib/admin-login";
import { resolveRequestOrigin } from "@/lib/origin";

export async function POST(request: NextRequest) {
  if (!verifySameOriginRequest(request.headers)) {
    return new Response("Origin permintaan tidak diizinkan.", { status: 403 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return new Response("Formulir tidak dapat dibaca.", { status: 400 });
  }
  const secret = process.env.ADMIN_WRITE_TOKEN?.trim() ?? "";
  const configured = !!process.env.ADMIN_EMAIL && !!process.env.ADMIN_PASSWORD && secret.length >= 32;
  if (!configured || !verifyAdminCredentials(form.get("email"), form.get("password"))) {
    const status = configured ? "invalid" : "unavailable";
    const response = NextResponse.redirect(new URL(`/admin/login?status=${status}`, resolveRequestOrigin(request.headers)), 303);
    response.headers.set("Cache-Control", "no-store");
    return response;
  }
  const response = NextResponse.redirect(new URL("/admin", resolveRequestOrigin(request.headers)), 303);
  response.cookies.set(ADMIN_SESSION_COOKIE, createAdminSession(secret), {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
