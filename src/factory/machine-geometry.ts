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
    case "barfeed":
      // bar feeder for a CNC lathe: long white magazine on two steel legs, the bar exits on the +x end
      {
        const steel = "#4A5361";
        return [
          ...[-w * 0.36, w * 0.36].flatMap((x) => [
            slab(0.5, 0.04, 0.5, x, 0.02, 0, steel),
            slab(0.22, 0.85, 0.3, x, 0.46, 0, steel),
          ]),
          slab(w * 0.98, 0.07, 0.42, 0, 0.9, 0, steel),
          slab(w, 0.3, 0.5, 0, 1.08, 0, BODY),
          slab(w, 0.1, 0.34, 0, 1.28, 0, "#E3E7F0"),
          // loading hatches on top
          slab(0.55, 0.02, 0.16, -w * 0.25, 1.335, 0, "#3A4152"),
          slab(0.55, 0.02, 0.16, w * 0.22, 1.335, 0, "#3A4152"),
          // drive cabinet under the magazine
          slab(0.75, 0.48, 0.4, -0.2, 0.62, 0, steel),
          slab(0.9, 0.5, 0.4, 0.68, 0.6, 0, "#5B6474"),
          // operator panel with screen and emergency stop
          slab(0.34, 0.3, 0.07, w * 0.3, 0.74, 0.29, "#C9CFDA"),
          slab(0.18, 0.14, 0.02, w * 0.3 + 0.03, 0.77, 0.335, SCREEN),
          cyl(0.07, 0.03, w * 0.3 - 0.11, 0.76, 0.335, RED, { rx: HALF_PI }),
          // bar outlet towards the lathe
          cyl(0.13, 0.3, w / 2 + 0.1, 1.08, 0, "#22262F", { rz: HALF_PI }),
          // signal tower
          cyl(0.04, 0.2, -w / 2 + 0.1, 1.43, 0, "#7E889B"),
          cyl(0.08, 0.08, -w / 2 + 0.1, 1.57, 0, GREEN),
          cyl(0.08, 0.08, -w / 2 + 0.1, 1.65, 0, "#F2B92B"),
          cyl(0.08, 0.08, -w / 2 + 0.1, 1.73, 0, RED),
        ];
      }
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
    case "cmm":
      return [
        // vibration-isolation feet under a granite-base bridge CMM
        ...[
          [-w * 0.38, -d * 0.34],
          [w * 0.38, -d * 0.34],
          [-w * 0.38, d * 0.34],
          [w * 0.38, d * 0.34],
        ].map(([x, z]): BufferGeometry => cyl(0.09, 0.18, x, 0, z, DARK)),
        box(w * 0.94, 0.5, d * 0.9, 0, 0.18, 0, BODY),
        // black granite measuring table with a work piece on it
        box(w * 0.9, 0.12, d * 0.8, 0, 0.68, 0, GLASS),
        box(0.5, 0.18, 0.4, 0.5, 0.8, 0.2, ORANGE),
        // two columns and the bridge beam they carry
        box(0.3, 1.7, 0.45, -w * 0.4, 0.68, 0, BODY),
        box(0.3, 1.7, 0.45, w * 0.4, 0.68, 0, BODY),
        box(0.3, 0.1, 0.47, -w * 0.4, 2.28, 0, color),
        box(0.3, 0.1, 0.47, w * 0.4, 2.28, 0, color),
        box(w * 0.83, 0.34, 0.4, 0, 2.04, 0, BODY),
        box(w * 0.83, 0.08, 0.42, 0, 1.96, 0, color),
        // Z-ram with a touch probe and ruby tip
        box(0.3, 0.75, 0.34, 0, 1.2, 0, DARK),
        cyl(0.045, 0.35, 0, 0.9, 0, STEEL),
        cyl(0.05, 0.06, 0, 0.72, 0, RED),
        // control cabinet on the front right
        box(0.52, 1.25, 0.45, w * 0.34, 0.18, d * 0.48, BODY),
        box(0.38, 0.26, 0.03, w * 0.34, 1.05, d * 0.48 + 0.24, SCREEN),
      ];
    case "profile":
      return [
        // cabinet base with a dark plinth
        box(w * 0.92, 0.22, d * 0.9, 0, 0, 0, DARK),
        box(w * 0.9, 0.95, d * 0.85, 0, 0.22, 0, BODY),
        box(w * 0.9, 0.06, d * 0.85, 0, 1.17, 0, color),
        // back column carrying the projector head
        box(0.28, 1.1, 0.34, 0, 1.2, -d * 0.32, BODY),
        // big round projection screen facing the operator
        cyl(0.56, 0.14, 0, 1.75, -d * 0.18, DARK, { rx: HALF_PI }),
        cyl(0.5, 0.06, 0, 1.75, -d * 0.1, "#D8E4CE", { rx: HALF_PI }),
        // X-Y measuring stage under the lens, with a work piece
        box(0.74, 0.1, 0.62, 0, 1.22, d * 0.06, STEEL),
        box(0.3, 0.1, 0.24, 0.05, 1.32, d * 0.02, ORANGE),
        ...[-0.3, 0.3].map((x): BufferGeometry => cyl(0.05, 0.16, x, 1.27, d * 0.34, DARK, { rx: HALF_PI })),
        // lamp house behind the stage
        box(0.3, 0.3, 0.3, 0, 1.1, -d * 0.06, DARK),
        ...panel(w * 0.3, 0.55, d * 0.44, 0.42),
      ];
    case "contour":
      return [
        // cabinet base on a dark plinth, like a benchtop contour measuring machine
        box(w * 0.94, 0.2, d * 0.9, 0, 0, 0, DARK),
        box(w * 0.92, 0.7, d * 0.85, 0, 0.2, 0, BODY),
        box(w * 0.92, 0.05, d * 0.85, 0, 0.9, 0, color),
        // black granite measuring table with a work piece under the stylus
        box(w * 0.55, 0.1, d * 0.7, -w * 0.15, 0.95, 0, GLASS),
        box(0.3, 0.08, 0.22, -w * 0.2, 1.05, 0.05, ORANGE),
        // tall rear column carrying the tracing carriage
        box(0.32, 1.9, 0.4, w * 0.28, 0.2, -d * 0.28, BODY),
        box(0.36, 0.12, 0.44, w * 0.28, 2.0, -d * 0.28, color),
        // horizontal carriage reaching over the table
        box(w * 0.75, 0.28, 0.3, -w * 0.1, 1.8, -d * 0.28, BODY),
        box(w * 0.75, 0.08, 0.32, -w * 0.1, 1.94, -d * 0.28, color),
        // vertical tracing probe with a ruby tip
        box(0.18, 0.9, 0.16, -w * 0.2, 0.95, -d * 0.28, DARK),
        cyl(0.03, 0.35, -w * 0.2, 0.85, -d * 0.28, STEEL),
        cyl(0.045, 0.05, -w * 0.2, 0.65, -d * 0.28, RED),
        ...panel(w * 0.3, 0.55, d * 0.44, 0.44),
      ];
    case "caulking":
      return [
        // heavy base and bench
        box(w * 0.92, 0.2, d * 0.9, 0, 0, 0, DARK),
        box(w * 0.8, 0.75, d * 0.7, 0, 0.2, d * 0.05, BODY),
        // work table with a fixture and a work piece
        box(w * 0.6, 0.08, d * 0.55, 0, 0.95, d * 0.05, STEEL),
        box(0.4, 0.14, 0.3, 0, 1.03, d * 0.05, ORANGE),
        // rear C-frame column and the head housing
        box(0.4, 1.9, 0.4, 0, 0.2, -d * 0.32, color),
        box(0.55, 0.45, 0.7, 0, 1.75, -d * 0.12, color),
        // hydraulic ram with a caulking punch above the work piece
        cyl(0.13, 0.4, 0, 1.4, d * 0.05, STEEL),
        cyl(0.05, 0.3, 0, 1.12, d * 0.05, RED),
        // control panel on the front right
        ...panel(w * 0.3, 0.55, d * 0.44, 0.44),
      ];
    case "argonWelding":
      return [
        box(w * 0.92, 0.1, d * 0.9, 0, 0, 0, DARK),
        // welding bench with a clamped work piece
        box(w * 0.62, 0.8, d * 0.6, -w * 0.12, 0.1, d * 0.05, STEEL),
        box(w * 0.62, 0.06, d * 0.6, -w * 0.12, 0.9, d * 0.05, BODY),
        box(0.5, 0.14, 0.3, -w * 0.12, 0.96, d * 0.05, ORANGE),
        // TIG torch on a swing arm over the work piece
        box(0.1, 1.5, 0.1, -w * 0.38, 0.1, -d * 0.3, color),
        slab(0.9, 0.08, 0.08, -w * 0.12, 1.55, -d * 0.3, color, { rz: -0.12 }),
        cyl(0.04, 0.5, -w * 0.12 + 0.2, 1.15, d * 0.02, STEEL),
        cyl(0.02, 0.12, -w * 0.12 + 0.2, 1.0, d * 0.02, RED),
        // argon cylinder with a regulator, chained to the frame
        cyl(0.16, 1.3, w * 0.38, 0.1, -d * 0.3, color),
        cyl(0.07, 0.14, w * 0.38, 1.4, -d * 0.3, STEEL),
        box(0.12, 0.1, 0.08, w * 0.38, 1.54, -d * 0.3, DARK),
        // inverter power source with a control panel
        box(0.5, 0.9, 0.5, w * 0.34, 0.1, d * 0.3, BODY),
        ...panel(w * 0.3, 0.55, d * 0.44, 0.44),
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
