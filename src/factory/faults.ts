import { useEffect } from "react";
import { create } from "zustand";
import { announceBreakdown, remindUnaccepted } from "@/factory/alerts";
import { staffing, useFactory, type FactoryItem } from "@/factory/store";
import { tr } from "@/lib/i18n";
import { isPlantBreak } from "@/lib/worktime";

/**
 * Simulated machine breakdowns and repair requests.
 *
 * While the page is open, running machines break down at random. Each breakdown raises a repair
 * ticket that waits until one of the nine maintenance mechanics accepts the job; he then walks to
 * the machine, repairs it, and the ticket is closed. Nothing here is saved: it is live demo state,
 * and it stands in for a real maintenance system.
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
  /** When a mechanic accepted the job (auto-dispatch or the accept button); he then walks over. */
  acceptedAt?: number;
  /** Which of the nine mechanics owns the job; assigned when the job is accepted. */
  mechanic?: number;
  /** The placed mechanic item that owns the job (auto-dispatch); he walks from his own spot. */
  mechanicId?: string;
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

/** The nine maintenance mechanics of the plant crew. */
const MECHANICS = [
  tr("정비 1팀 김태호", "Tech. Surachai", "ช่างสุรชัย"),
  tr("정비 1팀 박성민", "Tech. Niran", "ช่างนิรันดร์"),
  tr("정비 2팀 이준호", "Tech. Pongsak", "ช่างพงศักดิ์"),
  tr("정비 2팀 최영수", "Tech. Wirat", "ช่างวิรัตน์"),
  tr("정비 2팀 한지훈", "Tech. Chaiwat", "ช่างชัยวัฒน์"),
  tr("정비 3팀 강민준", "Tech. Somchai", "ช่างสมชาย"),
  tr("정비 3팀 윤서준", "Tech. Prasert", "ช่างประเสริฐ"),
  tr("정비 3팀 임도윤", "Tech. Anan", "ช่างอนันต์"),
  tr("정비 3팀 오지호", "Tech. Wichai", "ช่างวิชัย"),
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
  /** A mechanic takes an open request; the crew figure then walks to the machine in the 3D view. */
  accept: (machineId: string) => void;
  /** The assigned mechanic has reached the machine: the repair work itself starts. */
  startRepair: (machineId: string) => void;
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
    let ticket: RepairTicket = {
      no: `RP-${String(seq).padStart(4, "0")}`,
      machineId,
      symptom: pick(SYMPTOMS),
      // the mechanic is only decided when someone accepts the job
      technician: "",
      state: "reported",
      reportedAt: Date.now(),
      waitMs: 15000 + Math.random() * 30000,
      repairMs: 30000 + Math.random() * 60000,
      manual,
    };
    // auto-dispatch: the free placed mechanic closest to the broken machine takes the job at once
    const f = useFactory.getState();
    const machine = f.items.find((i) => i.id === machineId);
    const taken = new Set(
      Object.values(s.open).map((t) => t.mechanicId).filter((v): v is string => !!v),
    );
    let best: FactoryItem | undefined;
    let bestD = Infinity;
    for (const m of f.items) {
      if (m.kind !== "mechanic" || taken.has(m.id)) continue;
      const d = machine ? Math.hypot(m.x - machine.x, m.z - machine.z) : 0;
      if (d < bestD) {
        bestD = d;
        best = m;
      }
    }
    if (best) {
      const idx = f.items.filter((i) => i.kind === "mechanic").indexOf(best);
      ticket = {
        ...ticket,
        acceptedAt: Date.now(),
        mechanicId: best.id,
        technician: `${best.code ?? `M-${String(idx + 1).padStart(2, "0")}`} · ${best.name || tr("정비공", "Mechanic", "ช่างซ่อม")}`,
      };
    }
    set({
      seq,
      open: { ...s.open, [machineId]: ticket },
      count: { ...s.count, [machineId]: (s.count[machineId] ?? 0) + 1 },
    });
    announceBreakdown(machineId, s.sound);
  },
  accept: (machineId) => {
    const s = get();
    const ticket = s.open[machineId];
    if (!ticket || ticket.state !== "reported" || ticket.acceptedAt) return;
    // the mechanic with the lightest load takes the job; ties go to the lowest number
    const busy = new Map<number, number>();
    for (const t of Object.values(s.open)) {
      if (t.mechanic !== undefined) busy.set(t.mechanic, (busy.get(t.mechanic) ?? 0) + 1);
    }
    let mechanic = 0;
    for (let i = 1; i < MECHANICS.length; i++) {
      if ((busy.get(i) ?? 0) < (busy.get(mechanic) ?? 0)) mechanic = i;
    }
    set({
      open: {
        ...s.open,
        [machineId]: { ...ticket, acceptedAt: Date.now(), mechanic, technician: MECHANICS[mechanic] },
      },
    });
  },
  startRepair: (machineId) => {
    const s = get();
    const ticket = s.open[machineId];
    if (!ticket || ticket.state !== "reported" || !ticket.acceptedAt) return;
    set({
      open: { ...s.open, [machineId]: { ...ticket, state: "repairing", startedAt: Date.now() } },
    });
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
    // 12:00-13:00 lunch and 17:00-20:00 evening break: machines and crew stand down,
    // so downtime keeps counting but the repair clock itself is frozen
    const resting = isPlantBreak(new Date(now));
    for (const ticket of Object.values(open)) {
      downSec[ticket.machineId] = (downSec[ticket.machineId] ?? 0) + dtSec * DOWNTIME_SCALE;
      changed = true;
      if (ticket.state !== "repairing") continue;
      if (resting) {
        // hold the repair where it is by pushing its start along with the break
        open[ticket.machineId] = { ...ticket, startedAt: (ticket.startedAt ?? now) + dtSec * 1000 };
        continue;
      }
      // repairs finish on their own once started; unaccepted ones keep waiting for a mechanic
      if (now - (ticket.startedAt ?? now) >= ticket.repairMs) {
        delete open[ticket.machineId];
        closed = [{ ...ticket, closedAt: now }, ...closed].slice(0, LOG_LIMIT);
      }
    }
    if (changed) set({ open, downSec, closed });

    // nobody is reminded of anything and nothing breaks down while the plant is on break
    if (resting) return;
    // Voice reminders for tickets nobody has accepted yet (every minute, while reported).
    remindUnaccepted(get().open, now, get().sound);

    // A new breakdown now and then, only on machines that are actually running.
    if (!get().random || Object.keys(get().open).length >= MAX_OPEN || Math.random() > 0.2) return;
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
