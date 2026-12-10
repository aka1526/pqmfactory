import { MapControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useContext, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  BoxGeometry,
  CanvasTexture,
  Color,
  EdgesGeometry,
  MeshBasicMaterial,
  MOUSE,
  MeshStandardMaterial,
  Object3D,
  Plane,
  SphereGeometry,
  TOUCH,
  Vector3,
  type InstancedMesh,
  type Mesh,
} from "three";
import {
  isFlatArea,
  isMachineKind,
  isMultiStorey,
  isSiteProp,
  LAND,
  MACHINE_KINDS,
  MACHINES,
  STRUCTURES,
  type MachineKind,
  type StructureKind,
} from "@/factory/catalog";
import { AreaSign } from "@/factory/area-sign";
import { CompanySign } from "@/factory/company-sign";
import { AutoDoor, AutoRollDoor, AutoSlideDoor, HallDoor, RoomSlider, doorWorld } from "@/factory/doors";
import { Editable } from "@/factory/editable";
import { codeKey, erpTicketAsTicket, useErp } from "@/factory/erp";
import { useFaults, useFaultTicker, type RepairTicket } from "@/factory/faults";
import { machineGeometry } from "@/factory/machine-geometry";
import { FLOOR_H, OfficeBlock } from "@/factory/office-block";
import { cutRun, operatorGeometry, propParts, SHOULDERS, type Part, type WallGap, type WallGaps } from "@/factory/parts";
import { LivingParts, ForkliftVehicle, Parts, PatrollingParts, seedOf, type PatrolStop } from "@/factory/props";
import { useNow } from "@/factory/production";
import {
  clampToLand,
  floorsOf,
  footprint,
  LINES,
  snap,
  snapFor,
  staffing,
  useFactory,
  type FactoryItem,
  type Shift,
} from "@/factory/store";
import { tr } from "@/lib/i18n";
import { isEveningBreak, isLunchBreak, isPlantBreak, LUNCH_END_MIN, LUNCH_START_MIN, minutesOfDay } from "@/lib/worktime";
import { Html } from "@/three/html";

const GROUND = new Plane(new Vector3(0, 1, 0), 0);
const hit = new Vector3();
const dummy = new Object3D();
const tint = new Color();

/** Pointer state shared by the scene pieces without re-rendering React on every mouse move. */
const pointer = { x: 0, z: 0, valid: false };
const ghost = { rot: 0 };
type Drag = {
  id: string;
  ox: number;
  oz: number;
  before: FactoryItem[];
  start: FactoryItem;
  /** Machines standing inside a dragged hall move with it. */
  riders: { id: string; x: number; z: number }[];
  moved: boolean;
  /** Screen position where the press began, to tell a click from a drag. */
  sx: number;
  sy: number;
};
let drag: Drag | null = null;
/** The piece the pointer went down on, and whether it was already selected at that moment:
 *  a plain second click on it drops the selection, a first click keeps it. */
let press: { id: string; wasSelected: boolean } | null = null;

/** Rubber-band marquee: the screen rectangle drawn on bare ground to select many items at once. */
const band = { on: false, sx: 0, sy: 0, x: 0, y: 0 };
let bandEl: HTMLDivElement | null = null;
const bandPaint = () => {
  if (!bandEl) return;
  const x = Math.min(band.sx, band.x);
  const y = Math.min(band.sy, band.y);
  bandEl.style.left = `${x}px`;
  bandEl.style.top = `${y}px`;
  bandEl.style.width = `${Math.abs(band.x - band.sx)}px`;
  bandEl.style.height = `${Math.abs(band.y - band.sy)}px`;
};

const groundPoint = (e: ThreeEvent<PointerEvent | MouseEvent>) => e.ray.intersectPlane(GROUND, hit);

function useItemHandlers() {
  const controls = useThree((s) => s.controls) as any;
  return useMemo(
    () => ({
      down: (e: ThreeEvent<PointerEvent>, id: string) => {
        const s = useFactory.getState();
        if (s.placing || e.button !== 0) return;
        const item = s.items.find((i) => i.id === id);
        const p = groundPoint(e);
        if (!item || !p) return;
        e.stopPropagation();
        press = { id, wasSelected: s.selectedId === id };
        // a piece that is part of a multi-selection drags the whole selection with it
        const group = s.selectedIds.includes(id) ? s.selectedIds : null;
        if (!group) s.select(id);
        // the seated office worker is welded in place: clicking selects it, but it never drags
        if (item.kind === "deskworker") return;
        const riders: Drag["riders"] = [];
        const seen = new Set<string>([id]);
        if (group)
          for (const gid of group) {
            if (seen.has(gid)) continue;
            const m = s.items.find((i) => i.id === gid);
            if (m) {
              riders.push({ id: m.id, x: m.x, z: m.z });
              seen.add(gid);
            }
          }
        if (item.kind === "hall") {
          const [w, d] = footprint(item);
          for (const m of s.items)
            if (
              !seen.has(m.id) &&
              (isMachineKind(m.kind) || m.kind === "room" || isSiteProp(m.kind)) &&
              Math.abs(m.x - item.x) <= w / 2 &&
              Math.abs(m.z - item.z) <= d / 2
            ) {
              riders.push({ id: m.id, x: m.x, z: m.z });
              seen.add(m.id);
            }
        }
        drag = {
          id,
          ox: p.x - item.x,
          oz: p.z - item.z,
          before: s.items,
          start: item,
          riders,
          moved: false,
          sx: e.nativeEvent.clientX,
          sy: e.nativeEvent.clientY,
        };
        if (controls) controls.enabled = false;
      },
      click: (e: ThreeEvent<MouseEvent>, id?: string) => {
        // While placing, let the click fall through to the ground so the new item lands here.
        const s = useFactory.getState();
        if (s.placing) return;
        // A second plain click on the piece that was already selected when this press began
        // falls through to the ground, which clears the selection: that is how you get off it.
        if (id && press && press.id === id && press.wasSelected) return;
        e.stopPropagation();
      },
    }),
    [controls],
  );
}

function Ground() {
  const controls = useThree((s) => s.controls) as any;
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const groundColor = useFactory((s) => s.groundColor);
  useEffect(() => {
    // pick every item whose centre falls inside the finished rubber band
    const finish = () => {
      if (band.on) {
        band.on = false;
        if (bandEl) bandEl.style.display = "none";
        const wide = Math.abs(band.x - band.sx) > 6 || Math.abs(band.y - band.sy) > 6;
        if (wide) {
          const s = useFactory.getState();
          const rect = gl.domElement.getBoundingClientRect();
          const x0 = Math.min(band.sx, band.x);
          const x1 = Math.max(band.sx, band.x);
          const y0 = Math.min(band.sy, band.y);
          const y1 = Math.max(band.sy, band.y);
          const v = new Vector3();
          const ids: string[] = [];
          for (const it of s.items) {
            v.set(it.x, 1, it.z).project(camera);
            if (v.z > 1) continue; // behind the camera
            const px = rect.left + (v.x * 0.5 + 0.5) * rect.width;
            const py = rect.top + (-v.y * 0.5 + 0.5) * rect.height;
            if (px >= x0 && px <= x1 && py >= y0 && py <= y1) ids.push(it.id);
          }
          if (ids.length) s.selectMany(ids);
        }
      }
      if (drag) {
        if (drag.moved) useFactory.getState().commit(drag.before);
        drag = null;
      }
      // always give the camera back, even if the press was never registered as a drag
      if (controls) controls.enabled = true;
    };
    const onMove = (e: PointerEvent) => {
      if (!band.on) return;
      band.x = e.clientX;
      band.y = e.clientY;
      bandPaint();
    };
    window.addEventListener("pointerup", finish);
    window.addEventListener("pointercancel", finish);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("blur", finish);
    return () => {
      window.removeEventListener("pointerup", finish);
      window.removeEventListener("pointercancel", finish);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("blur", finish);
    };
  }, [controls, camera, gl]);

  // press on bare ground: start a rubber band to select many items in one go
  const down = (e: ThreeEvent<PointerEvent>) => {
    const s = useFactory.getState();
    if (drag || s.placing || e.button !== 0) return;
    band.on = true;
    band.sx = band.x = e.nativeEvent.clientX;
    band.sy = band.y = e.nativeEvent.clientY;
    bandPaint();
    if (bandEl) bandEl.style.display = "block";
    s.select(null);
    if (controls) controls.enabled = false;
  };

  const move = (e: ThreeEvent<PointerEvent>) => {
    const p = groundPoint(e);
    if (!p) return;
    pointer.x = p.x;
    pointer.z = p.z;
    pointer.valid = true;
    if (!drag) return;
    // ignore pointer trembling so a plain click never nudges the piece or writes history
    if (Math.hypot(e.nativeEvent.clientX - drag.sx, e.nativeEvent.clientY - drag.sy) < 4) return;
    const s = useFactory.getState();
    const step = snapFor(drag.start.kind);
    const next = clampToLand({ ...drag.start, x: snap(p.x - drag.ox, step), z: snap(p.z - drag.oz, step) });
    const dx = next.x - drag.start.x;
    const dz = next.z - drag.start.z;
    const moves: Record<string, { x: number; z: number }> = { [drag.id]: { x: next.x, z: next.z } };
    for (const r of drag.riders) moves[r.id] = { x: r.x + dx, z: r.z + dz };
    s.moveManyLive(moves);
    drag.moved = true;
  };

  const click = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 4) return; // the camera was dragged, not clicked
    const s = useFactory.getState();
    const p = groundPoint(e);
    if (s.placing && p) s.add(s.placing, p.x, p.z, ghost.rot);
    else s.select(null);
  };

  return (
    <group>
      {/* Surroundings and the plot itself */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.06}>
        <planeGeometry args={[2400, 2400]} />
        <meshStandardMaterial color="#DCE5D2" roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02}>
        <planeGeometry args={[LAND.w, LAND.d]} />
        <meshStandardMaterial color={groundColor} roughness={0.95} />
      </mesh>
      <gridHelper args={[Math.max(LAND.w, LAND.d), Math.max(LAND.w, LAND.d) / 10, "#B4BDD0", "#D5DBE8"]} />
      {/* Invisible catcher for pointer moves and clicks anywhere on the ground plane */}
      <mesh
        rotation-x={-Math.PI / 2}
        onPointerDown={down}
        onPointerMove={move}
        onClick={click}
        onPointerLeave={() => (pointer.valid = false)}
      >
        <planeGeometry args={[2400, 2400]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </group>
  );
}

const UNIT_BOX = new BoxGeometry(1, 1, 1);
const matCache = new Map<string, MeshStandardMaterial>();
const mat = (color: string, opacity = 1) => {
  const key = `${color}|${opacity}`;
  let m = matCache.get(key);
  if (!m) {
    m = new MeshStandardMaterial({ color, roughness: 0.85, transparent: opacity < 1, opacity });
    matCache.set(key, m);
  }
  return m;
};

function Slab({
  s,
  p,
  c,
  o = 1,
}: {
  s: [number, number, number];
  p: [number, number, number];
  c: string;
  o?: number;
}) {
  return <mesh geometry={UNIT_BOX} material={mat(c, o)} scale={s} position={p} />;
}

const CANTEEN_ID = "canteen";

/** The full maintenance crew: nine mechanics, one of whom takes each accepted repair job. */
const MECHANIC_COUNT = 9;

/** The canteen building, if this layout has one. */
function useCanteen() {
  return useFactory((s) => s.items.find((i) => i.id === CANTEEN_ID));
}

/** Lunch table centres inside a canteen footprint: a grid that keeps aisles along the walls. */
function canteenTables(w: number, d: number) {
  const out: { x: number; z: number }[] = [];
  for (let z = -d / 2 + 2.8; z <= d / 2 - 2.8; z += 2.7)
    for (let x = -w / 2 + 2.4; x <= w / 2 - 2.4; x += 2.4) out.push({ x, z });
  return out;
}

/** Bench spots around the canteen tables, four per table facing in; where the crew sits at lunch. */
function canteenSeats(item: FactoryItem) {
  const spec = STRUCTURES.building;
  const w = item.w ?? spec.w;
  const d = item.d ?? spec.d;
  const out: { x: number; z: number; yaw: number }[] = [];
  for (const t of canteenTables(w, d))
    out.push(
      { x: item.x + t.x, z: item.z + t.z - 0.85, yaw: 0 },
      { x: item.x + t.x, z: item.z + t.z + 0.85, yaw: Math.PI },
      { x: item.x + t.x - 1, z: item.z + t.z, yaw: Math.PI / 2 },
      { x: item.x + t.x + 1, z: item.z + t.z, yaw: -Math.PI / 2 },
    );
  return out;
}

/** Shortest signed turn from angle a to angle b, wrapped to [-π, π]. */
function turnTo(a: number, b: number) {
  let r = (b - a) % (Math.PI * 2);
  if (r > Math.PI) r -= Math.PI * 2;
  if (r < -Math.PI) r += Math.PI * 2;
  return r;
}

/** The canteen interior: low glazed walls with a sliding door, food and snack counters on the back
 *  wall, drink fridges against the side wall, and a grid of dining tables for the lunch break.
 *  Doors and windows placed on its walls cut passages through, like halls and rooms. */
function CanteenBuilding({
  w,
  d,
  showRoof,
  cuts,
}: {
  w: number;
  d: number;
  showRoof: boolean;
  cuts?: WallGaps;
}) {
  const h = 2.4;
  const t = 0.3;
  const glass = { c: "#A9CBEE", o: 0.55 };
  const tables = useMemo(() => canteenTables(w, d), [w, d]);
  const doorW = 4.4;
  const seg = (w - doorW) / 2;
  const wallC = "#EDE6DC";
  // solid wall runs split around the built-in sliding door and any placed doors or windows
  const walls = useMemo(
    () => ({
      back: cutRun(w, h, t, 0, cuts?.back ?? [], "x", -d / 2 + t / 2),
      front: cutRun(
        w,
        h,
        t,
        0,
        [{ a: -doorW / 2, b: doorW / 2, top: h - 0.5 }, ...(cuts?.front ?? [])],
        "x",
        d / 2 - t / 2,
      ),
      left: cutRun(d, h, t, 0, cuts?.left ?? [], "z", -w / 2 + t / 2),
      right: cutRun(d, h, t, 0, cuts?.right ?? [], "z", w / 2 - t / 2),
    }),
    [w, d, h, t, doorW, cuts],
  );
  // window bands skip placed openings too
  const bands = useMemo(
    () => ({
      back: cutRun(w - 2, 0.9, 0.06, 1.0, cuts?.back ?? [], "x", -d / 2 + 0.02),
      left: cutRun(d - 2, 0.9, 0.06, 1.0, cuts?.left ?? [], "z", -w / 2 + 0.02),
      right: cutRun(d - 2, 0.9, 0.06, 1.0, cuts?.right ?? [], "z", w / 2 - 0.02),
    }),
    [w, d, cuts],
  );
  return (
    <group>
      <Slab s={[w, 0.12, d]} p={[0, 0.06, 0]} c="#E9DFCE" />
      {/* walls: back, two sides, and a front with a sliding-door opening in the middle */}
      {walls.back.map((pc, i) => (
        <Slab key={`wb${i}`} {...pc} c={wallC} />
      ))}
      {walls.left.map((pc, i) => (
        <Slab key={`wl${i}`} {...pc} c={wallC} />
      ))}
      {walls.right.map((pc, i) => (
        <Slab key={`wr${i}`} {...pc} c={wallC} />
      ))}
      {walls.front.map((pc, i) => (
        <Slab key={`wf${i}`} {...pc} c={wallC} />
      ))}
      {/* window bands on every wall, skipping placed openings */}
      {bands.back.map((pc, i) => (
        <Slab key={`gb${i}`} {...pc} {...glass} />
      ))}
      {bands.left.map((pc, i) => (
        <Slab key={`gl${i}`} {...pc} {...glass} />
      ))}
      {bands.right.map((pc, i) => (
        <Slab key={`gr${i}`} {...pc} {...glass} />
      ))}
      <Slab s={[seg - 1, 0.9, 0.06]} p={[-doorW / 2 - seg / 2, 1.45, d / 2 - 0.02]} {...glass} />
      <Slab s={[seg - 1, 0.9, 0.06]} p={[doorW / 2 + seg / 2, 1.45, d / 2 - 0.02]} {...glass} />
      {/* sliding door: top rail, floor guide, and two glass panels with one slid open */}
      <Slab s={[doorW + 0.4, 0.12, 0.14]} p={[0, h - 0.12, d / 2 - 0.07]} c="#5B6274" />
      <Slab s={[doorW + 0.4, 0.05, 0.1]} p={[0, 0.025, d / 2 - 0.16]} c="#5B6274" />
      <Slab s={[2.15, h - 0.75, 0.07]} p={[-doorW / 4 - 0.5, (h - 0.75) / 2, d / 2 - 0.18]} {...glass} />
      <Slab s={[2.15, h - 0.75, 0.07]} p={[doorW / 4 + 0.15, (h - 0.75) / 2, d / 2 - 0.26]} {...glass} />
      {/* food counters against the back wall: two hot lines and a snack counter */}
      {[-w / 2 + 2.6, -w / 2 + 6.9, -w / 2 + 11.2].map((cx, i) => (
        <group key={cx}>
          <Slab s={[3.9, 0.9, 1.1]} p={[cx, 0.45, -d / 2 + 0.85]} c="#D7DCE7" />
          <Slab s={[4.1, 0.06, 1.25]} p={[cx, 0.94, -d / 2 + 0.85]} c="#EEF1F6" />
          <Slab s={[3.9, 0.4, 0.05]} p={[cx, 1.17, -d / 2 + 1.42]} {...glass} />
          <Slab s={[3.5, 0.8, 0.06]} p={[cx, 1.85, -d / 2 + 0.2]} c="#16203A" />
          {[0, 1, 2].map((k) => (
            <Slab
              key={k}
              s={[0.55, 0.12, 0.4]}
              p={[cx - 1.2 + k * 1.2, 1.03, -d / 2 + 0.78]}
              c={i < 2 ? ["#E2843C", "#C9483C", "#5FA05C"][k] : ["#E88BB5", "#B07850", "#F2C14E"][k]}
            />
          ))}
        </group>
      ))}
      {/* snack shelf in the back corner, restocked with sweets */}
      <Slab s={[2.4, 0.05, 0.45]} p={[w / 2 - 1.9, 1.15, -d / 2 + 0.5]} c="#C9CFDA" />
      <Slab s={[2.4, 0.05, 0.45]} p={[w / 2 - 1.9, 1.65, -d / 2 + 0.5]} c="#C9CFDA" />
      {[0, 1, 2, 3].map((k) => (
        <Slab
          key={`a${k}`}
          s={[0.4, 0.3, 0.3]}
          p={[w / 2 - 2.85 + k * 0.62, 1.32, -d / 2 + 0.5]}
          c={["#E88BB5", "#F2C14E", "#B07850", "#8FCB8F"][k]}
        />
      ))}
      {[0, 1, 2, 3].map((k) => (
        <Slab
          key={`b${k}`}
          s={[0.4, 0.3, 0.3]}
          p={[w / 2 - 2.85 + k * 0.62, 1.82, -d / 2 + 0.5]}
          c={["#B07850", "#8FCB8F", "#E88BB5", "#F2C14E"][k]}
        />
      ))}
      {/* drink fridges against the right wall */}
      {[-3, 0.2].map((z) => (
        <group key={z}>
          <Slab s={[0.7, 1.9, 1.05]} p={[w / 2 - 0.45, 0.95, z]} c="#F4F6FB" />
          <Slab s={[0.06, 1.7, 0.9]} p={[w / 2 - 0.84, 0.98, z]} c="#22324F" />
          <Slab s={[0.04, 0.06, 0.8]} p={[w / 2 - 0.87, 1.3, z]} c="#DCE2EE" />
          <Slab s={[0.04, 0.06, 0.8]} p={[w / 2 - 0.87, 0.75, z]} c="#DCE2EE" />
        </group>
      ))}
      {/* dining tables with benches on both long sides */}
      {tables.map((p, i) => (
        <group key={i}>
          <Slab s={[1.5, 0.07, 0.9]} p={[p.x, 0.72, p.z]} c="#F4F6FA" />
          {[
            [p.x - 0.68, p.z - 0.38],
            [p.x + 0.68, p.z - 0.38],
            [p.x - 0.68, p.z + 0.38],
            [p.x + 0.68, p.z + 0.38],
          ].map(([lx, lz], j) => (
            <Slab key={j} s={[0.07, 0.7, 0.07]} p={[lx, 0.35, lz]} c="#5B6274" />
          ))}
          <Slab s={[1.7, 0.06, 0.35]} p={[p.x, 0.45, p.z - 0.78]} c="#C9A26B" />
          <Slab s={[1.7, 0.06, 0.35]} p={[p.x, 0.45, p.z + 0.78]} c="#C9A26B" />
        </group>
      ))}
      {showRoof && <Slab s={[w + 0.8, 0.35, d + 0.8]} p={[0, h + 0.35, 0]} c="#8B96A8" />}
    </group>
  );
}

/** Doors, roll-up doors, sliding doors and windows cut passages through the walls they sit on. */
function wallGaps(items: FactoryItem[], host: FactoryItem, w: number, d: number): WallGaps {
  const gaps: WallGaps = { back: [], front: [], left: [], right: [] };
  const t = host.kind === "hall" ? 0.4 : host.kind === "room" ? 0.15 : 0.3;
  const zs = host.kind === "room" ? d / 2 : d / 2 - t / 2; // |z| of the back/front wall centrelines
  const xs = host.kind === "room" ? w / 2 : w / 2 - t / 2; // |x| of the side wall centrelines
  const turn = ((host.rot % 4) + 4) % 4;
  const cos = turn === 2 ? -1 : turn % 2 === 1 ? 0 : 1;
  const sin = turn === 1 ? 1 : turn === 3 ? -1 : 0;
  for (const o of items) {
    if (o.kind !== "door" && o.kind !== "rollDoor" && o.kind !== "slideDoor" && o.kind !== "window") continue;
    const spec = STRUCTURES[o.kind];
    // footprint in the host frame: quarter turns swap width and depth
    const rel = ((((o.rot - host.rot) % 2) + 2) % 2) === 1;
    const ow = o.w ?? spec.w;
    const od = o.d ?? spec.d;
    const hw = (rel ? od : ow) / 2 + 0.05;
    const hd = (rel ? ow : od) / 2 + 0.05;
    const dx = o.x - host.x;
    const dz = o.z - host.z;
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    if (Math.abs(lz + zs) <= t / 2 + hd) gaps.back.push({ a: lx - hw, b: lx + hw, top: spec.h });
    if (Math.abs(lz - zs) <= t / 2 + hd) gaps.front.push({ a: lx - hw, b: lx + hw, top: spec.h });
    if (Math.abs(lx + xs) <= t / 2 + hw) gaps.left.push({ a: lz - hd, b: lz + hd, top: spec.h });
    if (Math.abs(lx - xs) <= t / 2 + hw) gaps.right.push({ a: lz - hd, b: lz + hd, top: spec.h });
  }
  return gaps;
}

function Structure({ item }: { item: FactoryItem }) {
  const showRoof = useFactory((s) => s.showRoof);
  const items = useFactory((s) => s.items);
  const h = useItemHandlers();
  const editable = useContext(Editable);
  const kind = item.kind as StructureKind;
  const spec = STRUCTURES[kind];
  const w = item.w ?? spec.w;
  const d = item.d ?? spec.d;
  const wall = 0.4;
  // the finish-goods store gets two two-panel doorways in its front wall
  const fg = item.id === "room-store";
  const fgSeg = fg ? Math.max(0.3, (w - 6.4) / 3) : 0; // wall piece between/ beside the doorways
  const fgDoor = fg ? -w / 2 + fgSeg + 1.6 : 0; // doorway centre, mirrored to +x for the second one
  // the finish-goods store's two built-in doorway openings in its front wall
  const fgFront: WallGap[] = fg
    ? [
        { a: -fgDoor - 1.6, b: -fgDoor + 1.6, top: spec.h - 0.2 },
        { a: fgDoor - 1.6, b: fgDoor + 1.6, top: spec.h - 0.2 },
      ]
    : [];
  const site = spec.group === "site";
  // flat ground areas stack: each layer lifts the pad 2 cm so the higher one draws on top
  const lift = isFlatArea(kind) ? (item.layer ?? 0) * 0.02 : 0;
  // halls, rooms, wall pieces and the canteen get passages cut where doors sit on their walls
  const cuts = useMemo(
    () =>
      kind === "hall" || kind === "room" || /^wall[1-4]$/.test(kind) || item.id === CANTEEN_ID
        ? wallGaps(items, item, w, d)
        : null,
    [items, item, w, d, kind],
  );
  const siteParts = useMemo(() => (site ? propParts(kind, w, d, cuts ?? undefined) : []), [site, kind, w, d, cuts]);
  // Offices and buildings grow with their storey count; the sign adds a little on top.
  const height = isMultiStorey(kind) ? floorsOf(item) * FLOOR_H + 3 : spec.h;
  const stripes = useMemo(() => {
    if (kind !== "parking") return [];
    const out: number[] = [];
    for (let x = -w / 2 + 3; x <= w / 2 - 3; x += 3) out.push(x);
    return out;
  }, [kind, w]);
  // people and desk props walk to the canteen at lunch; the offset points from this item to it
  const canteen = useCanteen();
  const lunchAt = useMemo<[number, number] | undefined>(() => {
    if (!canteen || !spec.section) return undefined;
    return [canteen.x - item.x, canteen.z - item.z];
  }, [canteen, item.x, item.z, spec.section]);

  return (
    <group
      position={[item.x, lift, item.z]}
      rotation-y={(item.rot * Math.PI) / 2}
      onPointerDown={editable ? (e) => h.down(e, item.id) : undefined}
      onClick={editable ? (e) => h.click(e, item.id) : undefined}
    >
      {site ? (
        kind === "companysign" ? (
          <CompanySign w={w} d={d} />
        ) : kind === "areaSign" ? (
          <AreaSign w={w} name={item.name} />
        ) : kind === "door" ? (
          <AutoDoor wx={item.x} wz={item.z} />
        ) : kind === "slideDoor" ? (
          <AutoSlideDoor wx={item.x} wz={item.z} w={w} />
        ) : kind === "rollDoor" ? (
          <AutoRollDoor wx={item.x} wz={item.z} w={w} />
        ) : kind === "forklift" ? (
          <ForkliftVehicle x={item.x} z={item.z} rot={item.rot} route={item.route} w={w} d={d} id={item.id} />
        ) : spec.section === "people" ? (
          <LivingParts parts={siteParts} mode={kind === "deskworker" ? "sit" : "walk"} id={item.id} lunchAt={lunchAt} />
        ) : (
          <Parts parts={siteParts} />
        )
      ) : kind === "parking" ? (
        <>
          <Slab s={[w, 0.06, d]} p={[0, 0.03, 0]} c={spec.color} />
          {stripes.map((x) => (
            <Slab key={x} s={[0.14, 0.02, Math.min(5, d / 2 - 1)]} p={[x, 0.08, -d / 4]} c="#FFFFFF" />
          ))}
          {stripes.map((x) => (
            <Slab key={`s${x}`} s={[0.14, 0.02, Math.min(5, d / 2 - 1)]} p={[x, 0.08, d / 4]} c="#FFFFFF" />
          ))}
        </>
      ) : kind === "room" ? (
        <>
          {/* Indoor area: tinted floor with low partitions, sits on top of the hall floor */}
          <Slab s={[w, 0.06, d]} p={[0, 0.14, 0]} c={spec.color} />
          {cutRun(w, spec.h, 0.15, 0.1, cuts?.back ?? [], "x", -d / 2).map((pc, i) => (
            <Slab key={`b${i}`} {...pc} c={spec.roof} />
          ))}
          {cutRun(w, spec.h, 0.15, 0.1, [...fgFront, ...(cuts?.front ?? [])], "x", d / 2).map((pc, i) => (
            <Slab key={`f${i}`} {...pc} c={spec.roof} />
          ))}
          {fg &&
            [-fgDoor, fgDoor].map((dx) => {
              const [wx, wz] = doorWorld(item.x, item.z, item.rot, dx, d / 2);
              return <RoomSlider key={dx} wx={wx} wz={wz} dx={dx} d={d} h={spec.h} />;
            })}
          {cutRun(d, spec.h, 0.15, 0.1, cuts?.left ?? [], "z", -w / 2).map((pc, i) => (
            <Slab key={`l${i}`} {...pc} c={spec.roof} />
          ))}
          {cutRun(d, spec.h, 0.15, 0.1, cuts?.right ?? [], "z", w / 2).map((pc, i) => (
            <Slab key={`r${i}`} {...pc} c={spec.roof} />
          ))}
        </>
      ) : kind === "hall" ? (
        <>
          {/* Single storey: floor, four walls with door gaps, and a roof that can be lifted off to see the machines */}
          <Slab s={[w, 0.1, d]} p={[0, 0.05, 0]} c="#F4F6FA" />
          {cutRun(w, spec.h, wall, 0, cuts?.back ?? [], "x", -d / 2 + wall / 2).map((pc, i) => (
            <Slab key={`b${i}`} {...pc} c={spec.color} />
          ))}
          {cutRun(w, showRoof ? spec.h : 1.2, wall, 0, cuts?.front ?? [], "x", d / 2 - wall / 2).map((pc, i) => (
            <Slab key={`f${i}`} {...pc} c={spec.color} />
          ))}
          {cutRun(d, spec.h, wall, 0, cuts?.left ?? [], "z", -w / 2 + wall / 2).map((pc, i) => (
            <Slab key={`l${i}`} {...pc} c={spec.color} />
          ))}
          {cutRun(d, showRoof ? spec.h : 1.2, wall, 0, cuts?.right ?? [], "z", w / 2 - wall / 2).map((pc, i) => (
            <Slab key={`r${i}`} {...pc} c={spec.color} />
          ))}
          {showRoof && <Slab s={[w + 1, 0.5, d + 1]} p={[0, spec.h + 0.25, 0]} c={spec.roof} />}
        </>
      ) : kind === "building" && item.id === CANTEEN_ID ? (
        <CanteenBuilding w={w} d={d} showRoof={showRoof} cuts={cuts ?? undefined} />
      ) : (
        <OfficeBlock w={w} d={d} floors={floorsOf(item)} roof={spec.roof} name={item.name || spec.label} />
      )}
      {/* name tags on buildings and areas; a floor pad shows one once it has been named */}
      {editable && (!site || (kind === "floorPad" && !!item.name)) && (
        <group position={[0, site ? 2.2 : kind === "parking" ? 1 : height + 3, 0]}>
          <Html center zIndexRange={[12, 0]} style={{ pointerEvents: "none" }}>
            <div className="v-chip tone-blue">
              <i />
              <b>{item.name || spec.label}</b>
              <span>
                {w}×{d} m
              </span>
            </div>
          </Html>
        </group>
      )}
    </group>
  );
}

const machineMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.15 });
const capacityFor = (n: number) => Math.ceil((n + 1) / 64) * 64;
const WHITE = new Color("#FFFFFF");
const FAULT_RED = new Color("#E8453C");

function MachineInstances({ kind, items }: { kind: MachineKind; items: FactoryItem[] }) {
  const ref = useRef<InstancedMesh>(null);
  const h = useItemHandlers();
  const editable = useContext(Editable);
  const capacity = capacityFor(items.length);
  // machines with an open repair request blink red (read-only views only; the editor stays calm);
  // machines whose live ERP ticket exists blink the same way
  const open = useFaults((s) => s.open);
  const erpTickets = useErp((s) => s.tickets);
  const faulted = useMemo(() => {
    const m = new Map<number, boolean>();
    if (!editable)
      for (const [i, it] of items.entries())
        m.set(i, !!open[it.id] || !!erpTickets[codeKey(it.name ?? "")]);
    return m;
  }, [items, open, editable, erpTickets]);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    items.forEach((it, i) => {
      dummy.position.set(it.x, 0, it.z);
      dummy.rotation.set(0, (it.rot * Math.PI) / 2, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.count = items.length;
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere(); // raycasting uses this, so keep it in step with the moved instances
    // base tint: white (normal) for healthy machines, red for ones with an open repair request
    items.forEach((_, i) => mesh.setColorAt(i, faulted.get(i) ? FAULT_RED : WHITE));
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [items, capacity, faulted]);
  // pulse the faulted machines between red and white so they clearly stand out
  useFrame(({ clock }) => {
    const mesh = ref.current;
    if (!mesh || !mesh.instanceColor || !faulted.size) return;
    let any = false;
    faulted.forEach((bad, i) => {
      if (!bad) return;
      any = true;
      const k = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 6);
      tint.copy(WHITE).lerp(FAULT_RED, 0.35 + 0.65 * k);
      mesh.setColorAt(i, tint);
    });
    if (any) mesh.instanceColor.needsUpdate = true;
  });
  return (
    <instancedMesh
      key={capacity}
      ref={ref}
      args={[machineGeometry(kind), machineMat, capacity]}
      frustumCulled={false}
      onPointerDown={
        editable
          ? (e) => {
              const it = e.instanceId !== undefined ? items[e.instanceId] : undefined;
              if (it) h.down(e, it.id);
            }
          : undefined
      }
      onClick={
        editable
          ? (e) => {
              const it = e.instanceId !== undefined ? items[e.instanceId] : undefined;
              h.click(e, it?.id);
            }
          : (e) => {
              // read-only view: a click (not a camera drag) picks the machine and shows its tag
              if (e.delta > 4) return;
              const it = e.instanceId !== undefined ? items[e.instanceId] : undefined;
              if (!it) return;
              e.stopPropagation();
              const f = useFactory.getState();
              f.setInspect(f.inspectId === it.id ? null : it.id);
            }
      }
    />
  );
}

/**
 * Name tag over the picked machine, in the same style as the vehicle tags of the logistics view:
 * machine number, family and whether it is running in the current shift.
 */
function MachineTag({ machines }: { machines: FactoryItem[] }) {
  const editable = useContext(Editable);
  const id = useFactory((s) => (editable ? s.selectedId : s.inspectId));
  const erpRows = useErp((s) => s.status);
  const perWorker = useFactory((s) => s.machinesPerWorker);
  const item = useMemo(() => machines.find((m) => m.id === id), [machines, id]);
  const running = useMemo(
    () => !!item && staffing(machines, erpRows, perWorker).runningIds.has(item.id),
    [machines, erpRows, perWorker, item],
  );
  const edges = useMemo(() => new EdgesGeometry(UNIT_BOX), []);
  const simFault = useFaults((s) => (id ? s.open[id] : undefined));
  const erpTicket = useErp((s) => (item && item.name ? s.tickets[codeKey(item.name)] : undefined));
  const fault =
    simFault ?? (item && erpTicket ? erpTicketAsTicket(erpTicket, item.id) : undefined);
  if (!item) return null;
  const spec = MACHINES[item.kind as MachineKind];
  const [w, d] = footprint(item);
  return (
    <group position={[item.x, 0, item.z]}>
      {/* the editor already draws its own selection box */}
      {!editable && (
        <lineSegments
          geometry={edges}
          position-y={(spec.top + 0.4) / 2}
          scale={[w + 0.5, spec.top + 0.4, d + 0.5]}
          raycast={() => null}
        >
          <lineBasicMaterial color="#2F55E6" />
        </lineSegments>
      )}
      <group position-y={spec.top + 1.5}>
        <Html center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="pill-label">
            <span>
              {item.name ? `${item.name} · ` : ""}
              {spec.label}
            </span>
            <span className={`pill-status tone-${fault ? "red" : running ? "green" : "gray"}`}>
              {fault
                ? fault.state === "repairing"
                  ? tr("수리 중", "Under repair", "กำลังซ่อม")
                  : tr("고장 · 수리 요청", "Down · repair requested", "เครื่องเสีย · แจ้งซ่อมแล้ว")
                : running
                  ? tr("가동 중", "Running", "กำลังเดินเครื่อง")
                  : tr("대기 · 담당자 없음", "Idle · no operator", "หยุดรอ · ไม่มีผู้ควบคุม")}
            </span>
          </div>
        </Html>
      </group>
    </group>
  );
}

/** Where the repair crew stands around a machine: [x factor, z factor] of its half footprint. */
const CREW_SPOTS: [number, number][] = [
  [-1, 0.2],
  [1, -0.2],
  [-0.45, 1],
  [0.5, -1],
];

/** World-space position of a crew spot around a machine, with its local offset and rotation. */
function crewSpot(machine: FactoryItem, spot: [number, number]) {
  const spec = MACHINES[machine.kind as MachineKind];
  const a = (machine.rot * Math.PI) / 2;
  const lx = spot[0] * (spec.w / 2 + 0.55);
  const lz = spot[1] * (spec.d / 2 + 0.55);
  return {
    a,
    lx,
    lz,
    x: machine.x + Math.sin(a) * lz + Math.cos(a) * lx,
    z: machine.z + Math.cos(a) * lz - Math.sin(a) * lx,
  };
}

/**
 * Broken-down machines: a warning sign floats over each one, and once a mechanic has accepted the
 * job he walks over from the maintenance shop, joins the machine, and one to three helpers gather
 * round it and work until the repair is done.
 */
function FaultMarkers({ machines }: { machines: FactoryItem[] }) {
  const faults = useFaults((s) => s.open);
  const byId = useMemo(() => new Map(machines.map((m) => [m.id, m])), [machines]);
  const crewParts = useMemo(() => [propParts("mechanic", 0.9, 0.6), propParts("technician", 0.8, 0.6)], []);
  return (
    <>
      {Object.values(faults).map((ticket) => {
        const item = byId.get(ticket.machineId);
        if (!item) return null;
        const spec = MACHINES[item.kind as MachineKind];
        const repairing = ticket.state === "repairing";
        // 1 to 3 helpers, fixed per ticket; the assigned mechanic himself walks over (MaintenanceCrew)
        const crew = repairing ? 1 + (Number(ticket.no.slice(-2)) % 3) : 0;
        return (
          <group key={ticket.no} position={[item.x, 0, item.z]} rotation-y={(item.rot * Math.PI) / 2}>
            <group position-y={spec.top + 2.6}>
              <Html center zIndexRange={[19, 0]} style={{ pointerEvents: "none" }}>
                <div className={`fault-sign ${repairing ? "is-repair" : ""}`}>
                  <span className="fault-sign-mark">{repairing ? "🔧" : "!"}</span>
                  <span>
                    {item.name ?? ""}{" "}
                    {repairing ? tr("수리 중", "repairing", "กำลังซ่อม") : tr("고장", "DOWN", "เครื่องเสีย")}
                  </span>
                </div>
              </Html>
            </group>
            {CREW_SPOTS.slice(1, crew + 1).map(([fx, fz], i) => {
              const x = fx * (spec.w / 2 + 0.55);
              const z = fz * (spec.d / 2 + 0.55);
              return (
                // each one faces the centre of the machine
                <group key={i} position={[x, 0, z]} rotation-y={Math.atan2(-x, -z)}>
                  <LivingParts parts={crewParts[i % 2]} mode="work" id={`${ticket.no}-${i}`} />
                </group>
              );
            })}
          </group>
        );
      })}
    </>
  );
}

/** A yellow "!" sign with the number over every machine whose machine code is used by another machine too. */
function DuplicateCodeMarkers({ machines }: { machines: FactoryItem[] }) {
  const dupes = useMemo(() => {
    const count = new Map<string, number>();
    for (const m of machines) {
      const key = codeKey(m.name ?? "");
      if (key) count.set(key, (count.get(key) ?? 0) + 1);
    }
    return machines.filter((m) => (count.get(codeKey(m.name ?? "")) ?? 0) > 1);
  }, [machines]);
  return (
    <>
      {dupes.map((item) => (
        <group key={item.id} position={[item.x, MACHINES[item.kind as MachineKind].top + 2.6, item.z]}>
          <Html center zIndexRange={[19, 0]} style={{ pointerEvents: "none" }}>
            <div className="fault-sign is-repair" style={{ background: "#eab308", boxShadow: "0 6px 16px #eab30866" }}>
              <span className="fault-sign-mark" style={{ color: "#a16207" }}>!</span>
              <span style={{ color: "#422006" }}>
                {item.name} {tr("번호 중복", "duplicate no.", "หมายเลขซ้ำ")}
              </span>
            </div>
          </Html>
        </group>
      ))}
    </>
  );
}

/**
 * One of the nine maintenance mechanics. Idle crew members stand down (static mechanic props are
 * placed by hand instead); once his ticket is accepted he walks to the machine, and when he arrives
 * the repair starts and he works at the head of the crew until the job is closed.
 */
function Mechanic({
  no,
  post,
  job,
  parts,
  machines,
}: {
  no: number;
  post: { x: number; z: number; yaw: number };
  job?: RepairTicket;
  parts: Part[];
  machines: Map<string, FactoryItem>;
}) {
  const startRepair = useFaults((s) => s.startRepair);
  const machine = job ? machines.get(job.machineId) : undefined;
  const spot = useMemo(() => (machine ? crewSpot(machine, CREW_SPOTS[0]) : null), [machine]);
  const walk = useMemo<PatrolStop[] | null>(
    () =>
      machine && spot
        ? [
            { x: post.x, z: post.z, yaw: post.yaw },
            { x: spot.x, z: spot.z, yaw: spot.a + Math.atan2(-spot.lx, -spot.lz), wait: 2 },
          ]
        : null,
    [machine, spot, post.x, post.z, post.yaw],
  );
  const onArrive = useCallback(() => {
    if (machine) startRepair(machine.id);
  }, [machine, startRepair]);
  if (!job || !machine || !spot || !walk) {
    // no standing crowd: idle mechanics stay off the floor until one of them takes a job
    return null;
  }
  if (job.state === "repairing") {
    return (
      <group position={[machine.x, 0, machine.z]} rotation-y={spot.a}>
        <group position={[spot.lx, 0, spot.lz]} rotation-y={Math.atan2(-spot.lx, -spot.lz)}>
          <LivingParts parts={parts} mode="work" id={`mech-${no}-work`} />
        </group>
      </group>
    );
  }
  return <PatrollingParts parts={parts} stops={walk} id={`mech-${no}-walk`} onArrive={onArrive} />;
}

/** Walled rooms the crew walks within (the kinds wallGaps cuts door passages into). */
const isWalledRoom = (it: FactoryItem) =>
  it.kind === "room" || it.kind === "hall" || it.id === CANTEEN_ID;

/** The innermost walled room containing the point, if any. */
function roomAt(x: number, z: number, items: FactoryItem[]) {
  let out: FactoryItem | undefined;
  for (const it of items) {
    if (!isWalledRoom(it)) continue;
    if (Math.abs(x - it.x) > (it.w ?? 0) / 2 || Math.abs(z - it.z) > (it.d ?? 0) / 2) continue;
    if (!out || (it.w ?? 0) * (it.d ?? 0) < (out.w ?? 0) * (out.d ?? 0)) out = it;
  }
  return out;
}

/** Footprint of a flat area in world axes (quarter turns swap width and depth). */
function walkRect(it: FactoryItem) {
  const swap = ((it.rot % 2) + 2) % 2 === 1;
  return { x: it.x, z: it.z, w: (swap ? it.d : it.w) ?? 0, d: (swap ? it.w : it.d) ?? 0 };
}

/** Every wall line the crew must respect: room perimeters plus free-standing wall pieces. */
function wallLines(items: FactoryItem[]) {
  const out: { ax: number; az: number; bx: number; bz: number }[] = [];
  for (const it of items) {
    if (isWalledRoom(it)) {
      const w = (it.w ?? 0) / 2;
      const d = (it.d ?? 0) / 2;
      out.push({ ax: it.x - w, az: it.z - d, bx: it.x + w, bz: it.z - d });
      out.push({ ax: it.x - w, az: it.z + d, bx: it.x + w, bz: it.z + d });
      out.push({ ax: it.x - w, az: it.z - d, bx: it.x - w, bz: it.z + d });
      out.push({ ax: it.x + w, az: it.z - d, bx: it.x + w, bz: it.z + d });
    } else if (/^wall[1-4]$/.test(it.kind)) {
      const r = walkRect(it);
      if (r.w >= r.d) out.push({ ax: r.x - r.w / 2, az: r.z, bx: r.x + r.w / 2, bz: r.z });
      else out.push({ ax: r.x, az: r.z - r.d / 2, bx: r.x, bz: r.z + r.d / 2 });
    }
  }
  return out;
}

/** Door passages: crossing a wall line is legal only within the span of a door sitting on it. */
function doorPassages(items: FactoryItem[]) {
  return items
    .filter((it) => it.kind === "door" || it.kind === "slideDoor" || it.kind === "rollDoor")
    .map((it) => {
      const r = walkRect(it);
      return { x: it.x, z: it.z, r: Math.max(r.w, r.d) / 2 + 0.7 };
    });
}

/** Do the segments properly cross (an endpoint merely touching a line does not count)? */
function segCross(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  wx: number,
  wz: number,
  vx: number,
  vz: number,
) {
  const d1 = (bx - ax) * (wz - az) - (bz - az) * (wx - ax);
  const d2 = (bx - ax) * (vz - az) - (bz - az) * (vx - ax);
  const d3 = (vx - wx) * (az - wz) - (vz - wz) * (ax - wx);
  const d4 = (vx - wx) * (bz - wz) - (vz - wz) * (bx - wx);
  return d1 * d2 < -1e-9 && d3 * d4 < -1e-9;
}

/** Intersection point of the two lines carrying the segments. */
function lineHit(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  wl: { ax: number; az: number; bx: number; bz: number },
) {
  const dx = bx - ax;
  const dz = bz - az;
  const ex = wl.bx - wl.ax;
  const ez = wl.bz - wl.az;
  const den = dx * ez - dz * ex;
  if (Math.abs(den) < 1e-9) return null;
  const t = ((wl.ax - ax) * ez - (wl.az - az) * ex) / den;
  return { x: ax + dx * t, z: az + dz * t };
}

/** Is the straight hop blocked by a wall (legal through a doorway)? */
function crossesWall(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  walls: ReturnType<typeof wallLines>,
  doors: ReturnType<typeof doorPassages>,
) {
  for (const wl of walls) {
    if (!segCross(ax, az, bx, bz, wl.ax, wl.az, wl.bx, wl.bz)) continue;
    const p = lineHit(ax, az, bx, bz, wl);
    if (p && doors.some((d) => Math.hypot(d.x - p.x, d.z - p.z) <= d.r)) continue;
    return true;
  }
  return false;
}

/** Does the hop's midpoint ride a walkway lane (used to prefer the green routes)? */
function onLane(lanes: ReturnType<typeof walkRect>[], ax: number, az: number, bx: number, bz: number) {
  const mx = (ax + bx) / 2;
  const mz = (az + bz) / 2;
  return lanes.some((r) => Math.abs(mx - r.x) <= r.w / 2 + 1 && Math.abs(mz - r.z) <= r.d / 2 + 1);
}

/** Machine bodies are no-walk zones, padded so the crew clears the housing. */
function machineRects(items: FactoryItem[]) {
  const pad = 0.45;
  return items
    .filter((it) => isMachineKind(it.kind))
    .map((it) => {
      const r = walkRect(it);
      return {
        ax: it.x - r.w / 2 - pad,
        az: it.z - r.d / 2 - pad,
        bx: it.x + r.w / 2 + pad,
        bz: it.z + r.d / 2 + pad,
      };
    });
}

const inRect = (px: number, pz: number, r: { ax: number; az: number; bx: number; bz: number }) =>
  px > r.ax && px < r.bx && pz > r.az && pz < r.bz;

/** Does the segment enter the machine body (corners merely touching the hull do not count)? */
function crossesRect(
  ax: number,
  az: number,
  bx: number,
  bz: number,
  r: { ax: number; az: number; bx: number; bz: number },
) {
  if (inRect(ax, az, r) || inRect(bx, bz, r)) return true;
  return (
    segCross(ax, az, bx, bz, r.ax, r.az, r.bx, r.az) ||
    segCross(ax, az, bx, bz, r.ax, r.bz, r.bx, r.bz) ||
    segCross(ax, az, bx, bz, r.ax, r.az, r.ax, r.bz) ||
    segCross(ax, az, bx, bz, r.bx, r.az, r.bx, r.bz)
  );
}

/**
 * Walk route from the seat to the broken machine: never through a wall (hops that cross a wall
 * line are only legal at a doorway) and never through a machine body, while hops along the green
 * walkway lanes cost a lot less, so the crew rides the lanes whenever they help.
 */
function crewWalk(origin: { x: number; z: number; yaw: number }, target: PatrolStop, items: FactoryItem[]): PatrolStop[] {
  const walls = wallLines(items);
  const doors = doorPassages(items);
  const lanes = items.filter((i) => i.kind === "walkway").map(walkRect);
  const bodies = machineRects(items);
  // graph nodes: the two endpoints, every door passage, walkway centre and machine corner
  const pts: { x: number; z: number }[] = [
    { x: origin.x, z: origin.z },
    { x: target.x, z: target.z },
  ];
  for (const d of doors) pts.push({ x: d.x, z: d.z });
  for (const l of lanes) pts.push({ x: l.x, z: l.z });
  for (const b of bodies) {
    pts.push({ x: b.ax, z: b.az }, { x: b.bx, z: b.az }, { x: b.ax, z: b.bz }, { x: b.bx, z: b.bz });
  }
  const n = pts.length;
  const dist = new Array<number>(n).fill(Infinity);
  const prev = new Array<number>(n).fill(-1);
  const done = new Array<boolean>(n).fill(false);
  dist[0] = 0;
  for (;;) {
    let u = -1;
    let du = Infinity;
    for (let i = 0; i < n; i++)
      if (!done[i] && dist[i] < du) {
        u = i;
        du = dist[i];
      }
    if (u < 0 || u === 1) break;
    done[u] = true;
    for (let v = 0; v < n; v++) {
      if (done[v] || v === u) continue;
      const ax = pts[u].x;
      const az = pts[u].z;
      const bx = pts[v].x;
      const bz = pts[v].z;
      if (crossesWall(ax, az, bx, bz, walls, doors)) continue;
      if (bodies.some((b) => crossesRect(ax, az, bx, bz, b))) continue;
      const w = Math.hypot(ax - bx, az - bz) * (onLane(lanes, ax, az, bx, bz) ? 1 : 2.5);
      if (du + w < dist[v]) {
        dist[v] = du + w;
        prev[v] = u;
      }
    }
  }
  const stops: PatrolStop[] = [{ x: origin.x, z: origin.z, yaw: origin.yaw, wait: 0.5 }];
  if (dist[1] < Infinity) {
    const chain: number[] = [];
    for (let v = 1; v > 0; v = prev[v]) chain.unshift(v);
    for (const v of chain) {
      if (v === 0 || v === 1) continue;
      stops.push({ x: pts[v].x, z: pts[v].z, yaw: 0, wait: 0.2 });
    }
  }
  stops.push({ x: target.x, z: target.z, yaw: target.yaw, wait: 2 });
  return stops;
}

/** A walk polyline with cumulative segment lengths, so progress can be placed by distance along it. */
type LunchRoute = { pts: { x: number; z: number }[]; cum: number[]; total: number };

/**
 * Lunch commute from the machine post to a canteen seat: a hop to the nearest green walkway,
 * the lane-to-lane chain across the connected walkway grid, then a hop to the seat. Hops that
 * would cross a wall (outside a doorway) or a machine body try the next nearest lane, and with
 * no usable lane at all the walk falls back to the plain straight line.
 */
function lunchRoute(
  post: { x: number; z: number; ax?: number; az?: number; reach?: number },
  seat: { x: number; z: number },
  ctx: {
    walls: ReturnType<typeof wallLines>;
    doors: ReturnType<typeof doorPassages>;
    lanes: ReturnType<typeof walkRect>[];
    bodies: ReturnType<typeof machineRects>;
  },
): LunchRoute {
  const { walls, doors, lanes, bodies } = ctx;
  const free = (ax: number, az: number, bx: number, bz: number) =>
    !crossesWall(ax, az, bx, bz, walls, doors) && !bodies.some((b) => crossesRect(ax, az, bx, bz, b));
  // a hop may need one doorway (machine cells and the canteen perimeter are walled):
  // [] = direct hop is free, [p] = walk via doorway p, null = no legal way across
  const connect = (ax: number, az: number, bx: number, bz: number): { x: number; z: number }[] | null => {
    if (free(ax, az, bx, bz)) return [];
    let best: { x: number; z: number } | null = null;
    let bestDetour = Infinity;
    for (const d of doors) {
      if (!free(ax, az, d.x, d.z) || !free(d.x, d.z, bx, bz)) continue;
      const detour = Math.hypot(ax - d.x, az - d.z) + Math.hypot(d.x - bx, d.z - bz);
      if (detour < bestDetour) {
        bestDetour = detour;
        best = { x: d.x, z: d.z };
      }
    }
    return best ? [best] : null;
  };
  const route = (pts: { x: number; z: number }[]): LunchRoute => {
    const cum = [0];
    for (let i = 1; i < pts.length; i++)
      cum.push(cum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z));
    return { pts, cum, total: cum[cum.length - 1] };
  };
  const straight = route([post, seat]);
  if (lanes.length === 0) return straight;
  // closest point of each lane, nearest first (only the four closest are worth trying)
  const near = (x: number, z: number) =>
    lanes
      .map((r, li) => ({
        li,
        x: Math.min(r.x + r.w / 2, Math.max(r.x - r.w / 2, x)),
        z: Math.min(r.z + r.d / 2, Math.max(r.z - r.d / 2, z)),
        d: Math.hypot(Math.max(0, Math.abs(x - r.x) - r.w / 2), Math.max(0, Math.abs(z - r.z) - r.d / 2)),
      }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 4);
  // dense machine rows can box the stand point in: also try sliding to each end of the front
  const starts = [
    post,
    { x: post.x + (post.ax ?? 0) * (post.reach ?? 0), z: post.z + (post.az ?? 0) * (post.reach ?? 0) },
    { x: post.x - (post.ax ?? 0) * (post.reach ?? 0), z: post.z - (post.az ?? 0) * (post.reach ?? 0) },
  ];
  let entry: (ReturnType<typeof near>)[number] | undefined;
  let pre: { x: number; z: number }[] = [];
  let start = post;
  search: for (const s of starts) {
    for (const q of near(s.x, s.z)) {
      const mid = connect(s.x, s.z, q.x, q.z);
      if (mid) {
        entry = q;
        pre = mid;
        start = s;
        break search;
      }
    }
  }
  let exit: (ReturnType<typeof near>)[number] | undefined;
  let postHop: { x: number; z: number }[] = [];
  for (const q of near(seat.x, seat.z)) {
    const mid = connect(q.x, q.z, seat.x, seat.z);
    if (mid) {
      exit = q;
      postHop = mid;
      break;
    }
  }
  if (!entry || !exit) return straight;
  // lanes join where their rectangles touch or overlap; breadth-first across the grid
  const prev = new Map<number, number>([[entry.li, -1]]);
  const queue = [entry.li];
  while (queue.length && !prev.has(exit.li)) {
    const ai = queue.shift()!;
    const a = lanes[ai];
    lanes.forEach((b, bi) => {
      if (prev.has(bi)) return;
      if (Math.abs(a.x - b.x) > (a.w + b.w) / 2 + 0.05) return;
      if (Math.abs(a.z - b.z) > (a.d + b.d) / 2 + 0.05) return;
      prev.set(bi, ai);
      queue.push(bi);
    });
  }
  if (!prev.has(exit.li)) return straight;
  const chain: number[] = [];
  for (let v = exit.li; v >= 0; v = prev.get(v)!) chain.unshift(v);
  const pts: { x: number; z: number }[] = [start];
  const hop = (q: { x: number; z: number }) => {
    const last = pts[pts.length - 1];
    if (Math.hypot(q.x - last.x, q.z - last.z) > 0.15) pts.push(q);
  };
  for (const q of pre) hop(q);
  hop(entry);
  for (const v of chain) hop(lanes[v]);
  hop(exit);
  for (const q of postHop) hop(q);
  pts.push(seat);
  return route(pts);
}

/** The maintenance crew: placed mechanics respond to breakdowns; legacy shop walkers on accept. */
function MaintenanceCrew({ machines }: { machines: FactoryItem[] }) {
  const mechanic = useMemo(() => propParts("mechanic", 0.9, 0.6), []);
  const desk = useMemo(() => propParts("workdesk", STRUCTURES.workdesk.w, STRUCTURES.workdesk.d), []);
  const items = useFactory((s) => s.items);
  // the crew room is the walled room holding the most placed mechanics (desk and seats go there)
  const shop = useMemo(() => {
    const counts = new Map<string, { room: FactoryItem; n: number }>();
    for (const it of items) {
      if (it.kind !== "mechanic") continue;
      const room = roomAt(it.x, it.z, items);
      if (!room) continue;
      const e = counts.get(room.id) ?? { room, n: 0 };
      e.n += 1;
      counts.set(room.id, e);
    }
    let best: FactoryItem | undefined;
    let n = 0;
    for (const e of counts.values())
      if (e.n > n) {
        n = e.n;
        best = e.room;
      }
    return best;
  }, [items]);
  const faults = useFaults((s) => s.open);
  const byId = useMemo(() => new Map(machines.map((m) => [m.id, m])), [machines]);
  const crew = useMemo(() => items.filter((i) => i.kind === "mechanic"), [items]);
  const erpTickets = useErp((s) => s.tickets);
  // Live ERP jobs a mechanic has taken (accepted or being repaired) put one placed mechanic on the
  // machine: the one whose name or employee ID matches the ERP technician, else the next free one.
  // Jobs with nobody left to send go to the shop crew in `legacy`.
  const { byItem, erpLegacy } = useMemo(() => {
    const out = new Map<string, RepairTicket>();
    for (const t of Object.values(faults)) if (t.mechanicId) out.set(t.mechanicId, t);
    const norm = (v?: string | null) => (v ?? "").replace(/\s+/g, "").toLowerCase();
    const byCode = new Map(machines.map((m) => [codeKey(m.name ?? ""), m] as const));
    const spill: RepairTicket[] = [];
    // every open ERP request sends a mechanic, accepted or not: the oldest requests are served first
    const jobs = Object.values(erpTickets).sort((a, b) => Date.parse(a.reportedAt) - Date.parse(b.reportedAt));
    for (const t of jobs) {
      const machine = byCode.get(codeKey(t.machineCode));
      if (!machine) continue;
      const tk = erpTicketAsTicket(t, machine.id);
      const who = norm(t.technician);
      const free = (c: FactoryItem) => !out.has(c.id);
      // otherwise the free mechanic standing closest to the machine goes
      const nearest = crew
        .filter(free)
        .sort((a, b) => Math.hypot(a.x - machine.x, a.z - machine.z) - Math.hypot(b.x - machine.x, b.z - machine.z))[0];
      const mech =
        (who ? crew.find((c) => free(c) && (norm(c.name) === who || norm(c.code) === who)) : undefined) ?? nearest;
      if (mech) out.set(mech.id, { ...tk, mechanicId: mech.id });
      else spill.push(tk);
    }
    return { byItem: out, erpLegacy: spill };
  }, [faults, erpTickets, machines, crew]);
  // with no work the crew sits at the desk inside the crew room, packed into rows that fit
  const seats = useMemo(() => {
    const s = shop;
    if (!s || crew.length === 0) return null;
    const perRow = Math.max(1, Math.floor(((s.w ?? 0) - 1.6) / 1.4));
    return crew.map((_, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, crew.length - row * perRow);
      const col = i % perRow;
      return {
        x: s.x + (col - (inRow - 1) / 2) * 1.4,
        z: s.z + 1.1 + row * 1.4,
        yaw: Math.PI,
      };
    });
  }, [shop, crew]);
  // jobs accepted from the card with no placed mechanic around: the shop crew still walks
  const legacy = useMemo(() => {
    const out: (RepairTicket | undefined)[] = Array.from({ length: MECHANIC_COUNT }, () => undefined);
    for (const t of Object.values(faults)) {
      if (!t.mechanicId && t.mechanic !== undefined && t.mechanic >= 0 && t.mechanic < MECHANIC_COUNT)
        out[t.mechanic] = t;
    }
    for (const t of erpLegacy) {
      const i = out.findIndex((j) => !j);
      if (i >= 0) out[i] = t;
    }
    return out;
  }, [faults, erpLegacy]);
  // waiting spots in a rank beside the maintenance shop (or at the site centre if it is gone)
  const posts = useMemo(() => {
    const cx = shop ? shop.x + (shop.w ?? STRUCTURES.room.w) / 2 + 2.8 : 0;
    const cz = shop ? shop.z : 0;
    return Array.from({ length: MECHANIC_COUNT }, (_, i) => ({
      x: cx + (i % 3) * 2.2,
      z: cz + (Math.floor(i / 3) - 1) * 2.2,
      yaw: -Math.PI / 2,
    }));
  }, [shop]);
  return (
    <>
      {seats && shop && (
        <group position={[shop.x, 0, shop.z]}>
          <Parts parts={desk} />
        </group>
      )}
      {crew.map((m, i) => (
        <CrewMember
          key={m.id}
          item={m}
          seat={seats?.[i]}
          job={byItem.get(m.id)}
          parts={mechanic}
          machines={byId}
          items={items}
        />
      ))}
      <CrewTag crew={crew} />
      {legacy.map((job, i) => (
        <Mechanic key={i} no={i} post={posts[i]} job={job} parts={mechanic} machines={byId} />
      ))}
    </>
  );
}

/** Badge tag over the picked mechanic, in the same style as the machine tags. */
function CrewTag({ crew }: { crew: FactoryItem[] }) {
  const editable = useContext(Editable);
  const id = useFactory((s) => (editable ? s.selectedId : s.inspectId));
  const item = useMemo(() => crew.find((m) => m.id === id), [crew, id]);
  if (!item) return null;
  return (
    <group position={[item.x, 0, item.z]}>
      <group position-y={2.3}>
        <Html center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <div className="pill-label">
            <span>{`${item.code ? `${item.code} · ` : ""}${item.name || STRUCTURES.mechanic.label}`}</span>
          </div>
        </Html>
      </group>
    </group>
  );
}

/**
 * A mechanic the user placed on the plan, with his badge tag (code · name). With no job he sits at
 * the crew desk in the maintenance shop (or stands at his spot if the shop is gone); assigned to a
 * breakdown he gets up, walks to the machine and repairs it.
 */
function CrewMember({
  item,
  seat,
  job,
  parts,
  machines,
  items,
}: {
  item: FactoryItem;
  seat?: { x: number; z: number; yaw: number };
  job?: RepairTicket;
  parts: Part[];
  machines: Map<string, FactoryItem>;
  items: FactoryItem[];
}) {
  const startRepair = useFaults((s) => s.startRepair);
  const h = useItemHandlers();
  const editable = useContext(Editable);
  // lunch 12:00-13:00 and the evening break 17:00-20:00: the crew rests at the desk
  const resting = isPlantBreak(useNow(10000));
  const machine = job ? machines.get(job.machineId) : undefined;
  const spot = useMemo(() => (machine ? crewSpot(machine, CREW_SPOTS[0]) : null), [machine]);
  const origin = seat ?? { x: item.x, z: item.z, yaw: 0 };
  const walk = useMemo<PatrolStop[] | null>(
    () =>
      machine && spot
        ? crewWalk(
            origin,
            { x: spot.x, z: spot.z, yaw: spot.a + Math.atan2(-spot.lx, -spot.lz) },
            items,
          )
        : null,
    [machine, spot, origin.x, origin.z, origin.yaw, items],
  );
  // an ERP request has no simulated ticket to advance: once he arrives he just works at the machine
  const [arrivedAt, setArrivedAt] = useState<string | null>(null);
  useEffect(() => {
    if (!job) setArrivedAt(null);
  }, [job]);
  const onArrive = useCallback(() => {
    if (!machine) return;
    startRepair(machine.id);
    setArrivedAt(machine.id);
  }, [machine, startRepair]);
  return (
    <>
      {/* invisible pick target so the mechanic can be selected like any placed structure */}
      {editable && (
        <mesh
          position={[item.x, 0.9, item.z]}
          onPointerDown={(e) => h.down(e, item.id)}
          onClick={(e) => h.click(e, item.id)}
        >
          <boxGeometry args={[1.0, 1.8, 0.8]} />
          <meshBasicMaterial visible={false} />
        </mesh>
      )}
      {!job || !machine || !spot || !walk || resting ? (
        seat ? (
          // no work, or the plant is on break: sitting at the crew desk
          <group position={[seat.x, 0, seat.z]} rotation-y={seat.yaw}>
            <LivingParts parts={parts} mode="sit" id={`crew-${item.id}`} />
          </group>
        ) : (
          // the shop room is gone: just stand still at his own spot
          <PatrollingParts
            parts={parts}
            stops={[{ x: item.x, z: item.z, yaw: seedOf(item.id) * Math.PI * 2, wait: 8 }]}
            id={`crew-${item.id}`}
          />
        )
      ) : job.state === "repairing" || arrivedAt === machine.id ? (
        <group position={[machine.x, 0, machine.z]} rotation-y={spot.a}>
          <group position={[spot.lx, 0, spot.lz]} rotation-y={Math.atan2(-spot.lx, -spot.lz)}>
            <LivingParts parts={parts} mode="work" id={`crew-${item.id}-work`} />
          </group>
        </group>
      ) : (
        <PatrollingParts parts={parts} stops={walk} id={`crew-${item.id}-walk`} onArrive={onArrive} />
      )}
    </>
  );
}

const lampGeo = new SphereGeometry(0.16, 10, 8);
const lampMat = new MeshBasicMaterial({ toneMapped: false });

/** How far outside a line's machines the supervisor's circuit runs (metres). */
const PATROL_MARGIN = 2;

/**
 * A closed walk along one production line that visits every machine on the line: the supervisor
 * steps up to the front corner of each machine to check it (holding the folder, raising the
 * megaphone on every other machine), with an announcement stop in the aisle at each end of the
 * line. Deterministic per line, so every supervisor keeps its own habits.
 */
function patrolRoute(line: number, machines: FactoryItem[]): PatrolStop[] {
  const own = machines.filter((m) => m.line === line);
  if (!own.length) return [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const m of own) {
    const spec = MACHINES[m.kind as MachineKind];
    const w = m.w ?? spec.w;
    const d = m.d ?? spec.d;
    minX = Math.min(minX, m.x - w / 2);
    maxX = Math.max(maxX, m.x + w / 2);
    minZ = Math.min(minZ, m.z - d / 2);
    maxZ = Math.max(maxZ, m.z + d / 2);
  }
  // sweep the line end to end rather than hopping across it
  const alongX = maxX - minX >= maxZ - minZ;
  own.sort((a, b) => (alongX ? a.x - b.x : a.z - b.z));
  const stops: PatrolStop[] = [];
  for (const [i, m] of own.entries()) {
    const spec = MACHINES[m.kind as MachineKind];
    const a = (m.rot * Math.PI) / 2;
    // stand at a front corner of the machine, alternating sides, and face it
    const front = (m.d ?? spec.d) / 2 + 0.6;
    const lat = (i % 2 ? -1 : 1) * ((m.w ?? spec.w) / 2 + 0.5);
    stops.push({
      x: m.x + Math.sin(a) * front + Math.cos(a) * lat,
      z: m.z + Math.cos(a) * front - Math.sin(a) * lat,
      yaw: a + Math.PI,
      inspect: true,
      wait: 2.4 + seedOf(`sup-${m.id}`) * 2.2,
    });
  }
  // announcement stops in the aisle at both ends, facing down the line
  const cx = (minX + maxX) / 2;
  const cz = (minZ + maxZ) / 2;
  const head = alongX ? { x: cx, z: minZ - PATROL_MARGIN, yaw: 0 } : { x: minX - PATROL_MARGIN, z: cz, yaw: Math.PI / 2 };
  const tail = alongX ? { x: cx, z: maxZ + PATROL_MARGIN, yaw: Math.PI } : { x: maxX + PATROL_MARGIN, z: cz, yaw: -Math.PI / 2 };
  stops.unshift({ ...head, announce: true, wait: 2.6 + seedOf(`line-${line}-ann1`) * 1.6 });
  stops.push({ ...tail, announce: true, wait: 2.6 + seedOf(`line-${line}-ann2`) * 1.6 });
  return stops;
}

/** One supervisor figure per production line, walking its circuit and checking the machines. */
function LineSupervisors({ machines }: { machines: FactoryItem[] }) {
  const supervisor = useMemo(() => propParts("supervisor", 0.8, 0.6), []);
  const canteen = useCanteen();
  const now = useNow();
  // supervisors rest with the plant: lunch 12:00-13:00 and the evening break 17:00-20:00
  const resting = isLunchBreak(now) || isEveningBreak(now);
  const routes = useMemo(() => {
    const base = LINES.map((line) => ({
      line,
      stops: patrolRoute(line, machines),
    })).filter((r) => r.stops.length);
    // 12:00-13:00 and 17:00-20:00 the supervisors break with the crew: one stop each inside the canteen
    if (!resting || !canteen) return base;
    return base.map(({ line }, i) => ({
      line,
      stops: [{ x: canteen.x - 3 + i * 1.8, z: canteen.z, yaw: Math.PI }],
    }));
  }, [machines, resting, canteen]);
  return (
    <>
      {routes.map(({ line, stops }) => (
        <PatrollingParts key={line} parts={supervisor} stops={stops} id={`line-supervisor-${line}`} />
      ))}
    </>
  );
}

/**
 * Patrol route for the supervisor of one floor-pad area: every machine standing inside the pad is
 * his own responsibility, and the route checks each one at its front corner, with an announcement
 * stop at the centre of the area. On an empty pad he wanders around the area at random instead.
 * Deterministic per pad, so every supervisor keeps his own habits.
 */
function padPatrol(pad: FactoryItem, machines: FactoryItem[]): PatrolStop[] {
  const spec = STRUCTURES.floorPad;
  const hw = (pad.w ?? spec.w) / 2;
  const hd = (pad.d ?? spec.d) / 2;
  const a = (pad.rot * Math.PI) / 2;
  const cos = Math.cos(a);
  const sin = Math.sin(a);
  // machines whose centre lies inside the pad footprint (in the pad's own rotated frame)
  const own = machines.filter((m) => {
    const dx = m.x - pad.x;
    const dz = m.z - pad.z;
    const lx = dx * cos - dz * sin;
    const lz = dx * sin + dz * cos;
    return Math.abs(lx) <= hw && Math.abs(lz) <= hd;
  });
  const stops: PatrolStop[] = [];
  if (own.length) {
    own.sort((p, q) => p.x - q.x || p.z - q.z);
    for (const [i, m] of own.entries()) {
      const ms = MACHINES[m.kind as MachineKind];
      const ma = (m.rot * Math.PI) / 2;
      const front = (m.d ?? ms.d) / 2 + 0.6;
      const lat = (i % 2 ? -1 : 1) * ((m.w ?? ms.w) / 2 + 0.5);
      stops.push({
        x: m.x + Math.sin(ma) * front + Math.cos(ma) * lat,
        z: m.z + Math.cos(ma) * front - Math.sin(ma) * lat,
        yaw: ma + Math.PI,
        inspect: true,
        wait: 2.2 + seedOf(`pad-sup-${m.id}`) * 2.2,
      });
    }
    stops.push({
      x: pad.x,
      z: pad.z,
      yaw: hw >= hd ? 0 : Math.PI / 2,
      announce: true,
      wait: 2.6 + seedOf(`pad-sup-${pad.id}`) * 1.6,
    });
  } else {
    for (let i = 0; i < 10; i++) {
      const lx = (seedOf(`pad-wx-${pad.id}-${i}`) - 0.5) * 2 * Math.max(0.6, hw - 1.2);
      const lz = (seedOf(`pad-wz-${pad.id}-${i}`) - 0.5) * 2 * Math.max(0.6, hd - 1.2);
      stops.push({
        x: pad.x + cos * lx + sin * lz,
        z: pad.z - sin * lx + cos * lz,
        yaw: Math.floor(seedOf(`pad-wy-${pad.id}-${i}`) * 4) * (Math.PI / 2),
        inspect: i % 3 === 1,
        wait: 1.6 + seedOf(`pad-ww-${pad.id}-${i}`) * 2.4,
      });
    }
  }
  return stops;
}

/** One supervisor figure per floor-pad area, walking his own patch and checking its machines. */
function PadSupervisor({
  pad,
  machines,
  parts,
}: {
  pad: FactoryItem;
  machines: FactoryItem[];
  parts: Part[];
}) {
  const stops = useMemo(() => padPatrol(pad, machines), [pad, machines]);
  if (!stops.length) return null;
  return (
    <group position={[0, (pad.layer ?? 0) * 0.02, 0]}>
      <PatrollingParts parts={parts} stops={stops} id={`pad-supervisor-${pad.id}`} />
    </group>
  );
}

/** The floor-pad area supervisors — only for pads that lie on walled rooms; open pads have none. */
function PadSupervisors({ machines }: { machines: FactoryItem[] }) {
  const supervisor = useMemo(() => propParts("supervisor", 0.8, 0.6), []);
  const items = useFactory((s) => s.items);
  const pads = useMemo(
    () =>
      items.filter((i) => {
        if (i.kind !== "floorPad") return false;
        const spec = STRUCTURES.floorPad;
        const hw = (i.w ?? spec.w) / 2;
        const hd = (i.d ?? spec.d) / 2;
        const a = (i.rot * Math.PI) / 2;
        const cos = Math.cos(a);
        const sin = Math.sin(a);
        // a pad counts as walled when any of its corners reaches a walled room
        return [
          [-hw, -hd],
          [hw, -hd],
          [hw, hd],
          [-hw, hd],
        ].some(([lx, lz]) => !!roomAt(i.x + cos * lx + sin * lz, i.z - sin * lx + cos * lz, items));
      }),
    [items],
  );
  return (
    <>
      {pads.map((pad) => (
        <PadSupervisor key={pad.id} pad={pad} machines={machines} parts={supervisor} />
      ))}
    </>
  );
}

const operatorMat = new MeshStandardMaterial({ vertexColors: true, roughness: 0.8 });

/**
 * Operators standing at their machines. Each one faces the machine, shifts along its front,
 * turns a little and works with both arms, on its own rhythm so the floor does not move in step.
 */
function Operators({
  machines,
  attendedIds,
  shift,
}: {
  machines: FactoryItem[];
  attendedIds: string[];
  shift: Shift;
}) {
  const bodies = useRef<InstancedMesh>(null);
  const arms = useRef<InstancedMesh>(null);
  const geo = useMemo(() => operatorGeometry(shift), [shift]);
  useEffect(
    () => () => {
      geo.body.dispose();
      geo.arm.dispose();
    },
    [geo],
  );
  // Where each operator stands, worked out once per layout change rather than every frame.
  const posts = useMemo(() => {
    const byId = new Map(machines.map((m) => [m.id, m]));
    return attendedIds.flatMap((id, i) => {
      const it = byId.get(id);
      if (!it) return [];
      const spec = MACHINES[it.kind as MachineKind];
      const a = (it.rot * Math.PI) / 2;
      const front = spec.d / 2 + 0.6;
      return [
        {
          x: it.x + Math.sin(a) * front,
          z: it.z + Math.cos(a) * front,
          // unit vector along the machine front, and how far the operator may step along it
          ax: Math.cos(a),
          az: -Math.sin(a),
          reach: Math.max(0.2, spec.w / 2 - 0.5),
          yaw: a + Math.PI, // face the machine
          phase: (i * 2.399963) % (Math.PI * 2),
        },
      ];
    });
  }, [machines, attendedIds]);
  // canteen bench spots, in the same order every layout so operator i always finds a seat
  const canteen = useCanteen();
  const seats = useMemo(() => (canteen ? canteenSeats(canteen) : []), [canteen]);
  const cap = capacityFor(posts.length);
  const items = useFactory((s) => s.items);
  // the lunch walk rides the green walkways; routes are worked out once per layout change
  const routes = useMemo(() => {
    if (shift !== "day" || seats.length === 0) return [];
    const ctx = {
      walls: wallLines(items),
      doors: doorPassages(items),
      lanes: items.filter((i) => i.kind === "walkway").map(walkRect),
      bodies: machineRects(items),
    };
    return posts.map((p, i) => lunchRoute(p, seats[i % seats.length], ctx));
  }, [items, posts, seats, shift]);

  useFrame(({ clock }) => {
    const body = bodies.current;
    const arm = arms.current;
    if (!body || !arm) return;
    const on = useFactory.getState().animate ? 1 : 0;
    const t = clock.elapsedTime;
    // 12:00-13:00 the crew eats in the canteen: each operator walks over (k 0 -> 1) and back,
    // along the walkway routes, even on the layout page where the idle animation is switched off
    const lunchWalk = shift === "day" && seats.length > 0 ? 1 : 0;
    const mins = lunchWalk ? minutesOfDay(new Date()) : 0;
    posts.forEach((p, i) => {
      const u = t + p.phase * 3;
      // slow drift along the machine with a pause at each end, plus a small weight shift
      const drift = Math.sin(u * 0.33) * Math.min(1, Math.abs(Math.sin(u * 0.33)) * 1.6) * p.reach * on;
      const sway = Math.sin(u * 1.3) * 0.04 * on;
      const st = seedOf(`lunch-${i}`, 3) * 3; // staggered start so the canteen fills up gradually
      let k = 0;
      if (lunchWalk) {
        const kIn = Math.min(1, Math.max(0, (mins - (LUNCH_START_MIN + st)) / 2.5));
        const kOut = Math.min(1, Math.max(0, (mins - (LUNCH_END_MIN + st)) / 2.5));
        k = Math.min(1, Math.max(0, kIn - kOut));
      }
      const seat = seats.length > 0 ? seats[i % seats.length] : null;
      const e = k * k * (3 - 2 * k);
      const going = k > 0.02 && k < 0.98;
      let x = p.x + p.ax * (drift + sway);
      let z = p.z + p.az * (drift + sway);
      let yaw = p.yaw + Math.sin(u * 0.47) * 0.3 * on + (seat ? turnTo(p.yaw, seat.yaw) * e : 0);
      const route = routes[i];
      if (seat && route && route.total > 0.01) {
        // place the walk by distance along the route, turning to face the direction of travel
        const d = e * route.total;
        let s = 1;
        while (s < route.pts.length - 1 && route.cum[s] < d) s++;
        const a = route.pts[s - 1];
        const b = route.pts[s];
        const seg = Math.max(1e-6, route.cum[s] - route.cum[s - 1]);
        const f = (d - route.cum[s - 1]) / seg;
        x = a.x + (b.x - a.x) * f;
        z = a.z + (b.z - a.z) * f;
        if (going && seg > 0.01) {
          const w = Math.min(1, Math.max(0, (k - 0.02) / 0.12, (0.98 - k) / 0.12));
          yaw += turnTo(yaw, Math.atan2(b.x - a.x, b.z - a.z)) * w;
        }
      }
      const stride = t * 9 + i * 1.9;
      const bob = going ? Math.abs(Math.cos(stride)) * 0.045 : Math.abs(Math.sin(u * 1.3)) * 0.012 * on;
      dummy.position.set(x, bob, z);
      dummy.rotation.set(
        going ? Math.sin(stride * 2) * 0.03 : Math.sin(u * 0.8) * 0.04 * on + 0.05 * on,
        yaw,
        0,
        "YXZ",
      );
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      body.setMatrixAt(i, dummy.matrix);
      const cos = Math.cos(yaw);
      const sin = Math.sin(yaw);
      SHOULDERS.forEach(([sx, sy], side) => {
        // working arms at the machine, swinging while walking, hanging at the table
        const lift = on
          ? going
            ? Math.sin(stride + side * Math.PI) * 0.35
            : (0.75 + Math.sin(u * 2.6 + side * 2.1) * 0.4 + Math.sin(u * 0.9 + side) * 0.15) * (1 - e)
          : 0;
        dummy.position.set(x + sx * cos, sy, z - sx * sin);
        dummy.rotation.set(-lift, yaw, 0, "YXZ");
        dummy.scale.set(1, 1, 1); // the arm is symmetric about its own axis, so one model serves both sides
        dummy.updateMatrix();
        arm.setMatrixAt(i * 2 + side, dummy.matrix);
      });
    });
    dummy.scale.set(1, 1, 1);
    dummy.rotation.order = "XYZ";
    body.count = posts.length;
    arm.count = posts.length * 2;
    body.instanceMatrix.needsUpdate = true;
    arm.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh
        key={`b${cap}${shift}`}
        ref={bodies}
        args={[geo.body, operatorMat, cap]}
        frustumCulled={false}
        raycast={() => null}
      />
      <instancedMesh
        key={`a${cap}${shift}`}
        ref={arms}
        args={[geo.arm, operatorMat, cap * 2]}
        frustumCulled={false}
        raycast={() => null}
      />
    </>
  );
}

/** Status lamps (green = running in this shift) and the operators standing at their machines. */
function Staffing({ machines }: { machines: FactoryItem[] }) {
  const lamps = useRef<InstancedMesh>(null);
  const lit = useRef(true);
  const shift = useFactory((s) => s.shift);
  const staff = useFactory((s) => s.staff[s.shift]);
  const perWorker = useFactory((s) => s.machinesPerWorker);
  const erpRows = useErp((s) => s.status);
  const plan = useMemo(() => staffing(machines, erpRows, perWorker), [machines, erpRows, perWorker]);
  const faults = useFaults((s) => s.open);
  const erpStates = useErp((s) => s.tickets);
  useFaultTicker();
  const now = useNow();
  // the plant rests at lunch 12:00-13:00 and on the evening break 17:00-20:00
  const resting = isLunchBreak(now) || isEveningBreak(now);
  // live ERP tickets make the machine look broken too: machine id -> "repairing"?
  const erpFaulted = useMemo(() => {
    const m = new Map<string, boolean>();
    for (const it of machines) {
      const t = erpStates[codeKey(it.name ?? "")];
      if (t) m.set(it.id, t.state === "repairing");
    }
    return m;
  }, [machines, erpStates]);
  // the operator of a broken machine steps away until it is repaired
  const attended = useMemo(
    () => plan.attendedIds.filter((id) => !faults[id] && !erpFaulted.has(id)),
    [plan, faults, erpFaulted],
  );
  const lampCap = capacityFor(machines.length);

  useLayoutEffect(() => {
    const mesh = lamps.current;
    if (!mesh) return;
    machines.forEach((it, i) => {
      dummy.position.set(it.x, MACHINES[it.kind as MachineKind].top + 0.25, it.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      // green running, grey idle, red broken down, orange under repair (sim or live ERP ticket)
      const fault = faults[it.id] ?? (erpFaulted.has(it.id) ? { state: erpFaulted.get(it.id) ? "repairing" : "reported" } : undefined);
      mesh.setColorAt(
        i,
        tint.set(
          fault
            ? fault.state === "repairing"
              ? "#F59E0B"
              : "#EF4444"
            : plan.runningIds.has(it.id) && !resting
              ? lit.current
        ? "#22C55E"
        : "#0F3A21"
      : "#000000",
        ),
      );
    });
    mesh.count = machines.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [machines, plan, lampCap, faults, resting, erpFaulted]);
  // the green running lamps blink on and off in step; grey, red and orange stay steady
  useFrame(({ clock }) => {
    const on = clock.elapsedTime % 1.1 < 0.55;
    if (on === lit.current) return;
    lit.current = on;
    const mesh = lamps.current;
    if (!mesh || !mesh.instanceColor) return;
    machines.forEach((it, i) => {
      if (faults[it.id] || !plan.runningIds.has(it.id) || resting) return;
      mesh.setColorAt(i, tint.set(on ? "#22C55E" : "#0F3A21"));
    });
    mesh.instanceColor.needsUpdate = true;
  });

  return (
    <>
      <instancedMesh
        key={`l${lampCap}`}
        ref={lamps}
        args={[lampGeo, lampMat, lampCap]}
        frustumCulled={false}
        raycast={() => null}
      />
      <Operators machines={machines} attendedIds={attended} shift={shift} />
    </>
  );
}

function itemHeight(item: FactoryItem) {
  if (isMachineKind(item.kind)) return 3.2;
  if (isMultiStorey(item.kind)) return floorsOf(item) * FLOOR_H + 1.2;
  return Math.max(1, STRUCTURES[item.kind as StructureKind].h + 1);
}

function Selection() {
  const selectedIds = useFactory((s) => s.selectedIds);
  const selectedId = useFactory((s) => s.selectedId);
  const items = useFactory((s) => s.items);
  const edges = useMemo(() => new EdgesGeometry(UNIT_BOX), []);
  const picked = useMemo(() => {
    const ids = selectedIds.length ? selectedIds : selectedId ? [selectedId] : [];
    const set = new Set(ids);
    return items.filter((i) => set.has(i.id));
  }, [items, selectedIds, selectedId]);
  return (
    <>
      {picked.map((item) => {
        const [w, d] = footprint(item);
        const h = itemHeight(item);
        return (
          <group key={item.id} position={[item.x, h / 2, item.z]} scale={[w + 0.5, h, d + 0.5]}>
            <mesh geometry={UNIT_BOX} raycast={() => null}>
              <meshBasicMaterial color="#2F55E6" transparent opacity={0.12} depthWrite={false} />
            </mesh>
            <lineSegments geometry={edges} raycast={() => null}>
              <lineBasicMaterial color="#2F55E6" />
            </lineSegments>
          </group>
        );
      })}
    </>
  );
}

/** Translucent footprint that follows the pointer while an item is waiting to be placed. */
function Ghost() {
  const placing = useFactory((s) => s.placing);
  const ref = useRef<Mesh>(null);
  useFrame(() => {
    const m = ref.current;
    if (!m || !placing) return;
    m.visible = pointer.valid;
    const spec = isMachineKind(placing) ? MACHINES[placing] : STRUCTURES[placing];
    const step = snapFor(placing);
    const turned = ghost.rot % 2 === 1;
    m.position.set(snap(pointer.x, step), 1.2, snap(pointer.z, step));
    m.scale.set(turned ? spec.d : spec.w, 2.4, turned ? spec.w : spec.d);
  });
  if (!placing) return null;
  return (
    <mesh ref={ref} geometry={UNIT_BOX} visible={false} raycast={() => null}>
      <meshBasicMaterial color="#16A34A" transparent opacity={0.35} depthWrite={false} />
    </mesh>
  );
}

function Keyboard() {
  const controls = useThree((s) => s.controls) as any;
  const camera = useThree((s) => s.camera);
  // arrow / WASD panning: the keys held right now
  const held = useRef(new Set<string>());
  const rightV = useRef(new Vector3());
  const fwdV = useRef(new Vector3());
  const typing = (e: KeyboardEvent) => {
    const el = e.target as HTMLElement | null;
    return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e)) return;
      const s = useFactory.getState();
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && key === "z") {
        e.preventDefault();
        if (e.shiftKey) s.redo();
        else s.undo();
      } else if ((e.ctrlKey || e.metaKey) && key === "y") {
        e.preventDefault();
        s.redo();
      } else if (key === "escape") {
        if (s.placing) s.setPlacing(null);
        else s.select(null);
      } else if (key === "r") {
        if (s.placing) ghost.rot = (ghost.rot + 1) % 4;
        else if (s.selectedId) s.rotate(s.selectedId);
      } else if ((key === "delete" || key === "backspace") && (s.selectedId || s.selectedIds.length)) {
        e.preventDefault();
        if (s.selectedIds.length > 1) s.removeMany(s.selectedIds);
        else if (s.selectedId) s.remove(s.selectedId);
      }
    };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
      }, []);
      useEffect(() => {
        const PAN_KEYS = new Set(["arrowleft", "arrowright", "arrowup", "arrowdown", "w", "a", "s", "d"]);
        const track = (e: KeyboardEvent, on: boolean) => {
          if (typing(e)) return;
          const key = e.key.toLowerCase();
          if (!PAN_KEYS.has(key)) return;
          e.preventDefault();
          if (on) held.current.add(key);
          else held.current.delete(key);
        };
        const down = (e: KeyboardEvent) => track(e, true);
        const up = (e: KeyboardEvent) => track(e, false);
        const clear = () => held.current.clear();
        window.addEventListener("keydown", down);
        window.addEventListener("keyup", up);
        window.addEventListener("blur", clear);
        return () => {
          window.removeEventListener("keydown", down);
          window.removeEventListener("keyup", up);
          window.removeEventListener("blur", clear);
        };
      }, []);
      // slide the camera (and its orbit target) left/right/forward/back in screen space
      useFrame((_, dt) => {
        if (!controls || held.current.size === 0) return;
        let dx = 0;
        let dz = 0;
        if (held.current.has("arrowleft") || held.current.has("a")) dx -= 1;
        if (held.current.has("arrowright") || held.current.has("d")) dx += 1;
        if (held.current.has("arrowup") || held.current.has("w")) dz -= 1;
        if (held.current.has("arrowdown") || held.current.has("s")) dz += 1;
        if (!dx && !dz) return;
        const right = rightV.current.setFromMatrixColumn(camera.matrix, 0);
        const fwd = camera.getWorldDirection(fwdV.current);
        fwd.y = 0;
        fwd.normalize();
        const step = camera.position.distanceTo(controls.target) * 0.55 * Math.min(dt, 0.1);
        const ox = (right.x * dx - fwd.x * dz) * step;
        const oz = (right.z * dx - fwd.z * dz) * step;
        controls.target.x += ox;
        controls.target.z += oz;
        camera.position.x += ox;
        camera.position.z += oz;
      });
      return null;
    }

function Plant() {
  const allItems = useFactory((s) => s.items);
  const lineFilter = useFactory((s) => s.lineFilter);
  const codeFilter = useFactory((s) => s.codeFilter);
  const erpRows = useErp((s) => s.status);
  // with a line or a machine number picked, the other machines are left out
  // (a machine's line: layout first, then ERP)
  const items = useMemo(() => {
    const q = codeKey(codeFilter);
    if (!lineFilter && !q) return allItems;
    return allItems.filter(
      (i) =>
        !isMachineKind(i.kind) ||
        ((!lineFilter || (i.line ?? erpRows[codeKey(i.name ?? "")]?.line) === lineFilter) &&
          (!q || codeKey(i.name ?? "").includes(q))),
    );
  }, [allItems, lineFilter, codeFilter, erpRows]);
  const { structures, machines, byKind } = useMemo(() => {
    const structures: FactoryItem[] = [];
    const machines: FactoryItem[] = [];
    const byKind = {} as Record<MachineKind, FactoryItem[]>;
    for (const k of MACHINE_KINDS) byKind[k] = [];
    for (const it of items) {
        if (isMachineKind(it.kind)) {
          machines.push(it);
          byKind[it.kind].push(it);
        } else if (it.kind !== "mechanic") {
          // placed mechanics are drawn by MaintenanceCrew as living figures instead of props
          structures.push(it);
        }
    }
    return { structures, machines, byKind };
  }, [items]);
  return (
    <>
      {structures.map((it) => (
        <Structure key={it.id} item={it} />
      ))}
      {MACHINE_KINDS.map((k) => (
        <MachineInstances key={k} kind={k} items={byKind[k]} />
      ))}
      <Staffing machines={machines} />
      <MachineTag machines={machines} />
      <FaultMarkers machines={machines} />
      <DuplicateCodeMarkers machines={machines} />
      <MaintenanceCrew machines={machines} />
      <LineSupervisors machines={machines} />
    </>
  );
}

/**
 * The plant as currently laid out, without any editing tools. Used to show the factory inside
 * the logistics world; it follows the saved layout and animates like the editor does.
 */
export function FactoryModel() {
  return (
    <Editable.Provider value={false}>
      <Plant />
    </Editable.Provider>
  );
}

/** Switches the camera between the free 3D view and a locked top-down plan view. */
function ViewRig() {
  const view = useFactory((s) => s.view);
  const controls = useThree((s) => s.controls) as any;
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    if (!controls) return;
    const t = controls.target;
    if (view === "plan") {
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = 0.0001;
      controls.minAzimuthAngle = 0;
      controls.maxAzimuthAngle = 0;
      controls.enableRotate = false;
      // nothing to rotate in the plan: drag on bare ground selects many items, right button pans
      controls.mouseButtons = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN };
      controls.touches = { ONE: TOUCH.PAN, TWO: TOUCH.DOLLY_PAN };
      camera.position.set(t.x, Math.max(150, LAND.d * 1.35), t.z + 0.01);
    } else {
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI / 2.15;
      controls.minAzimuthAngle = -Infinity;
      controls.maxAzimuthAngle = Infinity;
      controls.enableRotate = true;
      // 3D: the left button draws the selection band on bare ground, so the middle button turns
      // the view and the right button (or Shift + drag) moves it; the wheel still zooms
      controls.mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.ROTATE, RIGHT: MOUSE.PAN };
      controls.touches = { ONE: TOUCH.ROTATE, TWO: TOUCH.DOLLY_PAN };
      const dist = camera.position.distanceTo(t);
      camera.position.set(t.x, t.y + dist * 0.72, t.z + dist * 0.69);
    }
    controls.update();
  }, [view, controls, camera]);
  return null;
}

/** Moves the viewer's camera to the point last requested with focusOn(), keeping its angle. */
function FocusRig() {
  const focus = useFactory((s) => s.focus);
  const controls = useThree((s) => s.controls) as any;
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    if (!focus || !controls) return;
    const t = controls.target;
    // keep the viewing direction, but come in close enough to read the machine
    const offset = camera.position.clone().sub(t);
    const dist = Math.min(offset.length(), 55);
    offset.setLength(dist);
    t.set(focus.x, 0, focus.z);
    camera.position.copy(t).add(offset);
    controls.update();
  }, [focus, controls, camera]);
  return null;
}

/**
 * The plant on its own, read-only: used by the PQM monitor page. Machines can be clicked for their
 * card; nothing can be moved here.
 */
export function FactoryViewer() {
  const groundColor = useFactory((s) => s.groundColor);
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 112, 108], fov: 38, near: 1, far: 3000 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={["#E7EBF6"]} />
      <hemisphereLight args={["#FFFFFF", "#C3CCE6", 1.5]} />
      <directionalLight position={[120, 220, 90]} intensity={1.6} color="#FFFDF8" />
      <MapControls
        makeDefault
        target={[0, 0, 0]}
        maxPolarAngle={Math.PI / 2.15}
        minDistance={12}
        maxDistance={520}
        enableDamping
        dampingFactor={0.12}
        zoomToCursor
      />
      <ViewRig />
      <FocusRig />
      <mesh rotation-x={-Math.PI / 2} position-y={-0.06}>
        <planeGeometry args={[2400, 2400]} />
        <meshStandardMaterial color="#DCE5D2" roughness={1} />
      </mesh>
      {/* the plot; a click on bare ground puts the factory card back */}
      <mesh
        rotation-x={-Math.PI / 2}
        position-y={-0.02}
        onClick={(e) => e.delta <= 4 && useFactory.getState().setInspect(null)}
      >
        <planeGeometry args={[LAND.w, LAND.d]} />
        <meshStandardMaterial color={groundColor} roughness={0.95} />
      </mesh>
      <FactoryModel />
    </Canvas>
  );
}

export function FactoryScene() {
  return (
    <div className="relative h-full w-full">
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 112, 108], fov: 38, near: 1, far: 3000 }}
        gl={{ antialias: true }}
      >
        <color attach="background" args={["#E7EBF6"]} />
        <hemisphereLight args={["#FFFFFF", "#C3CCE6", 1.5]} />
        <directionalLight position={[120, 220, 90]} intensity={1.6} color="#FFFDF8" />
        <MapControls
          makeDefault
          target={[0, 0, 0]}
          maxPolarAngle={Math.PI / 2.15}
          minDistance={15}
          maxDistance={520}
          enableDamping
          dampingFactor={0.12}
          zoomToCursor
        />
        <ViewRig />
        <Ground />
        <Plant />
        <Selection />
        <Ghost />
        <Keyboard />
      </Canvas>
      {/* the rubber band drawn while selecting many items on bare ground */}
      <div
        ref={(el) => {
          bandEl = el;
        }}
        className="pointer-events-none absolute border-[1.5px] border-dashed border-blue-600 bg-blue-600/10"
        style={{ display: "none" }}
      />
    </div>
  );
}
