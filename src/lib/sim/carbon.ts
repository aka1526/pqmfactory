import { tr } from "@/lib/i18n";
export const FUEL_RATES = {
  van: [0.2, 0.24],
  wing: [0.45, 0.6],
  box: [0.55, 0.75],
  reefer: [0.5, 0.78],
  trailer: [0.75, 1.05],
};
export const VEHICLE_NAMES = {
  van: tr("1톤 택배차", "1-ton delivery van", "รถส่งของ 1 ตัน"),
  wing: tr("5톤 윙바디", "5-ton wing-body truck", "รถวิงบอดี้ 5 ตัน"),
  box: tr("11톤 탑차", "11-ton box truck", "รถตู้ทึบ 11 ตัน"),
  reefer: tr("냉동탑차", "Reefer truck", "รถห้องเย็น"),
  trailer: tr("컨테이너 트레일러", "Container trailer", "เทรลเลอร์ตู้คอนเทนเนอร์"),
};
export const EF_ROAD = 0.012;
export const EF_SEA = 0.6;
export const EF_AIR = 0.022;
export const LEG_KM = {
  "IC>GJ": 25,
  "GJ>IC": 25,
  "GJ>IN": 75,
  "IN>GJ": 75,
  "IN>TW": 18,
  "GJ>GJ": 30,
  "GJ>AP": 95,
  "AP>GJ": 95,
  "BS>GJ": 380,
  "GJ>BS": 380,
  "IC>OFF": 60,
  "OFF>IC": 60,
  "GJ>DJ": 110,
  "DJ>GJ": 110,
  "DJ>DJ": 150,
  "DJ>OFF": 150,
};
export const airKmFor = (e) =>
  /로스앤젤레스|Los Angeles/.test(e) ? 9600 : /프랑크푸르트|Frankfurt/.test(e) ? 8600 : 5e3;
export function carbonBaseline() {
  let e = 0.002;
  let t = (e, t, n, r = true) => ((FUEL_RATES[e][1] + (r ? FUEL_RATES[e][0] : 0)) * t) / n;
  return {
    land: [
      [
        tr("윙바디 이천 → 곤지암 25km", "Wing-body Icheon → Gonjiam 25km", "วิงบอดี้ อีชอน → กนจีอัม 25 กม."),
        t("wing", 25, 480),
      ],
      [
        tr("11톤 곤지암 → 인천 75km", "11-ton Gonjiam → Incheon 75km", "11 ตัน กนจีอัม → อินชอน 75 กม."),
        t("box", 75, 1200),
      ],
      [
        tr("1톤 누리마을 배송 18km", "1-ton Nuri Village delivery 18km", "1 ตัน จัดส่งหมู่บ้านนูรี 18 กม."),
        t("van", 18, 180, false),
      ],
    ],
    sea: [
      [
        tr(
          "컨테이너선 상하이 → 부산 870km",
          "Container ship Shanghai → Busan 870km",
          "เรือคอนเทนเนอร์ เซี่ยงไฮ้ → ปูซาน 870 กม.",
        ),
        e * 870 * EF_ROAD * 1.4,
      ],
      [
        tr(
          "트레일러 부산 → 곤지암 380km",
          "Trailer Busan → Gonjiam 380km",
          "เทรลเลอร์ ปูซาน → กนจีอัม 380 กม.",
        ),
        t("trailer", 380, 2e3),
      ],
      [
        tr("11톤 곤지암 → 인천 75km", "11-ton Gonjiam → Incheon 75km", "11 ตัน กนจีอัม → อินชอน 75 กม."),
        t("box", 75, 1200),
      ],
      [
        tr("1톤 누리마을 배송 18km", "1-ton Nuri Village delivery 18km", "1 ตัน จัดส่งหมู่บ้านนูรี 18 กม."),
        t("van", 18, 180, false),
      ],
    ],
    air: [
      [
        tr(
          "항공 트럭 곤지암 → 인천공항 95km",
          "Air cargo truck Gonjiam → Incheon Airport 95km",
          "รถคาร์โกทางอากาศ กนจีอัม → สนามบินอินชอน 95 กม.",
        ),
        t("box", 95, 600),
      ],
      [
        tr(
          "화물기 인천 → 도쿄 1,160km",
          "Freighter Incheon → Tokyo 1,160km",
          "เครื่องบินขนส่ง อินชอน → โตเกียว 1,160 กม.",
        ),
        e * 1160 * EF_SEA,
      ],
    ],
    airLA: [
      [
        tr(
          "항공 트럭 곤지암 → 인천공항 95km",
          "Air cargo truck Gonjiam → Incheon Airport 95km",
          "รถคาร์โกทางอากาศ กนจีอัม → สนามบินอินชอน 95 กม.",
        ),
        t("box", 95, 600),
      ],
      [
        tr(
          "화물기 인천 → LA 9,600km",
          "Freighter Incheon → LA 9,600km",
          "เครื่องบินขนส่ง อินชอน → LA 9,600 กม.",
        ),
        e * 9600 * EF_SEA,
      ],
    ],
    seaLA: [
      [
        tr(
          "트레일러 곤지암 → 부산 380km",
          "Trailer Gonjiam → Busan 380km",
          "เทรลเลอร์ กนจีอัม → ปูซาน 380 กม.",
        ),
        t("trailer", 380, 2e3),
      ],
      [
        tr(
          "컨테이너선 부산 → LA 9,700km",
          "Container ship Busan → LA 9,700km",
          "เรือคอนเทนเนอร์ ปูซาน → LA 9,700 กม.",
        ),
        e * 9700 * EF_ROAD * 1.4,
      ],
    ],
    inlandRoad: [
      [
        tr(
          "트레일러 부산 → 곤지암 380km",
          "Trailer Busan → Gonjiam 380km",
          "เทรลเลอร์ ปูซาน → กนจีอัม 380 กม.",
        ),
        t("trailer", 380, 2e3),
      ],
    ],
    inlandRail: [
      [
        tr(
          "철송 부산신항 → 내륙 기지 360km",
          "Rail Busan New Port → inland depot 360km",
          "ราง ท่าเรือใหม่ปูซาน → คลังในแผ่นดิน 360 กม.",
        ),
        e * 360 * EF_AIR * 1.3 * 1.4,
      ],
      [
        tr(
          "트레일러 내륙 기지 → 곤지암 25km",
          "Trailer inland depot → Gonjiam 25km",
          "เทรลเลอร์ คลังในแผ่นดิน → กนจีอัม 25 กม.",
        ),
        t("trailer", 25, 2e3),
      ],
    ],
  };
}
export const CarbonSim = class {
  sim: any;
  totals = {
    road: 0,
    sea: 0,
    air: 0,
  };
  byKind: any = {};
  byVehicle: any = {};
  log: any = [];
  dest = new Map();
  departed = -1;
  tons = 0;
  discharged = -1;
  constructor(e) {
    this.sim = e;
  }
  add(e) {
    this.totals[e.mode] += e.kg;
    this.log.unshift(e);
    this.log.length > 40 && this.log.pop();
  }
  step() {
    for (let e of this.sim.vehicles) {
      let t = this.dest.get(e.id);
      let n = e.dest;
      if ((this.dest.set(e.id, n), t === undefined || !n || n === t)) continue;
      let r = `${e.site}>${n}`;
      let i = LEG_KM[r];
      if (!i) continue;
      let a =
        e.kind === "van"
          ? true
          : e.kind === "wing"
            ? r === "IC>GJ"
            : e.kind === "box"
              ? r !== "IN>GJ"
              : e.kind === "reefer"
                ? r === "IC>OFF"
                : e.kind !== "trailer" || !!e.container;
      let o = i * (FUEL_RATES[e.kind] ?? FUEL_RATES.box)[+!!a];
      let s = (this.byKind[e.kind] ??= {
        trips: 0,
        kg: 0,
        km: 0,
      });
      s.trips++;
      s.kg += o;
      s.km += i;
      let c = (this.byVehicle[e.id] ??= {
        km: 0,
        kg: 0,
        trips: 0,
      });
      c.km += i;
      c.kg += o;
      c.trips++;
      this.add({
        time: this.sim.clock,
        mode: "road",
        label: `${e.id} ${VEHICLE_NAMES[e.kind] ?? e.kind} ${r.replace(">", "→")}${a ? "" : tr(" (빈 차)", " (empty)", " (เปล่า)")}`,
        km: i,
        kg: o,
      });
    }
    let e = this.sim.port.stats;
    for (this.discharged < 0 && (this.discharged = e.discharged); this.discharged < e.discharged;) {
      this.discharged++;
      let e = 15660 * EF_ROAD;
      this.add({
        time: this.sim.clock,
        mode: "sea",
        label: tr(
          "수입 컨테이너 상하이 → 부산(18t)",
          "Import container Shanghai → Busan (18t)",
          "ตู้นำเข้า เซี่ยงไฮ้ → ปูซาน (18 ตัน)",
        ),
        km: 870,
        kg: e,
      });
    }
    let t = this.sim.airport.stats;
    if (
      (this.departed < 0 && ((this.departed = t.departed), (this.tons = t.tons)), t.departed > this.departed)
    ) {
      let e = Math.max(0, t.tons - this.tons) / (t.departed - this.departed);
      for (let n of this.sim.airport.aircraft
        .filter((e) => e.phase === "climb")
        .slice(0, t.departed - this.departed)) {
        let t = airKmFor(n.route);
        this.add({
          time: this.sim.clock,
          mode: "air",
          label: `${n.flight} ${n.route}(${e.toFixed(0)}t)`,
          km: t,
          kg: e * t * EF_SEA,
        });
      }
      this.departed = t.departed;
      this.tons = t.tons;
    }
  }
};
