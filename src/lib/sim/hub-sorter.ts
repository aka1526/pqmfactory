import { ADDRESS_CASES } from "@/lib/data/content";
import { tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { seededRandom } from "@/lib/random";
export const SORTER_LAYOUT = {
  cx: -8,
  cz: -26,
  half: 12,
  r: 4,
  y: 1,
  carriers: 60,
  speed: 2.4,
  feedZ: -37,
  spurZ: -31.2,
  feedX0: -27.6,
};
export const SORTER_STRAIGHT = 2 * SORTER_LAYOUT.half;
export const SORTER_ARC = Math.PI * SORTER_LAYOUT.r;
export const SORTER_LOOP_LEN = 2 * SORTER_STRAIGHT + 2 * SORTER_ARC;
export const SORTER_PITCH = SORTER_LOOP_LEN / SORTER_LAYOUT.carriers;
export const SORTER_DESTS = ["IN", "DJ", "BS", "DG", "WJ", "GJ"];
export const SORTER_DEST_NAMES = {
  IN: tr("인천", "Incheon", "อินชอน"),
  DJ: tr("대전", "Daejeon", "แทจอน"),
  BS: tr("부산", "Busan", "ปูซาน"),
  DG: tr("대구", "Daegu", "แทกู"),
  WJ: tr("원주", "Wonju", "วอนจู"),
  GJ: tr("곤지암 지역", "Gonjiam area", "โซนกนจีอัม"),
};
export const SORTER_DEST_WEIGHTS = [0.3, 0.15, 0.15, 0.12, 0.08, 0.2];
export function sorterPosAt(e) {
  e = ((e % SORTER_LOOP_LEN) + SORTER_LOOP_LEN) % SORTER_LOOP_LEN;
  let { cx: t, cz: n, half: r, r: i }: any = SORTER_LAYOUT;
  if (e < SORTER_STRAIGHT)
    return {
      x: t - r + e,
      z: n - i,
      h: 0,
    };
  if (((e -= SORTER_STRAIGHT), e < SORTER_ARC)) {
    let a = e / i;
    return {
      x: t + r + i * Math.sin(a),
      z: n - i * Math.cos(a),
      h: a,
    };
  }
  if (((e -= SORTER_ARC), e < SORTER_STRAIGHT))
    return {
      x: t + r - e,
      z: n + i,
      h: Math.PI,
    };
  e -= SORTER_STRAIGHT;
  let a = e / i;
  return {
    x: t - r - i * Math.sin(a),
    z: n + i * Math.cos(a),
    h: Math.PI + a,
  };
}
export const sorterSFromX = (e) => e - (SORTER_LAYOUT.cx - SORTER_LAYOUT.half);
export const sorterSFromXBack = (e) =>
  SORTER_STRAIGHT + SORTER_ARC + (SORTER_LAYOUT.cx + SORTER_LAYOUT.half - e);
export const CHUTE_XS = [-18, -14, -10, -6];
export const CHUTE_S_BY_DEST = {
  GJ: 3.5,
  WJ: -1,
  DG: -5.5,
  BS: -10,
  DJ: -14.5,
  IN: -19,
};
export const CHUTE_Z = SORTER_LAYOUT.cz + SORTER_LAYOUT.r + 2.6;
export const CHUTE_END_Z = CHUTE_Z + 1.25;
export const FEED_Z = SORTER_LAYOUT.cz - SORTER_LAYOUT.r - 3.4;
export const INDUCT_PT = {
  x: 2,
  z: -35.2,
};
export const INDUCT_PT2 = {
  x: 9.5,
  z: -39,
};
export const INDUCT_PATH = [
  [3.5, CHUTE_Z + 0.4],
  [10.5, CHUTE_Z + 0.4],
  [10.5, -30],
  [14.4, -30],
];
export const INDUCT_SPEED = 1.6;
export const BOX_GAP = 0.8;
export const CHUTE_PATHS = [
  ...CHUTE_XS.map((e) => [
    [SORTER_LAYOUT.feedX0, SORTER_LAYOUT.feedZ],
    [e, SORTER_LAYOUT.feedZ],
    [e, SORTER_LAYOUT.spurZ],
  ]),
  [
    [INDUCT_PT.x - 0.9, INDUCT_PT.z],
    [-1, INDUCT_PT.z],
    [-1, SORTER_LAYOUT.spurZ],
  ],
];
export function pathLen(e) {
  let t = 0;
  for (let n = 1; n < e.length; n++) t += Math.hypot(e[n][0] - e[n - 1][0], e[n][1] - e[n - 1][1]);
  return t;
}
export function pointAlongPath(e, t) {
  for (let n = 1; n < e.length; n++) {
    let [r, i]: any = e[n - 1];
    let [a, o]: any = e[n];
    let s = Math.hypot(a - r, o - i);
    if (t <= s) return [r + ((a - r) * t) / s, i + ((o - i) * t) / s];
    t -= s;
  }
  return e[e.length - 1];
}
export const CHUTE_PATH_LENS = CHUTE_PATHS.map(pathLen);
export const INDUCT_PATH_LEN = pathLen(INDUCT_PATH);
export const HubSorterSim = class {
  clock: any;
  offset = 0;
  carriers = Array.from(
    {
      length: SORTER_LAYOUT.carriers,
    },
    () => null,
  );
  parcels: any = [];
  queues = CHUTE_PATHS.map(() => []);
  cages = SORTER_DESTS.filter((e) => e !== "GJ").map((e) => ({
    dest: e,
    count: Math.floor((SORTER_DESTS.indexOf(e) * 7) % 24),
    swap: 0,
  }));
  deskQ: any = [];
  desk = {
    cur: null,
    t: 0,
    doneAt: 0,
    mode: "idle",
    act: null,
  };
  log: any = [];
  stats = {
    inducted: 0,
    sorted: 0,
    byDest: {
      IN: 0,
      DJ: 0,
      BS: 0,
      DG: 0,
      WJ: 0,
      GJ: 0,
    },
    rejects: 0,
    jev: 0,
    jevCorrect: 0,
    manual: 0,
    irregular: 0,
    hold: 0,
    recirc: 0,
    cages: 0,
  };
  rate = 0;
  onReject: any = null;
  seq = 1;
  spawnT = 0;
  rateWin: any = [];
  time = 0;
  r = seededRandom(4242);
  constructor(e) {
    this.clock = e;
    for (let e = 0; e < SORTER_LAYOUT.carriers; e += 2) {
      let t = this.make();
      t.reject ||
        ((t.known = t.dest),
        (t.scanned = true),
        (t.phase = "loop"),
        (t.carrier = e),
        (this.carriers[e] = t),
        this.parcels.push(t));
    }
  }
  make() {
    let e = this.r;
    let t = e();
    let n = 0;
    for (; n < SORTER_DEST_WEIGHTS.length - 1 && t > SORTER_DEST_WEIGHTS[n];) t -= SORTER_DEST_WEIGHTS[n++];
    let r = e() < 0.045 ? ADDRESS_CASES[Math.floor(e() * ADDRESS_CASES.length)] : null;
    let i = r && r.truth !== "unknown" ? r.truth : SORTER_DESTS[n];
    return {
      id: this.seq++,
      dest: i,
      known: null,
      scanned: false,
      reject: r,
      ai: null,
      aiStatus: "none",
      sent: false,
      phase: "feed",
      station: 0,
      d: 0,
      carrier: -1,
      x: SORTER_LAYOUT.feedX0,
      y: SORTER_LAYOUT.y + 0.3,
      z: SORTER_LAYOUT.feedZ,
      t: 0,
      from: [0, 0, 0],
      to: [0, 0, 0],
      dur: 1,
      tint: e(),
      size: 0.75 + e() * 0.5,
      spin: (e() - 0.5) * 0.5,
    };
  }
  screen(e) {
    e.reject && !e.sent && this.onReject && ((e.sent = true), (e.aiStatus = "pending"), this.onReject(e));
  }
  moveTo(e, t, n, r) {
    e.from = [e.x, e.y, e.z];
    e.to = t;
    e.t = 0;
    e.dur = n;
    e.phase = r;
  }
  step(e) {
    this.time += e;
    let t = SORTER_LAYOUT.speed * e;
    let n = this.offset;
    if (
      ((this.offset = (this.offset + t) % SORTER_LOOP_LEN),
      (this.spawnT -= e),
      this.spawnT <= 0 && this.parcels.length < 240)
    ) {
      this.spawnT = 0.55 + this.r() * 0.25;
      let e = this.make();
      let t = 0;
      for (let e = 1; e < CHUTE_XS.length; e++) this.queues[e].length < this.queues[t].length && (t = e);
      this.queues[t].length < 7 && ((e.station = t), this.queues[t].push(e), this.parcels.push(e));
    }
    this.queues.forEach((t, n) => {
      let r = CHUTE_PATH_LENS[n];
      t.forEach((t, i) => {
        t.d = Math.min(t.d + INDUCT_SPEED * e, r - i * BOX_GAP);
        let [a, o]: any = pointAlongPath(CHUTE_PATHS[n], t.d);
        t.x = a;
        t.z = o;
        t.y = SORTER_LAYOUT.y + 0.28;
      });
    });
    let r = (e, r) =>
      (((e - (n + r * SORTER_PITCH)) % SORTER_LOOP_LEN) + SORTER_LOOP_LEN) % SORTER_LOOP_LEN < t;
    let i = this.queues[CHUTE_PATHS.length - 1].length > 0;
    for (let e = 0; e < SORTER_LAYOUT.carriers; e++) {
      let a = this.carriers[e];
      if (!a) {
        for (let t = 0; t < CHUTE_PATHS.length; t++) {
          if (i && e % 3 == 0 && t < CHUTE_XS.length) continue;
          let n = t < CHUTE_XS.length ? CHUTE_XS[t] : -1;
          let o = this.queues[t][0];
          if (o && o.d >= CHUTE_PATH_LENS[t] - 0.02 && r(sorterSFromX(n), e)) {
            this.queues[t].shift();
            o.phase = "loop";
            o.carrier = e;
            this.carriers[e] = o;
            t < CHUTE_XS.length && this.stats.inducted++;
            a = o;
            break;
          }
        }
        if (!a) continue;
      }
      if (
        (!a.scanned &&
          r(sorterSFromX(-3), e) &&
          ((a.scanned = true), a.reject ? (this.stats.rejects++, this.screen(a)) : (a.known = a.dest)),
        a.scanned && !a.known && r(sorterSFromX(2), e))
      ) {
        this.carriers[e] = null;
        let r = sorterPosAt(n + e * SORTER_PITCH + t);
        a.x = r.x;
        a.z = r.z;
        this.moveTo(a, [2 + (this.r() - 0.5) * 0.5, 0.95, FEED_Z], 0.8, "chute");
        continue;
      }
      if (a.known && r(sorterSFromXBack(CHUTE_S_BY_DEST[a.known]), e)) {
        let r = this.cages.find((e) => e.dest === a.known);
        if (r && r.swap > 0) {
          this.stats.recirc++;
          continue;
        }
        this.carriers[e] = null;
        let i = sorterPosAt(n + e * SORTER_PITCH + t);
        a.x = i.x;
        a.z = i.z;
        this.moveTo(a, [CHUTE_S_BY_DEST[a.known] + (this.r() - 0.5) * 0.4, 0.62, CHUTE_Z], 0.7, "chute");
      }
    }
    for (let e = 0; e < SORTER_LAYOUT.carriers; e++) {
      let t = this.carriers[e];
      if (!t) continue;
      let n = sorterPosAt(this.offset + e * SORTER_PITCH);
      t.x = n.x;
      t.z = n.z;
      t.y = SORTER_LAYOUT.y + 0.34;
    }
    let a: any = [];
    for (let t of this.parcels) {
      if (t.phase === "chute" || t.phase === "carry") {
        t.t += e / t.dur;
        let n = Math.min(1, t.t);
        if (
          ((t.x = t.from[0] + (t.to[0] - t.from[0]) * n),
          (t.y =
            t.from[1] + (t.to[1] - t.from[1]) * n + (t.phase === "carry" ? 0.25 * Math.sin(Math.PI * n) : 0)),
          (t.z = t.from[2] + (t.to[2] - t.from[2]) * n),
          n >= 1)
        ) {
          if (t.phase === "carry") continue;
          if (!t.known) {
            t.phase = "rejectq";
            this.deskQ.push(t);
          } else if (t.known === "GJ") {
            t.phase = "out";
            t.d = 0;
            this.sorted(t.known);
          } else {
            let e = this.cages.find((e) => e.dest === t.known);
            e.count++;
            e.count >= 24 && ((e.swap = 5), this.stats.cages++);
            this.sorted(t.known);
            continue;
          }
        }
      } else if (t.phase === "out") {
        if (((t.d += e * 2.4), t.d >= INDUCT_PATH_LEN)) continue;
        let [n, r]: any = pointAlongPath(INDUCT_PATH, t.d);
        t.x = n;
        t.z = r;
        t.y = 0.95;
      }
      a.push(t);
    }
    if (
      ((this.parcels = a),
      this.deskQ.forEach((e, t) => {
        e.x = 1.4 + (t % 3) * 0.55;
        e.z = FEED_Z - 0.3 - Math.floor(t / 3) * 0.45;
        e.y = 0.95 + Math.floor(t / 6) * 0.35;
      }),
      this.cages.forEach((t) => {
        t.swap > 0 && ((t.swap -= e), t.swap <= 0 && ((t.swap = 0), (t.count = 0)));
      }),
      this.stepDesk(e),
      this.time - (this.rateWin[this.rateWin.length - 1]?.t ?? -99) > 30)
    ) {
      this.rateWin.push({
        t: this.time,
        n: this.stats.sorted,
      });
      this.rateWin.length > 8 && this.rateWin.shift();
      let e = this.rateWin[0];
      let t = this.rateWin[this.rateWin.length - 1];
      this.rate = t.t > e.t ? Math.round(((t.n - e.n) / (t.t - e.t)) * 3600 * 6) : 0;
    }
  }
  sorted(e) {
    this.stats.sorted++;
    this.stats.byDest[e]++;
  }
  stepDesk(e) {
    let t = this.desk;
    if (!t.cur) {
      let e = this.deskQ.shift();
      if (!e) {
        t.mode = "idle";
        return;
      }
      this.screen(e);
      t.cur = e;
      t.t = 0;
      t.doneAt = 0;
      t.act = null;
      t.mode = "jev";
      e.phase = "desk";
      e.x = INDUCT_PT.x;
      e.y = 1.12;
      e.z = INDUCT_PT.z + 0.35;
      return;
    }
    let n = t.cur;
    if (((t.t += e), !t.act)) {
      let e = n.aiStatus === "pending" && t.t < 6;
      if (t.t < 2 || e) return;
      this.decide(n);
      return;
    }
    t.t >= t.doneAt && (t.act(), (t.cur = null), (t.act = null));
  }
  decide(e) {
    let t = this.desk;
    let n = e.ai;
    let r = e.reject;
    let i: any = [];
    n &&
      (n.battery > 0.6 && i.push(tr("리튬·위험물 표기", "Lithium / DG label", "ฉลากลิเทียม / สินค้าอันตราย")),
      n.fragile > 0.6 && i.push(tr("취급주의 스티커", "Fragile sticker", "สติกเกอร์ระวังแตก")),
      n.perishable > 0.6 && i.push(tr("신선 우선 상차", "Load fresh first", "ขนของสดขึ้นก่อน")),
      n.liquid > 0.6 && i.push(tr("누액 방지 봉투", "Leak-proof bag", "ถุงกันรั่ว")));
    let a = (e, t, a) => {
      this.log.unshift({
        time: this.clock(),
        label: r.label,
        item: r.item,
        decision: e,
        tone: t,
        notes: i,
        ai: n,
        correct: a,
      });
      this.log.length > 12 && this.log.pop();
    };
    if (n && n.irregular > 0.7) {
      t.mode = "irregular";
      t.doneAt = t.t + 2.5;
      this.stats.irregular++;
      let i =
        n.terminal in SORTER_DEST_NAMES
          ? SORTER_DEST_NAMES[n.terminal]
          : tr("행선지 확인", "check destination", "ตรวจปลายทาง");
      a(
        tr(`이형물 라인 → ${i}`, `Irregular line → ${i}`, `ไลน์สินค้ารูปทรงพิเศษ → ${i}`),
        "amber",
        n.terminal === r.truth,
      );
      t.act = () =>
        this.moveTo(
          e,
          [INDUCT_PT2.x + (this.r() - 0.5) * 2, 0.5, INDUCT_PT2.z + (this.r() - 0.5) * 1.5],
          2.2,
          "carry",
        );
      return;
    }
    if (n && n.terminal !== "unknown" && n.terminalConfidence >= 0.6 && n.terminal in SORTER_DEST_NAMES) {
      let o = n.terminal;
      n.incomplete > 0.6 &&
        i.push(
          tr(
            "호수 확인 → 배송 기사 통화",
            "Unit no. check → call delivery driver",
            "ตรวจเลขห้อง → โทรหาคนขับส่งของ",
          ),
        );
      t.mode = "ok";
      t.doneAt = t.t + 1.2;
      this.stats.jev++;
      o === r.truth && this.stats.jevCorrect++;
      a(
        tr(
          `재투입 → ${SORTER_DEST_NAMES[o]} 슈트`,
          `Re-induct → ${SORTER_DEST_NAMES[o]} chute`,
          `ป้อนเข้าใหม่ → ชูต${SORTER_DEST_NAMES[o]}`,
        ),
        "blue",
        o === r.truth,
      );
      t.act = () => this.reinduct(e, o);
      return;
    }
    if (((t.mode = "manual"), (t.doneAt = t.t + 9), r.truth === "unknown")) {
      this.stats.hold++;
      a(
        tr(
          "주소 불명 → 고객 확인 보류",
          "Unknown address → hold for customer check",
          "ที่อยู่ไม่ทราบ → กักไว้รอลูกค้ายืนยัน",
        ),
        "red",
        n ? n.terminal === "unknown" : null,
      );
      t.act = () => this.moveTo(e, [INDUCT_PT.x + 1.6, 0.6, INDUCT_PT.z - 0.6], 1.2, "carry");
      return;
    }
    this.stats.manual++;
    let o = n
      ? tr(
          ` (Jev 신뢰도 ${Math.round(n.terminalConfidence * 100)}%)`,
          ` (Jev confidence ${Math.round(n.terminalConfidence * 100)}%)`,
          ` (ความมั่นใจของ Jev ${Math.round(n.terminalConfidence * 100)}%)`,
        )
      : e.sent
        ? tr(" (판독 지연)", " (reading delayed)", " (อ่านล่าช้า)")
        : JEV.on
          ? tr(" (AI 연결 전)", " (AI not connected yet)", " (ยังไม่ได้เชื่อมต่อ AI)")
          : tr(" (Jev 꺼짐)", " (Jev off)", " (Jev ปิด)");
    a(
      tr(
        `수작업 입력 → ${SORTER_DEST_NAMES[r.truth]}${o}`,
        `Manual entry → ${SORTER_DEST_NAMES[r.truth]}${o}`,
        `ป้อนด้วยมือ → ${SORTER_DEST_NAMES[r.truth]}${o}`,
      ),
      "gray",
      null,
    );
    t.act = () => this.reinduct(e, r.truth);
  }
  reinduct(e, t) {
    e.known = t;
    e.phase = "feed";
    e.station = CHUTE_PATHS.length - 1;
    e.d = 0;
    this.queues[e.station].push(e);
  }
};
