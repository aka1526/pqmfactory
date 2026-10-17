import { tr } from "@/lib/i18n";
import { INTERCHANGES } from "@/lib/network/highway";
export const GATE_SITES = ["GJ", "IN", "IC", "BS", "AP", "DJ"];
export const GATE_LOG_MAX = 240;
export const GateLogSim = class {
  sim: any;
  entries: any = [];
  stats = Object.fromEntries(
    GATE_SITES.map((e) => [
      e,
      {
        in: 0,
        out: 0,
        waitSum: 0,
        dwellSum: 0,
        dwellN: 0,
      },
    ]),
  );
  xray = {
    pending: new Set(),
    since: new Map(),
    done: 0,
    sum: 0,
  };
  seq = 1;
  inside = new Map();
  waitAcc = new Map();
  acc = 0;
  constructor(e) {
    this.sim = e;
  }
  push(e) {
    let t = {
      ...e,
      id: this.seq++,
      t: this.sim.clock,
    };
    this.entries.unshift(t);
    this.entries.length > GATE_LOG_MAX && this.entries.pop();
    return t;
  }
  onIn(e, t) {
    let n = this.waitAcc.get(e.id) ?? 0;
    this.waitAcc.delete(e.id);
    let r = this.stats[t];
    r.in++;
    r.waitSum += n;
    this.inside.set(e.id, {
      gate: t,
      t: this.sim.clock,
    });
    this.push({
      gate: t,
      dir: "in",
      vehicle: e.id,
      plate: e.plate,
      wait: n,
    });
  }
  onOut(e, t) {
    let n = this.stats[t];
    n.out++;
    let r = this.inside.get(e.id);
    let i: any;
    r && r.gate === t && ((i = this.sim.clock - r.t), (n.dwellSum += i), n.dwellN++);
    this.inside.delete(e.id);
    let a =
      t === "BS" && e.kind === "trailer" && this.xrayChecked.has(e.id)
        ? tr("세관 X-ray 검사 후 반출", "Released after customs X-ray", "ปล่อยหลังเอกซเรย์ศุลกากร")
        : undefined;
    this.xrayChecked.delete(e.id);
    this.push({
      gate: t,
      dir: "out",
      vehicle: e.id,
      plate: e.plate,
      dwell: i,
      note: a,
    });
  }
  xrayChecked = new Set();
  onLeave(e, t) {
    if (t.tag === "exit") {
      let n = t.path.pts[0];
      let r = this.gateAt(n.x, n.z);
      r && this.onOut(e, r);
    } else this.inside.get(e.id)?.gate === "IN" && this.onOut(e, "IN");
  }
  gateAt(e, t) {
    for (let n of GATE_SITES) {
      let r = INTERCHANGES[n];
      if (Math.abs(r.outX - e) < 1 && Math.abs(r.exitZ - t) < 1.5) return n;
    }
    return null;
  }
  queue(e) {
    return this.sim.vehicles.filter((t) => {
      if (!t.visible) return false;
      let n = t.tasks[0];
      return n?.k === "gate" ? n.gate === e : this.waitAcc.has(t.id) && t.kmh < 2 && this.nearGate(t, e);
    });
  }
  nearGate(e, t) {
    let n = INTERCHANGES[t];
    return Math.abs(e.x - n.inX) < 40 && Math.abs(e.z - n.stopZ) < 40;
  }
  step(e) {
    if (((this.acc += e), this.acc < 0.5)) return;
    let t = this.acc;
    this.acc = 0;
    for (let e of this.sim.vehicles) {
      if (!e.visible) continue;
      let n = e.tasks[0];
      if (n?.k === "drive" && n.route && n.route.leg.tag === "approach") {
        let n = (this.waitAcc.get(e.id) ?? 0) + (e.kmh < 2 ? t * 12 : 0);
        this.waitAcc.set(e.id, n);
      } else n?.k !== "gate" && this.waitAcc.delete(e.id);
      e.phase === "inspecting" &&
        !this.xray.since.has(e.id) &&
        (this.xray.since.set(e.id, this.sim.clock), this.xray.pending.delete(e.id));
    }
    for (let [e, t] of this.xray.since) {
      let n = this.sim.vehicle(e);
      (n && n.phase === "inspecting") ||
        (this.xray.since.delete(e),
        this.xray.done++,
        (this.xray.sum += this.sim.clock - t),
        this.xrayChecked.add(e));
    }
  }
  markXray(e) {
    this.xray.pending.add(e);
  }
  of(e, t = 30) {
    let n: any = [];
    for (let r of this.entries)
      if (!(r.gate !== e || r.t > this.sim.clock) && (n.push(r), n.length >= t)) break;
    return n;
  }
  isInside(e, t) {
    return this.inside.get(e)?.gate === t;
  }
};
