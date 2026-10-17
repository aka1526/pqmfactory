import { tr } from "@/lib/i18n";
import { seededRandom } from "@/lib/random";
export const RAIL_LAYOUT = {
  z: 291,
  x0: 390,
  x1: 580,
  off: 1270,
  wagons: 9,
  wagonLen: 15.2,
  locoLen: 19,
  stopX: 398,
  rmgZ0: 266,
  rmgZ1: 298,
  stackZ: [271.5, 276.5],
  tiers: 2,
  deck: 1.25,
  vmax: 16,
  accel: 0.6,
};
export const RAIL_BOX_COLORS = ["#5FAFAA", "#E59B6B", "#6585E8", "#A3ACBE", "#D47A74", "#76B08A", "#E2BF6E"];
export const RAIL_PHASE_LABELS = {
  away: tr("내륙 기지 운행", "Running to inland depot", "วิ่งไปคลังในแผ่นดิน"),
  arriving: tr("철송장 진입", "Entering rail terminal", "เข้าสถานีราง"),
  working: tr("상하차 작업", "Loading · unloading", "ขนขึ้น · ขนลง"),
  departing: tr("출발", "Departing", "กำลังออก"),
};
export const wagonX = (e, t) => e + RAIL_LAYOUT.locoLen + RAIL_LAYOUT.wagonLen * (t + 0.5);
export const RailSim = class {
  phase = "working";
  x = RAIL_LAYOUT.stopX;
  v = 0;
  t = 0;
  wagons: any = [];
  stack = [[], []];
  rmg = {
    x: wagonX(RAIL_LAYOUT.stopX, 0),
    tz: RAIL_LAYOUT.z,
    hy: 9,
    box: null,
  };
  stats = {
    trains: 0,
    teuIn: 0,
    teuOut: 0,
    moves: 0,
  };
  work = {
    done: 0,
    total: RAIL_LAYOUT.wagons * 2,
  };
  nextAt = 0;
  elapsed = 0;
  segs: any = [];
  r = seededRandom(3131);
  dray = 0;
  constructor() {
    let e = () => RAIL_BOX_COLORS[Math.floor(this.r() * RAIL_BOX_COLORS.length)];
    this.wagons = Array.from(
      {
        length: RAIL_LAYOUT.wagons,
      },
      () => e(),
    );
    this.stack = [0, 1].map((t) =>
      Array.from(
        {
          length: RAIL_LAYOUT.wagons,
        },
        () => (t === 0 ? (this.r() < 0.35 ? [e()] : []) : this.r() < 0.5 ? [e(), e()] : [e()]),
      ),
    );
    this.work = {
      done: 0,
      total: RAIL_LAYOUT.wagons * 2,
    };
  }
  col() {
    return RAIL_BOX_COLORS[Math.floor(this.r() * RAIL_BOX_COLORS.length)];
  }
  plan(e, t) {
    let n = () => [this.rmg.x, this.rmg.tz, this.rmg.hy];
    let r = (e, t) => Math.max(0.8, Math.abs(e[0] - t[0]) / 4.5, Math.abs(e[1] - t[1]) / 5);
    let i = n();
    let a = [e.x, e.z, 9];
    let o = [e.x, e.z, e.y];
    let s = [t.x, t.z, 9];
    let c = [t.x, t.z, t.y];
    this.segs.push(
      {
        a: i,
        b: a,
        dur: r(i, a),
        t: 0,
      },
      {
        a,
        b: o,
        dur: 0.9,
        t: 0,
        done: () => {
          this.rmg.box = e.take();
        },
      },
      {
        a: o,
        b: a,
        dur: 0.8,
        t: 0,
      },
      {
        a,
        b: s,
        dur: r(a, s),
        t: 0,
      },
      {
        a: s,
        b: c,
        dur: 0.9,
        t: 0,
        done: () => {
          let e = this.rmg.box;
          this.rmg.box = null;
          e && t.put(e);
          this.work.done++;
          this.stats.moves++;
        },
      },
      {
        a: c,
        b: s,
        dur: 0.8,
        t: 0,
      },
    );
  }
  nextMove() {
    let e = (e) => (e + 1) * 2.6 + 0.05;
    let t = this.wagons.findIndex((e) => e !== null);
    if (this.work.done < RAIL_LAYOUT.wagons && t >= 0) {
      let n = t;
      for (let e = 0; e < RAIL_LAYOUT.wagons; e++) {
        let r = [t + e, t - e].find(
          (e) => e >= 0 && e < RAIL_LAYOUT.wagons && this.stack[0][e].length < RAIL_LAYOUT.tiers,
        );
        if (r !== undefined) {
          n = r;
          break;
        }
      }
      let r = this.stack[0][n];
      this.plan(
        {
          x: wagonX(this.x, t),
          z: RAIL_LAYOUT.z,
          y: RAIL_LAYOUT.deck + 2.65,
          take: () => {
            let e = this.wagons[t];
            this.wagons[t] = null;
            return e;
          },
        },
        {
          x: wagonX(this.x, n),
          z: RAIL_LAYOUT.stackZ[0],
          y: e(r.length),
          put: (e) => r.push(e),
        },
      );
      return true;
    }
    this.work.done < RAIL_LAYOUT.wagons && (this.work.done = RAIL_LAYOUT.wagons);
    let n = this.wagons.findIndex((e) => e === null);
    if (n >= 0) {
      let t = n;
      for (let e = 0; e < RAIL_LAYOUT.wagons; e++) {
        let r = [n + e, n - e].find((e) => e >= 0 && e < RAIL_LAYOUT.wagons && this.stack[1][e].length);
        if (r !== undefined) {
          t = r;
          break;
        }
      }
      let r = this.stack[1][t];
      r.length || r.push(this.col());
      this.plan(
        {
          x: wagonX(this.x, t),
          z: RAIL_LAYOUT.stackZ[1],
          y: e(r.length - 1),
          take: () => r.pop() ?? null,
        },
        {
          x: wagonX(this.x, n),
          z: RAIL_LAYOUT.z,
          y: RAIL_LAYOUT.deck + 2.65,
          put: (e) => {
            this.wagons[n] = e;
          },
        },
      );
      return true;
    }
    return false;
  }
  drayage(e) {
    if (((this.dray += e), this.dray < 5)) return;
    this.dray = 0;
    let t = this.stack[0].map((e, t) => [e.length, t]).sort((e, t) => t[0] - e[0])[0];
    t && t[0] > 0 && this.r() < 0.7 && this.stack[0][t[1]].pop();
    let n = this.stack[1].map((e, t) => [e.length, t]).sort((e, t) => e[0] - t[0])[0];
    n && n[0] < RAIL_LAYOUT.tiers && this.r() < 0.7 && this.stack[1][n[1]].push(this.col());
  }
  step(e) {
    if (((this.elapsed += e), this.phase === "away")) {
      this.drayage(e);
      this.t -= e;
      this.t <= 0 &&
        ((this.phase = "arriving"),
        (this.x = RAIL_LAYOUT.off),
        (this.v = RAIL_LAYOUT.vmax),
        (this.wagons = Array.from(
          {
            length: RAIL_LAYOUT.wagons,
          },
          () => (this.r() < 0.9 ? this.col() : null),
        )),
        (this.work = {
          done: 0,
          total: this.wagons.filter(Boolean).length + RAIL_LAYOUT.wagons,
        }),
        this.work.total < RAIL_LAYOUT.wagons * 2 &&
          (this.work.done = RAIL_LAYOUT.wagons - this.wagons.filter(Boolean).length));
      return;
    }
    if (this.phase === "arriving") {
      this.drayage(e);
      let t = this.x - RAIL_LAYOUT.stopX;
      this.v = Math.max(0.6, Math.min(RAIL_LAYOUT.vmax, Math.sqrt(2 * RAIL_LAYOUT.accel * Math.max(0, t))));
      this.x = Math.max(RAIL_LAYOUT.stopX, this.x - this.v * e);
      this.x <= RAIL_LAYOUT.stopX + 0.01 &&
        ((this.x = RAIL_LAYOUT.stopX), (this.v = 0), (this.phase = "working"), this.stats.trains++);
      return;
    }
    if (this.phase === "working") {
      if (!this.segs.length && !this.nextMove()) {
        this.phase = "departing";
        this.v = 0;
        return;
      }
      let t = this.segs[0];
      t.t += e;
      let n = Math.min(1, t.t / t.dur);
      let r = n * n * (3 - 2 * n);
      this.rmg.x = t.a[0] + (t.b[0] - t.a[0]) * r;
      this.rmg.tz = t.a[1] + (t.b[1] - t.a[1]) * r;
      this.rmg.hy = t.a[2] + (t.b[2] - t.a[2]) * r;
      n >= 1 && (this.segs.shift(), t.done?.());
      return;
    }
    this.v = Math.min(RAIL_LAYOUT.vmax, this.v + RAIL_LAYOUT.accel * e);
    this.x += this.v * e;
    this.x >= RAIL_LAYOUT.off &&
      ((this.stats.teuOut += this.wagons.filter(Boolean).length * 2),
      (this.stats.teuIn += RAIL_LAYOUT.wagons * 2),
      (this.phase = "away"),
      (this.t = 70 + this.r() * 40),
      (this.nextAt =
        this.elapsed + this.t + (RAIL_LAYOUT.off - RAIL_LAYOUT.stopX) / (RAIL_LAYOUT.vmax * 0.7)));
  }
  get progress() {
    return this.phase === "working"
      ? Math.min(1, this.work.done / Math.max(1, this.work.total))
      : +(this.phase === "departing" || this.phase === "away");
  }
  get untilNext() {
    return this.phase === "away"
      ? Math.max(0, this.nextAt - this.elapsed)
      : this.phase === "arriving"
        ? Math.max(0, (this.x - RAIL_LAYOUT.stopX) / Math.max(1, this.v))
        : null;
  }
};
