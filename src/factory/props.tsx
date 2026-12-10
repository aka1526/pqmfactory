import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { useContext, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import {
  BufferGeometry,
  Float32BufferAttribute,
  Line,
  LineDashedMaterial,
  Vector3,
  type Group,
  type Material,
} from "three";
import { partGeometry, partMaterial, propParts, type Part, type PartTag } from "@/factory/parts";
import { claimMover, moveMover, releaseMover } from "@/factory/traffic";
import { snap, useFactory, type FactoryItem } from "@/factory/store";
import { LAND } from "@/factory/catalog";
import { doorWorld } from "@/factory/doors";
import { Editable } from "@/factory/editable";
import { EVENING_END_MIN, EVENING_START_MIN, isEveningBreak, LUNCH_END_MIN, LUNCH_START_MIN, minutesOfDay } from "@/lib/worktime";

function PartMesh({ part, offset }: { part: Part; offset?: [number, number, number] }) {
  const p = offset
    ? ([part.p[0] - offset[0], part.p[1] - offset[1], part.p[2] - offset[2]] as [number, number, number])
    : part.p;
  return (
    <mesh
      geometry={partGeometry(part)}
      material={partMaterial(part)}
      scale={part.s}
      position={p}
      rotation={part.r ?? [0, 0, 0]}
    />
  );
}

/** Draw a part list inside the React Three Fiber scene. */
export function Parts({ parts }: { parts: Part[] }) {
  return (
    <>
      {parts.map((part, i) => (
        <PartMesh key={i} part={part} />
      ))}
    </>
  );
}

/** Stable pseudo-random number in [0, 1) from a string, so each figure keeps its own rhythm. */
export function seedOf(id: string, salt = 0) {
  let h = 2166136261 ^ salt;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return ((h >>> 0) % 10000) / 10000;
}

const TAGS: PartTag[] = ["legL", "legR", "armL", "armR", "head", "body"];
const WALK_RANGE = 2.6; // metres to either side of where the figure was placed
const WALK_SPEED = 1.05; // metres per second

/** Publish this figure's world position to the door-traffic registry while it moves. */
function useTrafficPublisher() {
  const mover = useRef(0);
  const tmp = useRef(new Vector3());
  const moving = useRef(false);
  useEffect(() => {
    mover.current = claimMover();
    return () => releaseMover(mover.current);
  }, []);
  return (g: Group, isMoving: boolean, r = 0.45) => {
    if (isMoving) {
      g.getWorldPosition(tmp.current);
      moveMover(mover.current, tmp.current.x, tmp.current.z, r);
    } else if (moving.current) {
      releaseMover(mover.current);
    }
    moving.current = isMoving;
  };
}

type Walk = { x: number; target: number; wait: number; facing: number; stride: number };

type Limb = { tag: PartTag; parts: Part[] };
type JointRefs = Partial<Record<PartTag, Group | null>>;

/** Split a figure into fixed parts and limb groups (one group per tagged joint). */
function useFigureLimbs(parts: Part[]) {
  return useMemo(() => {
    const fixed = parts.filter((p) => !p.tag);
    const limbs = TAGS.map((tag) => ({ tag, parts: parts.filter((p) => p.tag === tag) })).filter(
      (l) => l.parts.length,
    );
    return { fixed, limbs };
  }, [parts]);
}

/** Draw a figure: fixed parts as-is, each limb group around its pivot so poses can be animated. */
function FigureBody({
  fixed,
  limbs,
  joints,
}: {
  fixed: Part[];
  limbs: Limb[];
  joints: MutableRefObject<JointRefs>;
}) {
  return (
    <>
      {fixed.map((part, i) => (
        <PartMesh key={i} part={part} />
      ))}
      {limbs.map(({ tag, parts: limbParts }) => {
        const pivot = limbParts[0].pivot ?? [0, 0, 0];
        return (
          <group
            key={tag}
            position={pivot}
            rotation={limbParts[0].rest ?? [0, 0, 0]}
            ref={(el) => {
              joints.current[tag] = el;
            }}
          >
            {limbParts.map((part, i) => (
              <PartMesh key={i} part={part} offset={pivot} />
            ))}
          </group>
        );
      })}
    </>
  );
}

/**
 * A figure whose limbs move.
 * - "walk": paces back and forth along its own left-right axis, pausing to look around.
 * - "sit": stays at the desk, typing and glancing at the screen.
 */
export function LivingParts({
  parts,
  mode,
  id,
  lunchAt,
}: {
  parts: Part[];
  mode: "walk" | "sit" | "work";
  id: string;
  /** Offset from this figure's group to the canteen; when set, the figure walks there at lunch. */
  lunchAt?: [number, number];
}) {
  const root = useRef<Group>(null);
  const joints = useRef<JointRefs>({});
  const { fixed, limbs } = useFigureLimbs(parts);
  const phase = useMemo(() => seedOf(id) * Math.PI * 2, [id]);
  const walk = useRef<Walk>({ x: 0, target: 0, wait: seedOf(id, 7) * 3, facing: 0, stride: 0 });
  const publish = useTrafficPublisher();

  useFrame(({ clock }, dt) => {
    const g = root.current;
    if (!g) return;
    const j = joints.current;
    const rest = (tag: PartTag) => limbs.find((l) => l.tag === tag)?.parts[0].rest ?? [0, 0, 0];
    const pose = (tag: PartTag, dx: number, dy = 0, dz = 0) => {
      const joint = j[tag];
      if (!joint) return;
      const r = rest(tag);
      joint.rotation.set(r[0] + dx, r[1] + dy, r[2] + dz);
    };
    const on = useFactory.getState().animate;
    const t = clock.elapsedTime + phase;
    const step = Math.min(dt, 0.1);

    // 12:00-13:00 lunch and 17:00-20:00 evening break: walk to the canteen, stand and chat there
    // seated desk workers stay in their chair instead: they never join the walk
    if (lunchAt && on && mode !== "sit") {
      const mins = minutesOfDay(new Date());
      const st = seedOf(id, 5) * 6; // staggered start so the crowd trickles in
      const away =
        (mins >= LUNCH_START_MIN + st && mins < LUNCH_END_MIN + st) ||
        (mins >= EVENING_START_MIN + st && mins < EVENING_END_MIN + st);
      const target = away ? lunchAt : ([0, 0] as [number, number]);
      const dx = target[0] - g.position.x;
      const dz = target[1] - g.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist > 0.2) {
        const spd = Math.min(1.05 * step, dist);
        g.position.x += (dx / dist) * spd;
        g.position.z += (dz / dist) * spd;
        g.rotation.y += (Math.atan2(dx, dz) - g.rotation.y) * Math.min(1, step * 8);
        walk.current.stride += step * 7.5;
        const swing = Math.sin(walk.current.stride);
        g.position.y = Math.abs(Math.cos(walk.current.stride)) * 0.03;
        pose("legL", swing * 0.55);
        pose("legR", -swing * 0.55);
        pose("armL", -swing * 0.45);
        pose("armR", swing * 0.45);
        pose("head", 0, 0, 0);
        publish(g, true);
        return;
      }
      if (away) {
        // arrived in the canteen: standing with a tray, chatting and looking around
        publish(g, false);
        g.position.y = 0;
        pose("legL", 0);
        pose("legR", 0);
        pose("armL", Math.sin(t * 1.1) * 0.07, 0, 0.12);
        pose("armR", Math.sin(t * 1.1 + 2) * 0.07, 0, -0.12);
        pose("head", 0.04, Math.sin(t * 0.45) * 0.6, 0);
        return;
      }
    }

    if (mode === "work") {
      // repairing: both hands on the machine, leaning in, looking down at the job
      const k = on ? 1 : 0.6;
      pose("armL", -(0.95 + Math.sin(t * 3.1) * 0.35 * k), 0, 0);
      pose("armR", -(0.95 + Math.sin(t * 3.1 + 1.9) * 0.35 * k), 0, 0);
      pose("head", 0.25 + Math.sin(t * 0.8) * 0.08 * k, Math.sin(t * 0.5) * 0.25 * k, 0);
      g.position.x = Math.sin(t * 0.6) * 0.12 * k;
      g.rotation.x = 0.08;
      publish(g, false);
      return;
    }

    if (mode === "sit") {
      // typing: quick, small, out-of-step hand movements, plus slow glances and breathing
      const k = on ? 1 : 0;
      pose("armL", Math.sin(t * 9) * 0.05 * k, 0, 0);
      pose("armR", Math.sin(t * 9 + 1.7) * 0.05 * k, 0, 0);
      pose("head", Math.sin(t * 0.9) * 0.06 * k, Math.sin(t * 0.37) * 0.35 * k, 0);
      g.position.y = 0;
      publish(g, false);
      return;
    }

    const w = walk.current;
    let moving = false;
    if (on) {
      if (w.wait > 0) w.wait -= step;
      else if (Math.abs(w.target - w.x) < 0.03) {
        // arrived: stand a while, then pick the next spot on the line
        w.wait = 1.2 + seedOf(id, Math.floor(t * 3)) * 3.5;
        w.target = (seedOf(id, Math.floor(t * 7) + 13) * 2 - 1) * WALK_RANGE;
      } else {
        const dir = Math.sign(w.target - w.x);
        w.x += dir * Math.min(WALK_SPEED * step, Math.abs(w.target - w.x));
        w.facing += (dir * (Math.PI / 2) - w.facing) * Math.min(1, step * 8);
        w.stride += step * 7.5;
        moving = true;
      }
    } else {
      w.x += (0 - w.x) * Math.min(1, step * 6);
    }
    if (!moving) w.facing += (0 - w.facing) * Math.min(1, step * 4);

    g.position.x = w.x;
    g.rotation.y = w.facing;
    publish(g, moving);
    if (moving) {
      const swing = Math.sin(w.stride);
      g.position.y = Math.abs(Math.cos(w.stride)) * 0.03;
      pose("legL", swing * 0.55);
      pose("legR", -swing * 0.55);
      pose("armL", -swing * 0.45);
      pose("armR", swing * 0.45);
      pose("head", 0, 0, 0);
    } else {
      // standing: weight shifts, arms hang loose, head looks about
      const k = on ? 1 : 0;
      g.position.y = 0;
      pose("legL", 0);
      pose("legR", 0);
      pose("armL", Math.sin(t * 1.1) * 0.06 * k, 0, 0);
      pose("armR", Math.sin(t * 1.1 + 2) * 0.06 * k, 0, 0);
      pose("head", Math.sin(t * 0.7) * 0.05 * k, Math.sin(t * 0.45) * 0.5 * k, 0);
    }
  });

  return (
    <group ref={root}>
      <FigureBody fixed={fixed} limbs={limbs} joints={joints} />
    </group>
  );
}

/** A world-space stop on a supervisor's patrol route: stand here, face `yaw`, pause `wait` seconds. */
export type PatrolStop = {
  x: number;
  z: number;
  yaw: number;
  /** Check the machine beside the stop, holding the folder. */
  inspect?: boolean;
  /** Raise the megaphone and make an announcement to the line. */
  announce?: boolean;
  wait?: number;
};

const PATROL_SPEED = 1.15; // metres per second

const FORKLIFT_SPEED = 1.35; // metres per second

const FORKLIFT_TURN = 2.8; // radians per second while pivoting at a waypoint

const ROUTE_SNAP = 0.25; // metres

/** Waypoint currently being dragged: the ray is cut with the horizontal plane the dot sits on. */
type DotDrag = {
  id: string;
  index: number;
  planeY: number;
  offX: number;
  offZ: number;
  before: FactoryItem[];
  moved: boolean;
};

let dotDrag: DotDrag | null = null;

/** Dashed guide line through the waypoints plus a draggable marker dot on each point. */
function RouteGuide({
  legs,
  onDotDown,
  onDotMove,
  onDotUp,
}: {
  legs: { x: number; z: number }[];
  onDotDown: (index: number, e: ThreeEvent<PointerEvent>) => void;
  onDotMove: (index: number, e: ThreeEvent<PointerEvent>) => void;
  onDotUp: (index: number, e: ThreeEvent<PointerEvent>) => void;
}) {
  const line = useMemo(() => {
    const geometry = new BufferGeometry();
    geometry.setAttribute(
      "position",
      new Float32BufferAttribute(legs.flatMap((p) => [p.x, 0.06, p.z]), 3),
    );
        const material = new LineDashedMaterial({
          color: "#F2B92B",
          dashSize: 0.45,
          gapSize: 0.3,
          transparent: true,
          opacity: 0.85,
          depthWrite: false,
          depthTest: false,
        });
        const l = new Line(geometry, material);
        l.computeLineDistances();
        // draw over everything: the route must stay readable even where it passes under rooms
        l.renderOrder = 999;
    return l;
  }, [legs]);
  useEffect(() => {
    return () => {
      line.geometry.dispose();
      (line.material as Material).dispose();
    };
  }, [line]);
  return (
    <>
      <primitive object={line} />
      {legs.map((p, i) => (
        <mesh
          key={i}
          position={[p.x, 0.06, p.z]}
          rotation-x={-Math.PI / 2}
          renderOrder={5}
          onPointerDown={(e) => onDotDown(i, e)}
          onPointerMove={(e) => onDotMove(i, e)}
          onPointerUp={(e) => onDotUp(i, e)}
          onPointerCancel={(e) => onDotUp(i, e)}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = "grab";
          }}
          onPointerOut={() => {
            document.body.style.cursor = "auto";
          }}
        >
          <circleGeometry args={[0.3, 16]} />
          <meshBasicMaterial color="#F2B92B" transparent opacity={0.85} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
}

/**
 * A forklift that shuttles back and forth along the line through the waypoints saved on its item:
 * it pivots on the spot at each point so every leg stays a straight line, honking through door
 * openings so they open for it. Without a route (or with animation off) it just sits parked.
 */
export function ForkliftVehicle({
  x,
  z,
  rot,
  route,
  w,
  d,
  id,
}: {
  x: number;
  z: number;
  rot: number;
  route?: { x: number; z: number }[];
  w: number;
  d: number;
  id: string;
}) {
  const parts = useMemo(() => propParts("forklift", w, d), [w, d]);
  const veh = useRef<Group>(null);
  const publish = useTrafficPublisher();
  const drive = useRef({ started: false, leg: 0, dir: 1, x: 0, z: 0, facing: 0, wait: 0, turning: true, stride: 0 });
  // waypoints converted into the item's local frame (the vehicle group sits inside the item group)
  const legs = useMemo(() => {
    const turn = ((Math.round(rot) % 4) + 4) % 4;
    const cos = turn === 2 ? -1 : turn % 2 === 1 ? 0 : 1;
    const sin = turn === 1 ? 1 : turn === 3 ? -1 : 0;
    return (route ?? []).map((p) => ({
      x: (p.x - x) * cos - (p.z - z) * sin,
      z: (p.x - x) * sin + (p.z - z) * cos,
    }));
  }, [route, x, z, rot]);

  // the dashed guide with its dots is an editor tool: read-only viewers see only the vehicle
  const editable = useContext(Editable);

  const controls = useThree((s) => s.controls) as any;

  const onDotDown = (index: number, e: ThreeEvent<PointerEvent>) => {
    if (e.button !== 0 || dotDrag) return;
    e.stopPropagation();
    // capture the pointer so the drag keeps running even off the small dot
    (e.target as any).setPointerCapture(e.pointerId);
    const s = useFactory.getState();
    const [wx, wz] = doorWorld(x, z, rot, legs[index].x, legs[index].z);
    dotDrag = {
      id,
      index,
      planeY: e.point.y,
      offX: e.point.x - wx,
      offZ: e.point.z - wz,
      before: s.items,
      moved: false,
    };
    s.select(id);
    if (controls) controls.enabled = false;
    document.body.style.cursor = "grabbing";
  };

  const onDotMove = (index: number, e: ThreeEvent<PointerEvent>) => {
    const d = dotDrag;
    if (!d || d.id !== id || d.index !== index) return;
    e.stopPropagation();
    // intersect the pointer ray with the horizontal plane the dot was picked on
    const t = (d.planeY - e.ray.origin.y) / e.ray.direction.y;
    if (!Number.isFinite(t) || t < 0) return;
    const wx = snap(e.ray.origin.x + e.ray.direction.x * t - d.offX, ROUTE_SNAP);
    const wz = snap(e.ray.origin.z + e.ray.direction.z * t - d.offZ, ROUTE_SNAP);
    const cx = Math.max(-LAND.w / 2, Math.min(LAND.w / 2, wx));
    const cz = Math.max(-LAND.d / 2, Math.min(LAND.d / 2, wz));
    d.moved = true;
    useFactory.getState().patchRouteLive(d.id, d.index, cx, cz);
  };

  const onDotUp = (_index: number, e: ThreeEvent<PointerEvent>) => {
    const d = dotDrag;
    if (!d) return;
    e.stopPropagation();
    dotDrag = null;
    document.body.style.cursor = "auto";
    if (controls) controls.enabled = true;
    // one undo step per drag, like moving an item
    if (d.id === id && d.moved) useFactory.getState().commit(d.before);
  };

  useFrame((_, dt) => {
    const g = veh.current;
    if (!g) return;
    const on = useFactory.getState().animate;
    const step = Math.min(dt, 0.1);
    const st = drive.current;
    if (!on || legs.length < 2) {
      st.started = false;
      g.position.set(0, 0, 0);
      g.rotation.y = 0;
      publish(g, false, 1.35);
      return;
    }
    if (!st.started) {
      // start from the first waypoint so the whole run stays on the dashed guide line
      st.started = true;
      st.x = legs[0].x;
      st.z = legs[0].z;
      st.leg = 1;
      st.dir = 1;
      st.facing = 0;
      st.turning = true;
      st.wait = 0.5;
      st.stride = 0;
    }
    if (st.leg >= legs.length) {
      st.leg = 0;
      st.dir = 1;
      st.turning = true;
    }
    // 17:00-20:00 evening break: the forklift parks where it stands until the shift resumes
    if (isEveningBreak(new Date())) {
      g.position.set(st.x, 0, st.z);
      g.rotation.y = st.facing;
      publish(g, false, 1.35);
      return;
    }
    const tgt = legs[st.leg];
    let moving = false;
    if (st.wait > 0) {
      // brief pause at each stop, as if picking up a pallet
      st.wait -= step;
    } else {
      const heading = Math.atan2(-(tgt.z - st.z), tgt.x - st.x);
      if (st.turning) {
        // pivot on the spot until facing the waypoint, so the next leg stays on the line
        const diff = turnTo(st.facing, heading);
        const max = FORKLIFT_TURN * step;
        if (Math.abs(diff) <= max) {
          st.facing = heading;
          st.turning = false;
        } else {
          st.facing += Math.sign(diff) * max;
        }
      } else {
        const dist0 = Math.hypot(tgt.x - st.x, tgt.z - st.z);
        const spd = Math.min(FORKLIFT_SPEED * step, dist0);
        // drive exactly along the facing: the vehicle never drifts off the line between points
        st.x += Math.cos(st.facing) * spd;
        st.z += -Math.sin(st.facing) * spd;
        const dist = dist0 - spd;
        st.stride += step * 9;
        moving = true;
        if (dist < 0.02) {
          // reached the waypoint: reverse the shuttle at the ends of the line
          st.x = tgt.x;
          st.z = tgt.z;
          if (st.leg === legs.length - 1) st.dir = -1;
          else if (st.leg === 0) st.dir = 1;
          st.leg += st.dir;
          st.turning = true;
          st.wait = 0.6 + seedOf(id, st.leg * 13 + 3) * 1.4;
          moving = false;
        }
      }
    }
    g.position.set(st.x, moving ? Math.abs(Math.cos(st.stride)) * 0.02 : 0, st.z);
    g.rotation.y = st.facing;
    publish(g, moving, 1.35);
  });

  return (
    <>
      {editable && legs.length >= 2 && (
        <RouteGuide legs={legs} onDotDown={onDotDown} onDotMove={onDotMove} onDotUp={onDotUp} />
      )}
      <group ref={veh}>
        <Parts parts={parts} />
      </group>
    </>
  );
}

/** Shortest signed turn from angle a to angle b, wrapped to [-π, π]. */
function turnTo(a: number, b: number) {
  let d = (b - a) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return d;
}

type Patrol = {
  leg: number;
  wait: number;
  facing: number;
  stride: number;
  x: number;
  z: number;
  /** Machine checks done so far; the folder and the megaphone alternate on this. */
  visits: number;
};

/**
 * A figure that walks a closed route of world-space stops (the line supervisor).
 * At plain stops it pauses and looks around; at inspect stops it leans in over
 * its clipboard and takes notes, as if checking the machine beside it.
 */
export function PatrollingParts({
  parts,
  stops,
  id,
  onArrive,
}: {
  parts: Part[];
  stops: PatrolStop[];
  id: string;
  /** Called whenever the figure reaches a stop it was walking to (used by the walking mechanics). */
  onArrive?: () => void;
}) {
  const root = useRef<Group>(null);
  const joints = useRef<JointRefs>({});
  const { fixed, limbs } = useFigureLimbs(parts);
  const phase = useMemo(() => seedOf(id) * Math.PI * 2, [id]);
  const route = useMemo(() => (stops.length ? stops : [{ x: 0, z: 0, yaw: 0 }]), [stops]);
  const patrol = useRef<Patrol>({
    leg: 0,
    wait: 0,
    facing: route[0].yaw,
    stride: 0,
    x: route[0].x,
    z: route[0].z,
    visits: 0,
  });
  const publish = useTrafficPublisher();

  // layout edits change the route: snap the figure onto the new circuit instead of walking there
  useEffect(() => {
    patrol.current = {
      leg: 0,
      wait: 0,
      facing: route[0].yaw,
      stride: 0,
      x: route[0].x,
      z: route[0].z,
      visits: 0,
    };
  }, [route]);

  useFrame(({ clock }, dt) => {
    const g = root.current;
    if (!g) return;
    const j = joints.current;
    const rest = (tag: PartTag) => limbs.find((l) => l.tag === tag)?.parts[0].rest ?? [0, 0, 0];
    const pose = (tag: PartTag, dx: number, dy = 0, dz = 0) => {
      const joint = j[tag];
      if (!joint) return;
      const r = rest(tag);
      joint.rotation.set(r[0] + dx, r[1] + dy, r[2] + dz);
    };
    const on = useFactory.getState().animate;
    const t = clock.elapsedTime + phase;
    const step = Math.min(dt, 0.1);
    const p = patrol.current;

    let inspecting = false;
    let moving = false;
    if (on) {
      const stop = route[p.leg % route.length];
      const dx = stop.x - p.x;
      const dz = stop.z - p.z;
      const dist = Math.hypot(dx, dz);
      if (p.wait > 0) {
        // pausing at the stop: alternate between writing on the folder and announcing
        // through the megaphone, or just glance around at a plain stop
        p.wait -= step;
        inspecting = !!stop.inspect;
        const announcing = !!stop.announce || (inspecting && p.visits % 2 === 1);
        if (announcing) {
          // megaphone to the mouth, chin up, sweeping the gaze along the line
          pose("armR", -2.35, 0, -0.32);
          pose("armL", -(0.6 + Math.sin(t * 1.3) * 0.05), 0, 0.2);
          pose("body", 0.05, 0, 0);
          pose("head", -0.06, Math.sin(t * 0.5) * 0.5, 0);
        } else if (inspecting) {
          const writing = Math.sin(t * 5.2);
          pose("armL", -(0.85 + (writing > 0.2 ? 0.16 : 0.05)), 0, 0.24);
          pose("armR", -(0.85 + Math.sin(t * 5.2 + 0.4) * 0.1), 0, -0.24);
          pose("body", 0.1, 0, 0);
          pose("head", 0.34 + Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.4) * 0.2, 0);
        } else {
          pose("armL", Math.sin(t * 1.1) * 0.07, 0, 0.12);
          pose("armR", Math.sin(t * 1.1 + 2) * 0.07, 0, -0.12);
          pose("head", 0.04, Math.sin(t * 0.45) * 0.6, 0);
        }
      } else if (dist < 0.06) {
        // arrived: face the stop's yaw, hold for a while, then head to the next stop
        const last = p.leg % route.length === route.length - 1;
        p.leg += 1;
        if (stop.inspect) p.visits += 1;
        p.facing = stop.yaw;
        p.wait = stop.wait ?? 1 + seedOf(id, p.leg * 31 + 7) * 2.2;
        // only the final stop of the route counts as the destination (e.g. the broken machine)
        if (last) onArrive?.();
      } else {
        // walk toward the stop, turning smoothly and swinging the limbs
        const spd = Math.min(PATROL_SPEED * step, dist);
        p.x += (dx / dist) * spd;
        p.z += (dz / dist) * spd;
        p.facing += turnTo(p.facing, Math.atan2(dx, dz)) * Math.min(1, step * 7);
        p.stride += step * 7.2;
        moving = true;
      }
    }

    g.position.x = p.x;
    g.position.z = p.z;
    g.position.y = moving ? Math.abs(Math.cos(p.stride)) * 0.03 : 0;
    g.rotation.x = inspecting ? 0.09 : 0;
    g.rotation.y = p.facing;
    publish(g, moving);
    if (moving) {
      const swing = Math.sin(p.stride);
      pose("legL", swing * 0.55);
      pose("legR", -swing * 0.55);
      pose("armL", -swing * 0.45, 0, 0.12);
      pose("armR", swing * 0.45, 0, -0.12);
      pose("head", 0, 0, 0);
    } else if (!inspecting) {
      // standing at a stop (or parked when animation is off): idle look-around
      const k = on ? 1 : 0;
      pose("legL", 0);
      pose("legR", 0);
      pose("armL", Math.sin(t * 1.1) * 0.07 * k, 0, 0.12 * k);
      pose("armR", Math.sin(t * 1.1 + 2) * 0.07 * k, 0, -0.12 * k);
      pose("head", Math.sin(t * 0.7) * 0.05 * k, Math.sin(t * 0.45) * 0.55 * k, 0);
      pose("body", Math.sin(t * 0.6) * 0.02 * k, 0, 0);
    }
  });

  return (
    <group ref={root}>
      <FigureBody fixed={fixed} limbs={limbs} joints={joints} />
    </group>
  );
}
