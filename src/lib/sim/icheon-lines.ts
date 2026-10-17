import { IC_LAYOUT } from "@/lib/sites/icheon-layout";
export const IC_LINES_LAYOUT = {
  inX: 394.5,
  inZ0: -23.4,
  z: -19.6,
  x0: 393.6,
  x1: 476,
  y: 0.95,
  chuteZ1: -17,
  chuteY1: 0.62,
  speed: 2.2,
  chuteSpeed: 1.5,
  PER: 8,
  QMAX: 5,
  QSTEP: 0.5,
  headZ: -15.8,
};
export const IcheonLinesSim = class {
  boxes: any = [];
  total = 12840;
  perLine = [0, 0, 0];
  build = IC_LAYOUT.lines.map(() => IC_LINES_LAYOUT.PER);
  headClear = IC_LAYOUT.lines.map(() => true);
  rush = false;
  seq = 0;
  gap = 0;
  rnd = 12345;
  rand() {
    this.rnd = (this.rnd * 9301 + 49297) % 233280;
    return this.rnd / 233280;
  }
  get onBelt() {
    return this.boxes.length;
  }
  stackOf(e) {
    return this.headClear[e] ? Math.min(this.build[e], IC_LINES_LAYOUT.PER) : 0;
  }
  queueOf(e) {
    return Math.min(IC_LINES_LAYOUT.QMAX, this.build[e] - this.stackOf(e));
  }
  ready(e) {
    return this.headClear[e] && this.build[e] >= IC_LINES_LAYOUT.PER;
  }
  take(e) {
    this.build[e] -= IC_LINES_LAYOUT.PER;
    this.headClear[e] = false;
  }
  cap(e) {
    return (this.headClear[e] ? IC_LINES_LAYOUT.PER : 0) + IC_LINES_LAYOUT.QMAX;
  }
  route(e, t) {
    let n = -1;
    let r = 1 / 0;
    IC_LAYOUT.lines.forEach((i, a) => {
      if (this.cap(a) - this.build[a] - t[a] <= 0) return;
      let o = this.build[a] + t[a] + e.pallets[a] * IC_LINES_LAYOUT.PER;
      o < r && ((r = o), (n = a));
    });
    return n;
  }
  step(e, t) {
    this.headClear = t.headClear;
    this.rush = t.deficit > 0;
    let n = IC_LAYOUT.lines.map(() => 0);
    for (let e of this.boxes) n[e.line]++;
    this.gap -= e;
    let r = this.boxes[this.boxes.length - 1];
    let i = !r || r.stage !== 0 || r.z - IC_LINES_LAYOUT.inZ0 > 1.1;
    if (this.gap <= 0 && i && this.boxes.length < 60) {
      let e = this.route(t, n);
      e < 0
        ? (this.gap = 0.3)
        : ((this.gap = this.rush
            ? 0.55 + this.rand() * 0.1
            : t.busy > 0
              ? 1.4 / Math.min(4, t.busy) + this.rand() * 0.3
              : 1.9),
          this.boxes.push({
            id: ++this.seq,
            x: IC_LINES_LAYOUT.inX,
            y: IC_LINES_LAYOUT.y,
            z: IC_LINES_LAYOUT.inZ0,
            line: e,
            stage: 0,
            tint: Math.floor(this.rand() * 4),
            push: 0,
          }),
          n[e]++);
    }
    for (let t of this.boxes)
      if (t.stage === 0) {
        t.z += IC_LINES_LAYOUT.speed * e;
        t.z >= IC_LINES_LAYOUT.z &&
          ((t.x += t.z - IC_LINES_LAYOUT.z), (t.z = IC_LINES_LAYOUT.z), (t.stage = 1));
      } else if (t.stage === 1) {
        let n = IC_LAYOUT.lines[t.line];
        t.x += IC_LINES_LAYOUT.speed * e;
        t.x >= n - 0.7 && (t.push = Math.min(1, (t.x - (n - 0.7)) / 0.7));
        t.x >= n && ((t.x = n), (t.stage = 2), (t.z += 0.6));
      } else {
        t.z += IC_LINES_LAYOUT.chuteSpeed * e;
        let n = (t.z - IC_LINES_LAYOUT.z) / (IC_LINES_LAYOUT.chuteZ1 - IC_LINES_LAYOUT.z);
        t.y = IC_LINES_LAYOUT.y + (IC_LINES_LAYOUT.chuteY1 - IC_LINES_LAYOUT.y) * Math.min(1, n);
        t.push = Math.max(0, 1 - n);
      }
    let a = this.boxes.length;
    this.boxes = this.boxes.filter((e) => {
      if (e.stage !== 2) return true;
      let t = IC_LINES_LAYOUT.chuteZ1 - 0.25 - this.queueOf(e.line) * IC_LINES_LAYOUT.QSTEP;
      return e.z < t || (this.build[e.line]++, this.perLine[e.line]++, false);
    });
    this.total += a - this.boxes.length;
  }
};
