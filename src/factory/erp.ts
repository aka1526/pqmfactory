import { useEffect } from "react";
import { create } from "zustand";
import { announceBreakdown, announceBreakdownCode, remindUnaccepted } from "@/factory/alerts";
import { useFaults, type RepairTicket } from "@/factory/faults";
import { useFactory } from "@/factory/store";

/**
 * Live data from the Laravel ERP, fetched through the app's own /api/erp/* proxies.
 *
 * Machine codes are matched against the saved layout (the layout is the authority): an ERP row
 * only applies to a machine whose layout name matches, ignoring case and inner spaces, so the
 * ERP's "MC- 561" still reaches the layout's MC-561. Machines without an ERP row keep running
 * on the built-in simulation.
 */
export type ErpMachineState = "running" | "idle" | "down" | "repair";

/** One routing operation (jrt_sch_mst) run on a machine: operation number, work center, s/pc. */
export type StdOp = { oper: number; operName?: string; wc: string; seconds: number };

export type ErpStatus = {
  machineCode: string;
  state: ErpMachineState;
  operator: string;
  /** Operator's employee name; when missing, the ERP's `operator` (also the name) is used. */
  empName?: string;
  /** Operator's employee code (employee_mst.emp_num); older ERP builds do not send it. */
  empCode?: string;
  /** Operation name(s) the machine runs today (jrtresourcegroup_mst.rgid), e.g. "Line2-SERRATION-RACKING". */
  operName?: string;
  /** Standard seconds per piece from the job routing: the sum of this machine's operations. */
  stdCycleTime?: number;
  /** The routing operations this machine runs today, with their standard seconds per piece. */
  stdOps?: StdOp[];
  jobName: string;
  itemCode: string;
  plan: number;
  ok: number;
  ng: number;
  diff: number;
  cycleTime: number;
  line: number | null;
  shift: "day" | "night";
};

export type ErpTicket = {
  no: string;
  machineCode: string;
  symptom: string;
  state: "reported" | "repairing";
  technician: string | null;
  reportedAt: string;
  acceptedAt: string | null;
  closedAt: string | null;
};

/** ERP machine codes are compared layout-style: case-insensitive with spaces removed. */
export const codeKey = (code: string) => code.replace(/\s+/g, "").toUpperCase();

type ErpState = {
  /** True once at least one successful fetch has completed. */
  live: boolean;
  /** When the last successful poll finished (epoch ms); null until then. */
  fetchedAt: number | null;
  /** Status rows by layout-style machine code. */
  status: Record<string, ErpStatus>;
  /** Machine names from the ERP master list, by layout-style machine code. */
  names: Record<string, string>;
  /** Every machine of the ERP master list, as the ERP spells its code. */
  master: { code: string; name: string; line: number | null; active: boolean }[];
  /** Newest open ticket per machine code. */
  tickets: Record<string, ErpTicket>;
  refresh: () => Promise<void>;
};

/** The layout item for an ERP machine code, or null when that machine is not on the layout. */
function layoutItemByCode(code: string) {
  const key = codeKey(code);
  return useFactory.getState().items.find((i) => i.name && codeKey(i.name) === key) ?? null;
}

export const useErp = create<ErpState>((set, get) => ({
  live: false,
  fetchedAt: null,
  status: {},
  names: {},
  master: [],
  tickets: {},
  refresh: async () => {
    try {
      // the machine master changes rarely: load it once, retry on later polls if it failed
      if (!Object.keys(get().names).length) {
        try {
          const mRes = await fetch("/api/erp/machines", { cache: "no-store" });
          if (mRes.ok) {
            const names: Record<string, string> = {};
            const list = await mRes.json();
            for (const m of list)
              if (m?.machineCode && m?.name) names[codeKey(String(m.machineCode))] = String(m.name).replace(/\s+/g, " ").trim();
            set({
              names,
              master: list.filter((m: any) => m?.machineCode).map((m: any) => ({
                code: String(m.machineCode).replace(/\s+/g, " ").trim(),
                name: String(m.name ?? "").replace(/\s+/g, " ").trim(),
                line: typeof m.line === "number" ? m.line : null,
                active: m.active !== false,
              })),
            });
          }
        } catch {}
      }
      const [sRes, tRes] = await Promise.all([
        fetch("/api/erp/machine-status", { cache: "no-store" }),
        fetch("/api/erp/repairs?status=open", { cache: "no-store" }),
      ]);
      // both failing usually means the ERP is down: keep showing the last data, just not "live"
      if (!sRes.ok && !tRes.ok) {
        set({ live: false });
        return;
      }
      const status: Record<string, ErpStatus> = {};
      if (sRes.ok) {
        const data = await sRes.json();
        for (const row of data?.machines ?? []) status[codeKey(String(row.machineCode))] = row;
      }
      const prevTickets = get().tickets;
      const tickets: Record<string, ErpTicket> = {};
      if (tRes.ok) {
        const list = await tRes.json();
        for (const row of Array.isArray(list) ? list : []) {
          const key = codeKey(String(row.machineCode));
          const prev = tickets[key];
          if (!prev || Date.parse(row.reportedAt) > Date.parse(prev.reportedAt)) tickets[key] = row;
        }
      }
      set({ live: true, fetchedAt: Date.now(), status, tickets });
      // the tickets that existed at first load are old news; afterwards every machine that
      // newly shows a ticket gets the same spoken breakdown announcement as simulated ones —
      // machines without a layout spot are still announced, by their ERP code
      for (const [key, t] of Object.entries(tickets)) {
        if (firstFetch || prevTickets[key]) continue;
        const item = layoutItemByCode(t.machineCode);
        if (item) announceBreakdown(item.id, useFaults.getState().sound);
        else announceBreakdownCode(t.machineCode, useFaults.getState().sound);
      }
      firstFetch = false;
    } catch {
      set({ live: false });
    }
  },
}));

let firstFetch = true;

let pollers = 0;
let timer: ReturnType<typeof setInterval> | null = null;

/** Polls the ERP proxies once a minute while at least one mounted view needs the data. */
export function useErpTicker() {
  useEffect(() => {
    pollers++;
    useErp.getState().refresh();
    if (!timer) timer = setInterval(() => {
      useErp.getState().refresh();
      // ERP tickets waiting for a technician join the 60-second spoken reminder, like simulated
      // ones; machines without a layout spot are reminded by their ERP code
      const erp = useErp.getState();
      const waiting: Record<string, RepairTicket> = {};
      for (const t of Object.values(erp.tickets)) {
        if (t.state !== "reported") continue;
        const item = layoutItemByCode(t.machineCode);
        if (item) waiting[item.id] = erpTicketAsTicket(t, item.id);
        else {
          const fakeId = `erp:${codeKey(t.machineCode)}`;
          waiting[fakeId] = erpTicketAsTicket(t, fakeId);
        }
      }
      remindUnaccepted(waiting, Date.now(), useFaults.getState().sound);
    }, 60_000);
    return () => {
      pollers--;
      if (pollers === 0 && timer) {
        clearInterval(timer);
        timer = null;
      }
    };
  }, []);
}

/** Shapes an ERP ticket like a simulated one so the existing ticket lists can render it. */
export function erpTicketAsTicket(t: ErpTicket, machineId: string): RepairTicket {
  return {
    no: t.no,
    machineId,
    symptom: t.symptom,
    technician: t.technician ?? "",
    state: t.state,
    reportedAt: Date.parse(t.reportedAt) || Date.now(),
    acceptedAt: t.acceptedAt ? Date.parse(t.acceptedAt) : undefined,
    waitMs: 0,
    repairMs: 0,
    manual: true,
  };
}

/** The machine's name as the ERP has it (e.g. "AKEBONO - 2T"), or the layout's type label until it loads. */
export function useMachineName(code: string | undefined, fallback: string) {
  return useErp((s) => (code ? s.names[codeKey(code)] : undefined)) ?? fallback;
}
