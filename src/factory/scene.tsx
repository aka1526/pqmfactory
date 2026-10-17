import { MapControls } from "@react-three/drei";
import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from "react";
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
import { CompanySign } from "@/factory/company-sign";
import { useFaults, useFaultTicker } from "@/factory/faults";
import { machineGeometry } from "@/factory/machine-geometry";
import { FLOOR_H, OfficeBlock } from "@/factory/office-block";
import { operatorGeometry, propParts, SHOULDERS } from "@/factory/parts";
import { LivingParts, Parts, PatrollingParts, seedOf, type PatrolStop } from "@/factory/props";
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
import { isLunchBreak, LUNCH_END_MIN, LUNCH_START_MIN, minutesOfDay } from "@/lib/worktime";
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
};
let drag: Drag | null = null;

const groundPoint = (e: ThreeEvent<PointerEvent | MouseEvent>) => e.ray.intersectPlane(GROUND, hit);

/** False when the plant is only being shown (inside the logistics world), true in the editor. */
const Editable = createContext(true);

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
        s.select(id);
        const riders: Drag["riders"] = [];
        if (item.kind === "hall") {
          const [w, d] = footprint(item);
          for (const m of s.items)
            if (
              (isMachineKind(m.kind) || m.kind === "room" || isSiteProp(m.kind)) &&
              Math.abs(m.x - item.x) <= w / 2 &&
              Math.abs(m.z - item.z) <= d / 2
            )
              riders.push({ id: m.id, x: m.x, z: m.z });
        }
        drag = { id, ox: p.x - item.x, oz: p.z - item.z, before: s.items, start: item, riders, moved: false };
        if (controls) controls.enabled = false;
      },
      click: (e: ThreeEvent<MouseEvent>) => {
        // While placing, let the click fall through to the ground so the new item lands here.
        if (!useFactory.getState().placing) e.stopPropagation();
      },
    }),
    [controls],
  );
}

function Ground() {
  const controls = useThree((s) => s.controls) as any;
  useEffect(() => {
    const up = () => {
      if (!drag) return;
      if (drag.moved) useFactory.getState().commit(drag.before);
      drag = null;
      if (controls) controls.enabled = true;
    };
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [controls]);

  const move = (e: ThreeEvent<PointerEvent>) => {
    const p = groundPoint(e);
    if (!p) return;
    pointer.x = p.x;
    pointer.z = p.z;
    pointer.valid = true;
    if (!drag) return;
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
        <meshStandardMaterial color="#E9ECF3" roughness={0.95} />
      </mesh>
      <gridHelper args={[Math.max(LAND.w, LAND.d), Math.max(LAND.w, LAND.d) / 10, "#B4BDD0", "#D5DBE8"]} />
      {/* Invisible catcher for pointer moves and clicks anywhere on the ground plane */}
      <mesh
        rotation-x={-Math.PI / 2}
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
      { x: t.x, z: t.z - 0.85, yaw: 0 },
      { x: t.x, z: t.z + 0.85, yaw: Math.PI },
      { x: t.x - 1, z: t.z, yaw: Math.PI / 2 },
      { x: t.x + 1, z: t.z, yaw: -Math.PI / 2 },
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
 *  wall, drink fridges against the side wall, and a grid of dining tables for the lunch break. */
function CanteenBuilding({ w, d, showRoof }: { w: number; d: number; showRoof: boolean }) {
  const h = 2.4;
  const t = 0.3;
  const glass = { c: "#A9CBEE", o: 0.55 };
  const tables = useMemo(() => canteenTables(w, d), [w, d]);
  const doorW = 4.4;
  const seg = (w - doorW) / 2;
  const wallC = "#EDE6DC";
  return (
    <group>
      <Slab s={[w, 0.12, d]} p={[0, 0.06, 0]} c="#E9DFCE" />
      {/* walls: back, two sides, and a front with a sliding-door opening in the middle */}
      <Slab s={[w, h, t]} p={[0, h / 2, -d / 2 + t / 2]} c={wallC} />
      <Slab s={[t, h, d]} p={[-w / 2 + t / 2, h / 2, 0]} c={wallC} />
      <Slab s={[t, h, d]} p={[w / 2 - t / 2, h / 2, 0]} c={wallC} />
      <Slab s={[seg, h, t]} p={[-doorW / 2 - seg / 2, h / 2, d / 2 - t / 2]} c={wallC} />
      <Slab s={[seg, h, t]} p={[doorW / 2 + seg / 2, h / 2, d / 2 - t / 2]} c={wallC} />
      <Slab s={[doorW, 0.5, t]} p={[0, h - 0.25, d / 2 - t / 2]} c={wallC} />
      {/* window bands on every wall */}
      <Slab s={[w - 2, 0.9, 0.06]} p={[0, 1.45, -d / 2 + 0.02]} {...glass} />
      <Slab s={[0.06, 0.9, d - 2]} p={[-w / 2 + 0.02, 1.45, 0]} {...glass} />
      <Slab s={[0.06, 0.9, d - 2]} p={[w / 2 - 0.02, 1.45, 0]} {...glass} />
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

function Structure({ item }: { item: FactoryItem }) {
  const showRoof = useFactory((s) => s.showRoof);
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
  const site = spec.group === "site";
  const siteParts = useMemo(() => (site ? propParts(kind, w, d) : []), [site, kind, w, d]);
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
      position={[item.x, 0, item.z]}
      rotation-y={(item.rot * Math.PI) / 2}
      onPointerDown={editable ? (e) => h.down(e, item.id) : undefined}
      onClick={editable ? h.click : undefined}
    >
      {site ? (
        kind === "companysign" ? (
          <CompanySign w={w} d={d} />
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
          <Slab s={[w, spec.h, 0.15]} p={[0, spec.h / 2 + 0.1, -d / 2]} c={spec.roof} />
          {fg ? (
            <>
              {/* front wall in three pieces, with a two-panel sliding door in each opening */}
              <Slab s={[fgSeg, spec.h, 0.15]} p={[-w / 2 + fgSeg / 2, spec.h / 2 + 0.1, d / 2]} c={spec.roof} />
              <Slab s={[fgSeg, spec.h, 0.15]} p={[0, spec.h / 2 + 0.1, d / 2]} c={spec.roof} />
              <Slab s={[fgSeg, spec.h, 0.15]} p={[w / 2 - fgSeg / 2, spec.h / 2 + 0.1, d / 2]} c={spec.roof} />
              {[-fgDoor, fgDoor].map((dx) => (
                <group key={dx}>
                  <Slab s={[3.2, 0.3, 0.15]} p={[dx, spec.h - 0.05, d / 2]} c={spec.roof} />
                  <Slab s={[1.55, spec.h - 0.45, 0.08]} p={[dx - 0.8, (spec.h - 0.45) / 2 + 0.1, d / 2 - 0.12]} c="#4A5361" />
                  <Slab s={[1.55, spec.h - 0.45, 0.08]} p={[dx + 0.8, (spec.h - 0.45) / 2 + 0.1, d / 2 + 0.12]} c="#4A5361" />
                  <Slab s={[0.3, 0.06, 0.1]} p={[dx - 1.45, 0.75, d / 2 - 0.17]} c="#F08A24" />
                  <Slab s={[0.3, 0.06, 0.1]} p={[dx + 1.45, 0.75, d / 2 + 0.17]} c="#F08A24" />
                </group>
              ))}
            </>
          ) : (
            <Slab s={[w, spec.h, 0.15]} p={[0, spec.h / 2 + 0.1, d / 2]} c={spec.roof} />
          )}
          <Slab s={[0.15, spec.h, d]} p={[-w / 2, spec.h / 2 + 0.1, 0]} c={spec.roof} />
          <Slab s={[0.15, spec.h, d]} p={[w / 2, spec.h / 2 + 0.1, 0]} c={spec.roof} />
        </>
      ) : kind === "hall" ? (
        <>
          {/* Single storey: floor, four walls, and a roof that can be lifted off to see the machines */}
          <Slab s={[w, 0.1, d]} p={[0, 0.05, 0]} c="#F4F6FA" />
          <Slab s={[w, spec.h, wall]} p={[0, spec.h / 2, -d / 2 + wall / 2]} c={spec.color} />
          <Slab
            s={[w, showRoof ? spec.h : 1.2, wall]}
            p={[0, (showRoof ? spec.h : 1.2) / 2, d / 2 - wall / 2]}
            c={spec.color}
          />
          <Slab s={[wall, spec.h, d]} p={[-w / 2 + wall / 2, spec.h / 2, 0]} c={spec.color} />
          <Slab
            s={[wall, showRoof ? spec.h : 1.2, d]}
            p={[w / 2 - wall / 2, (showRoof ? spec.h : 1.2) / 2, 0]}
            c={spec.color}
          />
          {showRoof && <Slab s={[w + 1, 0.5, d + 1]} p={[0, spec.h + 0.25, 0]} c={spec.roof} />}
        </>
      ) : kind === "building" && item.id === CANTEEN_ID ? (
        <CanteenBuilding w={w} d={d} showRoof={showRoof} />
      ) : (
        <OfficeBlock w={w} d={d} floors={floorsOf(item)} roof={spec.roof} name={item.name || spec.label} />
      )}
      {/* name tags only on buildings and areas; small site objects stay unlabelled */}
      {!site && editable && (
        <group position={[0, kind === "parking" ? 1 : height + 3, 0]}>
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
  // machines with an open repair request blink red (read-only views only; the editor stays calm)
  const open = useFaults((s) => s.open);
  const faulted = useMemo(() => {
    const m = new Map<number, boolean>();
    if (!editable) for (const [i, it] of items.entries()) m.set(i, !!open[it.id]);
    return m;
  }, [items, open, editable]);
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
          ? h.click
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
  const staff = useFactory((s) => s.staff[s.shift]);
  const perWorker = useFactory((s) => s.machinesPerWorker);
  const item = useMemo(() => machines.find((m) => m.id === id), [machines, id]);
  const running = useMemo(
    () => !!item && staffing(machines, staff, perWorker).runningIds.has(item.id),
    [machines, staff, perWorker, item],
  );
  const edges = useMemo(() => new EdgesGeometry(UNIT_BOX), []);
  const fault = useFaults((s) => (id ? s.open[id] : undefined));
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

/**
 * Broken-down machines: a warning sign floats over each one, and once a technician is assigned a
 * crew of two to four maintenance people gathers round it and works until the repair is done.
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
        // 2 to 4 people, fixed per ticket
        const crew = repairing ? 2 + (Number(ticket.no.slice(-2)) % 3) : 0;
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
            {CREW_SPOTS.slice(0, crew).map(([fx, fz], i) => {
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
  const lunch = isLunchBreak(now);
  const routes = useMemo(() => {
    const base = LINES.map((line) => ({
      line,
      stops: patrolRoute(line, machines),
    })).filter((r) => r.stops.length);
    // 12:00-13:00 the supervisors break with the crew: one stop each inside the canteen
    if (!lunch || !canteen) return base;
    return base.map(({ line }, i) => ({
      line,
      stops: [{ x: canteen.x - 3 + i * 1.8, z: canteen.z, yaw: Math.PI }],
    }));
  }, [machines, lunch, canteen]);
  return (
    <>
      {routes.map(({ line, stops }) => (
        <PatrollingParts key={line} parts={supervisor} stops={stops} id={`line-supervisor-${line}`} />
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

  useFrame(({ clock }) => {
    const body = bodies.current;
    const arm = arms.current;
    if (!body || !arm) return;
    const on = useFactory.getState().animate ? 1 : 0;
    const t = clock.elapsedTime;
    // 12:00-13:00 the crew eats in the canteen: each operator walks over (k 0 -> 1) and back
    const lunchWalk = shift === "day" && on && seats.length > 0 ? 1 : 0;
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
      const seat = seats[i % seats.length];
      const e = k * k * (3 - 2 * k);
      const going = k > 0.02 && k < 0.98;
      const x = p.x + p.ax * (drift + sway) + (seat.x - p.x) * e;
      const z = p.z + p.az * (drift + sway) + (seat.z - p.z) * e;
      const yaw = p.yaw + Math.sin(u * 0.47) * 0.3 * on + turnTo(p.yaw, seat.yaw) * e;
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
  const shift = useFactory((s) => s.shift);
  const staff = useFactory((s) => s.staff[s.shift]);
  const perWorker = useFactory((s) => s.machinesPerWorker);
  const plan = useMemo(() => staffing(machines, staff, perWorker), [machines, staff, perWorker]);
  const faults = useFaults((s) => s.open);
  useFaultTicker();
  const now = useNow();
  const lunch = isLunchBreak(now);
  // the operator of a broken machine steps away until it is repaired
  const attended = useMemo(() => plan.attendedIds.filter((id) => !faults[id]), [plan, faults]);
  const lampCap = capacityFor(machines.length);

  useLayoutEffect(() => {
    const mesh = lamps.current;
    if (!mesh) return;
    machines.forEach((it, i) => {
      dummy.position.set(it.x, MACHINES[it.kind as MachineKind].top + 0.25, it.z);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      // green running, grey idle, red broken down, orange under repair
      const fault = faults[it.id];
      mesh.setColorAt(
        i,
        tint.set(
          fault
            ? fault.state === "repairing"
              ? "#F59E0B"
              : "#EF4444"
            : plan.runningIds.has(it.id) && !lunch
              ? "#22C55E"
              : "#8A93A6",
        ),
      );
    });
    mesh.count = machines.length;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [machines, plan, lampCap, faults, lunch]);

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
  const item = useFactory((s) => s.items.find((i) => i.id === s.selectedId));
  const edges = useMemo(() => new EdgesGeometry(UNIT_BOX), []);
  if (!item) return null;
  const [w, d] = footprint(item);
  const h = itemHeight(item);
  return (
    <group position={[item.x, h / 2, item.z]} scale={[w + 0.5, h, d + 0.5]}>
      <mesh geometry={UNIT_BOX} raycast={() => null}>
        <meshBasicMaterial color="#2F55E6" transparent opacity={0.12} depthWrite={false} />
      </mesh>
      <lineSegments geometry={edges} raycast={() => null}>
        <lineBasicMaterial color="#2F55E6" />
      </lineSegments>
    </group>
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
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)) return;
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
      } else if ((key === "delete" || key === "backspace") && s.selectedId) {
        e.preventDefault();
        s.remove(s.selectedId);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  return null;
}

/** Pole height of the line signs, in metres above the factory floor. */
const SIGN_H = 16;

/** The front face of a line sign: "LINE n" painted large and centred right on the board. */
function SignFace({ line }: { line: number }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 192;
    const g = c.getContext("2d")!;
    g.clearRect(0, 0, c.width, c.height);
    g.fillStyle = "#FFFFFF";
    g.font = "700 108px Arial, Helvetica, sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(`LINE ${line}`, 256, 102);
    const t = new CanvasTexture(c);
    t.anisotropy = 4;
    return t;
  }, [line]);
  return (
    <mesh position-z={0.16} raycast={() => null}>
      <planeGeometry args={[6.6, 2.3]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

/**
 * A tall sign per production line ("LINE 1" … "LINE 6"): a slim pole rises from a floor ring in
 * the middle of the line up to a board with the line number, so each line's area is readable from
 * far away in the control room.
 */
function LineSigns({ machines }: { machines: FactoryItem[] }) {
  const signs = useMemo(
    () =>
      LINES.map((line) => {
        const own = machines.filter((m) => m.line === line);
        if (!own.length) return null;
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
        return { line, x: (minX + maxX) / 2, z: (minZ + maxZ) / 2 };
      }).filter((s): s is { line: number; x: number; z: number } => !!s),
    [machines],
  );
  return (
    <>
      {signs.map((s) => (
        <group key={s.line} position={[s.x, 0, s.z]}>
          {/* the leader line: a slim pole from the floor ring up to the sign board */}
          <mesh position-y={SIGN_H / 2} raycast={() => null}>
            <cylinderGeometry args={[0.09, 0.09, SIGN_H, 8]} />
            <meshStandardMaterial color="#8A94A8" roughness={0.7} />
          </mesh>
          {/* floor marker showing where the line's area is */}
          <mesh rotation-x={-Math.PI / 2} position-y={0.09} raycast={() => null}>
            <ringGeometry args={[1.5, 2, 40]} />
            <meshBasicMaterial color="#2F55E6" transparent opacity={0.5} depthWrite={false} />
          </mesh>
          {/* the board itself, with the number painted onto it so the text turns with the sign */}
          <group position-y={SIGN_H}>
            <mesh raycast={() => null}>
              <boxGeometry args={[7, 2.6, 0.3]} />
              <meshStandardMaterial color="#2F55E6" roughness={0.55} />
            </mesh>
            <SignFace line={s.line} />
          </group>
        </group>
      ))}
    </>
  );
}

function Plant() {
  const items = useFactory((s) => s.items);
  const { structures, machines, byKind } = useMemo(() => {
    const structures: FactoryItem[] = [];
    const machines: FactoryItem[] = [];
    const byKind = {} as Record<MachineKind, FactoryItem[]>;
    for (const k of MACHINE_KINDS) byKind[k] = [];
    for (const it of items) {
      if (isMachineKind(it.kind)) {
        machines.push(it);
        byKind[it.kind].push(it);
      } else structures.push(it);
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
      <LineSupervisors machines={machines} />
      <LineSigns machines={machines} />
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
      // nothing to rotate in the plan: the left button drags the map instead
      controls.mouseButtons = { LEFT: MOUSE.PAN, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN };
      controls.touches = { ONE: TOUCH.PAN, TWO: TOUCH.DOLLY_PAN };
      camera.position.set(t.x, Math.max(150, LAND.d * 1.35), t.z + 0.01);
    } else {
      controls.minPolarAngle = 0;
      controls.maxPolarAngle = Math.PI / 2.15;
      controls.minAzimuthAngle = -Infinity;
      controls.maxAzimuthAngle = Infinity;
      controls.enableRotate = true;
      // 3D: drag with the left button to turn the view, right button (or Shift + drag) to move it
      controls.mouseButtons = { LEFT: MOUSE.ROTATE, MIDDLE: MOUSE.DOLLY, RIGHT: MOUSE.PAN };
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
  return (
    <Canvas
      dpr={[1, 2]}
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
        <meshStandardMaterial color="#E9ECF3" roughness={0.95} />
      </mesh>
      <FactoryModel />
    </Canvas>
  );
}

export function FactoryScene() {
  return (
    <Canvas
      dpr={[1, 2]}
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
      />
      <ViewRig />
      <Ground />
      <Plant />
      <Selection />
      <Ghost />
      <Keyboard />
    </Canvas>
  );
}
