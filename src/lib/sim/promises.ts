import { fmtClockApproval } from "@/lib/format";
import { tr } from "@/lib/i18n";
import { LINK_NAMES, linkOfLeg } from "@/lib/sim/incidents";
export const PROMISE_EARLY_K = 0.25;
export const PROMISE_LATE_K = 0.6;
export const clampEta = (e, t, n) => Math.min(n, Math.max(300, e * t));
export const PROMISE_BUFFER = 1.6;
export const DELAY_CAUSES = {
  incident: tr("돌발 구간", "Incident section", "ช่วงที่เกิดเหตุ"),
  rest: tr("의무 휴게", "Mandatory rest", "พักตามข้อบังคับ"),
  dock: tr("도크·야드 대기", "Dock · yard wait", "รอด็อก · รอในลาน"),
  traffic: tr("혼잡·서행", "Congestion · slow traffic", "แออัด · รถเคลื่อนตัวช้า"),
  driver: tr("기사 메시지", "Driver message", "ข้อความจากคนขับ"),
};
export const round5min = (e) => Math.round(e / 300) * 300;
export const PromisesSim = class {
  sim: any;
  stats = {
    ontime: 0,
    late: 0,
    delaySum: 0,
  };
  ratio: any = {};
  constructor(e) {
    this.sim = e;
  }
  plan(e, t) {
    let n = this.arrivalIndex(e, t);
    if (n < 0) {
      e.promise = null;
      return;
    }
    let r = 0;
    let i = 0;
    let a = false;
    for (let t = 0; t <= n; t++) {
      let n = e.tasks[t];
      let o = this.freeTime(n);
      r += o;
      n.k === "drive" && ((i += o), n.legs.some((e) => e.tag === "highway") && (a = true));
    }
    let o = `${e.kind}:${e.site}>${t}`;
    let s = r;
    r *= this.ratio[o] ?? PROMISE_BUFFER;
    e.kind !== "van" && a && e.driveT + i > 600 && (r += 75);
    let c = this.sim.clock;
    let l = c + r * 12;
    let u = l - c;
    e.promise = {
      dest: t,
      route: o,
      freeT: s,
      departed: c,
      planned: l,
      win: [
        round5min(l - clampEta(u, PROMISE_EARLY_K, 600)),
        round5min(l + clampEta(u, PROMISE_LATE_K, 900)),
      ],
      arrived: null,
    };
    let d = fmtClockApproval(e.promise.win[0]);
    let f = fmtClockApproval(e.promise.win[1]);
    this.sim.logV(
      e,
      "depart",
      tr(
        `출발 · ${t} 도착 약속 ${d}~${f}`,
        `Departed · ${t} arrival promise ${d}–${f}`,
        `ออกเดินทาง · สัญญาถึง ${t} ${d}–${f}`,
      ),
    );
  }
  arrivalIndex(e, t) {
    return e.tasks.findIndex((e) => e.k === "gate" && e.gate === t);
  }
  freeTime(e) {
    return e.k === "drive"
      ? e.legs.reduce((e, t) => e + t.path.length / Math.max(1, t.speed), 0)
      : e.k === "gate" || e.k === "wait" || e.k === "hide"
        ? e.t
        : 0;
  }
  remaining(e, t) {
    let n = this.arrivalIndex(e, t);
    if (n < 0)
      return {
        t: 0,
        restT: 0,
        incident: undefined,
        rest: false,
        dock: false,
      };
    let r = 0;
    let i: any;
    let a = false;
    let o = e.phase === "waiting" || e.phase === "yard";
    let s = 0;
    let c = 0;
    let l = false;
    for (let t = 0; t <= n; t++) {
      let n = e.tasks[t];
      n.k === "drive"
        ? (n.route && t === 0 ? n.route.legs.slice(n.route.i) : n.legs).forEach((o, c) => {
            let u = o.path.length;
            n.route && t === 0 && c === 0 && (u = Math.max(0, o.path.length - n.route.d));
            let d = this.sim.legFactor(e, o);
            if (d < 0.999) {
              let e = linkOfLeg(o);
              let t = tr(
                `속도 ${Math.round(d * 100)}%`,
                `speed ${Math.round(d * 100)}%`,
                `ความเร็ว ${Math.round(d * 100)}%`,
              );
              i = e ? `${LINK_NAMES[e]} · ${t}` : t;
            }
            let f = u / Math.max(1, o.speed) / Math.max(0.05, d);
            r += f;
            s += f;
            o.tag === "highway" && (l = true);
            n.tags?.rest && (a = true);
          })
        : n.k === "work"
          ? ((n.phase === "resting" || n.phase === "swap") &&
              e.rest &&
              ((c += Math.max(0, e.rest.dur - e.rest.t)), (a = true)),
            (n.phase === "yard" || n.phase === "waiting") && (o = true))
          : (r += this.freeTime(n));
    }
    !a && e.kind !== "van" && l && !e.rest && e.driveT + s > 600 && ((c += 75), (a = true));
    return {
      t: r,
      restT: c,
      incident: i,
      rest: a,
      dock: o,
    };
  }
  status(e) {
    let t = e.promise;
    if (!t) return null;
    let n = this.sim.clock;
    if (t.arrived !== null)
      return {
        state: t.arrived > t.win[1] ? "done-late" : "done-ontime",
        eta: t.arrived,
        delta: Math.round((t.arrived - t.planned) / 60),
        causes: [],
      };
    let r = this.remaining(e, t.dest);
    let i =
      n +
      (r.t * (this.ratio[t.route] ?? PROMISE_BUFFER) + r.restT) * 12 +
      (this.sim.driver.extra.get(e.id) ?? 0);
    let a = Math.round((i - t.planned) / 60);
    let o: any = [];
    r.incident && o.push("incident");
    r.rest && o.push("rest");
    r.dock && o.push("dock");
    this.sim.driver.extra.has(e.id) && o.push("driver");
    let s = n > t.win[1] ? "late" : i > t.win[1] ? "risk" : "ontime";
    s !== "ontime" && !o.length && o.push("traffic");
    return {
      state: s,
      eta: i,
      delta: a,
      causes: o,
      incident: r.incident,
    };
  }
  step() {
    for (let e of this.sim.vehicles) {
      let t = e.promise;
      if (t && t.arrived === null && e.site === t.dest && this.arrivalIndex(e, t.dest) < 0) {
        t.arrived = this.sim.clock;
        let n = t.arrived > t.win[1];
        let r = Math.round((t.arrived - t.planned) / 60);
        if (
          (n ? this.stats.late++ : this.stats.ontime++,
          (this.stats.delaySum += Math.max(0, r)),
          !e.log.some((e) => e.kind === "rest" && e.t >= t.departed) && t.freeT > 1)
        ) {
          let e = (t.arrived - t.departed) / 12 / t.freeT;
          let n = this.ratio[t.route] ?? PROMISE_BUFFER;
          this.ratio[t.route] = n * 0.75 + Math.min(4, Math.max(1, e)) * 0.25;
        }
        let i = Math.round((t.arrived - t.win[1]) / 60);
        let a = `${r >= 0 ? "+" : ""}${r}`;
        this.sim.logV(
          e,
          "arrive",
          tr(
            `${t.dest} 도착 · ${n ? `약속 지연 +${i}분` : "약속 안"}(계획 대비 ${a}분)`,
            `Arrived ${t.dest} · ${n ? `late vs promise +${i} min` : "within promise"} (${a} min vs plan)`,
            `ถึง ${t.dest} · ${n ? `ช้ากว่าสัญญา +${i} นาที` : "อยู่ในสัญญา"} (${a} นาทีเทียบกับแผน)`,
          ),
        );
      }
    }
  }
  vanWins = new Map();
  planVan(e) {
    let t: any = {};
    for (let n of e.stops) {
      let r = this.vanSec(e, n.id, false);
      if (r === null) continue;
      let i = this.sim.clock + r * 1.25 * 12;
      t[n.id] = {
        planned: i,
        win: [Math.floor((i - 1200) / 600) * 600, Math.ceil((i + 2400) / 600) * 600],
      };
    }
    this.vanWins.set(e.id, t);
  }
  vanSec(e, t, n = true) {
    let r = e.stops.findIndex((e) => e.id === t);
    if (r < e.stopIdx) return null;
    let i = r - e.stopIdx;
    let a = 0;
    for (let t of e.tasks)
      if (t.k === "drive")
        (t.route ? t.route.legs.slice(t.route.i) : t.legs).forEach((r, i) => {
          let o = t.route && i === 0 ? Math.max(0, r.path.length - t.route.d) : r.path.length;
          a += o / Math.max(1, r.speed) / (n ? Math.max(0.05, this.sim.legFactor(e, r)) : 1);
        });
      else if (t.k === "work" && t.phase === "delivering") {
        if (i === 0) break;
        i--;
        a += 14;
      } else t.k === "wait" && (a += t.t);
    return a;
  }
  vanWin(e, t) {
    return this.vanWins.get(e.id)?.[t]?.win ?? null;
  }
  vanEta(e, t) {
    let n = this.vanSec(e, t);
    return n === null ? null : this.sim.clock + n * 1.25 * 12 + (this.sim.driver.extra.get(e.id) ?? 0);
  }
  vanRisks(e) {
    let t: any = [];
    let n = this.vanWins.get(e.id);
    if (!n) return t;
    for (let r of e.stops.slice(e.stopIdx)) {
      let i = n[r.id];
      let a = this.vanEta(e, r.id);
      i &&
        a !== null &&
        a > i.win[1] &&
        t.push({
          stop: r.id,
          eta: a,
          win: i.win,
        });
    }
    return t;
  }
  get onTimeRate() {
    let e = this.stats.ontime + this.stats.late;
    return e ? (this.stats.ontime / e) * 100 : null;
  }
};
