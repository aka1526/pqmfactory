import { NextResponse } from "next/server";
import { erpGet } from "@/lib/erp";

export const dynamic = "force-dynamic";

/** Proxy: ERP GET /api/machines (machine master list). */
export async function GET() {
  try {
    const res = await erpGet("/api/machines");
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ error: "ERP unavailable" }, { status: 503 });
  }
}
