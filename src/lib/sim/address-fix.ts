import { pick, tr } from "@/lib/i18n";
import { seededRandom } from "@/lib/random";
import { TW_STOPS } from "@/lib/sites/town-layout";
export const rngAddr = seededRandom(6161);
export const pickAddr = (e) => e[Math.floor(rngAddr() * e.length)];
export const STOP_ALIASES = pick(
  {
    A101: "누리마을 아파트 101동 (옛 이름 누리1단지 101동 · 단지 북쪽 줄 동쪽 끝)",
    A102: "누리마을 아파트 102동 (옛 이름 누리1단지 102동 · 단지 북쪽 줄 가운데)",
    A103: "누리마을 아파트 103동 (옛 이름 누리1단지 103동 · 단지 북쪽 줄 서쪽 끝)",
    A104: "누리마을 아파트 104동 (옛 이름 누리1단지 104동 · 단지 남쪽 줄 동쪽 끝)",
    A105: "누리마을 아파트 105동 (옛 이름 누리1단지 105동 · 단지 남쪽 줄 가운데)",
    A106: "누리마을 아파트 106동 (옛 이름 누리1단지 106동 · 단지 남쪽 줄 서쪽 끝)",
    LOCK: "누리마을 아파트 관리동 무인택배함 (관리사무소·관리실 1층 택배함)",
    V215: "초록빌라 (누리마을로 빌라 골목 맨 북쪽, 4층)",
    V180: "누리캐슬 (빌라 골목 북쪽에서 두 번째, 4층)",
    V145: "해밀빌 (빌라 골목 가운데, 3층)",
    V110: "다솜하우스 (빌라 골목 남쪽 끝, 편의점 누리25 바로 북쪽 건물)",
    STORE: "편의점 누리25 (누리마을로 입구 상가 1층)",
  },
  {
    A101: "Nuri Village Apt Bldg 101 (formerly Nuri Complex 1 Bldg 101 · north row of the complex, east end)",
    A102: "Nuri Village Apt Bldg 102 (formerly Nuri Complex 1 Bldg 102 · north row of the complex, middle)",
    A103: "Nuri Village Apt Bldg 103 (formerly Nuri Complex 1 Bldg 103 · north row of the complex, west end)",
    A104: "Nuri Village Apt Bldg 104 (formerly Nuri Complex 1 Bldg 104 · south row of the complex, east end)",
    A105: "Nuri Village Apt Bldg 105 (formerly Nuri Complex 1 Bldg 105 · south row of the complex, middle)",
    A106: "Nuri Village Apt Bldg 106 (formerly Nuri Complex 1 Bldg 106 · south row of the complex, west end)",
    LOCK: "Nuri Village Apt management bldg parcel locker (lockers on 1F of the management office)",
    V215: "Chorok Villa (northernmost on the villa alley off Nuri Village-ro, 4 floors)",
    V180: "Nuri Castle (second from the north on the villa alley, 4 floors)",
    V145: "Haemil Ville (middle of the villa alley, 3 floors)",
    V110: "Dasom House (south end of the villa alley, the building just north of convenience store Nuri25)",
    STORE: "Nuri25 convenience store (ground-floor shop at the Nuri Village-ro entrance)",
  },
);
export const normalizeAddr = (e) =>
  e
    // Thai forms → the same canonical tokens the Korean/English rules produce
    .replace(/อาคาร\s*(\d+)/g, "$1동")
    .replace(/ห้อง\s*(\d+)/g, "$1호")
    .replace(/หมู่บ้านนูรี/g, "누리마을")
    .replace(/อพาร์ต(?:เมนต์|เมนท์)?/g, "아파트")
    .replace(/\b(?:Bldg\.?|Building)\s*(\d+)/gi, "$1동")
    .replace(/(\d)\s*-?\s*dong\b/gi, "$1동")
    .replace(/(\d)\s*-?\s*ho\b/gi, "$1호")
    .replace(/\b(?:Complex|Danji)\s*1\b/gi, "1단지")
    .replace(/\bNuri\s*Village\b/gi, "누리마을")
    .replace(/\bNuri\b/gi, "누리")
    .replace(/\b(?:Apartments?|Aprt|Appt|Apt)\b/gi, "아파트")
    .replace(/APT|apt|아퍄트|아파트/g, "아파트")
    .replace(/[Oo]/g, "0")
    .replace(/[\s\-·,.()]/g, "");
export function bigrams(e) {
  let t = new Map();
  for (let n = 0; n < e.length - 1; n++) {
    let r = e.slice(n, n + 2);
    t.set(r, (t.get(r) ?? 0) + 1);
  }
  return t;
}
export function addrSimilarity(e, t) {
  let n = bigrams(normalizeAddr(e));
  let r = bigrams(normalizeAddr(t));
  let i = 0;
  let a = 0;
  for (let [e, t] of n) {
    a += t;
    i += Math.min(t, r.get(e) ?? 0);
  }
  for (let e of r.values()) a += e;
  return a ? (2 * i) / a : 0;
}
export function addrCandidates(e) {
  return Object.keys(TW_STOPS)
    .map((t) => {
      let n = [TW_STOPS[t].label, STOP_ALIASES[t].split(" (")[0], STOP_ALIASES[t].replace(/[()]/g, " ")];
      t.startsWith("A") && n.push(tr(`누리1단지 ${t.slice(1)}동`, `Nuri Complex 1 Bldg ${t.slice(1)}`));
      return {
        id: t,
        score: Math.max(...n.map((t) => addrSimilarity(e, t))),
      };
    })
    .sort((e, t) => t.score - e.score)
    .slice(0, 4);
}
export const ADDR_ERROR_KINDS = {
  typo: tr("오타", "Typo", "พิมพ์ผิด"),
  abbr: tr("약칭", "Abbreviation", "ตัวย่อ"),
  old: tr("옛 이름", "Old name", "ชื่อเก่า"),
  spacing: tr("띄어쓰기·누락", "Spacing · missing word", "เว้นวรรค · คำตกหล่น"),
  noBldg: tr("동 누락", "Missing building", "ไม่ระบุอาคาร"),
  noUnit: tr("호수 누락", "Missing unit", "ไม่ระบุห้อง"),
  where: tr("위치 설명", "Location description", "บรรยายตำแหน่ง"),
};
export function makeAddrCase() {
  let e = pickAddr(["A101", "A102", "A103", "A104", "A105", "A106"]);
  let t = e.slice(1);
  let n = `${1 + Math.floor(rngAddr() * 15)}0${1 + Math.floor(rngAddr() * 4)}`;
  let r = rngAddr();
  return r < 0.14
    ? [
        tr(
          `누리마을 아퍄트 ${t.replace(/0/g, "O")}동 ${n}호`,
          `Nuri Village Aprt ${t.replace(/0/g, "O")}-dong ${n}-ho`,
        ),
        e,
        ADDR_ERROR_KINDS.typo,
      ]
    : r < 0.26
      ? [tr(`누리APT ${t}-${n}`, `Nuri APT ${t}-${n}`), e, ADDR_ERROR_KINDS.abbr]
      : r < 0.38
        ? [tr(`누리1단지 ${t}동 ${n}호`, `Nuri Complex 1, ${t}-dong ${n}-ho`), e, ADDR_ERROR_KINDS.old]
        : r < 0.48
          ? [tr(`누리 마을 ${t}동 ${n}호`, `NuriVillage ${t}-dong ${n}-ho`), e, ADDR_ERROR_KINDS.spacing]
          : r < 0.58
            ? [tr(`누리마을 아파트 ${n}호`, `Nuri Village Apt ${n}-ho`), e, ADDR_ERROR_KINDS.noBldg]
            : r < 0.68
              ? [tr(`누리마을 아파트 ${t}동`, `Nuri Village Apt ${t}-dong`), e, ADDR_ERROR_KINDS.noUnit]
              : pickAddr(
                  pick(
                    [
                      ["초록빌리 201호", "V215", "오타"],
                      ["누리캐쓸 302호", "V180", "오타"],
                      ["해밀 빌라 B01호", "V145", "띄어쓰기·누락"],
                      ["다솜하우스", "V110", "호수 누락"],
                      ["누리25 편의점 바로 위쪽 빌라 3층", "V110", "위치 설명"],
                      ["누리이십오 편의점", "STORE", "오타"],
                      ["누리마을 관리실 택배함", "LOCK", "약칭"],
                      ["빌라 골목 맨 끝 4층 건물 401호", "V215", "위치 설명"],
                    ],
                    [
                      ["Chorog Bila 201-ho", "V215", ADDR_ERROR_KINDS.typo],
                      ["Nuri Kassl 302-ho", "V180", ADDR_ERROR_KINDS.typo],
                      ["Haemil B01-ho", "V145", ADDR_ERROR_KINDS.spacing],
                      ["Dasom House", "V110", ADDR_ERROR_KINDS.noUnit],
                      ["The villa just up from the Nuri25 store, 3rd floor", "V110", ADDR_ERROR_KINDS.where],
                      ["Nuri Twenty-Five Convenience Store", "STORE", ADDR_ERROR_KINDS.typo],
                      ["Nuri Village mgmt office parcel box", "LOCK", ADDR_ERROR_KINDS.abbr],
                      [
                        "Last building at the end of the villa alley, 4th floor, unit 401",
                        "V215",
                        ADDR_ERROR_KINDS.where,
                      ],
                    ],
                  ),
                );
}
export function addrUnitHint(e) {
  let t = e.trim().slice(-1);
  let n = {
    0: true,
    1: false,
    2: false,
    3: true,
    4: false,
    5: false,
    6: true,
    7: false,
    8: false,
    9: false,
  };
  if (t in n) return n[t] ? "으로" : "로";
  let r = t.charCodeAt(0) - 44032;
  if (r < 0 || r > 11171) return "로";
  let i = r % 28;
  return i === 0 || i === 8 ? "로" : "으로";
}
export function decideAddr(e) {
  let [t, n]: any = e.candidates;
  let r = t && t.score >= 0.55 && (!n || t.score - n.score >= 0.08);
  return {
    stop: r ? t.id : "none",
    confidence: +!!r,
    unitMissing:
      /호|층|무인|편의점/.test(e.label) ||
      /\d\s*-?\s*ho\b|\bunit\b|#\s*\d|\b\d+\s*f\b|\b\d+(?:st|nd|rd|th)\s*floor\b|locker|convenience/i.test(
        e.label,
      )
        ? 0
        : 1,
  };
}
export const AddressFixSim = class {
  sim: any;
  list: any = [];
  stats = {
    cases: 0,
    fixed: 0,
    contact: 0,
    manual: 0,
    correct: 0,
    wrong: 0,
  };
  onCase: any = null;
  next = 10;
  seq = 0;
  constructor(e) {
    this.sim = e;
  }
  add(e?) {
    let [t, n, r]: any = e ? [e, "", tr("직접 입력", "Manual entry", "ป้อนด้วยมือ")] : makeAddrCase();
    let i = {
      id: ++this.seq,
      time: this.sim.clock,
      label: t,
      truth: n,
      kind: r,
      candidates: addrCandidates(t),
      status: "pending",
      ai: null,
      by: "rule",
      outcome: "manual",
      stop: null,
      unitMissing: false,
      note: "",
      wait: 0,
      resolved: false,
    };
    this.list.unshift(i);
    this.list.length > 30 && this.list.pop();
    this.stats.cases++;
    this.onCase ? this.onCase(i) : this.resolve(i, null);
    return i;
  }
  resolve(e, t) {
    let n = t ?? decideAddr(e);
    e.ai = t;
    e.by = t ? "jev" : "rule";
    e.status = "ready";
    let r = e.candidates.some((e) => e.id === n.stop);
    if (((e.unitMissing = n.unitMissing > 0.6), r && n.confidence >= 0.7)) {
      e.outcome = e.unitMissing ? "contact" : "fixed";
      e.stop = n.stop;
      let t = TW_STOPS[n.stop].label;
      e.note = e.unitMissing
        ? tr(
            `${t}${addrUnitHint(t)} 정정 · 호수 없음 → 알림톡으로 호수 확인`,
            `Fixed to ${t} · no unit number → ask for it by message`,
            `แก้เป็น ${t} · ไม่มีเลขห้อง → ส่งข้อความสอบถาม`,
          )
        : tr(
            `${t}${addrUnitHint(t)} 정정 → 그 동을 도는 배송차에 상차`,
            `Fixed to ${t} → loaded on the van covering that building`,
            `แก้เป็น ${t} → ขนขึ้นรถที่รับผิดชอบอาคารนั้น`,
          );
    } else
      t
        ? ((e.outcome = "contact"),
          (e.stop = null),
          (e.note =
            n.stop === "none"
              ? tr(
                  "후보 중 확실한 곳 없음 → 고객에게 알림톡으로 주소 확인",
                  "No clear match among candidates → confirm the address with the customer by message",
                  "ไม่มีตัวเลือกที่ตรงชัดเจน → ยืนยันที่อยู่กับลูกค้าทางข้อความ",
                )
              : tr(
                  `판단 불확실(${n.confidence.toFixed(2)}) → 고객 확인`,
                  `Unclear (${n.confidence.toFixed(2)}) → check with the customer`,
                  `ไม่ชัดเจน (${n.confidence.toFixed(2)}) → ตรวจสอบกับลูกค้า`,
                )))
        : ((e.outcome = e.candidates[0]?.score >= 0.55 && n.stop !== "none" ? "fixed" : "manual"),
          (e.stop = n.stop === "none" ? null : n.stop),
          (e.note = e.stop
            ? tr(
                `글자 유사도 1등(${e.candidates[0].score.toFixed(2)})으로 정정`,
                `Fixed to the top text-similarity match (${e.candidates[0].score.toFixed(2)})`,
                `แก้เป็นตัวเลือกที่ข้อความคล้ายที่สุด (${e.candidates[0].score.toFixed(2)})`,
              )
            : tr(
                "유사도가 낮거나 후보가 비슷함 → 주소 정정 데스크에서 사람이 확인",
                "Low similarity or close candidates → staff check at the address fix desk",
                "ความคล้ายต่ำหรือตัวเลือกใกล้เคียงกัน → เจ้าหน้าที่ตรวจที่โต๊ะแก้ที่อยู่",
              )));
    e.outcome === "fixed"
      ? this.stats.fixed++
      : e.outcome === "contact"
        ? this.stats.contact++
        : this.stats.manual++;
    e.truth && e.stop && (e.stop === e.truth ? this.stats.correct++ : this.stats.wrong++);
    e.wait = e.outcome === "fixed" ? 0 : e.outcome === "contact" ? 20 + rngAddr() * 25 : 35 + rngAddr() * 30;
    e.resolved = e.outcome === "fixed";
  }
  step(e) {
    this.next -= e;
    this.next <= 0 && ((this.next = 16 + rngAddr() * 18), this.add());
    for (let t of this.list)
      t.resolved ||
        t.status !== "ready" ||
        ((t.wait -= e),
        t.wait <= 0 &&
          ((t.resolved = true),
          t.truth && (t.stop = t.truth),
          (t.note +=
            t.outcome === "contact"
              ? tr(" → 고객 답장으로 확정", " → confirmed by customer reply", " → ลูกค้าตอบยืนยันแล้ว")
              : tr(" → 담당자가 확인해 확정", " → confirmed by staff", " → เจ้าหน้าที่ยืนยันแล้ว"))));
  }
};
