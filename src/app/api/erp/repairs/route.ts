import { NextResponse } from "next/server";
import { erpGet } from "@/lib/erp";

export const dynamic = "force-dynamic";

/** Proxy: ERP GET /api/repairs?status=open (open repair tickets). */
export async function GET(request: Request) {
  const status = new URL(request.url).searchParams.get("status");
  try {
    const res = await erpGet(`/api/repairs${status ? `?status=${encodeURIComponent(status)}` : ""}`);
    return NextResponse.json(await res.json(), { status: res.status });
  } catch {
    return NextResponse.json({ error: "ERP unavailable" }, { status: 503 });
  }
}
