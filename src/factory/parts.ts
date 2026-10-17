import {
  BoxGeometry,
  BufferAttribute,
  CanvasTexture,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DoubleSide,
  Euler,
  Group,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  RepeatWrapping,
  SRGBColorSpace,
  SphereGeometry,
  Vector3,
  type BufferGeometry,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { StructureKind } from "@/factory/catalog";

/**
 * Site objects (road, tree, guard post, car, forklift, stairs, fence) are described as flat lists of
 * simple parts. The same list feeds the 3D editor and the catalog thumbnails, so both always match.
 * Local origin: centre of the footprint, on the ground. The long side runs along x.
 */
export type Part = {
  shape?: "box" | "cyl" | "sphere" | "cone";
  /** Size: box = full extents; cylinder/cone = [diameter, height, diameter]; sphere = diameters. */
  s: [number, number, number];
  /** Centre position. */
  p: [number, number, number];
  c: string;
  /** Euler rotation in radians. */
  r?: [number, number, number];
  opacity?: number;
  /** Draw as chain-link mesh instead of a solid surface. */
  mesh?: boolean;
  /** Body part this piece belongs to, so the figure can be animated. */
  tag?: PartTag;
  /** Joint the tagged piece turns around (hip, shoulder, neck). */
  pivot?: [number, number, number];
  /** Resting rotation of the tagged piece around its pivot. */
  rest?: [number, number, number];
};

export type PartTag = "legL" | "legR" | "armL" | "armR" | "head" | "body";

const GEO: Record<NonNullable<Part["shape"]>, BufferGeometry> = {
  box: new BoxGeometry(1, 1, 1),
  cyl: new CylinderGeometry(0.5, 0.5, 1, 16),
  sphere: new SphereGeometry(0.5, 14, 10),
  cone: new ConeGeometry(0.5, 1, 12),
};
export const partGeometry = (part: Part) => GEO[part.shape ?? "box"];

let chainLink: CanvasTexture | null = null;
function chainLinkTexture() {
  if (chainLink) return chainLink;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, 64, 64);
  g.strokeStyle = "#FFFFFF";
  g.lineWidth = 5;
  g.beginPath();
  for (const [x0, y0, x1, y1] of [
    [0, 32, 32, 0],
    [32, 64, 64, 32],
    [0, 32, 32, 64],
    [32, 0, 64, 32],
  ]) {
    g.moveTo(x0, y0);
    g.lineTo(x1, y1);
  }
  g.stroke();
  chainLink = new CanvasTexture(c);
  chainLink.colorSpace = SRGBColorSpace;
  chainLink.wrapS = chainLink.wrapT = RepeatWrapping;
  chainLink.repeat.set(6, 5);
  return chainLink;
}

const materials = new Map<string, MeshStandardMaterial>();
export function partMaterial(part: Part) {
  const key = `${part.c}|${part.opacity ?? 1}|${part.mesh ? "m" : ""}`;
  let m = materials.get(key);
  if (!m) {
    m = part.mesh
      ? new MeshStandardMaterial({
          color: part.c,
          map: chainLinkTexture(),
          transparent: true,
          alphaTest: 0.35,
          side: DoubleSide,
          roughness: 0.6,
          metalness: 0.4,
        })
      : new MeshStandardMaterial({
          color: part.c,
          roughness: 0.85,
          transparent: (part.opacity ?? 1) < 1,
          opacity: part.opacity ?? 1,
        });
    materials.set(key, m);
  }
  return m;
}

const HALF_PI = Math.PI / 2;
const ASPHALT = "#C5CBDA";
const TYRE = "#22262F";

function wheels(xs: number[], z: number, r: number, y = r): Part[] {
  return xs.flatMap((x) =>
    [-z, z].map((wz): Part => ({
      shape: "cyl",
      s: [r * 2, 0.28, r * 2],
      p: [x, y, wz],
      c: TYRE,
      r: [HALF_PI, 0, 0],
    })),
  );
}

const SKIN = "#F1C8A5";

type PersonLook = {
  shirt: string;
  pants: string;
  hair: string;
  /** Hard-hat colour; omit for a bare head. */
  helmet?: string;
  /** Hi-vis vest colour over the shirt. */
  vest?: string;
  longHair?: boolean;
  /** Overall height scale (1 = about 1.75 m). */
  scale?: number;
};

/** Simple office chair with its seat centred at (x, z), facing -z towards a desk. */
function chair(x: number, z: number): Part[] {
  return [
    { shape: "cyl", s: [0.4, 0.04, 0.4], p: [x, 0.04, z], c: "#3A4152" },
    { shape: "cyl", s: [0.06, 0.38, 0.06], p: [x, 0.24, z], c: "#3A4152" },
    { s: [0.44, 0.07, 0.44], p: [x, 0.46, z], c: "#2F55E6" },
    { s: [0.42, 0.45, 0.06], p: [x, 0.74, z + 0.2], c: "#2F55E6" },
  ];
}

/** Desk top on four legs, back edge at -z. */
function desk(w: number, depth: number, z: number, top: string): Part[] {
  const out: Part[] = [{ s: [w, 0.05, depth], p: [0, 0.74, z], c: top }];
  for (const x of [-w / 2 + 0.06, w / 2 - 0.06])
    for (const dz of [-depth / 2 + 0.06, depth / 2 - 0.06])
      out.push({ s: [0.05, 0.72, 0.05], p: [x, 0.36, z + dz], c: "#7E889B" });
  return out;
}

/** Standing figure facing +z. Legs, arms and head are tagged so they can be animated. */
function person(look: PersonLook, extra: Part[] = []): Part[] {
  const k = look.scale ?? 1;
  const out: Part[] = [];
  for (const [x, tag] of [
    [-0.1, "legL"],
    [0.1, "legR"],
  ] as [number, PartTag][]) {
    const pivot: Part["pivot"] = [x, 0.8, 0];
    out.push({ s: [0.17, 0.8, 0.19], p: [x, 0.4, 0], c: look.pants, tag, pivot });
    out.push({ s: [0.18, 0.07, 0.26], p: [x, 0.035, 0.03], c: "#22262F", tag, pivot });
  }
  out.push({ s: [0.42, 0.6, 0.24], p: [0, 1.1, 0], c: look.shirt });
  if (look.vest) out.push({ s: [0.44, 0.42, 0.26], p: [0, 1.16, 0], c: look.vest });
  for (const [x, tag] of [
    [-0.27, "armL"],
    [0.27, "armR"],
  ] as [number, PartTag][]) {
    const pivot: Part["pivot"] = [x, 1.38, 0];
    out.push({ s: [0.11, 0.52, 0.13], p: [x, 1.12, 0], c: look.shirt, tag, pivot });
    out.push({ shape: "sphere", s: [0.11, 0.11, 0.11], p: [x, 0.82, 0], c: SKIN, tag, pivot });
  }
  const head: Part["pivot"] = [0, 1.42, 0];
  out.push({ shape: "sphere", s: [0.27, 0.29, 0.27], p: [0, 1.57, 0], c: SKIN, tag: "head", pivot: head });
  out.push({
    shape: "sphere",
    s: [0.29, 0.18, 0.29],
    p: [0, 1.65, -0.02],
    c: look.hair,
    tag: "head",
    pivot: head,
  });
  if (look.longHair)
    out.push({ s: [0.24, 0.34, 0.09], p: [0, 1.47, -0.12], c: look.hair, tag: "head", pivot: head });
  if (look.helmet) {
    out.push({
      shape: "sphere",
      s: [0.32, 0.2, 0.32],
      p: [0, 1.69, 0],
      c: look.helmet,
      tag: "head",
      pivot: head,
    });
    out.push({ s: [0.3, 0.03, 0.36], p: [0, 1.65, 0.03], c: look.helmet, tag: "head", pivot: head });
  }
  out.push(...extra);
  if (k === 1) return out;
  const mul = (v: [number, number, number]) => [v[0] * k, v[1] * k, v[2] * k] as [number, number, number];
  return out.map((part) => ({
    ...part,
    s: mul(part.s),
    p: mul(part.p),
    pivot: part.pivot && mul(part.pivot),
  }));
}

/**
 * Figure sitting on a chair whose seat is centred at (0, z) and faces -z (towards a desk).
 * Arms rest forward on the keyboard; arms and head are tagged for the typing animation.
 */
function seatedPerson(look: PersonLook, z: number): Part[] {
  const out: Part[] = [];
  for (const x of [-0.1, 0.1]) {
    out.push({ s: [0.17, 0.17, 0.46], p: [x, 0.58, z - 0.2], c: look.pants });
    out.push({ s: [0.16, 0.5, 0.17], p: [x, 0.27, z - 0.42], c: look.pants });
    out.push({ s: [0.18, 0.07, 0.26], p: [x, 0.035, z - 0.46], c: "#22262F" });
  }
  out.push({
    s: [0.42, 0.58, 0.24],
    p: [0, 0.94, z + 0.02],
    c: look.shirt,
    tag: "body",
    pivot: [0, 0.62, z],
  });
  for (const [x, tag] of [
    [-0.27, "armL"],
    [0.27, "armR"],
  ] as [number, PartTag][]) {
    // hanging arm, swung forward about the shoulder until the hand reaches the keyboard
    const pivot: Part["pivot"] = [x, 1.2, z];
    const rest: Part["rest"] = [1.15, 0, 0];
    out.push({ s: [0.11, 0.5, 0.13], p: [x, 0.95, z], c: look.shirt, tag, pivot, rest });
    out.push({ shape: "sphere", s: [0.11, 0.11, 0.11], p: [x, 0.68, z], c: SKIN, tag, pivot, rest });
  }
  const head: Part["pivot"] = [0, 1.24, z];
  out.push({ shape: "sphere", s: [0.27, 0.29, 0.27], p: [0, 1.4, z], c: SKIN, tag: "head", pivot: head });
  out.push({
    shape: "sphere",
    s: [0.29, 0.18, 0.29],
    p: [0, 1.48, z + 0.02],
    c: look.hair,
    tag: "head",
    pivot: head,
  });
  if (look.longHair)
    out.push({ s: [0.24, 0.34, 0.09], p: [0, 1.3, z + 0.12], c: look.hair, tag: "head", pivot: head });
  return out;
}

/** Computer desk: monitor, keyboard, mouse, tower under the desk and a chair. */
function pcDesk(w: number, d: number): Part[] {
  return [
    ...desk(w, 0.7, -d / 2 + 0.35, "#E2C9A0"),
    { s: [0.52, 0.32, 0.03], p: [0, 1.08, -d / 2 + 0.2], c: "#16203A" },
    { s: [0.06, 0.16, 0.05], p: [0, 0.85, -d / 2 + 0.18], c: "#3A4152" },
    { s: [0.22, 0.02, 0.14], p: [0, 0.775, -d / 2 + 0.18], c: "#3A4152" },
    { s: [0.42, 0.02, 0.14], p: [0, 0.775, -d / 2 + 0.48], c: "#DCE2EE" },
    { s: [0.07, 0.03, 0.1], p: [0.32, 0.78, -d / 2 + 0.48], c: "#DCE2EE" },
    { s: [0.18, 0.42, 0.42], p: [w / 2 - 0.2, 0.21, -d / 2 + 0.35], c: "#3A4152" },
    ...chair(0, d / 2 - 0.32),
  ];
}

/** Parts of a site object for the given footprint (w along x, d along z). */
export function propParts(kind: StructureKind, w: number, d: number): Part[] {
  switch (kind) {
    case "road": {
      const out: Part[] = [{ s: [w, 0.08, d], p: [0, 0.04, 0], c: ASPHALT }];
      // dashed centre line: 2 m dash, 2 m gap
      for (let x = -w / 2 + 2; x <= w / 2 - 2; x += 4)
        out.push({ s: [2, 0.02, 0.18], p: [x, 0.09, 0], c: "#FFFFFF" });
      return out;
    }
    case "tree":
      return [
        { shape: "cyl", s: [0.36, 1.8, 0.36], p: [0, 0.9, 0], c: "#8A6A52" },
        { shape: "sphere", s: [2.4, 2.2, 2.4], p: [0, 2.6, 0], c: "#4FA35C" },
        { shape: "sphere", s: [1.6, 1.5, 1.6], p: [0.35, 3.5, 0.1], c: "#63B56C" },
      ];
    case "guard":
      return [
        { s: [w, 0.15, d], p: [0, 0.075, 0], c: "#D5DBE8" },
        { s: [2.2, 2.4, 2.2], p: [-w / 2 + 1.4, 1.35, 0], c: "#F4F6FB" },
        { s: [2.26, 0.85, 2.26], p: [-w / 2 + 1.4, 1.65, 0], c: "#5D79C8" },
        { s: [2.9, 0.2, 2.9], p: [-w / 2 + 1.4, 2.65, 0], c: "#1F45E0" },
        // boom barrier
        { s: [0.3, 1.1, 0.3], p: [0.2, 0.55, d / 2 - 0.5], c: "#3A4152" },
        { s: [w / 2 - 0.4, 0.12, 0.12], p: [0.2 + (w / 2 - 0.4) / 2, 1.0, d / 2 - 0.5], c: "#E2463C" },
      ];
    case "car":
      return [
        { s: [w, 0.62, d * 0.94], p: [0, 0.62, 0], c: "#5D79E8" },
        { s: [w * 0.5, 0.56, d * 0.84], p: [-w * 0.04, 1.2, 0], c: "#22324F" },
        { s: [w * 0.52, 0.06, d * 0.86], p: [-w * 0.04, 1.5, 0], c: "#5D79E8" },
        ...wheels([-w * 0.32, w * 0.32], d / 2 - 0.1, 0.33),
      ];
    case "forklift":
      return [
        { s: [1.5, 0.75, d * 0.9], p: [-0.35, 0.72, 0], c: "#F2B92B" },
        { s: [0.45, 0.95, d * 0.9], p: [-1.0, 0.82, 0], c: "#3A4152" },
        // overhead guard
        ...[-0.9, 0.2].flatMap((x) =>
          [-0.42, 0.42].map((z): Part => ({ s: [0.07, 1.1, 0.07], p: [x, 1.65, z], c: TYRE })),
        ),
        { s: [1.25, 0.06, d * 0.82], p: [-0.35, 2.22, 0], c: TYRE },
        // mast and forks
        ...[-0.38, 0.38].map((z): Part => ({ s: [0.1, 2.3, 0.1], p: [0.5, 1.25, z], c: "#3A4152" })),
        { s: [0.08, 0.5, 0.95], p: [0.58, 0.45, 0], c: "#3A4152" },
        ...[-0.28, 0.28].map((z): Part => ({ s: [1.05, 0.06, 0.12], p: [1.1, 0.16, z], c: "#9AA4B8" })),
        ...wheels([-0.85, 0.2], d / 2 - 0.08, 0.3),
      ];
    case "stairs": {
      // straight flight up one storey (3.6 m); the run is along x
      const steps = 14;
      const rise = 3.6 / steps;
      const run = w / steps;
      const out: Part[] = [];
      for (let i = 0; i < steps; i++) {
        const x = -w / 2 + (i + 0.5) * run;
        out.push({
          s: [run, (i + 1) * rise, d],
          p: [x, ((i + 1) * rise) / 2, 0],
          c: i % 2 ? "#C3CAD8" : "#D5DBE8",
        });
        if (i % 2 === 0)
          for (const z of [-d / 2 + 0.04, d / 2 - 0.04])
            out.push({ s: [0.06, 0.95, 0.06], p: [x, (i + 1) * rise + 0.475, z], c: "#5B6274" });
      }
      const len = Math.hypot(w, 3.6);
      for (const z of [-d / 2 + 0.04, d / 2 - 0.04])
        out.push({ s: [len, 0.07, 0.07], p: [0, 1.8 + 1.0, z], c: "#5B6274", r: [0, 0, Math.atan2(3.6, w)] });
      return out;
    }
    case "fence": {
      const out: Part[] = [];
      const bays = Math.max(1, Math.round(w / 2.5));
      const bay = w / bays;
      for (let i = 0; i <= bays; i++)
        out.push({ shape: "cyl", s: [0.09, 2.1, 0.09], p: [-w / 2 + i * bay, 1.05, 0], c: "#7E889B" });
      for (let i = 0; i < bays; i++)
        out.push({ s: [bay, 1.9, 0.02], p: [-w / 2 + (i + 0.5) * bay, 1.0, 0], c: "#AEB7C8", mesh: true });
      out.push({ s: [w, 0.06, 0.06], p: [0, 2.0, 0], c: "#7E889B" });
      return out;
    }
    case "shelf": {
      // pallet-rack style shelving: blue uprights, orange beams, four levels with boxes
      const out: Part[] = [];
      const bays = Math.max(1, Math.round(w / 2));
      const bay = w / bays;
      const boxes = ["#D7A86E", "#C99A60", "#E2BC88", "#F1F3F8"];
      for (let i = 0; i <= bays; i++)
        for (const z of [-d / 2 + 0.05, d / 2 - 0.05])
          out.push({ s: [0.09, 3.1, 0.09], p: [-w / 2 + i * bay, 1.55, z], c: "#2F55E6" });
      for (let level = 0; level < 4; level++) {
        const y = 0.25 + level * 0.8;
        out.push({ s: [w, 0.06, d], p: [0, y, 0], c: "#DCE2EE" });
        for (const z of [-d / 2 + 0.05, d / 2 - 0.05])
          out.push({ s: [w, 0.1, 0.06], p: [0, y - 0.05, z], c: "#F08A24" });
        for (let i = 0; i < bays; i++) {
          // leave some slots empty so it reads as a shelf in use
          if ((i * 3 + level * 5) % 4 === 3) continue;
          const bw = bay * (0.55 + ((i + level) % 3) * 0.12);
          out.push({
            s: [bw, 0.5, d * 0.7],
            p: [-w / 2 + (i + 0.5) * bay, y + 0.28, 0],
            c: boxes[(i + level * 2) % boxes.length],
          });
        }
      }
      return out;
    }
    case "shelfMulti": {
      // multi-level picking rack: 8 bays, each with 6 slots (3 levels x 2 columns)
      const out: Part[] = [];
      const bays = 8;
      const bay = w / bays;
      const levels = 3;
      const boxes = ["#D7A86E", "#C99A60", "#E2BC88", "#B9C3D6", "#F1F3F8", "#9FB8E8"];
      for (let i = 0; i <= bays; i++)
        for (const z of [-d / 2 + 0.05, d / 2 - 0.05])
          out.push({ s: [0.1, 2.4, 0.1], p: [-w / 2 + i * bay, 1.2, z], c: "#F08A24" });
      for (let level = 0; level < levels; level++) {
        const y = 0.18 + level * 0.72;
        out.push({ s: [w, 0.05, d], p: [0, y, 0], c: "#DCE2EE" });
        for (const z of [-d / 2 + 0.05, d / 2 - 0.05])
          out.push({ s: [w, 0.09, 0.07], p: [0, y - 0.05, z], c: "#E2463C" });
        for (let i = 0; i < bays; i++)
          for (let col = 0; col < 2; col++) {
            // leave some slots empty so it reads as a rack in use
            if ((i * 5 + level * 3 + col * 7) % 6 === 5) continue;
            const cz = -d / 4 + (col * d) / 2;
            // six cartons per row, stacked two high, with a few half-filled spots
            const boxW = (bay / 6) * 0.8;
            for (let k = 0; k < 6; k++)
              for (let stack = 0; stack < 2; stack++) {
                if (stack === 1 && (i + level * 2 + col * 3 + k) % 7 === 6) continue;
                out.push({
                  s: [boxW, 0.28, d * 0.3],
                  p: [-w / 2 + i * bay + ((k + 0.5) * bay) / 6, y + 0.15 + stack * 0.3, cz],
                  c: boxes[(i + level * 2 + col * 3 + k) % boxes.length],
                });
              }
          }
      }
      // bin labels along the front beam
      for (let i = 0; i < bays; i++)
        out.push({ s: [bay * 0.6, 0.16, 0.02], p: [-w / 2 + (i + 0.5) * bay, 2.3, d / 2 - 0.02], c: "#F1F3F8" });
      return out;
    }
    case "barfeed": {
      // bar feeder for a CNC lathe: long white magazine on two steel legs, the bar exits on the +x end
      const steel = "#4A5361";
      const out: Part[] = [];
      for (const x of [-w * 0.36, w * 0.36]) {
        out.push({ s: [0.5, 0.04, 0.5], p: [x, 0.02, 0], c: steel });
        out.push({ s: [0.22, 0.85, 0.3], p: [x, 0.46, 0], c: steel });
      }
      out.push(
        { s: [w * 0.98, 0.07, 0.42], p: [0, 0.9, 0], c: steel },
        { s: [w, 0.3, 0.5], p: [0, 1.08, 0], c: "#EEF1F6" },
        { s: [w, 0.1, 0.34], p: [0, 1.28, 0], c: "#E3E7F0" },
        // loading hatches on top
        { s: [0.55, 0.02, 0.16], p: [-w * 0.25, 1.335, 0], c: "#3A4152" },
        { s: [0.55, 0.02, 0.16], p: [w * 0.22, 1.335, 0], c: "#3A4152" },
        // drive cabinet under the magazine
        { s: [0.75, 0.48, 0.4], p: [-0.2, 0.62, 0], c: steel },
        { s: [0.9, 0.5, 0.4], p: [0.68, 0.6, 0], c: "#5B6474" },
        // operator panel with screen and emergency stop
        { s: [0.34, 0.3, 0.07], p: [w * 0.3, 0.74, 0.29], c: "#C9CFDA" },
        { s: [0.18, 0.14, 0.02], p: [w * 0.3 + 0.03, 0.77, 0.335], c: "#16203A" },
        {
          shape: "cyl",
          s: [0.07, 0.03, 0.07],
          p: [w * 0.3 - 0.11, 0.76, 0.335],
          c: "#E2463C",
          r: [HALF_PI, 0, 0],
        },
        // bar outlet towards the lathe
        { shape: "cyl", s: [0.13, 0.3, 0.13], p: [w / 2 + 0.1, 1.08, 0], c: "#22262F", r: [0, 0, HALF_PI] },
        // signal tower
        { shape: "cyl", s: [0.04, 0.2, 0.04], p: [-w / 2 + 0.1, 1.43, 0], c: "#7E889B" },
        { shape: "cyl", s: [0.08, 0.08, 0.08], p: [-w / 2 + 0.1, 1.57, 0], c: "#35D07F" },
        { shape: "cyl", s: [0.08, 0.08, 0.08], p: [-w / 2 + 0.1, 1.65, 0], c: "#F2B92B" },
        { shape: "cyl", s: [0.08, 0.08, 0.08], p: [-w / 2 + 0.1, 1.73, 0], c: "#E2463C" },
      );
      return out;
    }
    case "walkway": {
      // painted factory walkway: green strip with a dashed yellow line along each edge.
      // It sits just above the hall floor (0.10 m) and below room floors (0.17 m).
      const out: Part[] = [{ s: [w, 0.03, d], p: [0, 0.12, 0], c: "#2FA35A" }];
      const edge = Math.max(0.1, d / 2 - 0.12);
      for (let x = -w / 2 + 0.5; x <= w / 2 - 0.5; x += 1)
        for (const z of [-edge, edge]) out.push({ s: [0.55, 0.012, 0.09], p: [x, 0.14, z], c: "#FFD23F" });
      return out;
    }
    case "workerM":
      return person({ shirt: "#2F55E6", pants: "#2B3654", hair: "#2B211B", helmet: "#F2C233" });
    case "workerF":
      return person({ shirt: "#13A39A", pants: "#2B3654", hair: "#3A2A20", longHair: true, scale: 0.94 });
    case "mechanic":
      // orange coverall, red hard hat, toolbox in the right hand
      return person({ shirt: "#F08A24", pants: "#F08A24", hair: "#1A1A1A", helmet: "#E2463C" }, [
        { s: [0.34, 0.18, 0.16], p: [0.36, 0.68, 0], c: "#E2463C" },
        { s: [0.2, 0.03, 0.03], p: [0.36, 0.8, 0], c: "#22262F" },
      ]);
    case "technician":
      // grey coverall, white hard hat, tablet held in front
      return person({ shirt: "#8A93A6", pants: "#5B6274", hair: "#2B211B", helmet: "#FFFFFF" }, [
        { s: [0.3, 0.2, 0.03], p: [0, 1.05, 0.16], c: "#16203A", r: [-0.5, 0, 0] },
      ]);
    case "supervisor":
      // white shirt with a hi-vis vest, white hard hat, a folder in the left hand
      // and a megaphone in the right hand (raised to the mouth when announcing)
      return person(
        { shirt: "#F4F6FB", pants: "#22324F", hair: "#5A4632", helmet: "#FFFFFF", vest: "#35D07F" },
        [
          { s: [0.24, 0.32, 0.03], p: [-0.3, 0.95, 0.12], c: "#C99A60", r: [-0.3, 0, 0] },
          { s: [0.2, 0.26, 0.01], p: [-0.3, 0.96, 0.14], c: "#FFFFFF", r: [-0.3, 0, 0] },
          {
            shape: "cone",
            s: [0.14, 0.2, 0.14],
            p: [0.27, 0.92, 0.12],
            c: "#F2B92B",
            tag: "armR",
            pivot: [0.27, 1.38, 0],
          },
          { s: [0.05, 0.12, 0.05], p: [0.27, 0.78, 0.1], c: "#22262F", tag: "armR", pivot: [0.27, 1.38, 0] },
        ],
      );
    case "pcdesk":
      return pcDesk(w, d);
    case "deskworker":
      return [
        ...pcDesk(w, d),
        ...seatedPerson({ shirt: "#F4F6FB", pants: "#22324F", hair: "#2B211B" }, d / 2 - 0.32),
      ];
    case "workdesk":
      return [
        ...desk(w, 0.8, -d / 2 + 0.4, "#B98A55"),
        // drawer unit, papers, desk lamp
        { s: [0.42, 0.6, 0.6], p: [-w / 2 + 0.28, 0.4, -d / 2 + 0.4], c: "#9A7347" },
        { s: [0.34, 0.03, 0.03], p: [-w / 2 + 0.28, 0.52, -d / 2 + 0.71], c: "#DCE2EE" },
        { s: [0.34, 0.03, 0.03], p: [-w / 2 + 0.28, 0.3, -d / 2 + 0.71], c: "#DCE2EE" },
        { s: [0.3, 0.02, 0.22], p: [0.1, 0.775, -d / 2 + 0.45], c: "#FFFFFF" },
        { s: [0.3, 0.04, 0.22], p: [0.5, 0.785, -d / 2 + 0.35], c: "#5D79E8" },
        { shape: "cyl", s: [0.04, 0.34, 0.04], p: [w / 2 - 0.15, 0.94, -d / 2 + 0.15], c: "#3A4152" },
        { shape: "cone", s: [0.2, 0.14, 0.2], p: [w / 2 - 0.15, 1.14, -d / 2 + 0.15], c: "#F2B92B" },
        ...chair(0.1, d / 2 - 0.32),
      ];
    case "copier":
      return [
        { s: [0.64, 0.78, 0.6], p: [-0.1, 0.39, 0], c: "#DCE2EE" },
        // paper drawers
        { s: [0.56, 0.02, 0.02], p: [-0.1, 0.22, 0.31], c: "#7E889B" },
        { s: [0.56, 0.02, 0.02], p: [-0.1, 0.42, 0.31], c: "#7E889B" },
        // scanner bed, document feeder and control panel
        { s: [0.68, 0.12, 0.62], p: [-0.1, 0.84, 0], c: "#F4F6FB" },
        { s: [0.52, 0.1, 0.44], p: [-0.14, 0.95, -0.06], c: "#C9CFDA" },
        { s: [0.3, 0.03, 0.12], p: [-0.1, 0.92, 0.27], c: "#16203A", r: [0.5, 0, 0] },
        // output tray on the side
        { s: [0.26, 0.03, 0.42], p: [0.33, 0.6, 0], c: "#C9CFDA" },
        { s: [0.2, 0.02, 0.3], p: [0.33, 0.625, 0], c: "#FFFFFF" },
      ];
    case "companysign": {
      // plinth, lawn strip and shrubs in front of the sign wall (the wall itself carries the lettering)
      const out: Part[] = [
        { s: [w, 0.25, 0.7], p: [0, 0.125, -d / 2 + 0.35], c: "#D5DBE8" },
        { s: [w, 0.1, d - 0.7], p: [0, 0.05, 0.35], c: "#5FA858" },
      ];
      const shrubs = Math.max(2, Math.round(w / 2.6));
      for (let i = 0; i < shrubs; i++) {
        const x = -w / 2 + ((i + 0.5) * w) / shrubs;
        const big = i % 3 === 0;
        out.push({
          shape: "sphere",
          s: big ? [1.7, 1.2, 1.2] : [1.2, 0.8, 1.0],
          p: [x, big ? 0.6 : 0.42, 0.25 + (i % 2) * 0.3],
          c: i % 2 ? "#3F8F4C" : "#57A85B",
        });
        if (i % 4 === 1)
          out.push({ shape: "sphere", s: [0.3, 0.3, 0.3], p: [x + 0.2, 0.85, 0.5], c: "#D9381E" });
      }
      return out;
    }
    default:
      return [];
  }
}

/** Simplified look of the buildings and areas, used only for catalog thumbnails. */
export function previewParts(kind: StructureKind): Part[] {
  switch (kind) {
    case "hall":
      return [
        { s: [20, 5, 14], p: [0, 2.5, 0], c: "#E3E8F2" },
        { s: [20.1, 0.9, 14.1], p: [0, 3.2, 0], c: "#C6D2EC" },
        { s: [21, 0.6, 15], p: [0, 5.3, 0], c: "#3A60EE" },
        { s: [3, 3.2, 0.2], p: [-4, 1.6, 7.05], c: "#9AA4B8" },
      ];
    case "room":
      return [
        { s: [12, 0.2, 8], p: [0, 0.1, 0], c: "#C9D6F2" },
        { s: [12, 1.6, 0.25], p: [0, 0.9, -4], c: "#8FA6E0" },
        { s: [12, 1.6, 0.25], p: [0, 0.9, 4], c: "#8FA6E0" },
        { s: [0.25, 1.6, 8], p: [-6, 0.9, 0], c: "#8FA6E0" },
        { s: [0.25, 1.6, 8], p: [6, 0.9, 0], c: "#8FA6E0" },
      ];
    case "office":
    case "building": {
      const floors = kind === "office" ? 3 : 2;
      const roof = kind === "office" ? "#1F45E0" : "#5B6B90";
      const out: Part[] = [];
      for (let f = 0; f < floors; f++) {
        out.push({ s: [12.3, 0.55, 8.3], p: [0, f * 3.6 + 0.28, 0], c: "#F4F6FB" });
        out.push({ s: [12, 3.05, 8], p: [0, f * 3.6 + 2.08, 0], c: "#A9BDF0" });
      }
      const h = floors * 3.6;
      out.push({ s: [12.7, 0.5, 8.7], p: [0, h + 0.25, 0], c: roof });
      out.push({ s: [6, 1.5, 0.25], p: [0, h + 1.5, 3], c: "#FFFFFF" });
      return out;
    }
    case "parking": {
      const out: Part[] = [{ s: [16, 0.15, 12], p: [0, 0.075, 0], c: "#C3CBDD" }];
      for (let x = -6; x <= 6; x += 3) out.push({ s: [0.18, 0.04, 4.5], p: [x, 0.17, -3], c: "#FFFFFF" });
      for (let x = -6; x <= 6; x += 3) out.push({ s: [0.18, 0.04, 4.5], p: [x, 0.17, 3], c: "#FFFFFF" });
      return out;
    }
    case "companysign":
      return [
        { s: [14, 3.5, 0.45], p: [0, 2, -0.9], c: "#8E2F23" },
        { s: [8.5, 0.5, 0.06], p: [1.2, 2.5, -0.65], c: "#E8C766" },
        { s: [7, 0.36, 0.06], p: [0.5, 1.75, -0.65], c: "#E8C766" },
        { shape: "cyl", s: [1.5, 0.06, 1.5], p: [-5.2, 2.2, -0.65], c: "#E8C766", r: [Math.PI / 2, 0, 0] },
        ...propParts("companysign", 14, 2.4),
      ];
    default:
      return [];
  }
}

/** Build a plain three.js group from a part list (used by the thumbnail renderer). */
export function buildGroup(parts: Part[]) {
  const group = new Group();
  for (const part of parts) {
    const m = new Mesh(partGeometry(part), partMaterial(part));
    m.scale.set(...part.s);
    m.position.set(...part.p);
    if (part.r) m.rotation.set(...part.r);
    group.add(m);
  }
  return group;
}

const tmpMatrix = new Matrix4();
const tmpQuat = new Quaternion();
const tmpEuler = new Euler();
const tmpScale = new Vector3();
const tmpPos = new Vector3();
const tmpColor = new Color();

/**
 * Bake a part list into one vertex-coloured geometry (for InstancedMesh). `origin` is subtracted
 * from every position, so a limb can be baked around its own pivot.
 */
export function mergeParts(parts: Part[], origin: [number, number, number] = [0, 0, 0]) {
  const geos = parts.map((part) => {
    const geo = partGeometry(part).clone();
    tmpQuat.setFromEuler(tmpEuler.set(...(part.r ?? [0, 0, 0])));
    tmpMatrix.compose(
      tmpPos.set(part.p[0] - origin[0], part.p[1] - origin[1], part.p[2] - origin[2]),
      tmpQuat,
      tmpScale.set(...part.s),
    );
    geo.applyMatrix4(tmpMatrix);
    tmpColor.set(part.c);
    const n = geo.attributes.position.count;
    const colors = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) colors.set([tmpColor.r, tmpColor.g, tmpColor.b], i * 3);
    geo.setAttribute("color", new BufferAttribute(colors, 3));
    return geo;
  });
  const merged = mergeGeometries(geos, false);
  merged.computeBoundingSphere();
  return merged;
}

/** Shoulder positions of the standing figure, used to hang the animated arms. */
export const SHOULDERS: [number, number, number][] = [
  [-0.27, 1.38, 0],
  [0.27, 1.38, 0],
];

/**
 * Machine operator in the uniform of the given shift, split into a body (legs, torso, head) and
 * one arm baked around the shoulder, ready for instancing.
 */
export function operatorGeometry(shift: "day" | "night") {
  const parts = person(
    shift === "day"
      ? { shirt: "#2F55E6", pants: "#2B3654", hair: "#2B211B", helmet: "#F2C233", vest: "#FF8A1F" }
      : { shirt: "#22324F", pants: "#2B3654", hair: "#2B211B", helmet: "#FFFFFF", vest: "#4D6FFF" },
  );
  return {
    body: mergeParts(parts.filter((p) => p.tag !== "armL" && p.tag !== "armR")),
    arm: mergeParts(
      parts.filter((p) => p.tag === "armR"),
      SHOULDERS[1],
    ),
  };
}
