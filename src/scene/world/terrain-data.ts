import { CylinderGeometry, IcosahedronGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seededRandom } from "@/lib/random";
import { findRestArea } from "@/lib/sim/rest-areas";
import { GJ_SITE, HIGHWAY } from "@/lib/sites/gonjiam-layout";
/** Plot of the CNC factory in the logistics world: four city blocks wide, three deep. */
export const FACTORY_PLOT = { x: 240, z: -195, w: 232, d: 172 };
export const SITE_RECTS = [
  [
    FACTORY_PLOT.x - FACTORY_PLOT.w / 2,
    FACTORY_PLOT.x + FACTORY_PLOT.w / 2,
    FACTORY_PLOT.z - FACTORY_PLOT.d / 2,
    FACTORY_PLOT.z + FACTORY_PLOT.d / 2,
  ],
  [-70, 108, -54, 39],
  [-540, -366, -80, 39],
  [354, 536, -86, 39],
  [112, 382, 58, 900],
  [-1300, 1300, 37, 62],
  [-401, -383, 55, 272],
  [-566, -398, 78, 226],
  [-388, -360, 55, 232],
  [-68, -52, 55, 900],
  [-170, 110, -192, -118],
  [100, 700, 300, 900],
  [-30, 52, 72, 104],
  [64, 116, 58, 124],
  [380, 1300, 236, 302],
  [990, 1012, -450, 240],
  [1e3, 1124, 224, 240],
  [578, 724, -84, 38],
  [-250, -74, -28, 40],
  [-266, -98, 56, 124],
  [90, 1400, 296, 1500],
  [-1200, -628, -345, 33],
  [-712, -688, 30, 66],
  [-332, -286, 58, 92],
  [-340, -320, 24, 33],
  [86, 106, 66, 75],
  [290, 310, 24, 33],
  [-570, -550, 24, 33],
  [550, 570, 66, 75],
  [-890, -870, 66, 75],
  [134, 186, -42, 2],
  [133, 167, 6, 30],
  [230, 290, -62, -18],
  [-309, -255, -64, -24],
  [-324, -276, 95, 129],
  [-4, 52, 72, 104],
  [-560, -400, 61, 80],
  [-475, -400, 224, 266],
  [-364, -324, 152, 218],
  [764, 836, -480, 330],
];
export const inAnySite = (e, t) => SITE_RECTS.some(([n, r, i, a]: any) => e > n && e < r && t > i && t < a);
export const rectHitsSite = (e, t, n, r) =>
  SITE_RECTS.some(([i, a, o, s]: any) => e < a && t > i && n < s && r > o);
export const INFILL_SPLIT_X = -375;
export const ROAD_HALF_W = 3.5;
export let infillCache: any = null;
export function infillParcels() {
  if (infillCache) return infillCache;
  let e = seededRandom(2026);
  let t: any = [];
  for (let n = -870; n <= 870; n += 60)
    for (let r = INFILL_SPLIT_X; r <= 405; r += 60) {
      let i = e();
      let a = Math.floor(e() * 1e6);
      if (rectHitsSite(n - 30 + 6, n + 30 - 6, r - 30 + 6, r + 30 - 6)) continue;
      let o =
        i < 0.24
          ? "factory"
          : i < 0.4
            ? "warehouse"
            : i < 0.48
              ? "parking"
              : i < 0.58
                ? "field"
                : i < 0.68
                  ? "paddy"
                  : i < 0.9
                    ? "grove"
                    : "empty";
      t.push({
        x: n,
        z: r,
        kind: o,
        seed: a,
      });
    }
  infillCache = t;
  return t;
}
export const HIGHWAY_RECT = [-1300, 1300, 37, 62];
export const roadRect = (e) =>
  e.z0 === e.z1
    ? [e.x0, e.x1, e.z0 - ROAD_HALF_W, e.z0 + ROAD_HALF_W]
    : [e.x0 - ROAD_HALF_W, e.x0 + ROAD_HALF_W, e.z0, e.z1];
export const rectsOverlap = (e, t) => e[0] < t[1] && e[1] > t[0] && e[2] < t[3] && e[3] > t[2];
export let localRoadsCache: any = null;
export function localRoads() {
  if (localRoadsCache) return localRoadsCache;
  let e = new Map();
  let t = (t) => {
    SITE_RECTS.some((e) => rectsOverlap(roadRect(t), e)) || e.set(`${t.x0},${t.z0},${t.x1},${t.z1}`, t);
  };
  for (let e of infillParcels()) {
    t({
      x0: e.x - 30,
      x1: e.x + 30,
      z0: e.z - 30,
      z1: e.z - 30,
    });
    t({
      x0: e.x - 30,
      x1: e.x + 30,
      z0: e.z + 30,
      z1: e.z + 30,
    });
    t({
      x0: e.x - 30,
      x1: e.x - 30,
      z0: e.z - 30,
      z1: e.z + 30,
    });
    t({
      x0: e.x + 30,
      x1: e.x + 30,
      z0: e.z - 30,
      z1: e.z + 30,
    });
  }
  let n = [...e.values()];
  let r = SITE_RECTS.filter(
    (e) =>
      e[0] !== HIGHWAY_RECT[0] ||
      e[1] !== HIGHWAY_RECT[1] ||
      e[2] !== HIGHWAY_RECT[2] ||
      e[3] !== HIGHWAY_RECT[3],
  );
  let i = (e, t) =>
    n.some(
      (n) =>
        (n.z0 === t && n.z1 === t && n.x0 <= e && n.x1 >= e) ||
        (n.x0 === e && n.x1 === e && n.z0 <= t && n.z1 >= t),
    );
  for (let e = -900; e <= 900; e += 120) {
    let t = [
      [
        {
          x0: e,
          x1: e,
          z0: 15,
          z1: HIGHWAY.z0,
          link: true,
        },
        15,
      ],
      [
        {
          x0: e,
          x1: e,
          z0: HIGHWAY.z1,
          z1: 75,
          link: true,
        },
        75,
      ],
    ];
    for (let [a, o] of t) i(e, o) && !r.some((e) => rectsOverlap(roadRect(a), e)) && n.push(a);
  }
  localRoadsCache = n;
  return n;
}
export function roadRects() {
  return localRoads().map((e) => {
    let t = roadRect(e);
    return [t[0] - 1.5, t[1] + 1.5, t[2] - 1.5, t[3] + 1.5];
  });
}
export const RIVER_PTS = [
  [818, -2150],
  [796, -1700],
  [826, -1300],
  [800, -950],
  [812, -700],
  [796, -480],
  [806, -250],
  [794, 0],
  [806, 180],
  [800, 300],
  [802, 420],
];
export function treeSpots() {
  let e = seededRandom(42);
  let t: any = [];
  let n = GJ_SITE;
  let r = () => (e() - 0.5) * 1.2;
  let i = [62, -392, 372, 180, -60, -700, 700];
  let a = (e) => i.some((t) => Math.abs(e - t) < 11);
  for (let n = -760; n < 760; n += 12) {
    if (!a(n)) {
      let i = [n + r(), 59.6, 0.95 + e() * 0.3, 1];
      findRestArea(n, "S") || t.push(i);
    }
    if (!a(n + 6)) {
      let i = [n + 6 + r(), 36.8, 0.85 + e() * 0.3, 1];
      findRestArea(n + 6, "N") || t.push(i);
    }
  }
  for (let i = n.z0; i < n.z1; i += 7) t.push([n.x0 - 3.5 + r() * 0.6, i + r(), 0.9 + e() * 0.4]);
  for (let i = n.x0 - 4; i < n.x1 + 6; i += 8) t.push([i + r(), n.z0 - 3, 0.9 + e() * 0.4]);
  for (let i = n.z0; i < n.z1 - 4; i += 8) t.push([n.x1 + 3 + r() * 0.6, i + r(), 0.9 + e() * 0.3]);
  for (let [n, r] of [
    [37, 15.6],
    [41, 15.6],
    [47, 15.6],
    [51, 15.6],
    [32, 6],
    [32, 12],
  ])
    t.push([n, r, 0.8 + e() * 0.2]);
  for (let n = -536; n < -366; n += 8) t.push([n + r(), -78, 0.9 + e() * 0.4]);
  for (let n = -74; n < 30; n += 8) t.push([-536 + r() * 0.6, n + r(), 0.9 + e() * 0.4]);
  for (let n = 356; n < 536; n += 8) t.push([n + r(), -84, 0.9 + e() * 0.4]);
  for (let n = -80; n < 30; n += 8) t.push([534 + r() * 0.6, n + r(), 0.9 + e() * 0.4]);
  for (let n = 64; n < 262; n += 11) {
    t.push([-398.5 + r() * 0.3, n + r(), 0.85 + e() * 0.25, 1]);
    n > 96 && t.push([-385.6 + r() * 0.3, n + 5 + r(), 0.8 + e() * 0.25, 1]);
  }
  for (let n of [-461, -500, -541, -420])
    for (let i of [143.5, 156.5]) t.push([n + r(), i, 0.75 + e() * 0.25]);
  for (let n = -556; n < -404; n += 9) {
    t.push([n + r(), 84, 0.9 + e() * 0.3]);
    t.push([n + r(), 222, 0.9 + e() * 0.3]);
  }
  for (let [n, r] of [
    [-470, 188],
    [-505, 186],
    [-545, 186],
    [-430, 112],
    [-545, 112],
    [-500, 113],
  ])
    t.push([n, r, 1 + e() * 0.3]);
  let o = (e, t) =>
    [
      [-460, 116],
      [-512, 186],
      [-423, 186],
      [-470, 187],
    ].some(([n, r]: any) => Math.abs(e - n) < 6 && Math.abs(t - r) < 5);
  for (let e = -550; e < -408; e += 8.5)
    for (let n of [110, 121, 178, 194])
      o(e, n) || t.push([e + ((e * 7) % 3) * 0.3, n + ((e * 3) % 2) * 0.8, 0.7 + ((e * 13) % 5) * 0.06]);
  for (let n = 70; n < 296; n += 10) t.push([116 + r() * 0.5, n + r(), 0.9 + e() * 0.3]);
  for (let n = 0; n < 420; n++) {
    let n = -800 + e() * 1600;
    let r = -380 + e() * 760;
    inAnySite(n, r) || t.push([n, r, 0.9 + e() * 0.6]);
  }
  let s = roadRects();
  return t.filter(([e, t]: any) => !s.some(([n, r, i, a]: any) => e > n && e < r && t > i && t < a));
}
export const BLOSSOM_COLORS = {
  spring: {
    street: ["#F6B9CC", "#F9CDDB", "#F3A9C0", "#FBE0E8"],
    other: ["#9AD98F", "#B4E39F", "#86CF86", "#F4C2D2"],
  },
  summer: {
    street: ["#4FAF6A", "#45A061", "#5BBB72"],
    other: ["#3E9A5A", "#4FAF6A", "#5DBE72", "#3A8E55"],
  },
  autumn: {
    street: ["#F2C14E", "#EBB43A", "#F5CD62"],
    other: ["#E0612F", "#C9472B", "#E88A3A", "#B9763E", "#D9A441", "#8DB86B"],
  },
  winter: {
    street: ["#3F7F5A"],
    other: ["#3F7F5A", "#4A8A63"],
  },
};
export function treeGeos() {
  let e: any = [];
  let t = new CylinderGeometry(0.08, 0.14, 2.2, 6);
  t.translate(0, 2.1, 0);
  e.push(t);
  for (let t = 0; t < 5; t++) {
    let n = new CylinderGeometry(0.03, 0.07, 1.6, 5);
    n.translate(0, 0.8, 0);
    n.rotateZ(0.75 + (t % 2) * 0.25);
    n.rotateY((t / 5) * Math.PI * 2);
    n.translate(0, 1.5 + (t % 3) * 0.45, 0);
    e.push(n);
  }
  let n = mergeGeometries(
    e.map((e) => e.toNonIndexed()),
    false,
  );
  e.forEach((e) => e.dispose());
  return n;
}
export function lowPolyTreeGeo(e = 1) {
  let t = [
    new IcosahedronGeometry(1, e),
    new IcosahedronGeometry(0.72, e).translate(0.6, -0.28, 0.18),
    new IcosahedronGeometry(0.66, e).translate(-0.5, -0.32, -0.24),
  ].map((e) => (e.index ? e.toNonIndexed() : e));
  let n = mergeGeometries(t, false);
  t.forEach((e) => e.dispose());
  n.deleteAttribute("normal");
  n.computeVertexNormals();
  return n;
}
