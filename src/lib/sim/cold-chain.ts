import { pick, tr } from "@/lib/i18n";
import { seededRandom } from "@/lib/random";
export const rngCold = seededRandom(3030);
export const pickCold = (e) => e[Math.floor(rngCold() * e.length)];
export const COLD_MODES = {
  frozen: {
    label: tr("냉동", "Frozen", "แช่แข็ง"),
    set: -18,
    warn: -15,
    critical: -12,
  },
  chilled: {
    label: tr("냉장", "Chilled", "แช่เย็น"),
    set: 2,
    warn: 6,
    critical: 8,
  },
};
export const COLD_ACTIONS = {
  recool: tr(
    "도착 즉시 재냉각 · 상품 검수",
    "Re-chill on arrival · inspect goods",
    "ทำความเย็นใหม่เมื่อถึง · ตรวจสินค้า",
  ),
  door: tr("정차 후 도어 점검", "Stop and check the doors", "หยุดรถและตรวจประตู"),
  watch: tr("모니터링 강화(5분 간격)", "Closer monitoring (every 5 min)", "เฝ้าระวังใกล้ชิด (ทุก 5 นาที)"),
  none: tr("조치 없음", "No action", "ไม่ต้องดำเนินการ"),
};
export const COLD_FAULT_TEXTS = pick(
  {
    compressor: [
      "냉동기 쪽에서 덜컹거리는 소리가 나더니 표시창 온도가 계속 올라가요",
      "냉동기 팬이 안 도는 것 같아요. 찬바람이 안 나와요",
      "컴프레서 경고등이 들어오고 온도가 안 내려갑니다",
    ],
    door: [
      "뒷문 고무 패킹이 찢어져서 문이 꽉 안 닫히는 것 같아요",
      "상차 끝나고 보니 옆문 잠금이 반쯤 걸려 있었어요. 틈으로 바람이 들어와요",
    ],
  },
  {
    compressor: [
      "Heard a clunking noise from the reefer unit, and now the temp on the display keeps climbing",
      "I don't think the reefer fan is spinning. No cold air is coming out",
      "Compressor warning light came on and the temperature won't come down",
    ],
    door: [
      "The rubber seal on the rear door is torn, so I don't think the door shuts tight",
      "After loading I found the side door latch only half caught. Air is getting in through the gap",
    ],
  },
);
export const COLD_BENIGN_TEXTS = pick(
  [
    "휴게소에서 쉬는 동안 온도가 조금 올랐는데 지금은 다시 내려가는 중이에요",
    "오늘 새벽 물량이 많아서 상차 때 문을 자주 열었어요. 지금은 정상입니다",
    "온도 표시가 잠깐 깜빡였는데 냉동기는 정상으로 돌아가는 소리가 나요",
  ],
  [
    "The temp rose a bit while I was on a break at the rest area, but it's coming back down now",
    "Heavy dawn-delivery volume today, so I opened the doors a lot during loading. Everything is normal now",
    "The temp display flickered for a second, but the reefer unit sounds like it is running normally",
  ],
);
export const ColdChainSim = class {
  sim: any;
  reefers = new Map();
  messages: any = [];
  trips: any = [];
  ambient = 22;
  stats = {
    messages: 0,
    faults: 0,
    recool: 0,
    early: 0,
    late: 0,
    excursions: 0,
    dawnOrders: 0,
    dawnTrips: 0,
  };
  onMessage: any = null;
  seq = 0;
  sample = 0;
  noise = 70;
  pendingMsg: any = [];
  constructor(e) {
    this.sim = e;
  }
  state(e) {
    let t = this.reefers.get(e.id);
    if (!t) {
      let n = this.reefers.size % 2 == 0 ? "frozen" : "chilled";
      let r = COLD_MODES[n].set;
      t = {
        id: e.id,
        mode: n,
        temp: r + 0.4,
        fault: "none",
        action: "none",
        above: 0,
        history: [],
        alarm: "ok",
      };
      this.reefers.set(e.id, t);
    }
    return t;
  }
  fail(e, t = rngCold() < 0.65 ? "compressor" : "door") {
    let n = this.sim.vehicle(e);
    if (!n) return;
    let r = this.state(n);
    r.fault === "none" &&
      ((r.fault = t),
      (r.action = "none"),
      this.stats.faults++,
      this.pendingMsg.push({
        v: e,
        at: this.sim.elapsed + 8 + rngCold() * 10,
        text: pickCold(COLD_FAULT_TEXTS[t]),
      }));
  }
  report(e, t) {
    let n = this.sim.vehicle(e);
    if (!n) return null;
    let r = this.state(n);
    let i = {
      id: ++this.seq,
      time: this.sim.clock,
      vehicle: e,
      text: t.slice(0, 200),
      temp: r.temp,
      source: "driver",
      status: "pending",
      ai: null,
      by: "rule",
      action: "none",
      note: "",
    };
    this.messages.unshift(i);
    this.messages.length > 30 && this.messages.pop();
    this.stats.messages++;
    this.onMessage ? this.onMessage(i) : this.resolve(i, null);
    return i;
  }
  resolve(e, t) {
    e.ai = t;
    e.by = t ? "jev" : "rule";
    e.status = "ready";
    let n = this.sim.vehicle(e.vehicle);
    let r = n ? this.state(n) : null;
    if (!r) return;
    let i = COLD_MODES[r.mode];
    let a = r.temp;
    let o: any;
    let s: any;
    a > i.critical
      ? ((o = "recool"),
        (s = tr(
          `${a.toFixed(1)}°C로 한계(${i.critical}°C) 초과`,
          `${a.toFixed(1)}°C, over the limit (${i.critical}°C)`,
          `${a.toFixed(1)}°C เกินขีดจำกัด (${i.critical}°C)`,
        )))
      : t && t.recovering > 0.6 && t.coolingFailure < 0.4 && t.doorIssue < 0.4
        ? ((o = a > i.warn ? "watch" : "none"),
          (s = tr(
            "이미 회복 중이라는 메시지",
            "Message says it is already recovering",
            "ข้อความแจ้งว่ากำลังฟื้นตัวแล้ว",
          )))
        : t && t.coolingFailure > 0.6
          ? ((o = "recool"),
            (s = tr(
              `냉동기 고장으로 판단(${t.coolingFailure.toFixed(2)}) · 온도 오르기 전에 조치`,
              `Read as a reefer unit failure (${t.coolingFailure.toFixed(2)}) · act before the temp rises`,
              `อ่านว่าเครื่องทำความเย็นขัดข้อง (${t.coolingFailure.toFixed(2)}) · ดำเนินการก่อนอุณหภูมิสูงขึ้น`,
            )))
          : t && t.doorIssue > 0.6
            ? ((o = "door"),
              (s = tr(
                `문 닫힘 문제(${t.doorIssue.toFixed(2)})`,
                `Door not closing properly (${t.doorIssue.toFixed(2)})`,
                `ประตูปิดไม่สนิท (${t.doorIssue.toFixed(2)})`,
              )))
            : a > i.warn
              ? ((o = "watch"),
                (s = tr(
                  `${a.toFixed(1)}°C로 경고 기준(${i.warn}°C) 초과`,
                  `${a.toFixed(1)}°C, over the warning level (${i.warn}°C)`,
                  `${a.toFixed(1)}°C เกินระดับเตือน (${i.warn}°C)`,
                )))
              : ((o = "none"),
                (s = t
                  ? tr("이상 신호 없음", "No sign of trouble", "ไม่พบสัญญาณผิดปกติ")
                  : tr(
                      "규칙: 메시지는 읽지 않고 온도만 봄 · 정상 범위",
                      "Rule: checks temperature only, not the message · normal range",
                      "กฎ: ตรวจเฉพาะอุณหภูมิ ไม่ดูข้อความ · อยู่ในช่วงปกติ",
                    )));
    e.action = o;
    e.note = s;
    let c = ["none", "watch", "door", "recool"];
    c.indexOf(o) > c.indexOf(r.action) &&
      (o === "recool" && (this.stats.recool++, a <= i.critical && this.stats.early++), (r.action = o));
  }
  sensorAlarm(e, t) {
    let n = COLD_MODES[t.mode];
    let r = {
      id: ++this.seq,
      time: this.sim.clock,
      vehicle: e.id,
      text: tr(
        `온도 센서 경보: ${t.temp.toFixed(1)}°C (한계 ${n.critical}°C 초과)`,
        `Temp sensor alarm: ${t.temp.toFixed(1)}°C (over the ${n.critical}°C limit)`,
        `เซนเซอร์อุณหภูมิแจ้งเตือน: ${t.temp.toFixed(1)}°C (เกินขีดจำกัด ${n.critical}°C)`,
      ),
      temp: t.temp,
      source: "sensor",
      status: "ready",
      ai: null,
      by: "rule",
      action: "recool",
      note: tr(
        "센서 경보 → 코드가 바로 재냉각 지시(메시지를 기다리지 않음)",
        "Sensor alarm → code orders a re-chill at once (without waiting for a message)",
        "เซนเซอร์แจ้งเตือน → โค้ดสั่งทำความเย็นใหม่ทันที (ไม่รอข้อความ)",
      ),
    };
    this.messages.unshift(r);
    this.messages.length > 30 && this.messages.pop();
    t.action = "recool";
    this.stats.recool++;
    this.stats.late++;
  }
  onArrive(e) {
    let t = [...this.trips].reverse().find((t) => t.vehicle === e.id && t.arrive === null);
    t && (t.arrive = this.sim.clock);
    this.fix(e);
  }
  onDock(e) {
    this.fix(e);
  }
  onDepart(e) {
    let t = this.state(e);
    let n = Math.round(e.cargoTotal * (26 + rngCold() * 10));
    this.trips.push({
      vehicle: e.id,
      depart: this.sim.clock,
      arrive: null,
      orders: n,
      maxTemp: t.temp,
      mode: t.mode,
      excursion: false,
    });
    this.trips.length > 16 && this.trips.shift();
    this.stats.dawnOrders += n;
    this.stats.dawnTrips++;
  }
  fix(e) {
    let t = this.state(e);
    (t.fault !== "none" || t.action !== "none") &&
      ((t.fault = "none"), (t.action = "none"), (t.temp = Math.min(t.temp, COLD_MODES[t.mode].warn - 0.5)));
  }
  step(e) {
    for (let t of this.sim.vehicles) {
      if (t.kind !== "reefer") continue;
      let n = this.state(t);
      let r = COLD_MODES[n.mode];
      let i = this.ambient;
      t.visible
        ? (n.fault !== "compressor" && (n.temp += (r.set - n.temp) * 0.045 * e),
          (n.temp += (i - n.temp) * (n.fault === "compressor" ? 0.0028 : 7e-4) * e),
          n.fault === "door" && (n.temp += (i - n.temp) * 0.0016 * e),
          t.door > 0.05 && (n.temp += (r.set + 5 - n.temp) * 0.01 * t.door * e),
          t.route && t.kmh > 10 && n.fault === "none" && rngCold() < e / 520 && this.fail(t.id))
        : (n.temp += (r.set - n.temp) * Math.min(1, 0.08 * e));
      n.alarm = n.temp > r.critical ? "critical" : n.temp > r.warn ? "warn" : "ok";
      n.alarm === "critical" && t.visible && n.action !== "recool" && this.sensorAlarm(t, n);
      n.above = n.temp > r.warn ? n.above + e : 0;
      let a = [...this.trips].reverse().find((e) => e.vehicle === t.id && e.arrive === null);
      a &&
        ((a.maxTemp = Math.max(a.maxTemp, n.temp)),
        !a.excursion && n.temp > r.critical && ((a.excursion = true), this.stats.excursions++));
    }
    if (((this.sample -= e), this.sample <= 0)) {
      this.sample = 2.5;
      for (let e of this.reefers.values()) {
        e.history.push(e.temp);
        e.history.length > 96 && e.history.shift();
      }
    }
    for (let e = this.pendingMsg.length - 1; e >= 0; e--) {
      let t = this.pendingMsg[e];
      this.sim.elapsed >= t.at && (this.pendingMsg.splice(e, 1), this.report(t.v, t.text));
    }
    if (((this.noise -= e), this.noise <= 0)) {
      this.noise = 90 + rngCold() * 80;
      let e = this.sim.vehicles.filter((e) => e.kind === "reefer" && e.visible);
      e.length && this.report(pickCold(e).id, pickCold(COLD_BENIGN_TEXTS));
    }
  }
  dawn() {
    let e = ((this.sim.clock % 86400) + 86400) % 86400;
    let t = 82800;
    let n = 25200;
    let r = e >= n && e < t;
    let i = r ? t - e : 0;
    let a = r ? 0 : e >= t ? 86400 - e + n : n - e;
    let o = this.trips.slice(-10);
    let s = o.filter((e) => !e.excursion).length;
    return {
      ordering: r,
      toCutoff: i,
      toPromise: a,
      recent: o,
      okRate: o.length ? s / o.length : 1,
    };
  }
};
