import { ChevronDownIcon, ChevronUpIcon, WrenchIcon } from "lucide-react";
import { Fragment, useMemo, useState } from "react";
import { ErpName, STATE_DOT, STATE_LABEL, useAllProduction } from "@/factory/board";
import { MACHINES, type MachineKind } from "@/factory/catalog";
import { codeKey, erpTicketAsTicket, useErp } from "@/factory/erp";
import { clockTime, useFaults } from "@/factory/faults";
import { LINES, plantName, plantOfLine, useFactory, type FactoryItem } from "@/factory/store";
import { tr } from "@/lib/i18n";

const num = (n: number) => n.toLocaleString("en-US");

type Tab = "all" | "problem" | "repair";

/**
 * CNC monitoring panel of the control room (bottom right): live state and output of every machine
 * in the factory, the ones that need attention, and the repair requests.
 */
export function CncMonitor({ onPick: pick }: { onPick: (item: FactoryItem) => void }) {
  const [tab, setTab] = useState<Tab>("all");
  const [collapsed, setCollapsed] = useState(false);
  /** 0 shows every line; 1-6 shows that line only. */
  const [line, setLine] = useState(0);
  const rows = useAllProduction();
  const open = useFaults((s) => s.open);
  const closed = useFaults((s) => s.closed);
  const inspectId = useFactory((s) => s.inspectId);
  const items = useFactory((s) => s.items);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const counts = useMemo(() => {
    const c = { running: 0, idle: 0, off: 0, down: 0, repair: 0, ok: 0, ng: 0, plan: 0 };
    for (const r of rows) {
      c[r.data.state]++;
      c.ok += r.data.ok;
      c.ng += r.data.ng;
      c.plan += r.data.plan;
    }
    return c;
  }, [rows]);
  const list = useMemo(() => {
    // by line first (machines without a line go last), then by machine code
    const sorted = [...rows]
      .filter((r) => line === 0 || r.data.line === line)
      .sort(
        (a, b) =>
          (a.data.line ?? 99) - (b.data.line ?? 99) ||
          a.data.machineCode.localeCompare(b.data.machineCode, "en", { numeric: true }),
      );
    if (tab !== "problem") return sorted;
    // broken first, then being repaired, then running machines that are furthest behind plan
    const rank = { down: 0, repair: 1, running: 2, idle: 3, off: 4 } as const;
    return sorted
      .filter((r) => r.data.state === "down" || r.data.state === "repair" || r.data.diff < -5)
      .sort((a, b) => rank[a.data.state] - rank[b.data.state] || a.data.diff - b.data.diff);
  }, [rows, tab, line]);
  // how many machines each line has, for the filter buttons
  const perLine = useMemo(() => {
    const c: Record<number, number> = {};
    for (const r of rows) if (r.data.line) c[r.data.line] = (c[r.data.line] ?? 0) + 1;
    return c;
  }, [rows]);
  const tickets = useMemo(() => {
    const erpTickets = useErp.getState().tickets;
    const byCode = new Map(items.map((i) => [codeKey(i.name ?? ""), i] as const));
    // ERP tickets first (layout machines only), then simulated ones for machines without an ERP ticket
    const erp = Object.values(erpTickets)
      .sort((a, b) => Date.parse(b.reportedAt) - Date.parse(a.reportedAt))
      .flatMap((t) => {
        const it = byCode.get(codeKey(t.machineCode));
        return it ? [erpTicketAsTicket(t, it.id)] : [];
      });
    const sim = Object.values(open)
      .filter((t) => {
        const it = byId.get(t.machineId);
        return !(it && erpTickets[codeKey(it.name ?? "")]);
      })
      .sort((a, b) => b.reportedAt - a.reportedAt);
    return [...erp, ...sim, ...closed];
  }, [items, byId, open, closed]);
  const openCount = tickets.length - closed.length;
  const problems = counts.down + counts.repair;

  const tabs: [Tab, string][] = [
    ["all", tr(`설비 ${rows.length}`, `Machines ${rows.length}`, `เครื่อง ${rows.length}`)],
    ["problem", tr(`주의 ${problems}`, `Attention ${problems}`, `ต้องดูแล ${problems}`)],
    [
      "repair",
      tr(`수리 요청 ${openCount}`, `Repairs ${openCount}`, `แจ้งซ่อม ${openCount}`),
    ],
  ];

  return (
    <section
      className="panel pointer-events-auto absolute right-4 z-20 w-[412px] p-2"
      style={{ bottom: "calc(1rem + var(--tl, 0px))" }}
      aria-label={tr("CNC 모니터링", "CNC monitoring", "การ monitor CNC")}
    >
      <div className="flex items-center justify-between gap-2 px-1 pb-1.5">
        <div className="flex gap-1 rounded-lg bg-line-2 p-0.5" role="tablist">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => {
                setTab(id);
                setCollapsed(false);
              }}
              className={`whitespace-nowrap rounded-md px-2 py-1 text-[11.5px] font-semibold ${
                tab === id ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
              } ${id !== "all" && (id === "problem" ? problems : openCount) ? "!text-bad" : ""}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-bold text-brand">CNC-01</span>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? tr("펼치기", "Expand", "ขยาย") : tr("접기", "Collapse", "หุบเก็บ")}
            title={collapsed ? tr("펼치기", "Expand", "ขยาย") : tr("접기", "Collapse", "หุบเก็บ")}
            className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-line-2 hover:text-ink"
          >
            {collapsed ? <ChevronUpIcon size={15} /> : <ChevronDownIcon size={15} />}
          </button>
        </div>
      </div>

      {/* one-line summary: stays visible when the panel is folded */}
      <div className="num flex flex-wrap items-center gap-x-3 gap-y-0.5 px-1 pb-1 text-[11.5px] text-ink-2">
        {(["running", "idle", "off", "down", "repair"] as const).map((k) => (
          <span key={k} className="flex items-center gap-1" title={STATE_LABEL[k]}>
            <i className={`h-2 w-2 rounded-full ${STATE_DOT[k]}`} />
            {k === "running"
              ? tr("가동", "Run", "เดิน")
              : k === "idle"
                ? tr("대기", "Idle", "รอ")
                : k === "off"
                  ? tr("중지", "Off", "ปิด")
                : k === "down"
                  ? tr("고장", "Down", "เสีย")
                  : tr("수리", "Repair", "ซ่อม")}{" "}
            <b className="text-ink">{counts[k]}</b>
          </span>
        ))}
        <span className="ml-auto">
          OK <b className="text-ok">{num(counts.ok)}</b> · NG <b className="text-bad">{num(counts.ng)}</b>
        </span>
      </div>

      {!collapsed && tab !== "repair" && (
        <>
          <div className="flex flex-wrap items-center gap-1 px-1 pb-1.5" role="group" aria-label="Line">
            {[0, ...LINES].map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={line === l}
                onClick={() => setLine(l)}
                title={l ? `${plantName(plantOfLine(l))} · Line ${l}` : undefined}
                className={`num h-6 whitespace-nowrap rounded-md px-1.5 text-[11px] font-semibold ${
                  line === l
                    ? "bg-ink text-white"
                    : "bg-line-2 text-ink-2 hover:bg-brand-soft hover:text-brand"
                }`}
              >
                {l ? `LINE ${l}` : tr("전체", "All", "ทั้งหมด")}
                {l ? <span className="font-medium opacity-70"> {perLine[l] ?? 0}</span> : null}
              </button>
            ))}
          </div>
          <div className="num flex items-center gap-2 border-y border-line-2 px-1 py-1 text-[10.5px] font-bold text-muted">
            <span className="w-[58px] shrink-0">{tr("설비", "Machine", "รหัสเครื่อง")}</span>
            <span className="min-w-0 flex-1">{tr("종류 · 상태", "Type · status", "ประเภท · สถานะ")}</span>
            <span className="w-[86px] shrink-0 text-right">OK / Plan</span>
            <span className="w-[34px] shrink-0 text-right">NG</span>
            <span className="w-[44px] shrink-0 text-right">DIFF</span>
          </div>
          <div className="scroll-thin max-h-[178px] divide-y divide-line-2 overflow-y-auto">
            {list.length === 0 && (
              <p className="py-6 text-center text-[12px] text-muted">
                {tr("주의가 필요한 설비가 없습니다", "No machine needs attention", "ไม่มีเครื่องที่ต้องดูแล")}
              </p>
            )}
            {list.map(({ item, data }, i) => (
              <Fragment key={item.id}>
                {tab === "all" && line === 0 && (i === 0 || list[i - 1].data.line !== data.line) && (
                  <div className="num sticky top-0 z-[1] flex items-center justify-between bg-line-2 px-1.5 py-1 text-[11px] font-bold text-ink">
                    <span>
                      {data.line
                        ? `${plantName(plantOfLine(data.line))} · LINE ${data.line}`
                        : tr("라인 미지정", "No line", "ยังไม่กำหนด Line")}
                    </span>
                    <span className="font-medium text-muted">
                      {data.line ? (perLine[data.line] ?? 0) : ""}
                    </span>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => pick(item)}
                  className={`num flex w-full items-center gap-2 px-1 py-[5px] text-left text-[12px] ${
                    inspectId === item.id ? "bg-brand-soft" : "hover:bg-line-2"
                  }`}
                >
                  <span className="w-[58px] shrink-0 font-bold text-ink">{data.machineCode}</span>
                  <span className="flex min-w-0 flex-1 items-center gap-1.5 text-ink-2">
                    <i className={`h-2 w-2 shrink-0 rounded-full ${STATE_DOT[data.state]}`} />
                    <span className="truncate">
                      <ErpName item={item} />
                      {data.state === "down" || data.state === "repair"
                        ? ` · ${STATE_LABEL[data.state]}`
                        : ""}
                    </span>
                  </span>
                  <span className="w-[86px] shrink-0 text-right">
                    <b className="font-semibold text-ok">{num(data.ok)}</b>
                    <span className="text-muted"> / {num(data.plan)}</span>
                  </span>
                  <span className={`w-[34px] shrink-0 text-right ${data.ng ? "text-bad" : "text-muted"}`}>
                    {num(data.ng)}
                  </span>
                  <span
                    className={`w-[44px] shrink-0 text-right font-semibold ${
                      data.diff < 0 ? "text-bad" : data.diff > 0 ? "text-ok" : "text-muted"
                    }`}
                  >
                    {data.diff > 0 ? "+" : ""}
                    {num(data.diff)}
                  </span>
                </button>
              </Fragment>
            ))}
          </div>
        </>
      )}

      {!collapsed && tab === "repair" && (
        <div className="scroll-thin max-h-[204px] divide-y divide-line-2 overflow-y-auto border-t border-line-2">
          {tickets.length === 0 && (
            <p className="flex items-center justify-center gap-2 py-6 text-[12px] text-muted">
              <WrenchIcon size={14} />
              {tr("아직 수리 요청이 없습니다", "No repair requests yet", "ยังไม่มีการแจ้งซ่อม")}
            </p>
          )}
          {tickets.map((t) => {
            const item = byId.get(t.machineId);
            const done = t.closedAt !== undefined;
            return (
              <button
                key={t.no}
                type="button"
                onClick={() => item && pick(item)}
                className="flex w-full items-center gap-2 px-1 py-[6px] text-left text-[12px] hover:bg-line-2"
              >
                <span className="num w-[58px] shrink-0 font-bold text-ink">{item?.name ?? "-"}</span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="block truncate text-ink-2">{t.symptom}</span>
                  <span className="num block truncate text-[10.5px] text-muted">
                    {t.no} · {clockTime(t.reportedAt).slice(0, 5)} · {t.technician}
                  </span>
                </span>
                <span
                  className={`shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
                    done
                      ? "bg-ok-soft text-ok"
                      : t.state === "repairing"
                        ? "bg-warn-soft text-warn"
                        : "bg-bad-soft text-bad"
                  }`}
                >
                  {done
                    ? tr("완료", "Repaired", "ซ่อมเสร็จ")
                    : t.state === "repairing"
                      ? tr("수리 중", "Repairing", "กำลังซ่อม")
                      : tr("대기", "Waiting", "รอช่าง")}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
