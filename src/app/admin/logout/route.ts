import { NextRequest, NextResponse } from "next/server";
import { ADMIN_SESSION_COOKIE } from "@/lib/admin-session";
import { verifySameOriginRequest } from "@/lib/security";
import { resolveRequestOrigin } from "@/lib/origin";

export async function POST(request: NextRequest) {
  if (!verifySameOriginRequest(request.headers)) {
    return new Response("Origin permintaan tidak diizinkan.", { status: 403 });
  }
  const response = NextResponse.redirect(new URL("/admin/login", resolveRequestOrigin(request.headers)), 303);
  response.cookies.set(ADMIN_SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  response.headers.set("Cache-Control", "no-store");
  return response;
}
