import { tr } from "@/lib/i18n";
export const VEHICLE_PHASES = [
  "offsite",
  "highway",
  "enroute",
  "gate",
  "inbound",
  "docking",
  "unloading",
  "loading",
  "closing",
  "departing",
  "delivering",
  "returning",
  "waiting",
  "craning",
  "inspecting",
  "restArea",
  "resting",
  "swap",
  "yard",
];
export const SHIP_PHASES = ["working", "departing", "away", "arriving"];
export const HIST_VEH_FIELDS = 15;
export const HIST_FORK_FIELDS = 6;
export const HIST_ROBOT_FIELDS = 5;
export const HIST_MOVER_FIELDS = 3;
export const HIST_EQUIP_FIELDS = 3;
export const HIST_AIR_FIELDS = 7;
export const HIST_STEP = 0.25;
export const HIST_FRAMES = Math.ceil(300 / HIST_STEP) + 2;
export const lerp = (e, t, n) => e + (t - e) * n;
export function lerpAngle(e, t, n) {
  let r = t - e;
  for (; r > Math.PI;) r -= Math.PI * 2;
  for (; r < -Math.PI;) r += Math.PI * 2;
  return e + r * n;
}
export const HistorySim = class {
  sim: any;
  frames: any = [];
  head = 0;
  acc = 0;
  replaying = false;
  live: any = null;
  liveClock = 0;
  keys: any = null;
  constructor(e) {
    this.sim = e;
  }
  get statKeys() {
    this.keys ??= Object.keys(this.sim.stats);
    return this.keys;
  }
  alloc(e) {
    let t = this.sim;
    let n = (t) => (e ? new Float64Array(t) : new Float32Array(t));
    return {
      t: 0,
      v: n(t.vehicles.length * HIST_VEH_FIELDS),
      m: n(t.life.movers.length * HIST_FORK_FIELDS),
      f: n(t.forklifts.length * HIST_ROBOT_FIELDS),
      c: n(t.traffic.cars.length * HIST_MOVER_FIELDS),
      a: n(t.port.agvs.length * HIST_EQUIP_FIELDS),
      p: n(t.airport.aircraft.length * HIST_AIR_FIELDS),
      b: n(3),
      s: n(this.statKeys.length),
    };
  }
  capture(e) {
    let t = this.sim;
    e.t = t.clock;
    t.vehicles.forEach((t, n) => {
      let r = n * HIST_VEH_FIELDS;
      let i = e.v;
      i[r] = t.x;
      i[r + 1] = t.z;
      i[r + 2] = t.heading;
      i[r + 3] = +!!t.visible;
      i[r + 4] = VEHICLE_PHASES.indexOf(t.phase);
      i[r + 5] = t.door;
      i[r + 6] = t.wing;
      i[r + 7] = t.cargoDone;
      i[r + 8] = t.cargoTotal;
      i[r + 9] = t.trailer.x;
      i[r + 10] = t.trailer.z;
      i[r + 11] = t.trailer.heading;
      i[r + 12] = t.wheel;
      i[r + 13] = t.kmh;
      i[r + 14] = +!!t.walk.on;
    });
    t.life.movers.forEach((t, n) => {
      let r = n * HIST_FORK_FIELDS;
      let i = e.m;
      i[r] = t.x;
      i[r + 1] = t.z;
      i[r + 2] = t.heading;
      i[r + 3] = +!!t.moving;
      i[r + 4] = t.y;
      i[r + 5] = t.walkPhase;
    });
    t.forklifts.forEach((t, n) => {
      let r = n * HIST_ROBOT_FIELDS;
      let i = e.f;
      i[r] = t.x;
      i[r + 1] = t.z;
      i[r + 2] = t.heading;
      i[r + 3] = t.fork;
      i[r + 4] = +!!t.moving;
    });
    t.traffic.cars.forEach((t, n) => {
      let r = n * HIST_MOVER_FIELDS;
      e.c[r] = t.x;
      e.c[r + 1] = t.lane;
      e.c[r + 2] = t.zOff;
    });
    t.port.agvs.forEach((t, n) => {
      let r = n * HIST_EQUIP_FIELDS;
      e.a[r] = t.x;
      e.a[r + 1] = t.z;
      e.a[r + 2] = t.heading;
    });
    t.airport.aircraft.forEach((t, n) => {
      let r = n * HIST_AIR_FIELDS;
      let i = e.p;
      i[r] = t.x;
      i[r + 1] = t.y;
      i[r + 2] = t.z;
      i[r + 3] = t.heading;
      i[r + 4] = t.pitch;
      i[r + 5] = t.gear;
      i[r + 6] = t.door;
    });
    let n = t.port.berth;
    e.b[0] = n.offset;
    e.b[1] = n.vessel;
    e.b[2] = SHIP_PHASES.indexOf(n.phase);
    let r = t.stats;
    this.statKeys.forEach((t, n) => {
      e.s[n] = r[t];
    });
  }
  apply(e, t, n) {
    let r = this.sim;
    let i = t ?? e;
    let a = n < 0.5 ? e : i;
    let o = (e, t, n, r) => Math.abs(e - n) + Math.abs(t - r) > 60;
    r.vehicles.forEach((r, s) => {
      let c = s * HIST_VEH_FIELDS;
      if (c + HIST_VEH_FIELDS > e.v.length || c + HIST_VEH_FIELDS > i.v.length) return;
      let l = e.v;
      let u = i.v;
      let d = o(l[c], l[c + 1], u[c], u[c + 1]) || l[c + 3] !== u[c + 3];
      let f = d ? (n < 0.5 ? 0 : 1) : n;
      r.x = lerp(l[c], u[c], f);
      r.z = lerp(l[c + 1], u[c + 1], f);
      r.heading = lerpAngle(l[c + 2], u[c + 2], f);
      r.visible = a.v[c + 3] > 0.5;
      r.phase = VEHICLE_PHASES[a.v[c + 4]] ?? r.phase;
      r.door = lerp(l[c + 5], u[c + 5], f);
      r.wing = lerp(l[c + 6], u[c + 6], f);
      r.cargoDone = lerp(l[c + 7], u[c + 7], f);
      r.cargoTotal = a.v[c + 8];
      let p = d || o(l[c + 9], l[c + 10], u[c + 9], u[c + 10]) ? (n < 0.5 ? 0 : 1) : n;
      r.trailer.x = lerp(l[c + 9], u[c + 9], p);
      r.trailer.z = lerp(l[c + 10], u[c + 10], p);
      r.trailer.heading = lerpAngle(l[c + 11], u[c + 11], p);
      r.wheel = lerp(l[c + 12], u[c + 12], f);
      r.kmh = lerp(l[c + 13], u[c + 13], f);
      r.walk.on = t === null && l[c + 14] > 0.5;
    });
    r.life.movers.forEach((t, r) => {
      let s = r * HIST_FORK_FIELDS;
      if (s + HIST_FORK_FIELDS > e.m.length || s + HIST_FORK_FIELDS > i.m.length) return;
      let c = e.m;
      let l = i.m;
      let u = o(c[s], c[s + 1], l[s], l[s + 1]) ? (n < 0.5 ? 0 : 1) : n;
      t.x = lerp(c[s], l[s], u);
      t.z = lerp(c[s + 1], l[s + 1], u);
      t.heading = lerpAngle(c[s + 2], l[s + 2], u);
      t.moving = a.m[s + 3] > 0.5;
      t.y = lerp(c[s + 4], l[s + 4], u);
      t.walkPhase = lerp(c[s + 5], l[s + 5], u);
    });
    r.forklifts.forEach((t, r) => {
      let o = r * HIST_ROBOT_FIELDS;
      if (o + HIST_ROBOT_FIELDS > e.f.length || o + HIST_ROBOT_FIELDS > i.f.length) return;
      let s = e.f;
      let c = i.f;
      t.x = lerp(s[o], c[o], n);
      t.z = lerp(s[o + 1], c[o + 1], n);
      t.heading = lerpAngle(s[o + 2], c[o + 2], n);
      t.fork = lerp(s[o + 3], c[o + 3], n);
      t.moving = a.f[o + 4] > 0.5;
    });
    r.traffic.cars.forEach((t, r) => {
      let o = r * HIST_MOVER_FIELDS;
      if (o + HIST_MOVER_FIELDS > e.c.length || o + HIST_MOVER_FIELDS > i.c.length) return;
      let s = e.c;
      let c = i.c;
      s[o + 1] !== c[o + 1] || Math.abs(s[o] - c[o]) > 60
        ? ((t.x = a.c[o]), (t.lane = a.c[o + 1]), (t.zOff = a.c[o + 2]))
        : ((t.x = lerp(s[o], c[o], n)), (t.lane = s[o + 1]), (t.zOff = lerp(s[o + 2], c[o + 2], n)));
    });
    r.port.agvs.forEach((t, r) => {
      let a = r * HIST_EQUIP_FIELDS;
      a + HIST_EQUIP_FIELDS > e.a.length ||
        a + HIST_EQUIP_FIELDS > i.a.length ||
        ((t.x = lerp(e.a[a], i.a[a], n)),
        (t.z = lerp(e.a[a + 1], i.a[a + 1], n)),
        (t.heading = lerpAngle(e.a[a + 2], i.a[a + 2], n)));
    });
    r.airport.aircraft.forEach((t, r) => {
      let a = r * HIST_AIR_FIELDS;
      if (a + HIST_AIR_FIELDS > e.p.length || a + HIST_AIR_FIELDS > i.p.length) return;
      let s = e.p;
      let c = i.p;
      let l = o(s[a], s[a + 2], c[a], c[a + 2]) ? (n < 0.5 ? 0 : 1) : n;
      t.x = lerp(s[a], c[a], l);
      t.y = lerp(s[a + 1], c[a + 1], l);
      t.z = lerp(s[a + 2], c[a + 2], l);
      t.heading = lerpAngle(s[a + 3], c[a + 3], l);
      t.pitch = lerp(s[a + 4], c[a + 4], l);
      t.gear = lerp(s[a + 5], c[a + 5], l);
      t.door = lerp(s[a + 6], c[a + 6], l);
    });
    let s = r.port.berth;
    s.offset = lerp(e.b[0], i.b[0], n);
    s.vessel = a.b[1];
    s.phase = SHIP_PHASES[a.b[2]] ?? s.phase;
    let c = r.stats;
    this.statKeys.forEach((t, r) => {
      c[t] = Math.round(lerp(e.s[r], i.s[r], n) * 10) / 10;
    });
    r.port.version++;
  }
  step(e) {
    if (((this.acc += e), this.acc < 0.25)) return;
    this.acc -= HIST_STEP;
    let t = this.frames.length;
    t && this.sim.clock < this.at(t - 1).t && ((this.frames = []), (this.head = 0));
    let n = this.frames.length < HIST_FRAMES ? null : this.frames[this.head];
    (!n ||
      n.v.length !== this.sim.vehicles.length * HIST_VEH_FIELDS ||
      n.m.length !== this.sim.life.movers.length * HIST_FORK_FIELDS) &&
      (n = this.alloc(false));
    this.capture(n);
    this.frames.length < HIST_FRAMES
      ? this.frames.push(n)
      : ((this.frames[this.head] = n), (this.head = (this.head + 1) % HIST_FRAMES));
  }
  at(e) {
    return this.frames[(this.head + e) % this.frames.length];
  }
  range() {
    let e = this.frames.length;
    let t = this.replaying ? this.liveClock : this.sim.clock;
    return {
      t0: e ? this.at(0).t : t,
      t1: t,
    };
  }
  start() {
    return this.replaying || !this.frames.length
      ? false
      : ((this.live = this.alloc(true)),
        this.capture(this.live),
        (this.liveClock = this.sim.clock),
        (this.replaying = true),
        true);
  }
  seek(e) {
    if (!this.replaying || !this.live) return;
    let t = this.frames.length;
    let { t0: n, t1: r }: any = this.range();
    let i = Math.max(n, Math.min(r, e));
    let a = 0;
    let o = t - 1;
    for (; a < o;) {
      let e = (a + o + 1) >> 1;
      this.at(e).t <= i ? (a = e) : (o = e - 1);
    }
    let s = this.at(a);
    let c = a + 1 < t ? this.at(a + 1) : this.live;
    let l = c.t - s.t;
    this.apply(s, c, l > 0 ? Math.max(0, Math.min(1, (i - s.t) / l)) : 0);
    this.sim.clock = i;
  }
  stop() {
    if (!this.replaying || !this.live) return;
    this.apply(this.live, null, 0);
    let e = this.sim.stats;
    this.statKeys.forEach((t, n) => {
      e[t] = this.live.s[n];
    });
    this.sim.clock = this.liveClock;
    this.live = null;
    this.replaying = false;
  }
  events(e, t) {
    let n = this.sim;
    let r: any = [];
    let i = (n) => {
      n.t >= e && n.t <= t && r.push(n);
    };
    for (let e of n.incidents)
      i({
        t: e.time,
        kind: "incident",
        label: tr(`돌발 · ${e.text}`, `Incident · ${e.text}`, `เหตุฉุกเฉิน · ${e.text}`),
        tone: "red",
      });
    for (let e of n.reports)
      i({
        t: e.time,
        kind: "report",
        label: tr(`현장 보고 · ${e.text}`, `Field report · ${e.text}`, `รายงานหน้างาน · ${e.text}`),
        tone: "amber",
      });
    for (let e of n.vessel.notices)
      i({
        t: e.time,
        kind: "vessel",
        label: tr(
          `선사 통보 · ${e.text}`,
          `Shipping line notice · ${e.text}`,
          `ประกาศจากสายเรือ · ${e.text}`,
        ),
        tone: "blue",
      });
    for (let e of n.driver.messages)
      i({
        t: e.time,
        kind: "driver",
        label: tr(
          `기사 ${e.vehicle} · ${e.text}`,
          `Driver ${e.vehicle} · ${e.text}`,
          `คนขับ ${e.vehicle} · ${e.text}`,
        ),
        tone: "gray",
      });
    for (let e of n.approvals.audit)
      (e.kind === "approve" || e.kind === "reject") &&
        i({
          t: e.t,
          kind: "approval",
          label: `${e.action} · ${e.text}`,
          tone: "blue",
        });
    return r.sort((e, t) => e.t - t.t);
  }
};
