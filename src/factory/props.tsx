import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type MutableRefObject } from "react";
import type { Group } from "three";
import { partGeometry, partMaterial, type Part, type PartTag } from "@/factory/parts";
import { useFactory } from "@/factory/store";
import { LUNCH_END_MIN, LUNCH_START_MIN, minutesOfDay } from "@/lib/worktime";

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

    // 12:00-13:00 lunch: walk to the canteen, stand and chat there, then back to the own spot
    if (lunchAt && on) {
      const mins = minutesOfDay(new Date());
      const st = seedOf(id, 5) * 6; // staggered start so the crowd trickles in
      const away = mins >= LUNCH_START_MIN + st && mins < LUNCH_END_MIN + st;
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
        return;
      }
      if (away) {
        // arrived in the canteen: standing with a tray, chatting and looking around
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
      return;
    }

    if (mode === "sit") {
      // typing: quick, small, out-of-step hand movements, plus slow glances and breathing
      const k = on ? 1 : 0;
      pose("armL", Math.sin(t * 9) * 0.05 * k, 0, 0);
      pose("armR", Math.sin(t * 9 + 1.7) * 0.05 * k, 0, 0);
      pose("head", Math.sin(t * 0.9) * 0.06 * k, Math.sin(t * 0.37) * 0.35 * k, 0);
      pose("body", Math.sin(t * 0.6) * 0.03 * k, 0, 0);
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
}: {
  parts: Part[];
  stops: PatrolStop[];
  id: string;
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
        p.leg += 1;
        if (stop.inspect) p.visits += 1;
        p.facing = stop.yaw;
        p.wait = stop.wait ?? 1 + seedOf(id, p.leg * 31 + 7) * 2.2;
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
