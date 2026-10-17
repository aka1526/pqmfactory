import { seededRandom } from "@/lib/random";
import { TW_STOPS, TW_ZONE_PLANS, buildTownRoute } from "@/lib/sites/town-layout";
export const ZONE_PLANS = Object.fromEntries(Object.entries(TW_ZONE_PLANS).map(([e, t]: any) => [e, [...t]]));
export const ZONE_VANS = 5;
export const routeLenCache = new Map();
export function routeLen(e) {
  let t = [...e].sort().join(",");
  let n = routeLenCache.get(t);
  n === undefined &&
    ((n = buildTownRoute(e).reduce((e, t) => e + t.legs.reduce((e, t) => e + t.path.length, 0), 0)),
    routeLenCache.set(t, n));
  return n;
}
export function routePts(e) {
  let t: any = [];
  for (let n of buildTownRoute(e))
    for (let e of n.legs)
      for (let n of e.path.pts)
        t.push({
          x: n.x,
          z: n.z,
        });
  return t;
}
export function vanLoadByZone(e) {
  let t: any = {};
  for (let n of e.vehicles) n.kind === "van" && n.home === "IN" && (t[n.variant] = (t[n.variant] ?? 0) + 1);
  return t;
}
export function planCost(e, t) {
  return Object.entries(e).reduce((e, [n, r]: any) => e + routeLen(r) * (t[n] ?? 1), 0);
}
export const planBoxes = (e) => e.reduce((e, t) => e + TW_STOPS[t].boxes, 0);
export function planBalance(e) {
  let t: any[] = Object.values(e);
  let n = t.reduce((e, t) => e + planBoxes(t), 0) / t.length;
  for (let e of t) {
    if (e.length < 2 || e.length > ZONE_VANS || new Set(e).size !== e.length) return false;
    let t = planBoxes(e);
    if (t < n * 0.55 || t > n * 1.45) return false;
  }
  return true;
}
export function optimizeZones(e, t, n = 6e3) {
  let r = seededRandom(777);
  let i = Object.keys(e);
  let a = Object.fromEntries(Object.entries(e).map(([e, t]: any) => [e, [...t]]));
  let o = planCost(a, t);
  let s = a;
  let c = o;
  let l = 0;
  for (let e = 0; e < n; e++) {
    let u = 120 * (1 - e / n) + 1;
    let d = i[Math.floor(r() * i.length)];
    let f = i[Math.floor(r() * i.length)];
    d === f && (f = i[(i.indexOf(d) + 1) % i.length]);
    let p: any;
    if (r() < 0.5) {
      let e = a[d][Math.floor(r() * a[d].length)];
      if (a[f].includes(e)) continue;
      p = {
        ...a,
        [d]: a[d].filter((t) => t !== e),
        [f]: [...a[f], e],
      };
    } else {
      let e = a[d][Math.floor(r() * a[d].length)];
      let t = a[f][Math.floor(r() * a[f].length)];
      if (e === t || a[f].includes(e) || a[d].includes(t)) continue;
      p = {
        ...a,
        [d]: a[d].map((n) => (n === e ? t : n)),
        [f]: a[f].map((n) => (n === t ? e : n)),
      };
    }
    if (!planBalance(p)) continue;
    let m = planCost(p, t);
    (m < o || r() < Math.exp((o - m) / u)) && ((a = p), (o = m), l++, m < c - 0.5 && ((s = p), (c = m)));
  }
  return {
    plan: s,
    total: c,
    moves: l,
  };
}
export const ZonesSim = class {
  sim: any;
  applied = false;
  trips: any = [];
  cache: any = null;
  constructor(e) {
    this.sim = e;
  }
  result() {
    if (!this.cache) {
      let e = vanLoadByZone(this.sim);
      let t = planCost(ZONE_PLANS, e);
      let n = optimizeZones(ZONE_PLANS, e);
      this.cache = {
        ...n,
        base: t,
      };
    }
    return this.cache;
  }
  apply(e) {
    let t = e ? this.result().plan : ZONE_PLANS;
    for (let e of Object.keys(TW_ZONE_PLANS)) TW_ZONE_PLANS[e] = [...t[e]];
    this.applied = e;
  }
  logTrip(e, t, n) {
    this.trips.push({
      van: e.id,
      variant: e.variant,
      optimized: this.applied,
      dist: t,
      stops: n,
    });
    this.trips.length > 80 && this.trips.shift();
  }
};
