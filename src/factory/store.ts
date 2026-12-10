import { create } from "zustand";
import { tr } from "@/lib/i18n";
import {
  DEFAULT_STAFF,
  isFlatArea,
  isMachineKind,
  isMultiStorey,
  isSiteProp,
  resizeOf,
  MAX_FLOORS,
  MAX_LAYER,
  isStructureKind,
  LAND,
  MACHINE_KINDS,
  MACHINES,
  STRUCTURES,
  type ItemKind,
  type MachineKind,
  type StructureKind,
} from "@/factory/catalog";

export type FactoryItem = {
  id: string;
  kind: ItemKind;
  x: number;
  z: number;
  /** Quarter turns (0-3) around the vertical axis. */
  rot: number;
  /** Footprint, structures only. */
  w?: number;
  d?: number;
      /** Optional name: shown on structures, used as the machine number on machines. */
      name?: string;
      /** Employee badge number, mechanic items only (e.g. M-01); shown on the crew tag. */
      code?: string;
  /** Number of storeys, office and building only. */
  floors?: number;
  /** Production line of a machine: lines 1-2 are Production Plant 1, lines 3-6 are Plant 2. */
  line?: number;
  /** Stacking level of a flat ground area (parking, road, walkway, floor pad): higher draws on top. */
  layer?: number;
  /** Driving circuit of a forklift: world-space waypoints it loops through while animated. */
  route?: { x: number; z: number }[];
};

export type Shift = "day" | "night";

export type FactoryLayout = {
  version: 1;
  items: FactoryItem[];
  staff: { day: number; night: number };
  machinesPerWorker: number;
  /** Which built-in additions this layout already has (see upgradeLayout). */
  defaults?: number;
  /** Site ground colour, repaintable in the editor. */
  groundColor?: string;
};

/** Bumped whenever new items are added to the built-in plant, so saved layouts can receive them. */
const DEFAULTS_VERSION = 5;

/** Default colour of the site ground; the editor can repaint it. */
export const DEFAULT_GROUND_COLOR = "#E9ECF3";
const isHexColor = (v: any) => typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v);

/** Lines 1 and 2 belong to Production Plant 1, lines 3 to 6 to Production Plant 2. */
export const LINES = [1, 2, 3, 4, 5, 6];
export const plantOfLine = (line: number) => (line <= 2 ? 1 : 2);
export const plantName = (plant: number) => `PRODUCTION PLANT ${plant}`;

/** Machine codes are MC-001, MC-002 ... */
export const machineCode = (n: number) => `MC-${String(n).padStart(3, "0")}`;
/** The lowest MC number not yet used in the layout. */
export function nextMachineCode(items: FactoryItem[]) {
  const used = new Set(items.map((i) => i.name));
  for (let n = 1; ; n++) if (!used.has(machineCode(n))) return machineCode(n);
}

/** The next free mechanic badge number: M-01, M-02, ... (used numbers are never reused). */
export const nextMechanicCode = (items: FactoryItem[]) => {
  let max = 0;
  for (const i of items) {
    const n = /^M-(\d+)$/i.exec(i.code ?? "");
    if (n) max = Math.max(max, Number(n[1]));
  }
  return `M-${String(max + 1).padStart(2, "0")}`;
};

const HISTORY_LIMIT = 60;

let seq = 0;
const newId = (kind: string) => `${kind}-${Date.now().toString(36)}-${(seq++).toString(36)}`;

export const snap = (v: number, step: number) => Math.round(v / step) * step;
export const snapFor = (kind: ItemKind) => (isMachineKind(kind) || isSiteProp(kind) ? 0.5 : 1);

/** Footprint of an item after rotation, in metres. */
export function footprint(item: FactoryItem): [number, number] {
  const w = isMachineKind(item.kind)
    ? MACHINES[item.kind].w
    : (item.w ?? STRUCTURES[item.kind as StructureKind].w);
  const d = isMachineKind(item.kind)
    ? MACHINES[item.kind].d
    : (item.d ?? STRUCTURES[item.kind as StructureKind].d);
  return item.rot % 2 ? [d, w] : [w, d];
}

/** Production zone of the real plant: a rectangle in plan pixels, a machine family and a head count. */
type Zone = {
  name: string;
  px: [number, number, number, number];
  kind: MachineKind;
  count: number;
  /** Production line the zone belongs to (estimate). */
  line: number;
};

/**
 * Starting plant, estimated from the satellite roof image and the machine installation plan
 * (plan drawing ~770 x 630 px, about 0.15 m per pixel, so the building is roughly 110 x 95 m).
 * Zone rectangles, machine families and counts per zone are estimates and add up to 339 machines.
 */
const PLAN = { scale: 0.15, cx: 390, cz: 312 };
const ZONES: Zone[] = [
  { name: "A", px: [15, 20, 190, 185], kind: "lathe", count: 45, line: 3 },
  { name: "B", px: [200, 20, 455, 155], kind: "lathe", count: 40, line: 4 },
  { name: "C", px: [462, 20, 690, 155], kind: "facing", count: 40, line: 5 },
  { name: "D", px: [105, 178, 360, 318], kind: "drill", count: 45, line: 6 },
  { name: "E", px: [370, 178, 470, 300], kind: "grinding", count: 28, line: 6 },
  { name: "F", px: [487, 178, 690, 318], kind: "planer", count: 22, line: 6 },
  { name: "G", px: [187, 368, 470, 455], kind: "boring", count: 35, line: 1 },
  { name: "H", px: [490, 368, 582, 455], kind: "welding", count: 8, line: 1 },
  { name: "I", px: [187, 472, 240, 600], kind: "grinding", count: 10, line: 2 },
  { name: "J", px: [247, 472, 470, 600], kind: "cutting", count: 32, line: 2 },
  { name: "K", px: [490, 472, 582, 600], kind: "welding", count: 16, line: 2 },
  { name: "L", px: [18, 192, 100, 340], kind: "polishing", count: 18, line: 3 },
];

/** Plan-pixel rectangle to a centred rectangle in metres. */
function planRect([x0, z0, x1, z1]: [number, number, number, number]) {
  const w = (x1 - x0) * PLAN.scale;
  const d = (z1 - z0) * PLAN.scale;
  return { x: ((x0 + x1) / 2 - PLAN.cx) * PLAN.scale, z: ((z0 + z1) / 2 - PLAN.cz) * PLAN.scale, w, d };
}

const half = (v: number) => Math.round(v * 2) / 2;

export function defaultLayout(): FactoryLayout {
  const items: FactoryItem[] = [];
  const structure = (
    id: string,
    kind: StructureKind,
    px: [number, number, number, number],
    name?: string,
    floors?: number,
  ) => {
    const r = planRect(px);
    items.push({
      id,
      kind,
      x: half(r.x),
      z: half(r.z),
      rot: 0,
      w: Math.round(r.w),
      d: Math.round(r.d),
      name,
      floors,
    });
  };
  // The building is L-shaped: a wide upper hall and a narrower lower hall.
  structure("hall-upper", "hall", [10, 12, 695, 348], plantName(2));
  structure("hall-lower", "hall", [180, 348, 625, 612], plantName(1));
  structure("room-qc", "room", [205, 322, 340, 362], "Quality Control Room");
  structure("room-tech", "room", [345, 322, 470, 362], "Technician Room");
  structure("room-part", "room", [525, 322, 602, 350], "Part Control Room");
  // test room (8 x 4 m) between the technician and part-control rooms, and offices filling the
  // rest of the room strip so it runs the whole length between the two plants
  structure("room-test", "room", [471, 322, 524, 349], "Test Room");
  structure("room-office-w", "room", [105, 322, 203, 362], "Office");
  structure("room-office-e", "room", [604, 322, 690, 362], "Office");
  structure("room-maint", "room", [698, 195, 765, 345], "Maintenance Shop");
  structure("room-store", "room", [630, 440, 765, 610], "Store Finish Good");
  structure("office-main", "office", [700, 30, 765, 165], undefined);
  // Separate buildings around the plant, positioned from the user's marked-up plan.
  structure("building-1", "building", [95, 350, 177, 610], tr("1동", "Building 1", "อาคาร 1"));
  structure("building-2", "building", [-113, 15, 7, 208], tr("2동", "Building 2", "อาคาร 2"));
  structure("canteen", "building", [800, 439, 947, 598], tr("구내식당", "Canteen", "โรงอาหาร"), 1);
  structure("parking-main", "parking", [-65, 380, 88, 610], undefined);

  // company sign wall at the entrance, and the area sign on the lawn in front of it
  items.push({ id: "sign-main", kind: "companysign", x: 2, z: 56, rot: 0, w: 14, d: 2.4 });
  items.push({ id: "sign-area", kind: "areaSign", x: 2, z: 62, rot: 0, w: 8, name: "FACTORY" });

  // Finished-goods store: two deep multi-level racks (8 bays of 6 slots each) running along
  // the room's long axis, with a wide picking aisle between them
  items.push({ id: "fg-rack-1", kind: "shelfMulti", x: 41, z: 32, rot: 1, w: 16, d: 2.4 });
  items.push({ id: "fg-rack-2", kind: "shelfMulti", x: 51, z: 32, rot: 1, w: 16, d: 2.4 });

  let no = 1;
  for (const zone of ZONES) {
    const r = planRect(zone.px);
    const spec = MACHINES[zone.kind];
    // Pick the column count whose cell shape best matches the machine footprint plus working space.
    let cols = 1;
    let best = Infinity;
    for (let c = 1; c <= zone.count; c++) {
      const rows = Math.ceil(zone.count / c);
      const px = r.w / c;
      const pz = r.d / rows;
      if (px < spec.w + 0.3 || pz < spec.d + 0.8) continue;
      const score = Math.abs(px / pz - (spec.w + 1) / (spec.d + 1.4));
      if (score < best) {
        best = score;
        cols = c;
      }
    }
    const rows = Math.ceil(zone.count / cols);
    for (let i = 0; i < zone.count; i++, no++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      items.push({
        id: `m-${String(no).padStart(3, "0")}`,
        kind: zone.kind,
        x: half(r.x - r.w / 2 + (r.w / cols) * (col + 0.5)),
        z: half(r.z - r.d / 2 + (r.d / rows) * (row + 0.5)),
        rot: 0,
        name: machineCode(no),
        line: zone.line,
      });
    }
  }
  return { version: 1, items, staff: { ...DEFAULT_STAFF }, machinesPerWorker: 1, defaults: DEFAULTS_VERSION, groundColor: DEFAULT_GROUND_COLOR };
}

/**
 * Bring a layout saved by an earlier build up to date without touching what the user arranged:
 * adds built-in items introduced since (company sign, test room, offices), names the two plants
 * and gives machines their production line. Runs once per layout.
 */
function upgradeLayout(layout: FactoryLayout): FactoryLayout {
  // mechanics placed before the badge feature pick up their employee codes (idempotent, every load)
  let base = layout;
  if (base.items.some((i) => i.kind === "mechanic" && !i.code)) {
    const items = [...base.items];
    for (let i = 0; i < items.length; i++)
      if (items[i].kind === "mechanic" && !items[i].code)
        items[i] = { ...items[i], code: nextMechanicCode(items) };
    base = { ...base, items };
  }
  if ((base.defaults ?? 0) >= DEFAULTS_VERSION) return base;
  const builtin = defaultLayout();
  const byId = new Map(builtin.items.map((i) => [i.id, i]));
  const lineByCode = new Map(builtin.items.filter((i) => i.line).map((i) => [i.name, i.line]));
  const items = base.items.map((it) => {
    if ((it.id === "hall-upper" || it.id === "hall-lower") && !it.name)
      return { ...it, name: byId.get(it.id)?.name };
    // the company sign wall is back at the entrance; an area sign parked there moves onto the lawn
    if (it.id === "sign-main" && it.kind === "areaSign") return { ...byId.get("sign-area")! };
    // the finished-goods racks follow the built-in placement: long side along the room
    if ((it.id === "fg-rack-1" || it.id === "fg-rack-2") && byId.has(it.id)) return { ...byId.get(it.id)! };
    if (isMachineKind(it.kind) && it.line === undefined && lineByCode.has(it.name))
      return { ...it, line: lineByCode.get(it.name) };
    return it;
  });
  const placed = new Set(items.map((i) => i.id));
  for (const id of ["sign-main", "sign-area", "room-test", "room-office-w", "room-office-e", "canteen", "fg-rack-1", "fg-rack-2"]) {
    const add = byId.get(id);
    if (add && !placed.has(id)) {
      items.push(add);
      placed.add(id);
    }
  }
  return { ...base, items, defaults: DEFAULTS_VERSION };
}

/** The editor starts from the built-in default plant; the saved SQLite copy arrives via syncLayoutFromServer. */
function loadLayout(): FactoryLayout {
  return defaultLayout();
}

/** Validate anything that claims to be a layout (saved data or an imported file). */
export function parseLayout(data: any): FactoryLayout | null {
  if (!data || !Array.isArray(data.items)) return null;
  const items: FactoryItem[] = [];
  for (const it of data.items) {
    if (!it || typeof it.kind !== "string") continue;
    if (!isMachineKind(it.kind) && !isStructureKind(it.kind)) continue;
    const x = Number(it.x);
    const z = Number(it.z);
    if (!Number.isFinite(x) || !Number.isFinite(z)) continue;
    const item: FactoryItem = {
      id: typeof it.id === "string" && it.id ? it.id : newId(it.kind),
      kind: it.kind,
      x,
      z,
      rot: ((Math.round(Number(it.rot) || 0) % 4) + 4) % 4,
    };
    if (isStructureKind(it.kind)) {
      const spec = STRUCTURES[it.kind];
      const min = isSiteProp(it.kind) ? 1 : 4;
      const resize = resizeOf(it.kind);
      // sides the user cannot resize always come from the catalog
      item.w = resize === "none" ? spec.w : Math.max(min, Number(it.w) || spec.w);
      item.d = resize === "both" ? Math.max(min, Number(it.d) || spec.d) : spec.d;
      if (isMultiStorey(it.kind) && Number(it.floors) >= 1)
        item.floors = Math.min(MAX_FLOORS, Math.round(Number(it.floors)));
      if (isFlatArea(it.kind) && Number.isFinite(Number(it.layer)))
        item.layer = Math.min(MAX_LAYER, Math.max(0, Math.round(Number(it.layer))));
    }
        if (typeof it.name === "string" && it.name) item.name = it.name.slice(0, 40);
        if (typeof it.code === "string" && it.code) item.code = it.code.slice(0, 12);
    if (isMachineKind(it.kind) && Number(it.line) >= 1) item.line = Math.min(99, Math.round(Number(it.line)));
    // forklift driving circuit: clamped world waypoints, at most 100 per vehicle
    if (it.kind === "forklift" && Array.isArray(it.route)) {
      const route = (it.route as any[])
        .filter((p) => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.z)))
        .slice(0, 100)
        .map((p) => ({
          x: Math.max(-LAND.w / 2, Math.min(LAND.w / 2, Number(p.x))),
          z: Math.max(-LAND.d / 2, Math.min(LAND.d / 2, Number(p.z))),
        }));
      if (route.length) item.route = route;
    }
    // layouts saved before machine codes became MC-xxx used zone prefixes such as A-001
    if (isMachineKind(it.kind) && item.name) {
      const old = /^[A-K]-(\d{3})$/.exec(item.name);
      if (old) item.name = `MC-${old[1]}`;
    }
    items.push(item);
  }
  const ids = new Set<string>();
  for (const it of items) {
    if (ids.has(it.id)) it.id = newId(it.kind);
    ids.add(it.id);
  }
  const n = (v: any, fallback: number) =>
    Number.isFinite(Number(v)) ? Math.max(0, Math.round(Number(v))) : fallback;
  return {
    version: 1,
    items,
    staff: { day: n(data.staff?.day, DEFAULT_STAFF.day), night: n(data.staff?.night, DEFAULT_STAFF.night) },
    machinesPerWorker: Math.min(4, Math.max(1, n(data.machinesPerWorker, 1))),
    defaults: n(data.defaults, 0),
    groundColor: isHexColor(data.groundColor) ? data.groundColor : DEFAULT_GROUND_COLOR,
  };
}

type FactoryState = FactoryLayout & {
  selectedId: string | null;
  /** Every selected item; selectedId is the primary one (inspector panel, rotate). */
  selectedIds: string[];
  /** Catalog item waiting to be placed with the next click, or null in select mode. */
  placing: ItemKind | null;
  shift: Shift;
  showRoof: boolean;
  /** People walk, type and work at their machines when on. */
  animate: boolean;
  /** Free 3D camera or a locked top-down floor plan. */
  view: "3d" | "plan";
  /** Production line shown in the editor: 0 shows every machine, 1-6 hides machines of other lines. */
  lineFilter: number;
  setLineFilter: (line: number) => void;
  /** Machine number typed in the editor filter: only machines whose number contains it are shown. */
  codeFilter: string;
  setCodeFilter: (code: string) => void;
  /** Machine picked in the read-only view inside the logistics world (shows its tag). */
  inspectId: string | null;
  /** Point the stand-alone viewer should look at; n changes on every request. */
  focus: { x: number; z: number; n: number } | null;
  past: FactoryItem[][];
  future: FactoryItem[][];
  select: (id: string | null) => void;
  /** Select several items at once (rubber-band on the ground); the first becomes primary. */
  selectMany: (ids: string[]) => void;
  setPlacing: (kind: ItemKind | null) => void;
  setShift: (shift: Shift) => void;
  setShowRoof: (show: boolean) => void;
  setAnimate: (on: boolean) => void;
  setView: (view: "3d" | "plan") => void;
  /** Repaint the site ground. */
  setGroundColor: (color: string) => void;
  setInspect: (id: string | null) => void;
  focusOn: (x: number, z: number) => void;
  add: (kind: ItemKind, x: number, z: number, rot?: number) => void;
  /**
   * Add a machine copied from the selected one (same kind and turn) under a machine code, on the
   * first free spot beside it. Returns false when no machine is selected.
   */
  addMachineLike: (name: string, line?: number) => boolean;
  remove: (id: string) => void;
  /** Delete several items at once (a multi-selection). */
  removeMany: (ids: string[]) => void;
  /** Move without recording history (while dragging); call commit() when the drag ends. */
  moveLive: (id: string, x: number, z: number) => void;
  /** Move several items at once without history (a hall dragged together with its machines). */
  moveManyLive: (moves: Record<string, { x: number; z: number }>) => void;
  commit: (before: FactoryItem[]) => void;
  rotate: (id: string) => void;
    patch: (
      id: string,
      change: Partial<Pick<FactoryItem, "x" | "z" | "w" | "d" | "name" | "code" | "floors" | "line" | "layer" | "route">>,
    ) => void;
  /** Move one forklift route waypoint while it is being dragged; commit afterwards. */
  patchRouteLive: (id: string, index: number, x: number, z: number) => void;
  setStaff: (shift: Shift, count: number) => void;
  setMachinesPerWorker: (n: number) => void;
  undo: () => void;
  redo: () => void;
  reset: () => void;
  /** Remove every item so the user can lay out the plant from scratch. */
  clearAll: () => void;
  load: (layout: FactoryLayout) => void;
};

export const clampToLand = (item: FactoryItem): FactoryItem => {
  const [w, d] = footprint(item);
  const mx = Math.max(0, LAND.w / 2 - w / 2);
  const mz = Math.max(0, LAND.d / 2 - d / 2);
  return { ...item, x: Math.min(mx, Math.max(-mx, item.x)), z: Math.min(mz, Math.max(-mz, item.z)) };
};

export const useFactory = create<FactoryState>((set, get) => {
  /** Apply a change to the item list and remember the previous list for undo. */
  const edit = (next: FactoryItem[], extra: Partial<FactoryState> = {}) =>
    set((s) => ({
      items: next,
      past: [...s.past.slice(-(HISTORY_LIMIT - 1)), s.items],
      future: [],
      ...extra,
    }));

  return {
    ...loadLayout(),
    selectedId: null,
    selectedIds: [],
    placing: null,
    shift: "day",
    showRoof: false,
    animate: true,
    view: "3d",
    lineFilter: 0,
    setLineFilter: (lineFilter) => set({ lineFilter }),
    codeFilter: "",
    setCodeFilter: (codeFilter) => set({ codeFilter }),
    inspectId: null,
    focus: null,
    past: [],
    future: [],
    select: (id) => set({ selectedId: id, selectedIds: id ? [id] : [] }),
    selectMany: (ids) => set({ selectedIds: ids, selectedId: ids[0] ?? null }),
    setPlacing: (kind) => set({ placing: kind, selectedId: kind ? null : get().selectedId, selectedIds: kind ? [] : get().selectedIds }),
    setShift: (shift) => set({ shift }),
    setShowRoof: (showRoof) => set({ showRoof }),
    setAnimate: (animate) => set({ animate }),
    setView: (view) => set({ view }),
    setGroundColor: (groundColor) => set({ groundColor }),
    setInspect: (inspectId) => set({ inspectId }),
    focusOn: (x, z) => set((s) => ({ focus: { x, z, n: (s.focus?.n ?? 0) + 1 } })),
    add: (kind, x, z, rot = 0) => {
      const step = snapFor(kind);
      const item = clampToLand({
        id: newId(kind),
        kind,
        x: snap(x, step),
        z: snap(z, step),
        rot,
        // a fresh flat area lands on the top layer so it draws over existing pads and roads
        ...(isFlatArea(kind) && kind !== "room" ? { layer: MAX_LAYER } : {}),
        ...(isStructureKind(kind)
          ? {
              w: STRUCTURES[kind].w,
              d: STRUCTURES[kind].d,
              // a freshly placed mechanic gets the next free employee badge number
              ...(kind === "mechanic" ? { code: nextMechanicCode(get().items) } : {}),
            }
          : { name: nextMachineCode(get().items) }),
      });
      edit([...get().items, item], { selectedId: item.id, placing: null });
    },
    addMachineLike: (name, line) => {
      const src = get().items.find((i) => i.id === get().selectedId);
      if (!src || !isMachineKind(src.kind)) return false;
      const spec = MACHINES[src.kind as MachineKind];
      const stepX = spec.w + 0.6;
      const stepZ = spec.d + 0.6;
      const machines = get().items.filter((i) => isMachineKind(i.kind));
      const taken = (x: number, z: number) =>
        machines.some((m) => Math.abs(m.x - x) < stepX - 0.1 && Math.abs(m.z - z) < stepZ - 0.1);
      // walk right along the source's row, then down to the next row, until a spot is free
      let x = src.x;
      let z = src.z;
      for (let n = 0; n < 400 && taken(x, z); n++) {
        x += stepX;
        if (n % 40 === 39) {
          x = src.x;
          z += stepZ;
        }
      }
      const item = clampToLand({
        id: newId(src.kind),
        kind: src.kind,
        x,
        z,
        rot: src.rot,
        name,
        ...(line ? { line } : {}),
      });
      edit([...get().items, item], { selectedId: item.id, placing: null });
      return true;
    },
    remove: (id) => {
      if (!get().items.some((i) => i.id === id)) return;
      edit(
        get().items.filter((i) => i.id !== id),
        {
          selectedId: get().selectedId === id ? null : get().selectedId,
          selectedIds: get().selectedIds.filter((s) => s !== id),
        },
      );
    },
    removeMany: (ids) => {
      const kill = new Set(ids);
      const next = get().items.filter((i) => !kill.has(i.id));
      if (next.length === get().items.length) return;
      edit(next, {
        selectedId: get().selectedId && kill.has(get().selectedId) ? null : get().selectedId,
        selectedIds: [],
      });
    },
    moveLive: (id, x, z) =>
      set((s) => ({
        items: s.items.map((i) =>
          i.id === id && !isPinned(i)
            ? clampToLand({ ...i, x: snap(x, snapFor(i.kind)), z: snap(z, snapFor(i.kind)) })
            : i,
        ),
      })),
    moveManyLive: (moves) =>
      set((s) => ({
        items: s.items.map((i) =>
          moves[i.id] && !isPinned(i) ? { ...i, x: moves[i.id].x, z: moves[i.id].z } : i,
        ),
      })),
    commit: (before) =>
      set((s) =>
        before === s.items ? s : { past: [...s.past.slice(-(HISTORY_LIMIT - 1)), before], future: [] },
      ),
    rotate: (id) =>
      edit(get().items.map((i) => (i.id === id ? clampToLand({ ...i, rot: (i.rot + 1) % 4 }) : i))),
    patch: (id, change) =>
      edit(
        get().items.map((i) => {
          if (i.id !== id) return i;
          // pinned pieces keep their spot: X/Z edits are silently ignored
          if (isPinned(i)) {
            if (change.x !== undefined) change = { ...change, x: i.x };
            if (change.z !== undefined) change = { ...change, z: i.z };
          }
          const next = { ...i, ...change };
          const min = isSiteProp(i.kind) ? 1 : 4;
          if (change.w !== undefined) next.w = Math.min(LAND.w, Math.max(min, Math.round(change.w) || min));
          if (change.d !== undefined) next.d = Math.min(LAND.d, Math.max(min, Math.round(change.d) || min));
          if (next.floors !== undefined)
            next.floors = Math.min(MAX_FLOORS, Math.max(1, Math.round(next.floors) || 1));
          if (next.layer !== undefined)
            next.layer = Math.min(MAX_LAYER, Math.max(0, Math.round(next.layer) || 0));
          return clampToLand(next);
        }),
      ),
    patchRouteLive: (id, index, x, z) =>
      set((s) => ({
        items: s.items.map((i) =>
          i.id === id && i.route?.[index]
            ? { ...i, route: i.route.map((p, j) => (j === index ? { x, z } : p)) }
            : i,
        ),
      })),
    setStaff: (shift, count) =>
      set((s) => ({ staff: { ...s.staff, [shift]: Math.max(0, Math.min(9999, Math.round(count) || 0)) } })),
    setMachinesPerWorker: (n) => set({ machinesPerWorker: Math.min(4, Math.max(1, Math.round(n) || 1)) }),
    undo: () =>
      set((s) => {
        const prev = s.past[s.past.length - 1];
        if (!prev) return s;
        return { items: prev, past: s.past.slice(0, -1), future: [s.items, ...s.future], selectedId: null, selectedIds: [] };
      }),
    redo: () =>
      set((s) => {
        const next = s.future[0];
        if (!next) return s;
        return { items: next, past: [...s.past, s.items], future: s.future.slice(1), selectedId: null, selectedIds: [] };
      }),
    clearAll: () => edit([], { selectedId: null, selectedIds: [], placing: null }),
    reset: () => {
      const d = defaultLayout();
      edit(d.items, {
        staff: d.staff,
        machinesPerWorker: d.machinesPerWorker,
        groundColor: d.groundColor,
        selectedId: null,
        selectedIds: [],
        placing: null,
      });
    },
    load: (raw) => {
      const layout = upgradeLayout(raw);
      edit(layout.items, {
        staff: layout.staff,
        machinesPerWorker: layout.machinesPerWorker,
        groundColor: layout.groundColor ?? DEFAULT_GROUND_COLOR,
        selectedId: null,
        selectedIds: [],
        placing: null,
      });
    },
  };
});

/** The part of the state that is saved and exported. */
export const currentLayout = (): FactoryLayout => {
  const s = useFactory.getState();
  return {
    version: 1,
    items: s.items,
    staff: s.staff,
    machinesPerWorker: s.machinesPerWorker,
    defaults: DEFAULTS_VERSION,
    groundColor: s.groundColor,
  };
};

// Saves are manual only: the Save button on /factory calls saveNow() below.
// No autosave — a stale tab must never be able to overwrite the stored layout by itself.

/** Push a layout JSON to the server copy (SQLite); failures are logged so a dead server is not silent. */
const saveLayoutToServer = (json: string): void => {
  void fetch("/api/factory-layout", {
    method: "PUT",
    headers: { "content-type": "application/json" },
    body: json,
  })
    .then((res) => {
      if (!res.ok) console.warn("factory layout: server refused the save (" + res.status + ")");
    })
    .catch(() => console.warn("factory layout: server unreachable, layout not saved"));
};

/** Save the current layout to SQLite right away (the Save button is the only writer). */
export const saveNow = async (): Promise<boolean> => {
  try {
    const res = await fetch("/api/factory-layout", {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(currentLayout()),
    });
    if (!res.ok) console.warn("factory layout: server refused the save (" + res.status + ")");
    return res.ok;
  } catch {
    console.warn("factory layout: server unreachable, layout not saved");
    return false;
  }
};

let synced = false;

/**
 * Pull the saved layout from SQLite once per page load: the server copy wins, and when the server
 * has nothing yet the current layout seeds it. Retries briefly so a dev-server restart mid-load
 * does not leave the editor on the empty default plant; offline it just runs in memory.
 */
export const syncLayoutFromServer = async (): Promise<void> => {
  if (synced) return;
  synced = true;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch("/api/factory-layout");
      if (!res.ok) throw new Error(String(res.status));
      const body = (await res.json()) as { layout: FactoryLayout | null };
      if (body.layout) {
        useFactory.getState().load(body.layout);
      } else {
        saveLayoutToServer(JSON.stringify(currentLayout()));
      }
      return;
    } catch {
      await new Promise((r) => setTimeout(r, 1000));
    }
  }
  console.warn("factory layout: could not reach the server, showing the default plant");
};

/** Machines that count in the plant totals: machine kinds whose layout name starts with "MC-". */
export const isMcMachine = (i: FactoryItem) => isMachineKind(i.kind) && /^MC-/i.test((i.name ?? "").trim());

/** The ERP fields that decide whether a machine is working: its state and this shift's plan. */
export type ErpRunRows = Record<string, { state: string; plan: number }>;

/**
 * Machines in a stable order, plus which of them are running. Running comes from the ERP rows
 * (state "running" with a plan above 0, matched by machine code); a machine with no row or no plan
 * is off. Operators stand at every machinesPerWorker-th running machine.
 */
export function staffing(items: FactoryItem[], erp: ErpRunRows, machinesPerWorker: number) {
  const machines = items.filter(isMcMachine);
  const total = machines.length;
  const runningIds = new Set<string>();
  const attendedIds: string[] = [];
  for (const m of machines) {
    const row = erp[(m.name ?? "").replace(/\s+/g, "").toUpperCase()];
    if (!row || row.state !== "running" || row.plan <= 0) continue;
    if (runningIds.size % machinesPerWorker === 0) attendedIds.push(m.id);
    runningIds.add(m.id);
  }
  const running = runningIds.size;
  return { machines, total, running, idle: total - running, workers: attendedIds.length, runningIds, attendedIds };
}

export const countByKind = (items: FactoryItem[]) => {
  const out = {} as Record<MachineKind, number>;
  for (const k of MACHINE_KINDS) out[k] = 0;
  for (const i of items) if (isMachineKind(i.kind)) out[i.kind]++;
  return out;
};

/** Storeys of an office/building item, falling back to the catalog default. */
export const floorsOf = (item: FactoryItem) =>
  Math.min(MAX_FLOORS, Math.max(1, item.floors ?? STRUCTURES[item.kind as StructureKind]?.floors ?? 1));

/** Items welded in place: the seated office worker cannot be dragged, typed or carried to a new spot. */
export const isPinned = (item: FactoryItem) => item.kind === "deskworker";
