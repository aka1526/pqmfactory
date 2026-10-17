import { seededRandom } from "@/lib/random";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
export const HIGHWAY_LANES = [
  {
    z: HIGHWAY.wbIn,
    dir: -1,
    vmax: 23,
  },
  {
    z: HIGHWAY.ebIn,
    dir: 1,
    vmax: 22,
  },
  {
    z: HIGHWAY.ebOut,
    dir: 1,
    vmax: 18,
  },
  {
    z: HIGHWAY.wbOut,
    dir: -1,
    vmax: 17,
  },
];
export const CAR_COLORS = [
  "#F4F6FA",
  "#2D3445",
  "#B8C2D6",
  "#E45B4B",
  "#5D79E8",
  "#F4F6FA",
  "#8A94A8",
  "#1F2633",
  "#C9D3E6",
];
export const BG_CARRIERS = ["donghae", "hangil", "baro"];
export const HIGHWAY_HALF = 1150;
export const BackgroundTraffic = class {
  cars: any = [];
  constructor(e = 10) {
    let t = seededRandom(99);
    HIGHWAY_LANES.forEach((n, r) => {
      for (let i = 0; i < e; i++) {
        let a = t() < 0.18 ? "truck" : t() < 0.4 ? "suv" : "car";
        this.cars.push({
          id: `car-${r}-${i}`,
          lane: r,
          x: -1150 + ((i + t() * 0.6) / e) * HIGHWAY_HALF * 2,
          v: n.vmax,
          vmax: n.vmax * (0.85 + t() * 0.25) * (a === "truck" ? 0.8 : 1),
          kind: a,
          color:
            a === "truck"
              ? BG_CARRIERS[Math.floor(t() * BG_CARRIERS.length)]
              : CAR_COLORS[Math.floor(t() * CAR_COLORS.length)],
          half: a === "truck" ? 5.5 : 2.3,
          cap: 1 / 0,
          zOff: 0,
        });
      }
    });
  }
  laneOf(e) {
    return HIGHWAY_LANES[e.lane];
  }
  changeLane(e, t) {
    e.zOff = HIGHWAY_LANES[e.lane].z + e.zOff - HIGHWAY_LANES[t].z;
    e.lane = t;
  }
  step(e) {
    for (let t of this.cars) {
      let n = HIGHWAY_LANES[t.lane];
      let r = Math.min(t.vmax, t.cap);
      if (
        ((t.v = t.v < r ? Math.min(r, t.v + 3 * e) : Math.max(r, t.v - 9 * e)),
        (t.x += n.dir * t.v * e),
        t.zOff)
      ) {
        let n = Math.min(Math.abs(t.zOff), e * 1.8);
        t.zOff -= Math.sign(t.zOff) * n;
      }
      t.x > 1150 && (t.x = -1150);
      t.x < -1150 && (t.x = HIGHWAY_HALF);
    }
  }
};
export const SpatialGrid = class e {
  cells = new Map();
  static S = 48;
  constructor(t) {
    for (let n of t) {
      let t = e.key(Math.floor(n.x / e.S), Math.floor(n.z / e.S));
      let r = this.cells.get(t);
      r ? r.push(n) : this.cells.set(t, [n]);
    }
  }
  static key(e, t) {
    return (e + 1e3) * 4096 + (t + 1e3);
  }
  near(t, n, r, i) {
    let a = Math.floor((t - r) / e.S);
    let o = Math.floor((t + r) / e.S);
    let s = Math.floor((n - r) / e.S);
    let c = Math.floor((n + r) / e.S);
    for (let t = a; t <= o; t++)
      for (let n = s; n <= c; n++) {
        let r = this.cells.get(e.key(t, n));
        if (r) for (let e of r) i.push(e);
      }
    return i;
  }
};
export function obbDist2(e, t, n) {
  let r = e - n.x;
  let i = t - n.z;
  let a = r * n.dx + i * n.dz;
  a > n.half ? (a = n.half) : a < -n.half && (a = -n.half);
  let o = r - n.dx * a;
  let s = i - n.dz * a;
  return o * o + s * s;
}
export function obbDist(e, t, n) {
  return Math.sqrt(obbDist2(e, t, n));
}
export function scanAhead(e, t, n, r, i) {
  let a = i.lateral ?? 0;
  let o: any = [];
  let s = r + i.front + 16;
  let c = t(i.front);
  let l = c ? c.tx : e.dx;
  let u = c ? c.tz : e.dz;
  for (let t of n.near(e.x, e.z, s, []))
    t.group !== e.group &&
      (Math.abs(t.x - e.x) > s ||
        Math.abs(t.z - e.z) > s ||
        (t.x - e.x) * l + (t.z - e.z) * u < -(t.half + e.half + 2) ||
        i.ignore?.(t) ||
        o.push(t));
  if (!o.length)
    return {
      gap: 1 / 0,
      hit: null,
      graze: true,
    };
  let d = o.map((t) => (e.w + t.w - 0.1) ** 2);
  for (let n = 0; n <= r; n += 1.5) {
    let r = t(i.front + n);
    if (!r) break;
    let s = r.x + r.tz * a;
    let c = r.z - r.tx * a;
    for (let r = 0; r < o.length; r++)
      if (obbDist2(s, c, o[r]) < d[r]) {
        let s = o[r];
        let c = (e.w + s.w - 0.15) ** 2;
        let l = true;
        for (let e = n; e <= n + 14; e += 1) {
          let n = t(i.front + e);
          if (!n) break;
          if (obbDist2(n.x + n.tz * a, n.z - n.tx * a, s) < c) {
            l = false;
            break;
          }
        }
        return {
          gap: n,
          hit: s,
          graze: l,
        };
      }
  }
  return {
    gap: 1 / 0,
    hit: null,
    graze: true,
  };
}
export function nearestAhead(e, t, n, r, i, a) {
  let o = 1 / 0;
  let s: any = null;
  let c = e.x + n * r;
  for (let l of a.near(e.x + n * (r + i / 2), t, i / 2 + 16, [])) {
    if (l.group === e.group) continue;
    let r = l.x - l.dx * l.half;
    let a = l.z - l.dz * l.half;
    let u = l.x + l.dx * l.half;
    let d = l.z + l.dz * l.half;
    let f = e.w + l.w - 0.1;
    let p = Math.abs(a - t);
    let m = Math.abs(d - t);
    if (Math.min(p, m) > f && Math.sign(a - t) === Math.sign(d - t)) continue;
    let h: any;
    let ee: any;
    if (Math.abs(d - a) < 1e-6) {
      h = Math.min(r, u) - f;
      ee = Math.max(r, u) + f;
    } else {
      let e = (t - f - a) / (d - a);
      let n = (t + f - a) / (d - a);
      let i = Math.max(0, Math.min(e, n));
      let o = Math.min(1, Math.max(e, n));
      if (i > o) continue;
      let s = r + (u - r) * i;
      let c = r + (u - r) * o;
      h = Math.min(s, c) - f;
      ee = Math.max(s, c) + f;
    }
    let g = n > 0 ? h - c : c - ee;
    if ((n > 0 ? ee - c : c - h) < 0 || g > i) continue;
    let _ = Math.max(0, g);
    _ < o && ((o = _), (s = l));
  }
  return {
    gap: o,
    hit: s,
    graze: false,
  };
}
export function overlaps(e, t, n = 0.15) {
  let r = e.w + t.w - n;
  if (Math.abs(e.x - t.x) > e.half + t.half + r || Math.abs(e.z - t.z) > e.half + t.half + r) return false;
  let i = (e) => [
    [e.x - e.dx * e.half, e.z - e.dz * e.half],
    [e.x + e.dx * e.half, e.z + e.dz * e.half],
    [e.x, e.z],
  ];
  let a = 1 / 0;
  for (let [n, r] of i(e)) a = Math.min(a, obbDist(n, r, t));
  for (let [n, r] of i(t)) a = Math.min(a, obbDist(n, r, e));
  return a < r;
}
export function speedForGap(e, t = 1.6) {
  if (!Number.isFinite(e)) return 1 / 0;
  let n = Math.max(0, e - t);
  return Math.min(Math.sqrt(10 * n), n / 0.9);
}
