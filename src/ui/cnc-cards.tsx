import {
  CircleAlertIcon,
  CirclePauseIcon,
  CirclePlayIcon,
  ClipboardListIcon,
  FactoryIcon,
  PackageCheckIcon,
  WarehouseIcon,
  WrenchIcon,
} from "lucide-react";
import { useMemo } from "react";
import { STATE_DOT, useAllProduction } from "@/factory/board";
import { MACHINE_KINDS, MACHINES, type MachineKind } from "@/factory/catalog";
import { clockTime, useFaults } from "@/factory/faults";
import { LINES, plantName, plantOfLine, useFactory } from "@/factory/store";
import { tr } from "@/lib/i18n";

const num = (n: number) => Math.round(n).toLocaleString("en-US");
const pct = (a: number, b: number) => (b > 0 ? `${((a / b) * 100).toFixed(1)}%` : "-");

/** Plant-wide totals of today's production, shared by the KPI cards and the factory card. */
function useTotals() {
  const rows = useAllProduction();
  return useMemo(() => {
    const t = { plan: 0, planToNow: 0, ok: 0, ng: 0, running: 0, idle: 0, off: 0, down: 0, repair: 0 };
    const byKind = {} as Record<
      MachineKind,
      { n: number; running: number; plan: number; ok: number; ng: number }
    >;
    for (const k of MACHINE_KINDS) byKind[k] = { n: 0, running: 0, plan: 0, ok: 0, ng: 0 };
    // 0 collects machines that have no line yet
    const byLine: Record<number, { n: number; running: number; plan: number; ok: number; ng: number }> = {};
    for (const { item, data } of rows) {
      t.plan += data.plan;
      t.planToNow += data.ok - data.diff; // diff = OK - plan to now
      t.ok += data.ok;
      t.ng += data.ng;
      t[data.state]++;
      const k = byKind[item.kind as MachineKind];
      k.n++;
      k.plan += data.plan;
      k.ok += data.ok;
      k.ng += data.ng;
      if (data.state === "running") k.running++;
      const l = (byLine[data.line ?? 0] ??= { n: 0, running: 0, plan: 0, ok: 0, ng: 0 });
      l.n++;
      l.plan += data.plan;
      l.ok += data.ok;
      l.ng += data.ng;
      if (data.state === "running") l.running++;
    }
    return { ...t, machines: rows.length, byKind, byLine };
  }, [rows]);
}

function Kpi({
  icon,
  tone,
  label,
  value,
  unit,
  side,
  sub,
}: {
  icon: React.ReactNode;
  tone: string;
  label: string;
  value: string;
  unit: string;
  side: React.ReactNode;
  sub: string;
}) {
  return (
    <div className="panel flex min-w-[196px] items-center gap-3 whitespace-nowrap py-2.5 pl-3 pr-4">
      <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tone}`}>{icon}</span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[11px] font-bold tracking-wide text-muted">{label}</span>
        <span className="mt-0.5 flex items-baseline gap-1.5">
          <span className="num text-[19px] font-bold tracking-[-0.02em] text-ink">{value}</span>
          <span className="text-[11px] font-semibold text-muted">{unit}</span>
          <span className="num text-[11px] font-semibold">{side}</span>
        </span>
        <span className="block text-[11px] text-faint">{sub}</span>
      </span>
    </div>
  );
}

/**
 * Top-left cards of the control room: the factory's plan, output and rejects for today,
 * one card each, summed over every CNC machine.
 */
export function CncKpi() {
  const t = useTotals();
  const shift = useFactory((s) => s.shift);
  const shiftName =
    shift === "day" ? tr("주간조", "Day shift", "กะเช้า") : tr("야간조", "Night shift", "กะค่ำ");
  const behind = t.ok - t.planToNow;
  const pieces = tr("개", "pcs", "ชิ้น");
  return (
    <div className="pointer-events-auto absolute left-4 top-[72px] z-20 flex gap-2.5">
      <Kpi
        icon={<ClipboardListIcon size={19} />}
        tone="bg-brand-soft text-brand"
        label="PLAN"
        value={num(t.plan)}
        unit={pieces}
        side={<span className="text-muted">{t.machines} MC</span>}
        sub={tr(
          `${shiftName} · 현재까지 계획 ${num(t.planToNow)}`,
          `${shiftName} · plan to now ${num(t.planToNow)}`,
          `${shiftName} · แผนถึงตอนนี้ ${num(t.planToNow)}`,
        )}
      />
      <Kpi
        icon={<PackageCheckIcon size={19} />}
        tone="bg-ok-soft text-ok"
        label="OUTPUT (OK)"
        value={num(t.ok)}
        unit={pieces}
        side={<span className="text-ok">{pct(t.ok, t.plan)}</span>}
        sub={tr(
          `계획 대비 ${behind >= 0 ? "+" : ""}${num(behind)}`,
          `${behind >= 0 ? "+" : ""}${num(behind)} vs plan to now`,
          `เทียบแผนถึงตอนนี้ ${behind >= 0 ? "+" : ""}${num(behind)}`,
        )}
      />
      <Kpi
        icon={<CircleAlertIcon size={19} />}
        tone="bg-bad-soft text-bad"
        label="NG"
        value={num(t.ng)}
        unit={pieces}
        side={<span className="text-bad">{pct(t.ng, t.ok + t.ng)}</span>}
        sub={tr("불량률 = NG ÷ (OK + NG)", "Reject rate = NG ÷ (OK + NG)", "อัตราของเสีย = NG ÷ (OK + NG)")}
      />
      <MachineKpis />
    </div>
  );
}

/**
 * The machine status cards of the control room, rendered inline in the same row as the
 * production cards: the fleet total, how many are running, how many are stopped waiting, and
 * how many are down or under repair.
 */
export function MachineKpis() {
  const t = useTotals();
  const problems = t.down + t.repair;
  // stopped = idle plus switched off (no plan)
  const stopped = t.idle + t.off;
  return (
    <>
      <Kpi
        icon={<FactoryIcon size={19} />}
        tone="bg-brand-soft text-brand"
        label="MACHINES"
        value={num(t.machines)}
        unit={tr("대", "units", "เครื่อง")}
        side={<span className="text-muted">{LINES.length} lines</span>}
        sub={tr(
          `가동 ${t.running} · 정지 ${stopped} · 고장/수리 ${problems}`,
          `${t.running} run · ${stopped} stop · ${problems} down`,
          `เดิน ${t.running} · หยุด ${stopped} · เสีย/ซ่อม ${problems}`,
        )}
      />
      <Kpi
        icon={<CirclePlayIcon size={19} />}
        tone="bg-ok-soft text-ok"
        label="RUN"
        value={num(t.running)}
        unit={tr("대", "units", "เครื่อง")}
        side={<span className="text-ok">{pct(t.running, t.machines)}</span>}
        sub={tr("전체 대비 가동률", "share of all machines", "สัดส่วนของเครื่องทั้งหมด")}
      />
      <Kpi
        icon={<CirclePauseIcon size={19} />}
        tone="bg-line-2 text-muted"
        label="STOP"
        value={num(stopped)}
        unit={tr("대", "units", "เครื่อง")}
        side={<span className="text-muted">{pct(stopped, t.machines)}</span>}
        sub={tr("정지 · 계획/담당자 없음", "stopped · no plan / no operator", "หยุด · ไม่มีแผน/ไม่มีผู้ควบคุม")}
      />
      <Kpi
        icon={<WrenchIcon size={19} />}
        tone={problems ? "bg-bad-soft text-bad" : "bg-ok-soft text-ok"}
        label="REPAIR + BREAKDOWN"
        value={num(problems)}
        unit={tr("대", "units", "เครื่อง")}
        side={<span className="text-bad">{t.down} down</span>}
        sub={tr(`수리 중 ${t.repair}대`, `${t.repair} under repair`, `กำลังซ่อม ${t.repair} เครื่อง`)}
      />
    </>
  );
}

function Tile({ label, value, total, tone }: { label: string; value: number; total: number; tone: string }) {
  return (
    <div className="min-w-0 rounded-xl border border-line-2 px-2.5 py-2">
      <div className="truncate text-[11px] text-muted">{label}</div>
      <div className="num text-[15px] font-bold text-ink">
        {num(value)} <span className="text-[11px] font-medium text-muted">/ {num(total)}</span>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-line-2">
        <div
          className={`h-full rounded-full ${tone}`}
          style={{ width: `${total ? Math.min(100, (value / total) * 100) : 0}%` }}
        />
      </div>
    </div>
  );
}

/**
 * Details card of the CNC factory. It is what the control room's details panel shows when
 * nothing else is selected.
 */
export function FactoryCard() {
  const t = useTotals();
  const shift = useFactory((s) => s.shift);
  const staff = useFactory((s) => s.staff[s.shift]);
  const open = useFaults((s) => s.open);
  const items = useFactory((s) => s.items);
  const tickets = useMemo(() => Object.values(open).sort((a, b) => b.reportedAt - a.reportedAt), [open]);
  const nameOf = useMemo(() => new Map(items.map((i) => [i.id, i.name ?? "-"])), [items]);
  const problems = t.down + t.repair;
  return (
    <div>
      <div className="flex items-start gap-3 pl-3">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
          <WarehouseIcon size={22} />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[11px] font-bold text-brand">
            {tr("생산 공장", "PRODUCTION PLANT", "โรงงานผลิต")} · CNC-01
          </div>
          <div className="truncate text-[17px] font-extrabold tracking-[-0.01em] text-ink">
            {tr("PQM 공장", "PQM Factory", "โรงงาน PQM")}
          </div>
          <div className="truncate text-[11.5px] text-muted">
            {tr(
              `설비 ${t.machines}대 · ${shift === "day" ? "주간조" : "야간조"} ${staff}명`,
              `${t.machines} machines · ${shift === "day" ? "day" : "night"} shift ${staff} people`,
              `เครื่องจักร ${t.machines} เครื่อง · ${shift === "day" ? "กะเช้า" : "กะค่ำ"} ${staff} คน`,
            )}
          </div>
        </div>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[12px]">
        <span
          className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${problems ? "bg-bad-soft text-bad" : "bg-ok-soft text-ok"}`}
        >
          {problems
            ? tr(`고장 ${problems}대`, `${problems} down`, `เครื่องเสีย ${problems}`)
            : tr("정상 가동", "Normal ops", "ดำเนินงานปกติ")}
        </span>
        <span className="num truncate text-muted">
          {tr(
            `가동 ${t.running} · 정지 ${t.idle + t.off} · 수리 중 ${t.repair}`,
            `${t.running} running · ${t.idle + t.off} stopped · ${t.repair} in repair`,
            `เดินเครื่อง ${t.running} · หยุด ${t.idle + t.off} · กำลังซ่อม ${t.repair}`,
          )}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-2">
        <Tile
          label={tr("가동 설비", "Machines running", "เครื่องที่เดินอยู่")}
          value={t.running}
          total={t.machines}
          tone="bg-ok"
        />
        <Tile label="OUTPUT / PLAN" value={t.ok} total={t.plan} tone="bg-brand" />
        <Tile
          label={tr("현재까지 달성", "Output vs plan to now", "Output เทียบแผนถึงตอนนี้")}
          value={t.ok}
          total={t.planToNow}
          tone="bg-ok"
        />
        <Tile label="NG / (OK + NG)" value={t.ng} total={t.ok + t.ng} tone="bg-bad" />
      </div>

      {[1, 2].map((plant) => {
        const lines = LINES.filter((l) => plantOfLine(l) === plant);
        const sum = lines.reduce(
          (a, l) => {
            const v = t.byLine[l];
            return v ? { n: a.n + v.n, running: a.running + v.running, ok: a.ok + v.ok, ng: a.ng + v.ng } : a;
          },
          { n: 0, running: 0, ok: 0, ng: 0 },
        );
        return (
          <div key={plant} className="mt-3">
            <div className="num flex items-center gap-2 rounded-lg bg-line-2 px-2 py-1 text-[11.5px] font-bold text-ink">
              <span className="min-w-0 flex-1 truncate">{plantName(plant)}</span>
              <span className="w-[44px] shrink-0 text-right text-muted">
                {sum.running}/{sum.n}
              </span>
              <span className="w-[52px] shrink-0 text-right text-ok">{num(sum.ok)}</span>
              <span className="w-[34px] shrink-0 text-right text-bad">{num(sum.ng)}</span>
            </div>
            <div className="divide-y divide-line-2">
              {lines.map((l) => {
                const v = t.byLine[l] ?? { n: 0, running: 0, ok: 0, ng: 0 };
                return (
                  <div key={l} className="num flex items-center gap-2 px-2 py-[5px] text-[12px]">
                    <span className="min-w-0 flex-1 truncate text-ink-2">Line {l}</span>
                    <span className="w-[44px] shrink-0 text-right text-muted">
                      {v.running}/{v.n}
                    </span>
                    <span className="w-[52px] shrink-0 text-right font-semibold text-ok">{num(v.ok)}</span>
                    <span className={`w-[34px] shrink-0 text-right ${v.ng ? "text-bad" : "text-muted"}`}>
                      {num(v.ng)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
      {t.byLine[0] && (
        <p className="num mt-1 px-2 text-[11px] text-muted">
          {tr(
            `라인 미지정 설비 ${t.byLine[0].n}대`,
            `${t.byLine[0].n} machines without a line`,
            `เครื่องที่ยังไม่กำหนด Line ${t.byLine[0].n} เครื่อง`,
          )}
        </p>
      )}

      <div className="mt-3 flex items-center justify-between text-[12px] font-bold text-ink">
        <span>{tr("설비 종류별", "By machine type", "แยกตามประเภทเครื่อง")}</span>
        <span className="num text-[11px] font-medium text-muted">
          {tr("가동 · OK · NG", "run · OK · NG", "เดิน · OK · NG")}
        </span>
      </div>
      <div className="mt-1 divide-y divide-line-2">
        {MACHINE_KINDS.map((k) => {
          const v = t.byKind[k];
          return (
            <div key={k} className="num flex items-center gap-2 py-[5px] text-[12px]">
              <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: MACHINES[k].color }} />
              <span className="min-w-0 flex-1 truncate text-ink-2">{MACHINES[k].label}</span>
              <span className="w-[44px] shrink-0 text-right text-muted">
                {v.running}/{v.n}
              </span>
              <span className="w-[52px] shrink-0 text-right font-semibold text-ok">{num(v.ok)}</span>
              <span className={`w-[34px] shrink-0 text-right ${v.ng ? "text-bad" : "text-muted"}`}>
                {num(v.ng)}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 text-[12px] font-bold text-ink">
        {tr("수리 요청", "Repair requests", "ใบแจ้งซ่อมที่เปิดอยู่")}{" "}
        <span className="num text-muted">{tickets.length}</span>
      </div>
      {tickets.length === 0 ? (
        <p className="py-2 text-[11.5px] text-muted">
          {tr("현재 고장 설비 없음", "No machine is down", "ตอนนี้ไม่มีเครื่องเสีย")}
        </p>
      ) : (
        <div className="mt-1 divide-y divide-line-2">
          {tickets.map((tk) => (
            <button
              key={tk.no}
              type="button"
              onClick={() => useFactory.getState().setInspect(tk.machineId)}
              className="flex w-full items-center gap-2 py-[5px] text-left text-[12px] hover:bg-line-2"
            >
              <i
                className={`h-2 w-2 shrink-0 rounded-full ${STATE_DOT[tk.state === "repairing" ? "repair" : "down"]}`}
              />
              <span className="num w-[54px] shrink-0 font-bold text-ink">{nameOf.get(tk.machineId)}</span>
              <span className="min-w-0 flex-1 truncate text-ink-2">{tk.symptom}</span>
              <span className="num shrink-0 text-[11px] text-muted">
                {clockTime(tk.reportedAt).slice(0, 5)}
              </span>
            </button>
          ))}
        </div>
      )}

      <a
        href="/factory"
        className="mt-3 flex h-8 items-center justify-center rounded-lg bg-line-2 text-[12px] font-semibold text-ink-2 hover:bg-brand-soft hover:text-brand"
      >
        {tr("배치 편집 열기 →", "Open layout editor →", "เปิดหน้าแก้ไขผัง →")}
      </a>
      <p className="mt-2 border-t border-line-2 pt-2 text-[10.5px] leading-snug text-muted">
        {tr(
          "생산 수치는 시뮬레이션 데이터입니다.",
          "Production figures are simulated.",
          "ตัวเลขการผลิตเป็นข้อมูลจำลอง",
        )}
      </p>
    </div>
  );
}
