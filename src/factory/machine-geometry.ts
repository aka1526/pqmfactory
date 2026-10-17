import { BoxGeometry, BufferAttribute, BufferGeometry, Color, CylinderGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MACHINES, type MachineKind } from "@/factory/catalog";

/**
 * One merged, vertex-coloured geometry per machine family. Each family is drawn with a single
 * InstancedMesh, so 339 machines cost nine draw calls instead of a few thousand meshes.
 * Local origin: centre of the footprint, on the floor. Front (operator side) faces +z.
 */

const BODY = "#EEF1F6";
const DARK = "#2E3442";
const STEEL = "#9AA4B8";
const GLASS = "#22324F";
const SCREEN = "#16203A";
const ORANGE = "#F2A33A";
const RED = "#E2463C";
const GREEN = "#35D07F";

type Opts = { rx?: number; rz?: number };

function paint(geo: BufferGeometry, color: string, x: number, y: number, z: number, o: Opts = {}) {
  if (o.rx) geo.rotateX(o.rx);
  if (o.rz) geo.rotateZ(o.rz);
  geo.translate(x, y, z);
  const c = new Color(color);
  const n = geo.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[i * 3] = c.r;
    arr[i * 3 + 1] = c.g;
    arr[i * 3 + 2] = c.b;
  }
  geo.setAttribute("color", new BufferAttribute(arr, 3));
  return geo;
}

/** Box given its size and the centre of its base. */
const box = (w: number, h: number, d: number, x: number, y: number, z: number, color: string) =>
  paint(new BoxGeometry(w, h, d), color, x, y + h / 2, z);

/** Box given its size and its centre, optionally tilted (robot arms and the like). */
const slab = (
  w: number,
  h: number,
  d: number,
  x: number,
  y: number,
  z: number,
  color: string,
  o: Opts = {},
) => paint(new BoxGeometry(w, h, d), color, x, y, z, o);

/** Cylinder given radius, length and centre; upright unless rotated. */
const cyl = (r: number, len: number, x: number, y: number, z: number, color: string, o: Opts = {}) =>
  paint(new CylinderGeometry(r, r, len, 16), color, x, y, z, o);

const HALF_PI = Math.PI / 2;

/** Control panel on a front face: dark screen with a row of coloured buttons under it. */
const panel = (x: number, y: number, z: number, w = 0.44) => [
  box(w, 0.5, 0.05, x, y, z, BODY),
  box(w * 0.78, 0.24, 0.03, x, y + 0.22, z + 0.03, SCREEN),
  box(0.07, 0.07, 0.03, x - w * 0.25, y + 0.07, z + 0.03, RED),
  box(0.07, 0.07, 0.03, x, y + 0.07, z + 0.03, GREEN),
  box(0.07, 0.07, 0.03, x + w * 0.25, y + 0.07, z + 0.03, ORANGE),
];

/**
 * Shapes follow the look of real machines: enclosed CNC lathe with a sliding window door,
 * vertical machining centre, pillar drill, radial boring machine, gantry planer, welding robot
 * cell, gantry cutting table and surface grinder.
 */
function parts(kind: MachineKind): BufferGeometry[] {
  const { w, d, color } = MACHINES[kind];
  switch (kind) {
    case "lathe":
      return [
        box(w, 0.55, d * 0.9, 0, 0, 0, DARK),
        box(w * 0.98, 0.5, d, 0, 0.55, 0, BODY),
        box(w * 0.98, 0.08, d * 1.02, 0, 1.0, 0, color),
        box(w * 0.98, 0.95, d * 0.55, 0, 1.08, -d * 0.22, BODY),
        box(w * 0.26, 0.95, d * 0.46, -w * 0.36, 1.08, d * 0.26, BODY),
        box(w * 0.24, 0.95, d * 0.46, w * 0.37, 1.08, d * 0.26, BODY),
        // sliding door with a dark window, chuck visible on the headstock side
        box(w * 0.46, 0.7, 0.05, 0, 1.2, d * 0.47, GLASS),
        cyl(0.22, 0.1, -w * 0.225, 1.5, d * 0.26, STEEL, { rz: HALF_PI }),
        box(w * 0.98, 0.07, d * 0.56, 0, 2.03, -d * 0.22, color),
        ...panel(w * 0.37, 1.35, d * 0.5, 0.5),
      ];
    case "facing":
      return [
        box(w, 0.45, d, 0, 0, 0, DARK),
        box(w * 0.22, 1.9, d * 0.9, -w * 0.38, 0.45, 0, BODY),
        box(w * 0.22, 0.08, d * 0.9, -w * 0.38, 2.35, 0, color),
        box(w * 0.22, 0.08, d * 0.9, w * 0.38, 2.35, 0, color),
        box(w * 0.22, 1.9, d * 0.9, w * 0.38, 0.45, 0, BODY),
        box(w * 0.56, 1.9, d * 0.3, 0, 0.45, -d * 0.3, BODY),
        // roof only over the back half, so the spindle and table stay visible from above
        box(w, 0.3, d * 0.42, 0, 2.35, -d * 0.24, color),
        // column, spindle head and table in the open work area
        box(0.6, 1.5, 0.45, 0, 0.85, -d * 0.1, color),
        box(0.55, 0.6, 0.7, 0, 1.75, 0.18, color),
        cyl(0.09, 0.45, 0, 1.55, 0.18, STEEL),
        box(w * 0.5, 0.3, d * 0.5, 0, 0.45, 0.2, DARK),
        box(w * 0.42, 0.14, d * 0.42, 0, 0.75, 0.2, STEEL),
        box(0.34, 0.5, 0.03, -w * 0.38, 1.5, d * 0.455, STEEL),
        ...panel(w * 0.38, 1.4, d * 0.46, 0.46),
      ];
    case "drill":
      return [
        box(1.3, 0.18, 1.3, 0, 0, 0, DARK),
        cyl(0.15, 2.3, 0, 1.33, -0.4, STEEL),
        box(0.25, 0.25, 0.5, 0, 0.72, -0.2, DARK),
        box(0.9, 0.1, 0.8, 0, 0.95, 0.05, ORANGE),
        box(0.75, 0.6, 1.1, 0, 2.0, -0.05, color),
        cyl(0.22, 0.5, 0, 2.35, -0.55, DARK),
        cyl(0.07, 0.5, 0, 1.75, 0.25, STEEL),
        cyl(0.1, 0.16, 0, 1.5, 0.25, DARK),
        box(0.5, 0.05, 0.05, 0.55, 2.05, 0.25, RED),
      ];
    case "boring":
      return [
        box(w, 0.4, d, 0, 0, 0, DARK),
        box(0.7, 2.4, 0.8, -w * 0.33, 0.4, 0, color),
        box(1.9, 0.45, 0.5, -w * 0.33 + 1.1, 2.2, 0, BODY),
        box(0.6, 0.7, 0.6, w * 0.2, 1.75, 0, DARK),
        cyl(0.09, 0.6, w * 0.2, 1.45, 0, STEEL),
        box(1.0, 0.5, 0.9, w * 0.2, 0.4, 0, BODY),
        box(1.4, 0.12, 1.3, w * 0.2, 0.9, 0, STEEL),
        box(0.46, 0.5, 0.05, -w * 0.33, 1.5, 0.43, SCREEN),
        box(0.5, 0.06, 0.06, w * 0.2, 2.1, 0.33, ORANGE),
      ];
    case "planer":
      return [
        box(w, 0.55, d * 0.55, 0, 0, 0, DARK),
        box(w * 0.92, 0.18, d * 0.45, 0, 0.55, 0, STEEL),
        box(0.35, 2.2, 0.35, 0, 0, -d * 0.42, color),
        box(0.35, 2.2, 0.35, 0, 0, d * 0.42, color),
        box(0.45, 0.4, d, 0, 2.0, 0, color),
        box(0.4, 0.7, 0.45, 0.05, 1.3, 0, BODY),
        cyl(0.07, 0.4, 0.05, 1.12, 0, STEEL),
        box(1.2, 0.25, 0.6, -0.9, 0.73, 0, ORANGE),
        box(0.4, 1.2, 0.36, w * 0.44, 0, d * 0.4, BODY),
        box(0.3, 0.26, 0.03, w * 0.44, 0.85, d * 0.4 + 0.19, SCREEN),
      ];
    case "welding":
      return [
        box(w * 0.95, 0.08, d * 0.95, 0, 0, 0, DARK),
        // six-axis robot: pedestal, waist, two arm links and a torch
        cyl(0.32, 0.35, -0.5, 0.25, 0, DARK),
        cyl(0.26, 0.4, -0.5, 0.62, 0, color),
        slab(0.22, 1.3, 0.26, -0.28, 1.38, 0, color, { rz: -0.36 }),
        cyl(0.17, 0.34, -0.05, 1.98, 0, DARK, { rx: HALF_PI }),
        slab(1.1, 0.18, 0.2, 0.42, 1.8, 0, color, { rz: -0.36 }),
        cyl(0.05, 0.42, 0.92, 1.45, 0, STEEL),
        // welding table with a work piece
        box(0.9, 0.78, 0.8, 0.7, 0, 0, STEEL),
        box(0.5, 0.12, 0.4, 0.75, 0.78, 0, ORANGE),
        box(0.05, 1.8, d * 0.9, -w * 0.47, 0, 0, DARK),
      ];
    case "cutting":
      return [
        box(w, 0.7, d, 0, 0, 0, DARK),
        box(w * 0.94, 0.06, d * 0.9, 0, 0.7, 0, STEEL),
        box(1.4, 0.03, 1.2, 0.8, 0.76, 0, "#C9CED8"),
        // travelling gantry with the cutting head
        box(0.25, 0.55, 0.2, -w * 0.15, 0.76, -d * 0.48, color),
        box(0.25, 0.55, 0.2, -w * 0.15, 0.76, d * 0.48, color),
        box(0.3, 0.25, d * 1.02, -w * 0.15, 1.25, 0, color),
        box(0.25, 0.42, 0.3, -w * 0.15, 0.9, d * 0.15, BODY),
        box(0.5, 1.1, 0.42, w * 0.42, 0, d * 0.36, BODY),
        box(0.38, 0.26, 0.03, w * 0.42, 0.78, d * 0.36 + 0.22, SCREEN),
      ];
    case "grinding":
      return [
        box(w * 0.95, 0.8, d * 0.9, 0, 0, 0, DARK),
        box(w * 0.9, 0.12, d * 0.5, 0, 0.8, 0.15, STEEL),
        box(0.6, 1.1, 0.5, 0, 0.8, -d * 0.28, BODY),
        box(0.7, 0.5, 0.3, 0, 1.35, 0.05, color),
        cyl(0.3, 0.12, 0, 1.3, 0.14, STEEL, { rx: HALF_PI }),
        cyl(0.16, 0.05, w * 0.3, 0.55, d * 0.46, RED, { rx: HALF_PI }),
        box(0.3, 0.24, 0.03, -w * 0.3, 0.45, d * 0.455, SCREEN),
      ];
    case "polishing":
      return [
        box(w * 0.85, 0.45, d * 0.85, 0, 0, 0, DARK),
        // pedestal polisher: column, motor and a dust hood behind the wheels
        box(0.45, 1.05, 0.45, 0, 0.45, -d * 0.22, BODY),
        box(0.6, 0.4, 0.4, 0, 1.4, -d * 0.22, DARK),
        box(1.7, 0.85, 0.1, 0, 1.45, -d * 0.47, color),
        // horizontal spindle carrying two cloth buffing wheels, with work rests
        cyl(0.06, 2, 0, 1.5, d * 0.05, STEEL, { rz: HALF_PI }),
        cyl(0.45, 0.12, -0.6, 1.5, d * 0.05, ORANGE, { rz: HALF_PI }),
        cyl(0.45, 0.12, 0.6, 1.5, d * 0.05, ORANGE, { rz: HALF_PI }),
        box(0.3, 0.06, 0.22, -0.5, 1.15, d * 0.26, STEEL),
        box(0.3, 0.06, 0.22, 0.5, 1.15, d * 0.26, STEEL),
        ...panel(w * 0.36, 0.9, d * 0.45, 0.46),
      ];
  }
}

const cache = new Map<MachineKind, BufferGeometry>();

export function machineGeometry(kind: MachineKind): BufferGeometry {
  let geo = cache.get(kind);
  if (!geo) {
    geo = mergeGeometries(parts(kind), false);
    geo.computeBoundingSphere();
    geo.computeBoundingBox();
    cache.set(kind, geo);
  }
  return geo;
}
