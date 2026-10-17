import { tr } from "@/lib/i18n";
import { seededRandom } from "@/lib/random";
export const rngCustoms = seededRandom(8282);
export const HS_CHAPTERS = {
  "02": {
    label: tr("02류 육류", "Ch.02 Meat", "หมวด 02 เนื้อสัตว์"),
    desc: "Ch.02 meat: beef, pork, chicken, chilled or frozen",
    rate: 40,
    food: true,
  },
  "03": {
    label: tr("03류 어패류", "Ch.03 Fish & seafood", "หมวด 03 ปลาและอาหารทะเล"),
    desc: "Ch.03 fish and seafood: shrimp, fish, squid",
    rate: 20,
    food: true,
  },
  "08": {
    label: tr("08류 과실·견과", "Ch.08 Fruit & nuts", "หมวด 08 ผลไม้และถั่ว"),
    desc: "Ch.08 edible fruit and nuts: bananas, citrus, nuts",
    rate: 30,
    food: true,
  },
  "09": {
    label: tr("09류 커피·차", "Ch.09 Coffee & tea", "หมวด 09 กาแฟและชา"),
    desc: "Ch.09 coffee, tea and spices",
    rate: 2,
    food: true,
  },
  21: {
    label: tr("21류 조제식품", "Ch.21 Food preparations", "หมวด 21 อาหารปรุงแต่ง"),
    desc: "Ch.21 food preparations and dietary supplements: vitamins, protein powder",
    rate: 8,
    food: true,
  },
  24: {
    label: tr("24류 담배", "Ch.24 Tobacco", "หมวด 24 ยาสูบ"),
    desc: "Ch.24 tobacco and cigarettes",
    rate: 40,
  },
  28: {
    label: tr("28류 화학품·가스", "Ch.28 Chemicals & gases", "หมวด 28 เคมีภัณฑ์และก๊าซ"),
    desc: "Ch.28 inorganic chemicals and industrial gases: nitrogen, compressed gas",
    rate: 5.5,
  },
  30: {
    label: tr("30류 의약품", "Ch.30 Pharmaceuticals", "หมวด 30 เวชภัณฑ์"),
    desc: "Ch.30 pharmaceutical products: medicines, vaccines",
    rate: 0,
    food: true,
  },
  32: {
    label: tr("32류 페인트", "Ch.32 Paints", "หมวด 32 สี"),
    desc: "Ch.32 paints, varnishes, inks",
    rate: 6.5,
  },
  33: {
    label: tr("33류 화장품·향수", "Ch.33 Cosmetics & perfume", "หมวด 33 เครื่องสำอางและน้ำหอม"),
    desc: "Ch.33 cosmetics, perfume, skin care, lipstick",
    rate: 6.5,
  },
  34: {
    label: tr("34류 세제·생활화학", "Ch.34 Soap & detergents", "หมวด 34 สบู่และผงซักฟอก"),
    desc: "Ch.34 soap, detergents, cleaning and household sprays",
    rate: 6.5,
  },
  40: {
    label: tr("40류 고무·타이어", "Ch.40 Rubber & tires", "หมวด 40 ยางและยางรถ"),
    desc: "Ch.40 rubber products and tires",
    rate: 8,
  },
  61: {
    label: tr("61·62류 의류", "Ch.61-62 Apparel", "หมวด 61-62 เครื่องแต่งกาย"),
    desc: "Ch.61-62 clothing and apparel, knitted or woven, new or used",
    rate: 13,
  },
  64: {
    label: tr("64류 신발", "Ch.64 Footwear", "หมวด 64 รองเท้า"),
    desc: "Ch.64 footwear: shoes, sneakers, boots",
    rate: 13,
  },
  73: {
    label: tr("73류 철강 제품", "Ch.73 Iron & steel goods", "หมวด 73 ผลิตภัณฑ์เหล็กและเหล็กกล้า"),
    desc: "Ch.73 articles of iron or steel: cookware, kitchenware",
    rate: 8,
  },
  85: {
    label: tr("85류 전기·전자", "Ch.85 Electrical & electronics", "หมวด 85 เครื่องใช้ไฟฟ้าและอิเล็กทรอนิกส์"),
    desc: "Ch.85 electrical machinery and electronics: TVs, phones, lithium batteries",
    rate: 8,
  },
  87: {
    label: tr("87류 자동차 부품", "Ch.87 Vehicle parts", "หมวด 87 ชิ้นส่วนยานยนต์"),
    desc: "Ch.87 vehicles and vehicle parts: brake pads, auto parts",
    rate: 8,
  },
  94: {
    label: tr("94류 가구·조명", "Ch.94 Furniture & lighting", "หมวด 94 เฟอร์นิเจอร์และโคมไฟ"),
    desc: "Ch.94 furniture, lighting, bedding",
    rate: 8,
  },
  95: {
    label: tr("95류 완구·운동", "Ch.95 Toys & sports", "หมวด 95 ของเล่นและกีฬา"),
    desc: "Ch.95 toys, games and sports equipment",
    rate: 8,
  },
  mixed: {
    label: tr("여러 류 혼재", "Mixed chapters", "หลายหมวดปนกัน"),
    desc: "many different consumer goods mixed in one shipment, such as consolidated online-shopping parcels",
    rate: 8,
  },
  other: {
    label: tr("기타", "Other", "อื่น ๆ"),
    desc: "none of these chapters",
    rate: 8,
  },
};
export const CUSTOMS_PERIOD = 1380;
export const HS_RULES = [
  [/E-COMMERCE|직구|특송/i, "mixed"],
  [/BEEF|PORK|CHICKEN|MEAT|육류|돼지|소고기/i, "02"],
  [/SHRIMP|FISH|SQUID|새우|생선|수산/i, "03"],
  [/BANANA|FRUIT|과일|바나나/i, "08"],
  [/COFFEE|TEA|커피|차\b/i, "09"],
  [/VITAMIN|SUPPLEMENT|PROTEIN|FOODSTUFF|건강식품|식료품/i, "21"],
  [/CIGARETTE|TOBACCO|담배/i, "24"],
  [/NITROGEN|GAS CYLINDER|COMPRESSED/i, "28"],
  [/VACCINE|MEDICINE|PHARMA|의약품/i, "30"],
  [/PAINT|페인트/i, "32"],
  [/PERFUME|COSMETIC|LIPSTICK|CREAM|화장품/i, "33"],
  [/AEROSOL|DETERGENT|SOAP|HOUSEHOLD|생활용품/i, "34"],
  [/TIRE|타이어/i, "40"],
  [/CLOTHING|APPAREL|DRESS|T-SHIRT|의류/i, "61"],
  [/SNEAKER|SHOE|신발/i, "64"],
  [/COOKWARE|KITCHENWARE|STEEL|주방용품/i, "73"],
  [/LITHIUM|BATTER|TV|ELECTRON|전자제품/i, "85"],
  [/AUTO PART|MACHINE PART|BRAKE|자동차 부품|기계 부품/i, "87"],
  [/FURNITURE|CHAIR|가구/i, "94"],
  [/TOY|완구/i, "95"],
];
export function classifyHs(e, t) {
  let n = (e) => HS_RULES.find(([t]: any) => t.test(e))?.[1] ?? "other";
  return {
    chapter: n(t),
    chapterConfidence: 1,
    declaredChapter: n(e),
    declaredConfidence: 1,
    personal: +!!/E-COMMERCE|직구/i.test(t + e),
  };
}
export const CustomsSim = class {
  sim: any;
  list: any = [];
  stats = {
    declared: 0,
    mismatch: 0,
    list: 0,
    general: 0,
    duty: 0,
    vat: 0,
  };
  onDeclare: any = null;
  seen = new Set();
  poll = 0;
  constructor(e) {
    this.sim = e;
  }
  register(e) {
    let t = e.manifest;
    this.seen.add(e.id);
    let n = /\(([A-Z]{2})\)/.exec(t.shipper)?.[1] ?? "--";
    let r = /E-COMMERCE/i.test(t.description);
    let i = r ? Number(/\(([\d,]+) PCS\)/.exec(t.description)?.[1].replace(",", "") ?? 900) : 0;
    let a = {
      id: e.id,
      no: `IM-${String(Math.floor(rngCustoms() * 9e5) + 1e5)}`,
      time: this.sim.clock,
      declared: t.declared,
      description: t.description,
      shipper: t.shipper,
      origin: n,
      value: Math.round(r ? i * (24 + rngCustoms() * 60) : 18e3 + rngCustoms() * 1e5),
      parcels: i,
      status: "pending",
      ai: null,
      by: "rule",
      chapter: "other",
      declaredChapter: "other",
      personal: false,
      mismatch: false,
      clearance: "general",
      duty: 0,
      vat: 0,
      action: "",
    };
    this.list.unshift(a);
    this.list.length > 30 && this.list.pop();
    this.stats.declared++;
    this.onDeclare ? this.onDeclare(a) : this.resolve(a, null);
  }
  resolve(e, t) {
    let n = t ?? classifyHs(e.declared, e.description);
    e.ai = t;
    e.by = t ? "jev" : "rule";
    e.status = "ready";
    let r = (e) => (e in HS_CHAPTERS ? e : "other");
    e.chapter = r(n.chapter);
    e.declaredChapter = r(n.declaredChapter);
    e.personal = n.personal > 0.5;
    let i = !t || (t.chapterConfidence >= 0.6 && t.declaredConfidence >= 0.6);
    let a = e.personal && (e.declaredChapter === "mixed" || e.chapter === "mixed");
    e.mismatch = i && !a && e.chapter !== e.declaredChapter;
    let o = HS_CHAPTERS[e.chapter];
    let s = e.parcels ? e.value / e.parcels : e.value;
    e.clearance = e.personal && e.parcels > 0 && s <= 150 && !o.food && !e.mismatch ? "list" : "general";
    let c = e.value * CUSTOMS_PERIOD;
    e.duty = e.clearance === "list" ? 0 : Math.round(c * (o.rate / 100));
    e.vat = e.clearance === "list" ? 0 : Math.round((c + e.duty) * 0.1);
    e.action = e.mismatch
      ? tr(
          `세번 불일치(신고 ${HS_CHAPTERS[e.declaredChapter].label} ↔ 내용 ${o.label}) → 정밀 심사·검사 지정`,
          `HS mismatch (declared ${HS_CHAPTERS[e.declaredChapter].label} ↔ contents ${o.label}) → detailed review · inspection`,
          `HS ไม่ตรง (สำแดง ${HS_CHAPTERS[e.declaredChapter].label} ↔ สินค้าจริง ${o.label}) → ตรวจละเอียด · เปิดตรวจ`,
        )
      : e.clearance === "list"
        ? tr(
            `목록통관 · 상자 ${e.parcels.toLocaleString("ko-KR")}개를 송장 목록으로 신고`,
            `List clearance · ${e.parcels.toLocaleString("en-US")} parcels declared as a waybill list`,
            `พิธีการแบบรายการ · สำแดง ${e.parcels.toLocaleString("en-US")} พัสดุเป็นรายการใบตราส่ง`,
          )
        : tr(
            `일반 수입신고 · ${o.label} 예시 세율 ${o.rate}%`,
            `Standard import declaration · ${o.label} · sample rate ${o.rate}%`,
            `ใบขนสินค้าขาเข้าปกติ · ${o.label} · อัตราสุ่มตรวจ ${o.rate}%`,
          );
    e.mismatch && this.stats.mismatch++;
    e.clearance === "list" ? this.stats.list++ : this.stats.general++;
    this.stats.duty += e.duty;
    this.stats.vat += e.vat;
  }
  step(e) {
    if (((this.poll -= e), !(this.poll > 0))) {
      this.poll = 1;
      for (let e of this.sim.port.agvs) {
        let t = e.box;
        t?.manifest && !this.seen.has(t.id) && this.register(t);
      }
      this.seen.size > 300 && (this.seen = new Set([...this.seen].slice(-150)));
    }
  }
};
