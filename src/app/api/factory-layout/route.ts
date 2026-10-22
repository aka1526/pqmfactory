import { NextResponse } from "next/server";
import { parseLayout } from "@/factory/store";
import { readLayoutRow, writeLayoutRow } from "@/lib/factory-db";

export const dynamic = "force-dynamic";

/** The saved plant layout (SQLite), or null when nothing has been stored yet. */
export async function GET() {
  const row = readLayoutRow();
  if (!row) return NextResponse.json({ layout: null });
  try {
    return NextResponse.json({ layout: JSON.parse(row.data), updatedAt: row.updatedAt });
  } catch {
    return NextResponse.json({ layout: null });
  }
}

/** Replace the saved layout with a validated copy. */
export async function PUT(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "invalid json" }, { status: 400 });
  }
  const layout = parseLayout(body);
  if (!layout) return NextResponse.json({ error: "not a layout" }, { status: 400 });
  return writeLayoutRow(JSON.stringify(layout))
    ? NextResponse.json({ ok: true })
    : NextResponse.json({ error: "storage unavailable" }, { status: 500 });
}
