import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";
import type { Part } from "@/factory/parts";
import { Parts } from "@/factory/props";
import { useNow } from "@/factory/production";
import { trafficDistance } from "@/factory/traffic";
import { isEveningBreak } from "@/lib/worktime";

/** Nearest mover distance at which a door starts opening. */
const RANGE = 2.2;
/** How fast the leaf eases open and closed (per second). */
const SPEED = 3.5;

/** World position of a point (lx, lz) local to an item placed at (ix, iz) with quarter-turn rot. */
export function doorWorld(ix: number, iz: number, rot: number, lx: number, lz: number): [number, number] {
  const turn = ((Math.round(rot) % 4) + 4) % 4;
  const cos = turn === 2 ? -1 : turn % 2 === 1 ? 0 : 1;
  const sin = turn === 1 ? 1 : turn === 3 ? -1 : 0;
  return [ix + lx * cos + lz * sin, iz - lx * sin + lz * cos];
}

/** Hinged door: the leaf swings open towards +z while a person walks up, and closes behind. */
export function AutoDoor({ wx, wz }: { wx: number; wz: number }) {
  const H = 2.1;
  const leaf = useRef<Group>(null);
  const open = useRef(0);
  useFrame((_, dt) => {
    const target = trafficDistance(wx, wz) <= RANGE ? 1 : 0;
    open.current += (target - open.current) * Math.min(1, Math.max(dt, 0) * SPEED);
    if (leaf.current) leaf.current.rotation.y = -1.9 * open.current;
  });
  return (
    <group>
      <Parts
        parts={[
          { s: [0.1, H, 0.14], p: [-0.55, H / 2 + 0.1, 0], c: "#8E99AD" },
          { s: [0.1, H, 0.14], p: [0.55, H / 2 + 0.1, 0], c: "#8E99AD" },
          { s: [1.2, 0.12, 0.14], p: [0, H + 0.05, 0], c: "#8E99AD" },
        ]}
      />
      {/* leaf hinged at its left edge: closed across the opening, swung open towards the viewer */}
      <group ref={leaf} position={[-0.5, 0.1, 0]}>
        <Parts
          parts={[
            { s: [0.95, H - 0.12, 0.06], p: [0.475, (H - 0.12) / 2, 0], c: "#B98A55" },
            { s: [0.06, 0.16, 0.06], p: [0.88, 0.92, 0.08], c: "#F2B92B" },
          ]}
        />
      </group>
    </group>
  );
}

const slidePanel = (cx: number, z: number, w: number, h: number, frame: string): Part[] => {
  const pw = w / 2;
  return [
    { s: [0.08, h, 0.07], p: [cx - pw / 2 + 0.04, h / 2 + 0.16, z], c: frame },
    { s: [0.08, h, 0.07], p: [cx + pw / 2 - 0.04, h / 2 + 0.16, z], c: frame },
    { s: [pw, 0.08, 0.07], p: [cx, h + 0.12, z], c: frame },
    { s: [pw, 0.1, 0.07], p: [cx, 0.21, z], c: frame },
    { s: [pw - 0.2, h - 0.22, 0.03], p: [cx, h / 2 + 0.16, z], c: "#BFD8E8", opacity: 0.5 },
  ];
};

/** Aluminium sliding door: the leading glazed panel slides aside over the fixed one. */
export function AutoSlideDoor({ wx, wz, w }: { wx: number; wz: number; w: number }) {
  const H = 2.15;
  const frame = "#B9C2CE";
  const dark = "#6E7684";
  const lead = useRef<Group>(null);
  const open = useRef(0);
  useFrame((_, dt) => {
    const target = trafficDistance(wx, wz) <= RANGE ? 1 : 0;
    open.current += (target - open.current) * Math.min(1, Math.max(dt, 0) * SPEED);
    if (lead.current) lead.current.position.x = -w * 0.225 * open.current;
  });
  return (
    <group>
      <Parts
        parts={[
          { s: [w, 0.1, 0.18], p: [0, H + 0.12, 0], c: dark },
          { s: [w, 0.06, 0.14], p: [0, 0.13, 0], c: dark },
          ...slidePanel(-w / 4, -0.045, w, H, frame),
        ]}
      />
      <group ref={lead}>
        <Parts
          parts={[
            ...slidePanel(w / 4, 0.045, w, H, frame),
            { s: [0.05, 0.5, 0.05], p: [0.12, 1.05, 0.09], c: dark },
          ]}
        />
      </group>
    </group>
  );
}

/** Roll-up door: stands open around the clock; the shutter only rolls down for the evening break. */
export function AutoRollDoor({ w }: { wx: number; wz: number; w: number }) {
  const slats: Part[] = [];
  for (let i = 0; i < 13; i++)
    slats.push({ s: [w - 0.3, 0.17, 0.05], p: [0, 0.13 + i * 0.23 - 2.62, 0], c: i % 2 ? "#98A2B4" : "#8E99AD" });
  const roll = useRef<Group>(null);
  const open = useRef(0);
  const now = useNow(5000);
  useFrame((_, dt) => {
    // no motion sensor any more: the shutter stays up all day and rolls down only for the
    // 17:00-20:00 evening break
    const target = isEveningBreak(now) ? 0 : 1;
    open.current += (target - open.current) * Math.min(1, Math.max(dt, 0) * SPEED * 0.8);
    if (roll.current) roll.current.scale.y = 1 - 0.88 * open.current;
  });
  return (
    <group>
      <Parts
        parts={[
          { s: [0.12, 3, 0.2], p: [-w / 2 + 0.06, 1.5, 0], c: "#5B6274" },
          { s: [0.12, 3, 0.2], p: [w / 2 - 0.06, 1.5, 0], c: "#5B6274" },
          { s: [w, 0.35, 0.24], p: [0, 2.85, 0], c: "#5B6274" },
          { shape: "cyl", s: [0.22, w - 0.4, 0.22], p: [0, 2.62, 0], c: "#8E99AD", r: [0, 0, Math.PI / 2] },
        ]}
      />
      {/* shutter hangs from the roller at y 2.62; coiling shrinks the stack towards the drum */}
      <group ref={roll} position={[0, 2.62, 0]}>
        <Parts parts={slats} />
      </group>
    </group>
  );
}

/** The hall's built-in entrance shutter at local (-4, front wall): rolls up for passing traffic. */
export function HallDoor({ x, z, rot }: { x: number; z: number; rot: number }) {
  const [wx, wz] = doorWorld(x, z, rot, -4, 7.05);
  return <AutoRollDoor wx={wx} wz={wz} w={3} />;
}

/** The finish-goods store's built-in doorway: both panels slide apart for passing traffic. */
export function RoomSlider({ wx, wz, dx, d, h }: { wx: number; wz: number; dx: number; d: number; h: number }) {
  const left = useRef<Group>(null);
  const right = useRef<Group>(null);
  const open = useRef(0);
  useFrame((_, dt) => {
    const target = trafficDistance(wx, wz) <= RANGE ? 1 : 0;
    open.current += (target - open.current) * Math.min(1, Math.max(dt, 0) * SPEED);
    const slide = 0.62 * open.current;
    if (left.current) left.current.position.x = -0.8 - slide;
    if (right.current) right.current.position.x = 0.8 + slide;
  });
  return (
    <group position={[dx, 0, 0]}>
      <group ref={left} position={[-0.8, 0, d / 2 - 0.12]}>
        <Parts
          parts={[
            { s: [1.55, h - 0.45, 0.08], p: [0, (h - 0.45) / 2 + 0.1, 0], c: "#4A5361" },
            { s: [0.3, 0.06, 0.1], p: [-0.65, 0.75, -0.05], c: "#F08A24" },
          ]}
        />
      </group>
      <group ref={right} position={[0.8, 0, d / 2 + 0.12]}>
        <Parts
          parts={[
            { s: [1.55, h - 0.45, 0.08], p: [0, (h - 0.45) / 2 + 0.1, 0], c: "#4A5361" },
            { s: [0.3, 0.06, 0.1], p: [0.65, 0.75, 0.05], c: "#F08A24" },
          ]}
        />
      </group>
    </group>
  );
}
