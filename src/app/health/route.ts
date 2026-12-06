import { NextResponse } from "next/server";
import { pingDatabase } from "@/lib/db";
import { evaluateHealth } from "@/lib/health";

export const dynamic = "force-dynamic";

export async function GET() {
  const result = await evaluateHealth(() => pingDatabase(3_000));

  return NextResponse.json(result.body, {
    status: result.httpStatus,
    headers: {
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
