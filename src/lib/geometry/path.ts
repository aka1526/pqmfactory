export const pt = (e, t) => ({
  x: e,
  z: t,
});
export const dist2d = (e, t) => Math.hypot(t.x - e.x, t.z - e.z);
export const lerpPt = (e, t, n) => ({
  x: e.x + (t.x - e.x) * n,
  z: e.z + (t.z - e.z) * n,
});
export function roundCorners(e, t) {
  let n = dedupePts(e);
  if (n.length < 3 || t <= 0) return n;
  let r = [n[0]];
  for (let e = 1; e < n.length - 1; e++) {
    let i = n[e - 1];
    let a = n[e];
    let o = n[e + 1];
    let s = dist2d(i, a);
    let c = dist2d(a, o);
    let l = Math.min(t, s / 2, c / 2);
    let u = lerpPt(a, i, l / s);
    let d = lerpPt(a, o, l / c);
    for (let e = 0; e <= 10; e++) {
      let t = e / 10;
      let n = 1 - t;
      r.push({
        x: n * n * u.x + 2 * n * t * a.x + t * t * d.x,
        z: n * n * u.z + 2 * n * t * a.z + t * t * d.z,
      });
    }
  }
  r.push(n[n.length - 1]);
  return dedupePts(r);
}
export function dedupePts(e) {
  let t: any = [];
  for (let n of e) (!t.length || dist2d(t[t.length - 1], n) > 0.05) && t.push(n);
  return t;
}
export const PolyPath = class {
  pts: any;
  cum: any;
  length: any;
  constructor(e, t = 4) {
    this.pts = roundCorners(e, t);
    this.cum = [0];
    for (let e = 1; e < this.pts.length; e++)
      this.cum.push(this.cum[e - 1] + dist2d(this.pts[e - 1], this.pts[e]));
    this.length = this.cum[this.cum.length - 1] ?? 0;
  }
  at(e) {
    let t = this.pts;
    if (t.length === 1)
      return {
        x: t[0].x,
        z: t[0].z,
        tx: 0,
        tz: 1,
      };
    let n = Math.max(0, Math.min(this.length, e));
    let r = 0;
    let i = this.cum.length - 1;
    for (; i - r > 1;) {
      let e = (r + i) >> 1;
      this.cum[e] <= n ? (r = e) : (i = e);
    }
    let a = this.cum[i] - this.cum[r] || 1;
    let o = (n - this.cum[r]) / a;
    let s = t[r];
    let c = t[i];
    return {
      x: s.x + (c.x - s.x) * o,
      z: s.z + (c.z - s.z) * o,
      tx: (c.x - s.x) / a,
      tz: (c.z - s.z) / a,
    };
  }
  pointsFrom(e) {
    let t: any = [];
    let n = this.at(e);
    t.push({
      x: n.x,
      z: n.z,
    });
    for (let n = 0; n < this.pts.length; n++) this.cum[n] > e && t.push(this.pts[n]);
    return t;
  }
};
export const makeLeg = (e, t: any = {}) => ({
  path: new PolyPath(e, t.r ?? 5),
  reverse: t.reverse ?? false,
  speed: t.speed ?? 5,
  kmh: t.kmh ?? 20,
  tag: t.tag,
});
export const ACCEL = 5;
export const DECEL = 3.2;
export const RouteFollower = class {
  i = 0;
  d = 0;
  vel = 0;
  done = false;
  moved = 0;
  legs: any;
  constructor(e) {
    this.legs = e.filter((e) => e.path.length > 0.01);
    this.legs.length || (this.done = true);
  }
  get leg() {
    return this.legs[Math.min(this.i, this.legs.length - 1)];
  }
  target() {
    let e = this.leg;
    let t = e.speed;
    let n = e.path.length - this.d;
    for (let r = this.i + 1; r < this.legs.length; r++) {
      let i = this.legs[r];
      if (i.reverse !== e.reverse) break;
      t = Math.min(t, Math.sqrt(2 * DECEL * n + i.speed * i.speed));
      n += i.path.length;
    }
    return Math.min(t, Math.sqrt(2 * DECEL * Math.max(0, n)) + 0.25);
  }
  peek(e) {
    if (this.done) return null;
    let t = this.leg.reverse;
    let n = this.i;
    let r = this.d + e;
    for (; n < this.legs.length;) {
      let e = this.legs[n];
      if (e.reverse !== t) return null;
      if (r <= e.path.length) {
        let t = e.path.at(r);
        return e.reverse
          ? {
              x: t.x,
              z: t.z,
              tx: -t.tx,
              tz: -t.tz,
            }
          : t;
      }
      r -= e.path.length;
      n++;
    }
    return null;
  }
  step(e, t = 1 / 0) {
    if (this.done) return 0;
    let n = Math.min(this.target(), t);
    this.vel = this.vel < n ? Math.min(n, this.vel + ACCEL * e) : n;
    let r = this.vel * e;
    for (this.moved = r; r > 0 && !this.done;) {
      let e = this.leg.path.length;
      if (this.d + r < e) {
        this.d += r;
        r = 0;
      } else {
        r -= e - this.d;
        let t = this.i + 1 < this.legs.length && this.legs[this.i + 1].reverse !== this.leg.reverse;
        this.i + 1 >= this.legs.length
          ? ((this.d = e), (this.done = true), (this.vel = 0))
          : (this.i++, (this.d = 0), t && ((this.vel = 0), (r = 0)));
      }
    }
    return this.moved;
  }
  pose() {
    let e = this.leg;
    let t = e.path.at(this.d);
    let n = e.reverse ? -t.tx : t.tx;
    let r = e.reverse ? -t.tz : t.tz;
    return {
      x: t.x,
      z: t.z,
      heading: Math.atan2(n, r),
      reverse: e.reverse,
    };
  }
  get speedKmh() {
    return this.done ? 0 : Math.round((this.vel / this.leg.speed) * this.leg.kmh);
  }
  remaining() {
    let e = this.leg.path.length - this.d;
    for (let t = this.i + 1; t < this.legs.length; t++) e += this.legs[t].path.length;
    return e;
  }
  remainingTime() {
    let e = (this.leg.path.length - this.d) / this.leg.speed;
    for (let t = this.i + 1; t < this.legs.length; t++) e += this.legs[t].path.length / this.legs[t].speed;
    return e;
  }
  runPoints() {
    let e = this.leg.reverse;
    let t = this.leg.path.pointsFrom(this.d);
    for (let n = this.i + 1; n < this.legs.length && this.legs[n].reverse === e; n++)
      t.push(...this.legs[n].path.pts);
    return t;
  }
  remainingPoints() {
    let e = this.leg.path.pointsFrom(this.d);
    for (let t = this.i + 1; t < this.legs.length; t++) e.push(...this.legs[t].path.pts);
    return e;
  }
};
export function angleDelta(e, t, n) {
  let r = t - e;
  for (; r > Math.PI;) r -= Math.PI * 2;
  for (; r < -Math.PI;) r += Math.PI * 2;
  return e + r * n;
}
