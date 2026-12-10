import { NextResponse } from "next/server";
import { erpGet } from "@/lib/erp";

export const dynamic = "force-dynamic";

const key = (code: unknown) => String(code ?? "").replace(/\s+/g, "").toUpperCase();

async function json(path: string) {
  try {
    const res = await erpGet(path);
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

/**
 * Proxy: ERP GET /api/machine-status (live state per machine), with today's figures filled in from
 * /api/production/plan and /api/production/output. The ERP's own status rows carry placeholder
 * production numbers (OK always 0, NG not per day), so the daily plan and output are the source
 * of truth for plan, OK, NG, diff, job, item, operator and cycle time.
 */
export async function GET() {
  const [status, plan, output] = await Promise.all([
    json("/api/machine-status"),
    json("/api/production/plan"),
    json("/api/production/output"),
  ]);
  if (!status) return NextResponse.json({ error: "ERP unavailable" }, { status: 503 });
  if (!plan && !output) return NextResponse.json(status);

  const planBy = new Map<string, any>((plan?.items ?? []).map((r: any) => [key(r.machineCode), r]));
  const outBy = new Map<string, any>((output?.machines ?? []).map((r: any) => [key(r.machineCode), r]));
  const rows: any[] = status.machines ?? [];
  const seen = new Set(rows.map((r) => key(r.machineCode)));

  const merged = rows.map((r) => {
    const k = key(r.machineCode);
    const p = planBy.get(k);
    const o = outBy.get(k);
    const next = { ...r };
    if (p || plan) {
      next.plan = p?.plan ?? 0;
      next.jobName = p?.jobName ?? "-";
      next.itemCode = p?.itemCode ?? "-";
      next.operator = p?.operator ?? "-";
      next.cycleTime = p?.cycleTime ?? 0;
    }
    if (o || output) {
      next.ok = o?.ok ?? 0;
      next.ng = o?.ng ?? 0;
      next.diff = o?.diff ?? next.ok - (next.plan ?? 0);
    }
    // a machine with a plan today runs; only a real repair/down ticket overrides it
    if ((next.state === "idle" || next.state === "running") && next.plan > 0) next.state = "running";
    return next;
  });

  // machines that have a plan or output today but no status row
  for (const k of new Set([...planBy.keys(), ...outBy.keys()])) {
    if (seen.has(k)) continue;
    const p = planBy.get(k);
    const o = outBy.get(k);
    const ok = o?.ok ?? 0;
    merged.push({
      machineCode: (p ?? o).machineCode,
      state: (p?.plan ?? 0) > 0 ? "running" : "idle",
      operator: p?.operator ?? "-",
      jobName: p?.jobName ?? "-",
      itemCode: p?.itemCode ?? "-",
      plan: p?.plan ?? 0,
      ok,
      ng: o?.ng ?? 0,
      diff: o?.diff ?? ok - (p?.plan ?? 0),
      cycleTime: p?.cycleTime ?? 0,
      line: null,
      shift: plan?.shift ?? "day",
    });
  }

  return NextResponse.json({ ...status, machines: merged, date: plan?.date ?? output?.date });
}
