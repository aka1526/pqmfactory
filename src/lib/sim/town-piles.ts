import { TW_STOPS } from "@/lib/sites/town-layout";
export const TW_PILE_STOPS = ["A101", "A102", "A103", "A104", "A105", "A106", "LOCK"];
export const RECYCLE_IDS = ["R1", "R2", "R3"];
export const RECYCLE_POS = {
  R1: [-460, 116],
  R2: [-512, 186],
  R3: [-423, 186],
};
export const TownPilesSim = class {
  piles: any = {};
  lockers: any = {};
  storeDrop = 4;
  recycle = {
    R1: 0.45,
    R2: 0.25,
    R3: 0.65,
  };
  stats = {
    pickedUp: 0,
    lockerOut: 0,
    sent: 0,
    collected: 0,
  };
  rnd = 20251005;
  constructor() {
    for (let e of Object.keys(TW_STOPS))
      this.piles[e] = {
        door: e === "LOCK" || e === "STORE" ? 0 : this.int(1, 5),
        guard: TW_STOPS[e].guard ? this.int(1, 5) : 0,
      };
    for (let e of TW_PILE_STOPS) this.lockers[e] = this.int(10, 20);
  }
  rand() {
    this.rnd = (this.rnd * 1103515245 + 12345) % 2147483648;
    return this.rnd / 2147483648;
  }
  int(e, t) {
    return e + Math.floor(this.rand() * (t - e + 1));
  }
  onDrop(e, t) {
    let n = this.piles[e];
    if (!n) return;
    let r = 1 + Math.floor(this.rand() * 2);
    if (e === "LOCK" || t === "locker") {
      let t = e in this.lockers ? e : "LOCK";
      this.lockers[t] = Math.min(27, this.lockers[t] + 2);
    } else
      t === "guard"
        ? (n.guard = Math.min(8, n.guard + r))
        : (t === "door" || t === "confirm") && (n.door = Math.min(8, n.door + r));
    e === "STORE" && ((this.stats.sent += this.storeDrop), (this.storeDrop = 0));
  }
  tPile = 6;
  tLocker = 4;
  tStore = 12;
  step(e) {
    if (((this.tPile -= e), (this.tLocker -= e), (this.tStore -= e), this.tPile <= 0)) {
      let e = Object.values<any>(this.piles).reduce((e, t) => e + t.door + t.guard, 0);
      this.tPile = ((14 + this.rand() * 16) * 12) / Math.max(12, e);
      let t = Object.keys(this.piles).filter((e) => this.piles[e].door + this.piles[e].guard > 0);
      if (t.length) {
        let e = this.piles[t[Math.floor(this.rand() * t.length)]];
        e.door > 0 && (e.guard === 0 || this.rand() < 0.6) ? e.door-- : e.guard--;
        this.stats.pickedUp++;
        this.addCardboard();
      }
    }
    if (this.tLocker <= 0) {
      let e = TW_PILE_STOPS.reduce((e, t) => e + this.lockers[t], 0);
      this.tLocker = ((9 + this.rand() * 12) * 40) / Math.max(20, e);
      let t = TW_PILE_STOPS.filter((e) => this.lockers[e] > 9);
      t.length &&
        (this.lockers[t[Math.floor(this.rand() * t.length)]]--, this.stats.lockerOut++, this.addCardboard());
    }
    this.tStore <= 0 && ((this.tStore = 12 + this.rand() * 14), this.storeDrop < 10 && this.storeDrop++);
  }
  addCardboard() {
    let e = RECYCLE_IDS[Math.floor(this.rand() * RECYCLE_IDS.length)];
    this.recycle[e] += 0.035;
    this.recycle[e] > 1 && ((this.recycle[e] = 0.12), this.stats.collected++);
  }
};
