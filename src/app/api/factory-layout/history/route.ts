import { NextResponse } from "next/server";
import { listHistoryRows, readHistoryRow } from "@/lib/factory-db";

export const dynamic = "force-dynamic";

/** GET /api/factory-layout/history         → { items: [{ id, savedAt, bytes }] } (newest first)
 *  GET /api/factory-layout/history?id=123  → { id, savedAt, layout } (one stored snapshot) */
export async function GET(request: Request) {
  const id = new URL(request.url).searchParams.get("id");
  if (id === null) {
    return NextResponse.json({ items: listHistoryRows(50) });
  }
  const n = Number(id);
  if (!Number.isInteger(n) || n <= 0) {
    return NextResponse.json({ error: "bad id" }, { status: 400 });
  }
  const row = readHistoryRow(n);
  if (!row) return NextResponse.json({ error: "not found" }, { status: 404 });
  try {
    return NextResponse.json({ id: n, savedAt: row.savedAt, layout: JSON.parse(row.data) });
  } catch {
    return NextResponse.json({ error: "corrupt snapshot" }, { status: 500 });
  }
}
