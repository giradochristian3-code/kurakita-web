import { NextRequest, NextResponse } from "next/server";
import { getAllowedImageHosts } from "@/lib/config";
import { updateProduct } from "@/lib/db";
import { ADMIN_SESSION_COOKIE, verifyAdminRequest } from "@/lib/admin-session";
import { verifySameOriginRequest } from "@/lib/security";
import { validateProductInput } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!verifySameOriginRequest(request.headers)) {
    return NextResponse.json(
      { error: "Origin permintaan tidak diizinkan." },
      { status: 403 }
    );
  }

  const { id } = await context.params;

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
    const updated = await updateProduct(id, validation.data);
    if (!updated) {
      return NextResponse.json(
        { error: "Produk tidak ditemukan." },
        { status: 404 }
      );
    }
    return NextResponse.json({ product: updated }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Perubahan produk gagal disimpan ke database." },
      { status: 503 }
    );
  }
}
