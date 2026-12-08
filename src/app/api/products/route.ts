import { NextRequest, NextResponse } from "next/server";
import { getAllowedImageHosts } from "@/lib/config";
import { createProduct, listProducts } from "@/lib/db";
import { ADMIN_SESSION_COOKIE, verifyAdminRequest } from "@/lib/admin-session";
import { verifySameOriginRequest } from "@/lib/security";
import { validateProductInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await listProducts();
    return NextResponse.json(
      { products },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Data katalog tidak dapat dimuat dari database saat ini." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }
}

export async function POST(request: NextRequest) {
  if (!verifySameOriginRequest(request.headers)) {
    return NextResponse.json(
      { error: "Origin permintaan tidak diizinkan." },
      { status: 403 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed = await request.json();
    if (!parsed || typeof parsed !== "object") {
      return NextResponse.json(
        { error: "Format permintaan harus berupa objek JSON." },
        { status: 400 }
      );
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { error: "Body JSON tidak dapat dibaca." },
      { status: 400 }
    );
  }

  const tokenCheck = verifyAdminRequest(body.admin_token, request.cookies.get(ADMIN_SESSION_COOKIE)?.value);
  if (!tokenCheck.ok) {
    return NextResponse.json(
      { error: tokenCheck.message },
      { status: tokenCheck.status }
    );
  }

  const validation = validateProductInput(body, getAllowedImageHosts());
  if (!validation.ok) {
    return NextResponse.json(
      { error: validation.message, errors: validation.errors },
      { status: 400 }
    );
  }

  try {
    const product = await createProduct(validation.data);
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Produk gagal disimpan ke database. Coba beberapa saat lagi." },
      { status: 503 }
    );
  }
}
