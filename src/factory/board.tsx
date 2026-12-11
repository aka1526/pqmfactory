import { ChevronDownIcon, ChevronUpIcon, WrenchIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { voiceAvailable } from "@/factory/alerts";
import { isMachineKind, MACHINES, type MachineKind } from "@/factory/catalog";
import { codeKey, erpTicketAsTicket, useErp, useMachineName } from "@/factory/erp";
import { clockTime, useFaults, type RepairTicket } from "@/factory/faults";
import { erpProductionOf, productionOf, type Production } from "@/factory/production";
import { isMcMachine, staffing, useFactory, type FactoryItem } from "@/factory/store";
import { isTh, tr } from "@/lib/i18n";

const num = (n: number) => n.toLocaleString("en-US");

export const STATE_LABEL: Record<Production["state"], string> = {
  running: tr("가동 중", "Running", "เดินเครื่อง"),
  idle: tr("대기", "Idle", "หยุดรอ"),
  off: tr("가동 중지", "Off", "ปิดเครื่อง"),
  down: tr("고장 · 수리 요청", "Down · repair requested", "เครื่องเสีย · แจ้งซ่อมแล้ว"),
  repair: tr("수리 중", "Under repair", "กำลังซ่อม"),
};
export const STATE_DOT: Record<Production["state"], string> = {
  running: "bg-ok",
  idle: "bg-faint",
  off: "bg-line",
  down: "bg-bad",
  repair: "bg-warn",
};

/** Production figures for every machine, recomputed every few seconds; ERP rows win over the simulation. */
export function useAllProduction() {
  const items = useFactory((s) => s.items);
  const shift = useFactory((s) => s.shift);
  const staff = useFactory((s) => s.staff[s.shift]);
  const perWorker = useFactory((s) => s.machinesPerWorker);
  const open = useFaults((s) => s.open);
  const downSec = useFaults((s) => s.downSec);
  const erpAt = useErp((s) => s.fetchedAt);
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 5000);
    return () => clearInterval(t);
  }, []);
  return useMemo(() => {
    const machines = items.filter(isMcMachine);
    const running = staffing(items, useErp.getState().status, perWorker).runningIds;
    return machines.map((item) => {
      const sim = productionOf(item, shift, running.has(item.id), now, open[item.id], downSec[item.id] ?? 0);
      return { item, data: erpProductionOf(item, sim) };
    });
  }, [items, shift, staff, perWorker, open, downSec, now, erpAt]);
}

function TicketRow({ ticket, item }: { ticket: RepairTicket; item?: FactoryItem }) {
  const closed = ticket.closedAt !== undefined;
  const tone = closed
    ? "bg-ok-soft text-ok"
    : ticket.state === "repairing"
      ? "bg-warn-soft text-warn"
      : "bg-bad-soft text-bad";
  const label = closed
    ? tr("수리 완료", "Repaired", "ซ่อมเสร็จ")
    : ticket.state === "repairing"
      ? tr("수리 중", "Repairing", "กำลังซ่อม")
      : tr("수리 대기", "Waiting for technician", "รอช่าง");
  return (
    <button
      type="button"
      onClick={() => item && useFactory.getState().select(item.id)}
      className="flex w-full items-center gap-2 px-1 py-[6px] text-left text-[12px] hover:bg-line-2"
    >
      <span className="num w-[62px] shrink-0 font-semibold text-muted">{ticket.no}</span>
      <span className="num w-[58px] shrink-0 font-bold text-ink">{item?.name ?? "-"}</span>
      <span className="min-w-0 flex-1 truncate text-ink-2">{ticket.symptom}</span>
      <span className="hidden w-[96px] shrink-0 truncate text-muted xl:block">{ticket.technician}</span>
      <span className="num w-[58px] shrink-0 text-right text-muted">
        {clockTime(ticket.reportedAt).slice(0, 5)}
      </span>
      <span
        className={`w-[86px] shrink-0 rounded-md px-1.5 py-0.5 text-center text-[11px] font-bold ${tone}`}
      >
        {label}
      </span>
    </button>
  );
}

type SortKey = "code" | "diff" | "ok" | "ng";

/**
 * Bottom panel of the factory page: repair requests, and today's output of every machine.
 * Clicking a row selects that machine on the floor.
 */
export function ProductionBoard() {
  const [tab, setTab] = useState<"repair" | "output">("repair");
  const [collapsed, setCollapsed] = useState(false);
  const [sort, setSort] = useState<SortKey>("code");
  const rows = useAllProduction();
  const open = useFaults((s) => s.open);
  const closed = useFaults((s) => s.closed);
  const sound = useFaults((s) => s.sound);
  const items = useFactory((s) => s.items);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i])), [items]);
  const erpTickets = useErp((s) => s.tickets);
  const erpAt = useErp((s) => s.fetchedAt);
  const byCode = useMemo(
    () => new Map(items.map((i) => [codeKey(i.name ?? ""), i] as const)),
    [items],
  );
  const counts = useMemo(() => {
    const c = { running: 0, idle: 0, off: 0, down: 0, repair: 0 } as Record<Production["state"], number>;
    let ok = 0;
    let ng = 0;
    for (const r of rows) {
      c[r.data.state]++;
      ok += r.data.ok;
      ng += r.data.ng;
    }
    return { ...c, ok, ng };
  }, [rows]);
  // ERP tickets first (layout machines only), then simulated ones for machines without an ERP ticket
  const tickets = useMemo(() => {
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
  }, [erpTickets, erpAt, byCode, byId, open, closed]);
  const sorted = useMemo(() => {
    const list = [...rows];
    if (sort === "code")
      list.sort((a, b) => a.data.machineCode.localeCompare(b.data.machineCode, "en", { numeric: true }));
    else if (sort === "diff") list.sort((a, b) => a.data.diff - b.data.diff);
    else if (sort === "ok") list.sort((a, b) => b.data.ok - a.data.ok);
    else list.sort((a, b) => b.data.ng - a.data.ng);
    return list;
  }, [rows, sort]);

  const tabButton = (id: "repair" | "output", label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={tab === id}
      onClick={() => {
        setTab(id);
        setCollapsed(false);
      }}
      className={`h-7 rounded-full px-3 text-[12px] font-semibold ${
        tab === id ? "bg-ink text-white" : "bg-line-2 text-ink-2 hover:bg-brand-soft hover:text-brand"
      }`}
    >
      {label}
    </button>
  );
  const sortHead = (key: SortKey, label: string, cls: string) => (
    <button
      type="button"
      onClick={() => setSort(key)}
      className={`${cls} shrink-0 text-right font-bold ${sort === key ? "text-brand" : "text-muted hover:text-ink"}`}
    >
      {label}
      {sort === key ? " ▾" : ""}
    </button>
  );

  return (
    <section
      className="panel pointer-events-auto absolute bottom-4 left-[282px] right-[332px] z-20 flex flex-col p-2.5"
      style={{ height: collapsed ? undefined : 244 }}
      aria-label={tr("생산 현황판", "Production board", "กระดานสถานะการผลิต")}
    >
      <div className="flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1.5" role="tablist">
          {tabButton(
            "repair",
            tr(
              `수리 요청 ${Object.keys(open).length}`,
              `Repairs ${Object.keys(open).length}`,
              `แจ้งซ่อม ${Object.keys(open).length}`,
            ),
          )}
          {tabButton("output", tr("설비별 Output", "Output per machine", "Output แต่ละเครื่อง"))}
        </div>
        <div className="num ml-1 flex items-center gap-3 text-[11.5px] text-ink-2">
          {(["running", "idle", "off", "down", "repair"] as const).map((k) => (
            <span key={k} className="flex items-center gap-1">
              <i className={`h-2 w-2 rounded-full ${STATE_DOT[k]}`} />
              {k === "running"
                ? tr("가동", "Running", "เดินเครื่อง")
                : k === "idle"
                  ? tr("대기", "Idle", "หยุดรอ")
                  : k === "off"
                    ? tr("중지", "Off", "ปิด")
                  : k === "down"
                    ? tr("고장", "Down", "เสีย")
                    : tr("수리", "Repair", "ซ่อม")}{" "}
              <b className="text-ink">{counts[k]}</b>
            </span>
          ))}
          <span>
            OK <b className="text-ok">{num(counts.ok)}</b>
          </span>
          <span>
            NG <b className="text-bad">{num(counts.ng)}</b>
          </span>
        </div>
        <label
          className="ml-auto flex cursor-pointer items-center gap-1.5 text-[11.5px] font-semibold text-ink-2"
          title={
            isTh && !voiceAvailable()
              ? tr(
                  "เบราว์เซอร์ไม่มีเสียงภาษาไทย — ติดตั้งภาษาไทยใน Windows Settings › Time & Language › Speech › Add voices",
                  "No Thai voice in this browser — install Thai in Windows Settings › Time & Language › Speech › Add voices",
                  "เบราว์เซอร์ไม่มีเสียงภาษาไทย — ติดตั้งภาษาไทยใน Windows Settings › Time & Language › Speech › Add voices",
                )
              : undefined
          }
        >
          <input
            type="checkbox"
            checked={sound}
            onChange={(e) => useFaults.getState().setSound(e.target.checked)}
            className="h-3.5 w-3.5 accent-[#2f55e6]"
          />
          {tr("음성 안내", "Voice alerts", "เสียงแจ้งเตือน")}
          {isTh && !voiceAvailable() ? " ⚠" : ""}
        </label>
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? tr("펼치기", "Expand", "ขยาย") : tr("접기", "Collapse", "ย่อ")}
          className="grid h-7 w-7 place-items-center rounded-full text-muted hover:bg-line-2 hover:text-ink"
        >
          {collapsed ? <ChevronUpIcon size={15} /> : <ChevronDownIcon size={15} />}
        </button>
      </div>

      {!collapsed && tab === "repair" && (
        <div className="scroll-thin mt-2 min-h-0 flex-1 divide-y divide-line-2 overflow-y-auto">
          {tickets.length === 0 ? (
            <p className="flex items-center justify-center gap-2 py-8 text-[12px] text-muted">
              <WrenchIcon size={14} />
              {tr("아직 수리 요청이 없습니다", "No repair requests yet", "ยังไม่มีการแจ้งซ่อม")}
            </p>
          ) : (
            tickets.map((t) => <TicketRow key={t.no} ticket={t} item={byId.get(t.machineId)} />)
          )}
        </div>
      )}

      {!collapsed && tab === "output" && (
        <>
          <div className="num mt-2 flex items-center gap-2 border-b border-line px-1 pb-1 text-[11px]">
            {sortHead("code", tr("설비", "Machine", "รหัสเครื่อง"), "w-[64px] !text-left")}
            <span className="min-w-0 flex-1 font-bold text-muted">
              {tr("작업 · 상태", "Job · status", "งาน · สถานะ")}
            </span>
            <span className="w-[52px] shrink-0 text-right font-bold text-muted">Plan</span>
            {sortHead("ok", "OK", "w-[52px]")}
            {sortHead("ng", "NG", "w-[40px]")}
            {sortHead("diff", "DIFF", "w-[52px]")}
            <span className="w-[44px] shrink-0 text-right font-bold text-muted">CT</span>
          </div>
          <div className="scroll-thin min-h-0 flex-1 divide-y divide-line-2 overflow-y-auto">
            {sorted.map(({ item, data }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => useFactory.getState().select(item.id)}
                className="num flex w-full items-center gap-2 px-1 py-[5px] text-left text-[12px] hover:bg-line-2"
              >
                <span className="w-[64px] shrink-0 font-bold text-ink">{data.machineCode}</span>
                <span className="flex min-w-0 flex-1 items-center gap-1.5 text-ink-2">
                  <i
                    className={`h-2 w-2 shrink-0 rounded-full ${STATE_DOT[data.state]}`}
                    title={STATE_LABEL[data.state]}
                  />
                  <span className="truncate">
                    <ErpName item={item} /> · {data.jobName}
                  </span>
                </span>
                <span className="w-[52px] shrink-0 text-right text-muted">{num(data.plan)}</span>
                <span className="w-[52px] shrink-0 text-right font-semibold text-ok">{num(data.ok)}</span>
                <span className={`w-[40px] shrink-0 text-right ${data.ng ? "text-bad" : "text-muted"}`}>
                  {num(data.ng)}
                </span>
                <span
                  className={`w-[52px] shrink-0 text-right font-semibold ${
                    data.diff < 0 ? "text-bad" : data.diff > 0 ? "text-ok" : "text-muted"
                  }`}
                >
                  {data.diff > 0 ? "+" : ""}
                  {num(data.diff)}
                </span>
                <span className="w-[44px] shrink-0 text-right text-muted">{(data.stdCycleTime || data.cycleTime) > 0 ? `${data.stdCycleTime || data.cycleTime}s` : "-"}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

/** Machine type column: the ERP's machine name, falling back to the layout's type label. */
export function ErpName({ item }: { item: { name?: string; kind: string } }) {
  return <>{useMachineName(item.name, MACHINES[item.kind as MachineKind].label)}</>;
}
