import { pick, tr } from "@/lib/i18n";
export const DRIVER_MSG_TYPES = {
  breakdown: tr("차량 고장", "Vehicle breakdown", "รถเสีย"),
  accident: tr("사고", "Accident", "อุบัติเหตุ"),
  traffic: tr("정체·날씨", "Traffic · weather", "จราจร · สภาพอากาศ"),
  health: tr("기사 몸 상태", "Driver's health", "สุขภาพคนขับ"),
  break: tr("식사·휴식", "Meal · break", "อาหาร · พัก"),
  customer: tr("고객·도크 대기", "Customer · dock wait", "ลูกค้า · รอด็อก"),
  other: tr("기타", "Other", "อื่น ๆ"),
};
export const DELAY_BUCKETS = pick(
  ["10분 미만", "10~30분", "30분~1시간", "1시간 이상"],
  ["< 10 min", "10–30 min", "30 min–1 h", "1 h+"],
  ["< 10 นาที", "10–30 นาที", "30 นาที–1 ชม.", "1 ชม.+"],
);
export const DELAY_MINUTES = [5, 20, 45, 90];
export const DRIVER_TEXTS = pick(
  [
    {
      text: "타이어 펑크 났어요. 갓길에서 교체하면 40분쯤 늦을 것 같습니다",
      for: "trunk",
    },
    {
      text: "냉동기 경고등이 들어왔는데 일단 계속 갑니다. 10분 정도 늦어요",
      for: "trunk",
    },
    {
      text: "앞차랑 접촉 사고 났습니다. 경찰 오는 중이라 운행 못 할 것 같아요",
      for: "any",
    },
    {
      text: "영동고속도로 사고로 꽉 막혔어요. 30분 넘게 걸릴 듯합니다",
      for: "trunk",
    },
    {
      text: "배가 너무 아파서 더는 운전 못 하겠어요. 교대 부탁드립니다",
      for: "any",
    },
    {
      text: "점심 먹고 15분 뒤에 출발할게요",
      for: "any",
    },
    {
      text: "고객님이 안 계셔서 10분 기다렸다가 다음 집 갑니다",
      for: "van",
    },
    {
      text: "도크가 다 차서 대기 중이에요. 전화 한 통 부탁드려요",
      for: "trunk",
    },
    {
      text: "정상 운행 중입니다. 예정대로 도착해요",
      for: "any",
    },
    {
      text: "비가 많이 와서 서행 중이에요. 20분 정도 늦습니다",
      for: "any",
    },
    {
      text: "시동이 안 걸려요. 견인차 불러야 할 것 같습니다. 연락 주세요",
      for: "any",
    },
    {
      text: "단지 정문 공사 때문에 후문으로 돌아가요. 15분쯤 늦어요",
      for: "van",
    },
    {
      text: "엘리베이터 점검이라 계단으로 나르는 중, 조금 늦어요",
      for: "van",
    },
    {
      text: "허리를 삐끗해서 남은 집은 못 돌 것 같아요",
      for: "van",
    },
  ],
  [
    {
      text: "Flat tire. Changing it on the shoulder, so about 40 min late",
      for: "trunk",
    },
    {
      text: "Reefer unit warning light is on, but I'm carrying on for now. About 10 min late",
      for: "trunk",
    },
    {
      text: "Minor collision with the car ahead. Police are on the way, so I can't continue driving",
      for: "any",
    },
    {
      text: "Accident on the Yeongdong Expressway, fully jammed. Will take over 30 min",
      for: "trunk",
    },
    {
      text: "Bad stomach ache, I can't drive any more. Please send a relief driver",
      for: "any",
    },
    {
      text: "Grabbing lunch, heading out again in 15 min",
      for: "any",
    },
    {
      text: "Customer isn't home. Waiting 10 min, then on to the next house",
      for: "van",
    },
    {
      text: "All docks are full, so I'm waiting in line. Please give me a call",
      for: "trunk",
    },
    {
      text: "Running normally. Arriving on schedule",
      for: "any",
    },
    {
      text: "Heavy rain, driving slowly. About 20 min late",
      for: "any",
    },
    {
      text: "Engine won't start. I think I need a tow truck. Please contact me",
      for: "any",
    },
    {
      text: "Construction at the complex main gate, detouring via the back gate. About 15 min late",
      for: "van",
    },
    {
      text: "Elevator is under inspection, carrying boxes up the stairs. A bit late",
      for: "van",
    },
    {
      text: "Threw my back out, I can't finish the remaining houses",
      for: "van",
    },
  ],
);
export function parseDriverText(e) {
  let t = e.replace(/\s+/g, "");
  let n = e.toLowerCase();
  let r = (e, r) => e.test(t) || r.test(n);
  let i = r(
    /펑크|경고등|시동|고장|배터리|냉동기/,
    /flat tire|warning light|won'?t start|broke down|breakdown|battery|reefer unit/,
  )
    ? "breakdown"
    : r(/사고|접촉/, /accident|collision|crash/)
      ? "accident"
      : r(
            /막혀|정체|통제|서행|비가|눈이|공사|돌아가/,
            /jam|congest|closed|slow|\brain|\bsnow|construction|detour/,
          )
        ? "traffic"
        : r(/아파|다쳐|어지러|삐끗/, /ache\b|hurt|injur|dizz|threw my back|sprain/)
          ? "health"
          : r(/점심|밥|휴게|화장실/, /lunch|meal|rest stop|restroom|toilet/)
            ? "break"
            : r(/고객|도크|대기|기다|엘리베이터/, /customer|dock|waiting|elevator/)
              ? "customer"
              : "other";
  let a = +!!r(
    /못하|못할|불가|견인|교대부탁|못돌/,
    /can'?t (continue|drive|finish)|cannot continue|unable to|\btow\b|relief driver/,
  );
  let o = /(\d+)분/.exec(t) ?? /(\d+)\s*min/.exec(n);
  let s = o ? Number(o[1]) : r(/시간/, /\bhours?\b/) || a ? 90 : r(/늦/, /\blate\b/) ? 15 : 0;
  return {
    reason: i,
    reasonConfidence: 1,
    cannotContinue: a,
    delay: s < 10 ? 0 : s < 30 ? 1 : s < 60 ? 2 : 3,
    delayConfidence: 1,
    call: +!!r(/전화|연락주|연락부탁/, /\bcall\b|contact me/),
  };
}
export const DriverMessagesSim = class {
  sim: any;
  messages: any = [];
  onMessage: any = null;
  stats = {
    total: 0,
    jev: 0,
    cannot: 0,
    check: 0,
  };
  extra = new Map();
  seq = 1;
  t = 40;
  rnd = 15151;
  constructor(e) {
    this.sim = e;
  }
  rand() {
    this.rnd = (this.rnd * 1103515245 + 12345) % 2147483648;
    return this.rnd / 2147483648;
  }
  step(e) {
    if (((this.t -= e), this.t > 0)) return;
    this.t = 70 + this.rand() * 60;
    let t = this.sim.vehicles.filter(
      (e) =>
        e.visible &&
        ((e.kind !== "van" && e.promise && e.promise.arrived === null) ||
          (e.kind === "van" && e.home === "IN" && e.site === "TW")),
    );
    if (!t.length) return;
    let n = t[Math.floor(this.rand() * t.length)];
    let r = DRIVER_TEXTS.filter((e) => e.for === "any" || e.for === (n.kind === "van" ? "van" : "trunk"));
    this.add(n, r[Math.floor(this.rand() * r.length)].text);
  }
  add(e, t) {
    let n = {
      id: this.seq++,
      time: this.sim.clock,
      vehicle: e.id,
      text: t,
      answer: null,
      by: null,
      status: "reading",
      decision: tr("판독 중", "Reading", "กำลังอ่าน"),
    };
    this.messages.unshift(n);
    this.messages.length > 20 && this.messages.pop();
    this.stats.total++;
    this.sim.logV(
      e,
      "driver",
      tr(`기사 메시지: "${t}"`, `Driver message: "${t}"`, `ข้อความจากคนขับ: "${t}"`),
    );
    this.onMessage ? this.onMessage(n) : this.resolve(n, null);
    return n;
  }
  resolve(e, t) {
    if (e.status === "done") return;
    let n = t ?? parseDriverText(e.text);
    e.answer = n;
    e.by = t ? "jev" : "rule";
    e.status = "done";
    t && this.stats.jev++;
    let r = this.sim.vehicle(e.vehicle);
    if (!r) return;
    let i: any = [];
    let a = n.reasonConfidence < 0.55 || n.delayConfidence < 0.45;
    let o = Math.max(0, Math.min(3, Math.round(n.delay)));
    o > 0 &&
      (this.extra.set(r.id, (this.extra.get(r.id) ?? 0) + DELAY_MINUTES[o] * 60),
      i.push(
        tr(
          `도착 예정 +${DELAY_MINUTES[o]}분`,
          `ETA +${DELAY_MINUTES[o]} min`,
          `ถึงช้าลง +${DELAY_MINUTES[o]} นาที`,
        ),
      ));
    n.cannotContinue > 0.6 &&
      (this.stats.cannot++,
      r.kind === "van"
        ? (this.sim.driverOut.add(r.id),
          i.push(
            tr(
              "운행 불가 → 남은 정차지 이관 제안",
              "Can't continue → propose moving remaining stops",
              "วิ่งต่อไม่ได้ → เสนอย้ายจุดส่งที่เหลือ",
            ),
          ))
        : i.push(
            tr(
              "운행 불가 → 대체 차량 배차 확인",
              "Can't continue → confirm a replacement vehicle",
              "วิ่งต่อไม่ได้ → ยืนยันรถทดแทน",
            ),
          ));
    n.call > 0.6 && i.push(tr("기사에게 전화", "Call the driver", "โทรหาคนขับ"));
    a &&
      (this.stats.check++,
      i.unshift(tr("판단 애매 → 관제사 확인", "Unclear → controller check", "ไม่ชัดเจน → ผู้ควบคุมตรวจสอบ")));
    e.decision = i.length
      ? i.join(" · ")
      : tr("조치 없음(정상 운행)", "No action (running normally)", "ไม่ต้องดำเนินการ (วิ่งปกติ)");
    this.sim.logV(r, "driver", `→ ${DRIVER_MSG_TYPES[n.reason] ?? n.reason} · ${e.decision}`);
  }
  clear(e) {
    this.extra.delete(e);
    this.sim.driverOut.delete(e);
  }
};
