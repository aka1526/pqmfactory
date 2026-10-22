import { XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { isMachineKind, MACHINES, type MachineKind } from "@/factory/catalog";
import { clockTime, useFaults, type RepairTicket } from "@/factory/faults";
import { plantName, plantOfLine, staffing, useFactory, type FactoryItem, type Shift } from "@/factory/store";
import { tr } from "@/lib/i18n";
import { isPlantBreak } from "@/lib/worktime";

/**
 * Daily production figures for one machine.
 *
 * There is no production system connected yet, so the numbers are simulated: they are derived from
 * the machine id (always the same for the same machine) and from how far the shift has progressed
 * on this computer's clock. Replace `productionOf` with real data when a source is available.
 */
export type Production = {
  machineCode: string;
  jobName: string;
  operator: string;
  itemCode: string;
  plan: number;
  ok: number;
  ng: number;
  /** OK minus the plan to this point of the shift: negative means behind schedule. */
  diff: number;
  /** Seconds per piece. */
  cycleTime: number;
  /** Production line, when the machine has been assigned one. */
  line?: number;
  running: boolean;
  /** running, idle (no operator), down (broken, repair requested) or repair (being repaired). */
  state: "running" | "idle" | "down" | "repair";
  /** Open repair ticket, if the machine is broken down. */
  ticket?: RepairTicket;
  /** Breakdowns since the page was opened. */
  breakdowns: number;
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
    itemCode: `PQ-${prefix}-${String(10000 + Math.floor(hash(item.id, 7) * 89999))}`,
    plan,
    ok,
    ng,
    diff: ok - Math.round(planToNow),
    cycleTime,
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
  };
}

const num = (n: number) => n.toLocaleString("en-US");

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
  const now = useNow();
  return useMemo(() => {
    const item = items.find((i) => i.id === id);
    if (!item || !isMachineKind(item.kind)) return null;
    const running = staffing(items, staff, perWorker).runningIds.has(item.id);
    return { item, shift, data: productionOf(item, shift, running, now, ticket, downSec, breakdowns) };
  }, [items, id, shift, staff, perWorker, now, ticket, downSec, breakdowns]);
}

const STATE_TEXT: Record<Production["state"], string> = {
  running: tr("가동 중", "Running", "กำลังเดินเครื่อง"),
  idle: tr("대기", "Idle", "หยุดรอ"),
  down: tr("고장 · 수리 요청", "Down · repair requested", "เครื่องเสีย · แจ้งซ่อมแล้ว"),
  repair: tr("수리 중", "Under repair", "กำลังซ่อม"),
};

/** Repair ticket of a broken machine, with buttons to raise or close a request by hand. */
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
      <div className="mt-2 flex items-center gap-2">
        {t ? (
          <>
            {t.state === "reported" && !t.acceptedAt && (
              <button
                type="button"
                onClick={() => useFaults.getState().accept(id)}
                className="h-8 flex-1 rounded-lg bg-warn-soft text-[12px] font-semibold text-warn hover:brightness-95"
              >
                {tr("작업 수락", "Accept job", "รับงาน")}
              </button>
            )}
            <button
              type="button"
              onClick={() => useFaults.getState().close(id)}
              className="h-8 flex-1 rounded-lg bg-ok-soft text-[12px] font-semibold text-ok hover:brightness-95"
            >
              {tr("수리 완료 처리", "Mark repaired", "ปิดงานซ่อม (ซ่อมเสร็จ)")}
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => useFaults.getState().report(id, true)}
            className="h-8 flex-1 rounded-lg bg-bad-soft text-[12px] font-semibold text-bad hover:brightness-95"
          >
            {tr("고장 신고 · 수리 요청", "Report breakdown", "แจ้งเครื่องเสีย · แจ้งซ่อม")}
          </button>
        )}
        <span className="num shrink-0 text-[11px] text-muted">
          {tr(
            `오늘 고장 ${data.breakdowns}회`,
            `${data.breakdowns} today`,
            `เสียวันนี้ ${data.breakdowns} ครั้ง`,
          )}
        </span>
      </div>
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
      <Row label={tr("작업명", "Job name", "ชื่องาน")}>{data.jobName}</Row>
      <Row label={tr("작업자", "Operator", "ชื่อพนักงาน")}>{data.operator}</Row>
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
      <Row label="Cycle Time">
        {data.cycleTime} {tr("초/개", "s/pc", "วินาที/ชิ้น")}
      </Row>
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
  if (!found) return null;
  const { item, shift, data } = found;
  const spec = MACHINES[item.kind as MachineKind];
  const pct = Math.min(100, Math.round((data.ok / data.plan) * 100));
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
          <div className="truncate text-[11px] font-bold text-brand">{spec.label}</div>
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
        {tr(
          "시뮬레이션 데이터입니다. DIFF = OK − 현재 시각까지의 계획 수량.",
          "Simulated data. DIFF = OK − planned quantity up to now.",
          "ข้อมูลจำลอง · DIFF = OK − จำนวนตามแผนถึงเวลาปัจจุบัน",
        )}
      </p>
    </div>
  );
}
