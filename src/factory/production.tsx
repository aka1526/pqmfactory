import { XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { isMachineKind, MACHINES, type MachineKind } from "@/factory/catalog";
import { ErpName } from "@/factory/board";
import { codeKey, erpTicketAsTicket, useErp, type StdOp } from "@/factory/erp";
import { clockTime, useFaults, type RepairTicket } from "@/factory/faults";
import { isMcMachine, plantName, plantOfLine, staffing, useFactory, type FactoryItem, type Shift } from "@/factory/store";
import { tr } from "@/lib/i18n";
import { isPlantBreak } from "@/lib/worktime";

/**
 * Daily production figures for one machine.
 *
 * Figures come from the ERP when a machine with this layout code has a status row there; the rest
 * are simulated: they are derived from the machine id and how far the shift has progressed on this
 * computer's clock. `source` says which one produced the row.
 */
export type Production = {
  machineCode: string;
  jobName: string;
  /** Operation name the machine runs (ERP "Oper Name", e.g. "Line2-SERRATION-RACKING"), "-" if unknown. */
  operator: string;
  /** Employee code of the person on the machine, "-" when nobody is assigned. */
  empCode: string;
  /** Employee name of that operator, "-" when the ERP does not send it. */
  empName: string;
  itemCode: string;
  plan: number;
  ok: number;
  ng: number;
  /** OK minus the plan to this point of the shift: negative means behind schedule. */
  diff: number;
  /** Actual seconds per piece today (hours worked / pieces posted); 0 until output is posted. */
  cycleTime: number;
  /** Standard seconds per piece from the job routing (sum of this machine's operations); 0 if unknown. */
  stdCycleTime: number;
  /** The routing operations behind stdCycleTime. */
  stdOps: StdOp[];
  /** Production line, when the machine has been assigned one. */
  line?: number;
  running: boolean;
  /** running, idle (no operator), down (broken, repair requested) or repair (being repaired). */
  state: "running" | "idle" | "down" | "repair" | "off";
  /** Open repair ticket, if the machine is broken down. */
  ticket?: RepairTicket;
  /** Breakdowns since the page was opened. */
  breakdowns: number;
  /** "live" = from the ERP (read-only), "sim" = built-in simulation. */
  source: "sim" | "live";
};

const JOBS: Record<MachineKind, [string, string][]> = {
  lathe: [
    [tr("샤프트 선삭", "Shaft turning", "กลึงเพลา"), "SH"],
    [tr("핀 선삭 (PIN MALE)", "Pin turning (PIN MALE)", "กลึงพิน PIN MALE"), "PM"],
    [tr("부싱 선삭", "Bushing turning", "กลึงบุชชิ่ง"), "BS"],
  ],
  barfeed: [
    [tr("봉재 공급", "Bar stock feeding", "ป้อนเหล็กเส้น"), "BF"],
    [tr("재료 자동 공급", "Auto material feed", "ป้อนวัสดุอัตโนมัติ"), "AF"],
  ],
  facing: [
    [tr("플랜지 면삭", "Flange facing", "ปาดหน้าแปลน"), "FL"],
    [tr("하우징 면삭", "Housing facing", "ปาดหน้าเฮาส์ซิ่ง"), "HS"],
  ],
  drill: [
    [tr("브래킷 드릴링", "Bracket drilling", "เจาะรูแบร็กเก็ต"), "BK"],
    [tr("플레이트 드릴링", "Plate drilling", "เจาะรูเพลต"), "PL"],
  ],
  boring: [
    [tr("슬리브 보링 (PIN FEMALE)", "Sleeve boring (PIN FEMALE)", "คว้านรูสลีฟ PIN FEMALE"), "PF"],
    [tr("실린더 보링", "Cylinder boring", "คว้านกระบอกสูบ"), "CY"],
  ],
  planer: [
    [tr("베이스 평삭", "Base planing", "ไสผิวฐานเครื่อง"), "BA"],
    [tr("가이드 레일 평삭", "Guide rail planing", "ไสรางไกด์"), "GR"],
  ],
  welding: [
    [tr("프레임 용접", "Frame welding", "เชื่อมโครงเฟรม"), "FR"],
    [tr("브래킷 조립 용접", "Bracket assembly welding", "เชื่อมประกอบแบร็กเก็ต"), "BW"],
  ],
  cutting: [
    [tr("강판 절단", "Steel sheet cutting", "ตัดแผ่นเหล็ก"), "ST"],
    [tr("바 소재 절단", "Bar stock cutting", "ตัดเหล็กเส้น"), "BR"],
  ],
  grinding: [
    [tr("샤프트 연삭", "Shaft grinding", "เจียรผิวเพลา"), "SG"],
    [tr("핀 연마", "Pin polishing", "ขัดผิวพิน"), "PP"],
  ],
  polishing: [
    [tr("스테인리스 버핑", "Stainless buffing", "ขัดเงาสเตนเลส"), "SB"],
    [tr("주물 연마", "Casting polishing", "ขัดผิวงานหล่อ"), "CP"],
  ],
  cmm: [
    [tr("부품 치수 검사", "Part dimension check", "ตรวจขนาดชิ้นงาน"), "QC"],
    [tr("캘리퍼 교정 검사", "Gauge calibration check", "ตรวจสอบการสอบเทียบ"), "CL"],
  ],
  profile: [
    [tr("프로파일 투영 검사", "Profile projection check", "ฉายตรวจโปรไฟล์"), "PJ"],
    [tr("나사 각도 검사", "Thread angle check", "ตรวจมุมเกลียว"), "TH"],
  ],
  contour: [
    [tr("윤곽 형상 검사", "Contour profile check", "ตรวจรอย contour"), "CT"],
    [tr("라운드 교정 검사", "Roundness calibration check", "ตรวจสอบความกลม"), "RD"],
  ],
  caulking: [
    [tr("코킹 체결", "Caulking joint", "ย้ำยึดชิ้นงาน"), "CK"],
    [tr("리벳 코킹", "Rivet caulking", "ย้ำหมุด"), "RV"],
  ],
  argonWelding: [
    [tr("아르곤 용접", "Argon (TIG) welding", "เชื่อมอาร์กอน (TIG)"), "AW"],
    [tr("스테인리스 용접", "Stainless welding", "เชื่อมสเตนเลส"), "SW"],
  ],
};

/** Typical seconds per piece for each machine family: [fastest, slowest]. */
const CYCLE: Record<MachineKind, [number, number]> = {
  lathe: [45, 110],
  barfeed: [15, 45],
  facing: [70, 180],
  drill: [20, 55],
  boring: [90, 210],
  planer: [150, 320],
  welding: [60, 140],
  cutting: [25, 70],
  grinding: [50, 120],
  polishing: [35, 90],
  cmm: [90, 240],
  profile: [40, 120],
  contour: [60, 180],
  caulking: [10, 35],
  argonWelding: [40, 120],
};

const OPERATORS = [
  tr("김도윤", "Somchai P.", "สมชาย พรหมมา"),
  tr("이서연", "Suda K.", "สุดา แก้วใส"),
  tr("박지호", "Wichai S.", "วิชัย สุขเกษม"),
  tr("최하은", "Malee T.", "มาลี ทองดี"),
  tr("정민준", "Anan R.", "อนันต์ รุ่งเรือง"),
  tr("강예린", "Pranee C.", "ปราณี ใจดี"),
  tr("조현우", "Kittisak W.", "กิตติศักดิ์ วงศ์ไทย"),
  tr("윤소율", "Nittaya B.", "นิตยา บุญมา"),
  tr("장시우", "Thawat N.", "ธวัช นาคสุข"),
  tr("임다은", "Ratana M.", "รัตนา มีสุข"),
  tr("한준서", "Prasert J.", "ประเสริฐ จันทร์เพ็ญ"),
  tr("오채원", "Wanida S.", "วนิดา ศรีสุข"),
];

/** Working window of each shift in hours of the day, and its net working time. */
const SHIFT_HOURS: Record<Shift, { start: number; end: number; work: number }> = {
  day: { start: 8, end: 17, work: 8 },
  night: { start: 20, end: 29, work: 8 }, // 20:00 to 05:00 next day
};

function hash(id: string, salt: number) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 100000) / 100000;
}

/** How much of the shift has passed, 0 to 1, by this computer's clock. */
function shiftProgress(shift: Shift, now: Date) {
  const { start, end } = SHIFT_HOURS[shift];
  let h = now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600;
  if (shift === "night" && h < 12) h += 24; // early morning belongs to the night that started yesterday
  if (shift === "day" && h >= 12 && h < 13) h = 12; // lunch break 12:00-13:00: the counters stand still
  return Math.min(1, Math.max(0, (h - start) / (end - start)));
}

export function productionOf(
  item: FactoryItem,
  shift: Shift,
  staffed: boolean,
  now: Date,
  ticket?: RepairTicket,
  downSec = 0,
  breakdowns = 0,
): Production {
  // a broken-down machine is not producing, even with its operator standing by
  // 12:00-13:00 lunch and 17:00-20:00 evening break: machines and crew stand down
  const resting = isPlantBreak(now);
  const running = staffed && !ticket && !resting;
  const kind = item.kind as MachineKind;
  const jobs = JOBS[kind];
  const [jobName, prefix] = jobs[Math.floor(hash(item.id, 1) * jobs.length)];
  const [fast, slow] = CYCLE[kind];
  const cycleTime = Math.round(fast + hash(item.id, 2) * (slow - fast));
  // plan: what the machine can make in the net working time at 90% availability, rounded to tens
  const plan = Math.max(10, Math.round((SHIFT_HOURS[shift].work * 3600 * 0.9) / cycleTime / 10) * 10);
  const progress = staffed ? shiftProgress(shift, now) : 0;
  const planToNow = plan * progress;
  const performance = 0.86 + hash(item.id, 3) * 0.17; // 86% to 103% of plan
  // pieces not made while the machine stood broken
  const lost = Math.floor(downSec / cycleTime);
  const made = Math.max(0, Math.floor(planToNow * performance) - lost);
  const ng = Math.floor(made * (0.004 + hash(item.id, 4) * 0.028));
  const ok = made - ng;
  const machineCode = item.name || item.id.toUpperCase();
  return {
    machineCode,
    jobName,
    operator: staffed
      ? OPERATORS[Math.floor(hash(item.id, shift === "day" ? 5 : 6) * OPERATORS.length)]
      : "-",
    empCode: "-",
    empName: "-",
    itemCode: `PQ-${prefix}-${String(10000 + Math.floor(hash(item.id, 7) * 89999))}`,
    plan,
    ok,
    ng,
    diff: ok - Math.round(planToNow),
    cycleTime,
    stdCycleTime: cycleTime,
    stdOps: [],
    line: item.line,
    running,
    state: ticket
      ? ticket.state === "repairing"
        ? "repair"
        : "down"
      : staffed && !resting
        ? "running"
        : "idle",
    ticket,
    breakdowns,
    source: "sim",
  };
}

/**
 * The ERP row for this machine, shaped as a Production. The layout's machine code is the key, so
 * rows for machines that are not in the layout are ignored. Returns null when the ERP has no row
 * (the caller then keeps the simulation).
 */
export function erpProductionOf(item: FactoryItem, sim: Production): Production {
  const erp = useErp.getState();
  const key = codeKey(item.name ?? "");
  const row = erp.status[key];
  // two layout items with the same machine code must not count the ERP row twice: only the first
  // item in the layout carries the figures, the copy shows as an empty machine
  const copy = useFactory.getState().items.find((i) => i.name && codeKey(i.name) === key)?.id !== item.id;
  // no ERP row (or ERP not loaded yet): show an empty idle machine, never invented figures
  if (!row || copy)
    return {
      machineCode: sim.machineCode,
      jobName: "-",
      operator: "-",
      empCode: "-",
      empName: "-",
      itemCode: "-",
      plan: 0,
      ok: 0,
      ng: 0,
      diff: 0,
      cycleTime: 0,
      stdCycleTime: 0,
      stdOps: [],
      line: item.line ?? row?.line,
      running: false,
      state: erp.tickets[key] && !copy ? "down" : "off",
      ticket: erp.tickets[key] && !copy ? erpTicketAsTicket(erp.tickets[key], item.id) : undefined,
      breakdowns: 0,
      source: "live",
    };
  const t = erp.tickets[key];
  return {
    machineCode: sim.machineCode,
    jobName: row.jobName,
    operator: row.operName || "-",
    empCode: row.empCode || "-",
    empName: row.empName || row.operator || "-",
    itemCode: row.itemCode,
    // a negative figure from the ERP is invalid; the ERP's own report shows it as zero
    plan: Math.max(0, row.plan),
    ok: Math.max(0, row.ok),
    ng: Math.max(0, row.ng),
    diff: row.diff,
    cycleTime: row.cycleTime,
    stdCycleTime: row.stdCycleTime ?? 0,
    stdOps: row.stdOps ?? [],
    // the line set on the layout machine wins (editable in the editor); the ERP's line is the fallback
    line: item.line ?? row.line ?? undefined,
    running: row.state === "running",
    // a machine with no plan this shift is switched off, unless it is broken
    state: row.plan <= 0 && (row.state === "running" || row.state === "idle") ? "off" : row.state,
    ticket: t ? erpTicketAsTicket(t, item.id) : undefined,
    breakdowns: t ? 1 : 0,
    source: "live",
  };
}

const num = (n: number) => n.toLocaleString("en-US");
/** Seconds per piece as "59 s/pc", or "-" when there is no value. */
const perPiece = (s: number) => (s > 0 ? `${num(s)} ${tr("초/개", "s/pc", "วินาที/ชิ้น")}` : "-");

function Row({ label, children, strong }: { label: string; children: React.ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-[7px] text-[12.5px]">
      <span className="shrink-0 text-muted">{label}</span>
      <span className={`num min-w-0 truncate text-right ${strong ? "font-bold" : "font-semibold"} text-ink`}>
        {children}
      </span>
    </div>
  );
}

/** Wall-clock date that refreshes every few seconds; shared by shift-aware views. */
export function useNow(step = 5000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), step);
    return () => clearInterval(t);
  }, [step]);
  return now;
}

/** Today's figures for one machine, refreshed every few seconds. */
export function useProduction(id: string | null) {
  const items = useFactory((s) => s.items);
  const shift = useFactory((s) => s.shift);
  const staff = useFactory((s) => s.staff[s.shift]);
  const perWorker = useFactory((s) => s.machinesPerWorker);
  const ticket = useFaults((s) => (id ? s.open[id] : undefined));
  const downSec = useFaults((s) => (id ? (s.downSec[id] ?? 0) : 0));
  const breakdowns = useFaults((s) => (id ? (s.count[id] ?? 0) : 0));
  const erpAt = useErp((s) => s.fetchedAt);
  const now = useNow();
  return useMemo(() => {
    const item = items.find((i) => i.id === id);
    if (!item || !isMcMachine(item)) return null;
    const running = staffing(items, useErp.getState().status, perWorker).runningIds.has(item.id);
    const sim = productionOf(item, shift, running, now, ticket, downSec, breakdowns);
    return { item, shift, data: erpProductionOf(item, sim) };
  }, [items, id, shift, staff, perWorker, now, ticket, downSec, breakdowns, erpAt]);
}

const STATE_TEXT: Record<Production["state"], string> = {
  running: tr("가동 중", "Running", "กำลังเดินเครื่อง"),
  idle: tr("대기", "Idle", "หยุดรอ"),
  off: tr("가동 중지", "Off", "ปิดเครื่อง"),
  down: tr("고장 · 수리 요청", "Down · repair requested", "เครื่องเสีย · แจ้งซ่อมแล้ว"),
  repair: tr("수리 중", "Under repair", "กำลังซ่อม"),
};

/** Repair ticket of a broken machine: read-only, straight from the ERP. */
export function RepairBlock({ id, data }: { id: string; data: Production }) {
  const t = data.ticket;
  return (
    <div className="mt-2">
      {t && (
        <div className="rounded-lg border border-bad/30 bg-bad-soft px-2.5 py-2 text-[12px]">
          <div className="flex items-center justify-between font-bold text-bad">
            <span>
              {tr("수리 요청", "Repair request", "ใบแจ้งซ่อม")} {t.no}
            </span>
            <span className="num">{clockTime(t.reportedAt)}</span>
          </div>
          <div className="mt-1 text-ink">{t.symptom}</div>
          <div className="mt-0.5 text-[11.5px] text-ink-2">
            {t.state === "repairing"
              ? `${t.technician} · ${tr("수리 중", "repairing", "กำลังซ่อม")}`
              : t.acceptedAt
                ? `${t.technician} · ${tr("정비사 이동 중", "mechanic on the way", "ช่างกำลังเดินไปที่เครื่อง")}`
                : tr("정비 기사 대기", "waiting for acceptance", "รอช่างรับงาน")}
          </div>
        </div>
      )}
        <p className="num mt-2 text-right text-[11px] text-muted">
          {tr(
            "ข้อมูลจากระบบแจ้งซ่อม (ERP) — อ่านอย่างเดียว",
            "Live from the ERP repair system — read-only",
            "ข้อมูลจากระบบแจ้งซ่อม (ERP) — อ่านอย่างเดียว",
          )}
        </p>
    </div>
  );
}

/** The nine daily production fields, as rows. Shared by the map card and the layout editor. */
export function ProductionRows({ data }: { data: Production }) {
  const diffTone = data.diff < 0 ? "text-bad" : data.diff > 0 ? "text-ok" : "text-ink";
  return (
    <div className="divide-y divide-line-2">
      <Row label={tr("설비 코드", "Machine code", "รหัสเครื่อง")} strong>
        {data.machineCode}
      </Row>
      <Row label={tr("품명", "Item name", "ชื่อชิ้นงาน")}>{data.jobName}</Row>
      <Row label={tr("공정명", "Operator", "Operator")}>{data.operator}</Row>
      <Row label={tr("작업자 사번", "Emp ID", "รหัสพนักงาน")}>{data.empCode}</Row>
      <Row label={tr("작업자 이름", "Emp name", "ชื่อพนักงาน")}>{data.empName}</Row>
      <Row label={tr("품목 코드", "Item code", "รหัส Item")}>
        <span className="text-brand">{data.itemCode}</span>
      </Row>
      <Row label="Plan">{num(data.plan)}</Row>
      <Row label="OK">
        <span className="text-ok">{num(data.ok)}</span>
      </Row>
      <Row label="NG">
        <span className={data.ng ? "text-bad" : ""}>{num(data.ng)}</span>
      </Row>
      <Row label="DIFF">
        <span className={diffTone}>
          {data.diff > 0 ? "+" : ""}
          {num(data.diff)}
        </span>
      </Row>
      <Row label={tr("표준 C/T", "Cycle Time (STD)", "Cycle Time (มาตรฐาน)")}>{perPiece(data.stdCycleTime)}</Row>
      {data.stdOps.length > 0 && (
        <Row label={tr("공정", "Routing", "Op / WC")}>
          <span className="text-[11.5px] text-ink-2">
            {data.stdOps.map((o) => `op${o.oper} ${o.wc} ${o.seconds}s`).join(" + ")}
          </span>
        </Row>
      )}
      <Row label={tr("실적 C/T", "Cycle Time (actual)", "Cycle Time (จริง)")}>{perPiece(data.cycleTime)}</Row>
    </div>
  );
}

/**
 * Contents of the details panel when a CNC machine is clicked in the logistics view, laid out like
 * the vehicle card: header, status, progress against the plan, then today's production figures.
 * It is hosted by the control room's details panel, so it takes the place of the site card.
 */
export function MachineCard() {
  const id = useFactory((s) => s.inspectId);
  const found = useProduction(id);
  const erpAt = useErp((s) => s.fetchedAt);
  if (!found) return null;
  const { item, shift, data } = found;
  const spec = MACHINES[item.kind as MachineKind];
  const pct = Math.min(100, data.plan ? Math.round((data.ok / data.plan) * 100) : 0);
  return (
    <div>
      <div className="flex items-start gap-3">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-[11px] font-extrabold text-white"
          style={{ background: spec.color }}
        >
          CNC
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="truncate text-[11px] font-bold text-brand"><ErpName item={item} /></div>
          <div className="truncate text-[18px] font-extrabold tracking-[-0.01em] text-ink">
            {data.machineCode}
          </div>
          <div className="truncate text-[11.5px] text-muted">
            {data.line ? `${plantName(plantOfLine(data.line))} · Line ${data.line}` : "PQM Factory"} ·{" "}
            {shift === "day" ? tr("주간조", "Day shift", "กะเช้า") : tr("야간조", "Night shift", "กะค่ำ")}
          </div>
        </div>
        <button
          type="button"
          onClick={() => useFactory.getState().setInspect(null)}
          aria-label={tr("닫기", "Close", "ปิด")}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-line-2 hover:text-ink"
        >
          <XIcon size={16} />
        </button>
      </div>

      <div className="mt-3 flex items-center gap-2 text-[12px]">
        <span
          className={`rounded-md px-1.5 py-0.5 text-[11px] font-bold ${
            data.state === "running"
              ? "bg-ok-soft text-ok"
              : data.state === "down"
                ? "bg-bad-soft text-bad"
                : "bg-warn-soft text-warn"
          }`}
        >
          {STATE_TEXT[data.state]}
        </span>
        <span className="truncate text-muted">{data.jobName}</span>
      </div>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line-2">
        <div className="h-full rounded-full bg-brand" style={{ width: `${pct}%` }} />
      </div>
      <div className="num mt-1 text-right text-[11px] text-muted">
        OK {num(data.ok)} / Plan {num(data.plan)} · {pct}%
      </div>

      <div className="mt-2 rounded-lg bg-line-2 px-2 py-1.5 text-center text-[12px] font-bold text-ink">
        {tr("일일 생산 현황", "Daily production", "ข้อมูลการผลิตประจำวัน")}
      </div>
      <div className="mt-1">
        <ProductionRows data={data} />
      </div>
      <RepairBlock id={item.id} data={data} />
      <p className="mt-2 border-t border-line-2 pt-2 text-[10.5px] leading-snug text-muted">
        {data.source === "live"
          ? tr(
              `ข้อมูลจาก ERP · อัปเดต ${clockTime(erpAt ?? Date.now()).slice(0, 5)} · DIFF = OK − จำนวนตามแผนถึงเวลาปัจจุบัน`,
              `Live ERP data · updated ${clockTime(erpAt ?? Date.now()).slice(0, 5)} · DIFF = OK − planned quantity up to now.`,
              `ข้อมูลจาก ERP · อัปเดต ${clockTime(erpAt ?? Date.now()).slice(0, 5)} · DIFF = OK − จำนวนตามแผนถึงเวลาปัจจุบัน`,
            )
          : tr(
              "시뮬레이션 데이터입니다. DIFF = OK − 현재 시각까지의 계획 수량.",
              "Simulated data. DIFF = OK − planned quantity up to now.",
              "ข้อมูลจำลอง · DIFF = OK − จำนวนตามแผนถึงเวลาปัจจุบัน",
            )}
      </p>
    </div>
  );
}
