import { tr } from "@/lib/i18n";
export const SOLAR_SITES = {
  GJ: {
    kwp: 820,
    name: tr("곤지암 보관동 지붕", "Gonjiam storage roof", "หลังคาอาคารจัดเก็บกนจีอัม"),
  },
  IC: {
    kwp: 640,
    name: tr("이천 콜드체인동 지붕", "Icheon cold chain roof", "หลังคาอาคารโคลด์เชนอีชอน"),
  },
  DJ: {
    kwp: 1100,
    name: tr("대전 창고 지붕", "Daejeon warehouse roof", "หลังคาคลังสินค้าแทจอน"),
  },
  AP: {
    kwp: 1500,
    name: tr(
      "인천공항 화물터미널 지붕",
      "Incheon Airport Cargo Terminal roof",
      "หลังคาอาคารคลังสินค้าสนามบินอินชอน",
    ),
  },
};
export const GRID_EF = 0.456;
export const SUN_HOURS = {
  spring: [6.2, 19],
  summer: [5.4, 19.8],
  autumn: [6.6, 18.1],
  winter: [7.6, 17.4],
};
export const WEATHER_YIELD = {
  clear: 1,
  rain: 0.22,
  snow: 0.12,
};
export function solarYield(e, t) {
  let [n, r]: any = SUN_HOURS[t];
  return e <= n || e >= r ? 0 : 0.8 * Math.sin((Math.PI * (e - n)) / (r - n)) ** 1.4;
}
export const SolarSim = class {
  sim: any;
  season = "autumn";
  weather = "clear";
  kwh: any = {};
  byHour = Array(24).fill(0);
  envHour: any = null;
  last = -1;
  constructor(e) {
    this.sim = e;
  }
  kwAt(e) {
    let t = solarYield(e, this.season) * WEATHER_YIELD[this.weather];
    let n: any = {};
    for (let [e, r] of Object.entries(SOLAR_SITES)) n[e] = r.kwp * t;
    return n;
  }
  get kw() {
    return this.kwAt(this.hour);
  }
  get totalKw() {
    return Object.values<number>(this.kw).reduce((e, t) => e + t, 0);
  }
  get totalKwh() {
    return Object.values<number>(this.kwh).reduce((e, t) => e + t, 0);
  }
  get offsetKg() {
    return this.totalKwh * GRID_EF;
  }
  get hour() {
    return this.envHour === null ? (((this.sim.clock / 3600) % 24) + 24) % 24 : this.envHour;
  }
  backfill(e) {
    this.kwh = {};
    this.byHour.fill(0);
    for (let t = 0; t < e; t += 0.1) {
      let e = this.kwAt(t);
      for (let [n, r] of Object.entries<number>(e)) {
        this.kwh[n] = (this.kwh[n] ?? 0) + r * 0.1;
        this.byHour[Math.floor(t)] += r * 0.1;
      }
    }
  }
  step() {
    let e = this.hour;
    if (this.last < 0 || e < this.last || e - this.last > 0.25) {
      this.backfill(e);
      this.last = e;
      return;
    }
    let t = e - this.last;
    if (t <= 0) return;
    let n = this.kwAt(e);
    for (let [r, i] of Object.entries<number>(n)) {
      this.kwh[r] = (this.kwh[r] ?? 0) + i * t;
      this.byHour[Math.floor(e)] += i * t;
    }
    this.last = e;
  }
};
