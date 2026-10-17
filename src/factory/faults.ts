import { useEffect } from "react";
import { create } from "zustand";
import { announceBreakdown, remindUnaccepted } from "@/factory/alerts";
import { staffing, useFactory } from "@/factory/store";
import { tr } from "@/lib/i18n";
import { isLunchBreak } from "@/lib/worktime";

/**
 * Simulated machine breakdowns and repair requests.
 *
 * While the page is open, running machines break down at random. Each breakdown raises a repair
 * ticket that waits for a technician, is repaired, and is then closed. Nothing here is saved: it is
 * live demo state, and it stands in for a real maintenance system.
 */
export type RepairState = "reported" | "repairing";

export type RepairTicket = {
  /** Ticket number, e.g. RP-0007. */
  no: string;
  machineId: string;
  symptom: string;
  technician: string;
  state: RepairState;
  reportedAt: number;
  startedAt?: number;
  closedAt?: number;
  /** How long the ticket waits for a technician, and how long the repair takes (milliseconds). */
  waitMs: number;
  repairMs: number;
  /** Raised by hand from the machine card rather than by the random generator. */
  manual: boolean;
};

const SYMPTOMS = [
  tr("스핀들 이상 진동", "Spindle vibrating abnormally", "สปินเดิลสั่นผิดปกติ"),
  tr("절삭유 누수", "Coolant leaking", "น้ำหล่อเย็นรั่ว"),
  tr("서보 알람 발생", "Servo alarm", "เซอร์โวอลาร์ม"),
  tr("공구 파손", "Tool broken", "ทูลหัก"),
  tr("공압 저하", "Air pressure low", "แรงดันลมต่ำ"),
  tr("조작 화면 멈춤", "Control screen frozen", "จอควบคุมค้าง"),
  tr("척 클램프 불량", "Chuck not clamping", "ชัคจับงานไม่แน่น"),
  tr("리밋 스위치 고장", "Limit switch failed", "ลิมิตสวิตช์เสีย"),
  tr("윤활유 부족 알람", "Lubrication low alarm", "อลาร์มน้ำมันหล่อลื่นต่ำ"),
  tr("과열로 자동 정지", "Stopped: overheating", "เครื่องร้อนเกินจนหยุดเอง"),
];

const TECHNICIANS = [
  tr("정비 1팀 김태호", "Tech. Surachai", "ช่างสุรชัย"),
  tr("정비 1팀 박성민", "Tech. Niran", "ช่างนิรันดร์"),
  tr("정비 2팀 이준호", "Tech. Pongsak", "ช่างพงศักดิ์"),
  tr("정비 2팀 최영수", "Tech. Wirat", "ช่างวิรัตน์"),
  tr("정비 2팀 한지훈", "Tech. Chaiwat", "ช่างชัยวัฒน์"),
];

/** One real second of downtime counts as this many seconds of lost production. */
export const DOWNTIME_SCALE = 20;
const MAX_OPEN = 8;
const LOG_LIMIT = 40;

type FaultState = {
  /** Open tickets by machine id. */
  open: Record<string, RepairTicket>;
  /** Closed tickets, newest first. */
  closed: RepairTicket[];
  /** Accumulated downtime per machine, in (scaled) seconds of lost production. */
  downSec: Record<string, number>;
  /** How many times each machine has broken down since the page opened. */
  count: Record<string, number>;
  seq: number;
  /** Random breakdowns on or off. Tickets already open keep progressing either way. */
  random: boolean;
  setRandom: (on: boolean) => void;
  /** Voice announcements (browser speech, offline) for new breakdowns and unaccepted tickets. */
  sound: boolean;
  setSound: (on: boolean) => void;
  report: (machineId: string, manual?: boolean) => void;
  close: (machineId: string) => void;
  tick: (now: number, dtSec: number) => void;
};

const pick = <T>(list: T[]) => list[Math.floor(Math.random() * list.length)];

export const useFaults = create<FaultState>((set, get) => ({
  open: {},
  closed: [],
  downSec: {},
  count: {},
  seq: 0,
  random: true,
  setRandom: (random) => set({ random }),
  sound: true,
  setSound: (sound) => set({ sound }),
  report: (machineId, manual = false) => {
    const s = get();
    if (s.open[machineId]) return;
    const seq = s.seq + 1;
    const ticket: RepairTicket = {
      no: `RP-${String(seq).padStart(4, "0")}`,
      machineId,
      symptom: pick(SYMPTOMS),
      technician: pick(TECHNICIANS),
      state: "reported",
      reportedAt: Date.now(),
      waitMs: 15000 + Math.random() * 30000,
      repairMs: 30000 + Math.random() * 60000,
      manual,
    };
    set({
      seq,
      open: { ...s.open, [machineId]: ticket },
      count: { ...s.count, [machineId]: (s.count[machineId] ?? 0) + 1 },
    });
    announceBreakdown(machineId, s.sound);
  },
  close: (machineId) => {
    const s = get();
    const ticket = s.open[machineId];
    if (!ticket) return;
    const open = { ...s.open };
    delete open[machineId];
    set({ open, closed: [{ ...ticket, closedAt: Date.now() }, ...s.closed].slice(0, LOG_LIMIT) });
  },
  tick: (now, dtSec) => {
    const s = get();
    const open = { ...s.open };
    const downSec = { ...s.downSec };
    let closed = s.closed;
    let changed = false;
    for (const ticket of Object.values(open)) {
      downSec[ticket.machineId] = (downSec[ticket.machineId] ?? 0) + dtSec * DOWNTIME_SCALE;
      changed = true;
      if (ticket.state === "reported" && now - ticket.reportedAt >= ticket.waitMs) {
        open[ticket.machineId] = { ...ticket, state: "repairing", startedAt: now };
      } else if (ticket.state === "repairing" && now - (ticket.startedAt ?? now) >= ticket.repairMs) {
        delete open[ticket.machineId];
        closed = [{ ...ticket, closedAt: now }, ...closed].slice(0, LOG_LIMIT);
      }
    }
    if (changed) set({ open, downSec, closed });

    // Voice reminders for tickets nobody has accepted yet (every minute, while reported).
    remindUnaccepted(get().open, now, get().sound);

    // A new breakdown now and then, only on machines that are actually running.
    if (!get().random || Object.keys(get().open).length >= MAX_OPEN || Math.random() > 0.2) return;
    // nothing breaks down during the 12:00-13:00 lunch break: the machines are stopped
    if (isLunchBreak(new Date(now))) return;
    const f = useFactory.getState();
    const running = [...staffing(f.items, f.staff[f.shift], f.machinesPerWorker).runningIds].filter(
      (id) => !get().open[id],
    );
    if (running.length) get().report(pick(running));
  },
}));

let tickers = 0;
let timer: ReturnType<typeof setInterval> | null = null;

/** Keeps the breakdown simulation running while at least one view of the factory is on screen. */
export function useFaultTicker() {
  useEffect(() => {
    tickers++;
    if (!timer) {
      let last = Date.now();
      timer = setInterval(() => {
        const now = Date.now();
        useFaults.getState().tick(now, Math.min(10, (now - last) / 1000));
        last = now;
      }, 2000);
    }
    return () => {
      tickers--;
      if (tickers === 0 && timer) {
        clearInterval(timer);
        timer = null;
      }
    };
  }, []);
}

/** Wall-clock time as HH:MM:SS, for ticket timestamps. */
export const clockTime = (ms: number) => new Date(ms).toLocaleTimeString("en-GB", { hour12: false });
