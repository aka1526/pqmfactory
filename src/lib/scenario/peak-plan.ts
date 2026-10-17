import { tr } from "@/lib/i18n";
export const BOXES_PER_HOUR = tr("상자/시", "boxes/h", "กล่อง/ชม.");
export const CAPACITY_NODES = [
  {
    id: "ic",
    label: tr("이천 FC 피킹·출고", "Icheon FC picking · outbound", "อีชอน FC หยิบ · ขาออก"),
    unit: BOXES_PER_HOUR,
    base: 2600,
    cap: 3600,
    per: 420,
    perLabel: tr("피킹 조", "picking crew", "ทีมหยิบสินค้า"),
  },
  {
    id: "lh1",
    label: tr("간선 이천 → 곤지암", "Linehaul Icheon → Gonjiam", "สายหลัก อีชอน → กนจีอัม"),
    unit: BOXES_PER_HOUR,
    base: 2600,
    cap: 3400,
    per: 560,
    perLabel: tr("윙바디", "wing-body truck", "รถวิงบอดี้"),
  },
  {
    id: "hub",
    label: tr("곤지암 허브 분류", "Gonjiam hub sorting", "คัดแยกที่ฮับกนจีอัม"),
    unit: BOXES_PER_HOUR,
    base: 21e3,
    cap: 3e4,
    per: 3e3,
    perLabel: tr("야간 조", "night crew", "ทีมกะกลางคืน"),
  },
  {
    id: "lh2",
    label: tr("간선 곤지암 → 서브", "Linehaul Gonjiam → sub-terminal", "สายหลัก กนจีอัม → ซับเทอร์มินัล"),
    unit: BOXES_PER_HOUR,
    base: 6300,
    cap: 8e3,
    per: 800,
    perLabel: tr("11톤 탑차", "11-ton box truck", "รถตู้ทึบ 11 ตัน"),
  },
  {
    id: "sub",
    label: tr("서브터미널 분류", "Sub-terminal sorting", "คัดแยกที่ซับเทอร์มินัล"),
    unit: BOXES_PER_HOUR,
    base: 6300,
    cap: 7800,
    per: 900,
    perLabel: tr("분류 조", "sorting crew", "ทีมคัดแยก"),
  },
  {
    id: "lm",
    label: tr("라스트마일 배송", "Last-mile delivery", "จัดส่งลาสต์ไมล์"),
    unit: BOXES_PER_HOUR,
    base: 6300,
    cap: 7600,
    per: 150,
    perLabel: tr("1톤 용차", "hired 1-ton van", "รถ 1 ตันจ้างเหมา"),
  },
  {
    id: "cold",
    label: tr("콜드체인·새벽배송", "Cold chain · dawn delivery", "โคลด์เชน · ส่งเช้ามืด"),
    unit: tr("주문/시", "orders/h", "ออเดอร์/ชม."),
    base: 900,
    cap: 1300,
    per: 210,
    perLabel: tr("냉동탑차", "reefer truck", "รถห้องเย็น"),
  },
  {
    id: "port",
    label: tr("부산신항 수입 반출", "Busan New Port import release", "ปล่อยสินค้านำเข้าท่าเรือใหม่ปูซาน"),
    unit: tr("TEU/시", "TEU/h", "TEU/ชม."),
    base: 14,
    cap: 20,
    per: 2,
    perLabel: tr("트레일러", "trailer", "เทรลเลอร์"),
  },
  {
    id: "air",
    label: tr("인천공항 항공 수출", "Incheon Airport air export", "ส่งออกทางอากาศสนามบินอินชอน"),
    unit: tr("ULD/시", "ULD/h", "ULD/ชม."),
    base: 9,
    cap: 14,
    per: 2,
    perLabel: tr("빌드업 조", "build-up crew", "ทีมจัดเรียง ULD"),
  },
];
export const PEAK_EVENTS = [
  {
    key: "normal",
    label: tr("평상시", "Normal", "ปกติ"),
    desc: tr("평일 기준", "Weekday baseline", "ค่าฐานวันธรรมดา"),
    load: {},
    cap: {},
  },
  {
    key: "chuseok",
    label: tr("추석 D-7", "Chuseok D-7", "ชูซ็อก D-7"),
    desc: tr(
      "선물세트·신선식품이 몰리는 추석 전 주",
      "The week before Chuseok, when gift sets and fresh food pile up",
      "สัปดาห์ก่อนชูซ็อก ช่วงที่ชุดของขวัญและอาหารสดทะลัก",
    ),
    load: {
      ic: 1.9,
      lh1: 1.9,
      hub: 1.8,
      lh2: 1.8,
      sub: 1.8,
      lm: 1.8,
      cold: 2.4,
      port: 1.1,
      air: 1,
    },
    cap: {},
  },
  {
    key: "seollal",
    label: tr("설 D-5", "Seollal D-5", "ซอลลัล D-5"),
    desc: tr(
      "설 선물·제수용품 주문 폭증",
      "Seollal gift and ancestral-rite food orders spike",
      "ออเดอร์ของขวัญซอลลัลและอาหารไหว้บรรพบุรุษพุ่งสูง",
    ),
    load: {
      ic: 1.7,
      lh1: 1.7,
      hub: 1.7,
      lh2: 1.7,
      sub: 1.7,
      lm: 1.7,
      cold: 2.2,
      port: 1,
      air: 1,
    },
    cap: {},
  },
  {
    key: "black_friday",
    label: tr("해외 직구 대란", "Cross-border shopping rush", "ช่วงช้อปข้ามแดนคึกคัก"),
    desc: tr(
      "블랙프라이데이·광군제 직구 물량",
      "Black Friday · Singles' Day direct-purchase volume",
      "แบล็กฟรายเดย์ · ปริมาณสั่งตรงวันคนโสด",
    ),
    load: {
      ic: 1.1,
      lh1: 1.1,
      hub: 1.45,
      lh2: 1.35,
      sub: 1.35,
      lm: 1.35,
      cold: 1,
      port: 2.6,
      air: 1.4,
    },
    cap: {},
  },
  {
    key: "monsoon",
    label: tr("장마·태풍", "Monsoon · typhoon", "มรสุม · ไต้ฝุ่น"),
    desc: tr(
      "폭우로 간선 감속, 강풍으로 크레인 작업 중지",
      "Heavy rain slows linehaul, strong wind halts crane work",
      "ฝนหนักทำให้สายหลักช้าลง ลมแรงทำให้งานเครนหยุด",
    ),
    load: {
      lm: 1.05,
    },
    cap: {
      lh1: 0.75,
      lh2: 0.75,
      lm: 0.8,
      port: 0.5,
      air: 0.85,
    },
  },
];
export const PEAK_LEVERS = [
  {
    key: "staff",
    label: tr("임시 인력 투입", "Temp staff", "พนักงานชั่วคราว"),
    desc: tr(
      "FC 피킹·서브 분류 인력 +30%",
      "FC picking · sub-terminal sorting staff +30%",
      "พนักงานหยิบ FC · คัดแยกซับเทอร์มินัล +30%",
    ),
    cap: {
      ic: 1.3,
      sub: 1.25,
    },
  },
  {
    key: "trucks",
    label: tr("간선 증차", "More linehaul trucks", "เพิ่มรถสายหลัก"),
    desc: tr(
      "윙바디·11톤 탑차 +40%",
      "Wing-body · 11-ton box trucks +40%",
      "วิงบอดี้ · รถตู้ทึบ 11 ตัน +40%",
    ),
    cap: {
      lh1: 1.4,
      lh2: 1.4,
      port: 1.3,
    },
  },
  {
    key: "night",
    label: tr("야간 연장 운영", "Extended night shift", "ขยายกะกลางคืน"),
    desc: tr(
      "허브·서브 분류를 6시간 연장",
      "Hub and sub-terminal sorting run 6 h longer",
      "ฮับและซับเทอร์มินัลคัดแยกนานขึ้น 6 ชม.",
    ),
    cap: {
      hub: 1.35,
      sub: 1.2,
      air: 1.3,
    },
  },
  {
    key: "vans",
    label: tr("1톤 용차 투입", "Hired 1-ton vans", "จ้างรถ 1 ตัน"),
    desc: tr("외부 배송차 +35%", "Outside delivery vans +35%", "รถส่งของภายนอก +35%"),
    cap: {
      lm: 1.35,
    },
  },
  {
    key: "reefer",
    label: tr("냉동탑차 임차", "Leased reefer trucks", "เช่ารถห้องเย็น"),
    desc: tr("콜드체인 운행 +60%", "Cold-chain runs +60%", "เที่ยวโคลด์เชน +60%"),
    cap: {
      cold: 1.6,
    },
  },
];
export function evalPeakPlan(e, t, n) {
  let r = PEAK_LEVERS.filter((e) => n.includes(e.key));
  let i = CAPACITY_NODES.map((n) => {
    let i = n.base * (e[n.id] ?? 1);
    let a = n.cap * (t[n.id] ?? 1);
    let o = a * r.reduce((e, t) => e * (t.cap[n.id] ?? 1), 1);
    let s = Math.max(0, i - a) * 10;
    let c = Math.max(0, i - o) * 10;
    let l = (e) => Math.max(1e-6, e - n.base);
    return {
      stage: n,
      load: i,
      cap: a,
      capAfter: o,
      util: i / a,
      utilAfter: i / o,
      backlog: s,
      backlogAfter: c,
      clearH: s / l(a),
      clearHAfter: c / l(o),
      need: Math.max(0, Math.ceil((i - a) / n.per)),
    };
  });
  let a = i.reduce((e, t) => (t.util > e.util ? t : e));
  let o = i.reduce((e, t) => (t.utilAfter > e.utilAfter ? t : e));
  let s = i.filter((e) => ["ic", "lh1", "hub", "lh2", "sub", "lm"].includes(e.stage.id));
  return {
    rows: i,
    worst: a,
    worstAfter: o,
    sameDay: Math.min(1, ...s.map((e) => e.cap / e.load)),
    sameDayAfter: Math.min(1, ...s.map((e) => e.capAfter / e.load)),
    recommend: PEAK_LEVERS.filter((e) => i.some((t) => t.util > 1 && (e.cap[t.stage.id] ?? 1) > 1)).map(
      (e) => e.key,
    ),
  };
}
export function peakDemand(e) {
  let t = PEAK_EVENTS.find((t) => t.key === e.event);
  let n = [1, 1.3, 1.8, 2.3];
  let r = Math.max(0, Math.min(3, e.scale));
  let i = n[Math.floor(r)] + (n[Math.min(3, Math.floor(r) + 1)] - n[Math.floor(r)]) * (r - Math.floor(r));
  let a: any = {};
  for (let e of CAPACITY_NODES) {
    let n = t?.load[e.id];
    a[e.id] = n ? 1 + (n - 1) * ((i - 1) / 0.8 || 0) : e.id === "port" || e.id === "air" ? 1 : i;
  }
  e.cold > 0.6 && (a.cold = Math.max(a.cold ?? 1, i * 1.3));
  e.imports > 0.6 && ((a.port = Math.max(a.port ?? 1, i * 1.3)), (a.hub = Math.max(a.hub ?? 1, i)));
  let o = {
    ...(t?.cap ?? {}),
  };
  e.weather > 0.6 && Object.assign(o, PEAK_EVENTS.find((e) => e.key === "monsoon").cap);
  let s = r < 0.5 && e.weather <= 0.6;
  let c = [
    s
      ? tr("평상시 수준", "Normal level", "ระดับปกติ")
      : `${t?.label ?? (e.event === "promo" ? tr("온라인 대형 할인", "Big online sale", "เซลออนไลน์ครั้งใหญ่") : tr("행사 없음", "No event", "ไม่มีอีเวนต์"))}`,
    tr(`물량 약 ×${i.toFixed(1)}`, `Volume ≈ ×${i.toFixed(1)}`, `ปริมาณ ≈ ×${i.toFixed(1)}`),
    ...(e.cold > 0.6 ? [tr("냉장·냉동 증가", "More chilled/frozen", "แช่เย็น/แช่แข็งเพิ่ม")] : []),
    ...(e.imports > 0.6
      ? [tr("수입·직구 증가", "More imports/direct purchases", "นำเข้า/สั่งตรงเพิ่ม")]
      : []),
    ...(e.weather > 0.6 ? [tr("악천후 감속", "Bad-weather slowdown", "ช้าลงจากสภาพอากาศ")] : []),
  ];
  return {
    label: s
      ? tr("평상시 수준", "Normal level", "ระดับปกติ")
      : (t?.label ?? tr("공지 기반", "From notice", "จากประกาศ")),
    load: a,
    cap: o,
    summary: c,
  };
}
export function parsePeakText(e) {
  let t = e.replace(/\s+/g, "");
  let n = e.toLowerCase().replace(/[‘’]/g, "'");
  let r = (e, r) => e.test(t) || r.test(n);
  let i = r(/추석|한가위/, /chuseok|hangawi|korean thanksgiving/)
    ? "chuseok"
    : r(/설날|설연휴|설명절/, /seollal|lunar new year/)
      ? "seollal"
      : r(/블랙프라이데이|광군제|직구/, /black friday|singles'? day|direct[- ]purchas/)
        ? "black_friday"
        : r(/장마|태풍|폭우/, /monsoon|typhoon|heavy rain/)
          ? "monsoon"
          : r(/할인|세일|프로모션/, /discount|\bsales?\b|promotion/)
            ? "promo"
            : "none";
  let a = /(\d+(?:\.\d+)?)배/.exec(t) ?? /(\d+(?:\.\d+)?)\s*(?:x|×|times)(?![a-z])/.exec(n);
  let o = a
    ? Number(a[1])
    : r(/두배|2배/, /\b(twice|double|doubled|doubling)\b/)
      ? 2
      : i === "none"
        ? 1
        : 1.5;
  return {
    event: i,
    eventConfidence: 1,
    scale: o >= 2.2 ? 3 : o >= 1.7 ? 2 : +(o >= 1.2),
    cold: +!!r(/냉장|냉동|신선|정육|과일/, /chilled|refrigerat|frozen|fresh|meat|fruit/),
    imports: +!!r(/수입|직구|해외/, /\bimports?\b|direct[- ]purchas|overseas|cross-border/),
    weather: +!!r(
      /장마|태풍|폭우|강풍|폭설/,
      /monsoon|typhoon|heavy rain|strong wind|gale|heavy snow|snowstorm/,
    ),
  };
}
