import { pick, tr } from "@/lib/i18n";
import { SHIPS } from "@/lib/sim/port";
export const VESSEL_NOTICE_TYPES = {
  weather: tr("기상", "Weather", "สภาพอากาศ"),
  mechanical: tr("선박 점검·수리", "Ship inspection · repair", "ตรวจ · ซ่อมเรือ"),
  congestion: tr("항만 혼잡", "Port congestion", "ท่าเรือแออัด"),
  schedule: tr("일정 변경", "Schedule change", "เปลี่ยนตารางเดินเรือ"),
  other: tr("기타", "Other", "อื่น ๆ"),
};
export const VESSEL_DELAY_H = [0, 2, 4.5, 8];
export const VESSEL_NOTICE_GAP = 1.5;
export const VESSEL_TEXTS = pick(
  [
    "{ship} 태풍 영향으로 상하이 출항 지연, 부산 입항 약 5시간 늦어질 예정(확정)",
    "{ship} 기관 점검으로 입항 2시간 지연 확정",
    "{ship} 전 기항지 혼잡으로 입항이 3~4시간 늦어질 수 있음, 확정되면 다시 안내",
    "{ship} 예정대로 입항합니다",
    "{ship} 일정 조정으로 이번 항차 부산 기항 생략",
    "{ship} 짙은 안개로 도선 대기, 약 1시간 지연 예상",
  ],
  [
    "{ship}: Shanghai departure delayed by a typhoon, Busan arrival about 5 hours late (confirmed)",
    "{ship}: arrival delayed 2 hours for engine inspection, confirmed",
    "{ship}: congestion at the previous port may delay arrival 3~4 hours, will update once confirmed",
    "{ship}: arriving as scheduled",
    "{ship}: Busan call skipped this voyage due to a schedule change",
    "{ship}: waiting for a pilot in dense fog, about 1 hour delay expected",
  ],
);
export function parseVesselText(e) {
  let t = e.replace(/\s+/g, "");
  let n = e.toLowerCase();
  let r = (e, r) => e.test(t) || r.test(n);
  let i = /(\d+)(?:~\d+)?시간/.exec(t) ?? /(\d+)(?:\s*[~–-]\s*\d+)?\s*hours?\b/.exec(n);
  let a = i ? Number(i[1]) : +!r(/예정대로|정상/, /as scheduled|on schedule|\bnormal/);
  return {
    delay: a < 1 ? 0 : a < 3 ? 1 : a < 6 ? 2 : 3,
    delayConfidence: 1,
    cause: r(/태풍|풍|안개|파도|기상/, /typhoon|storm|wind|fog|wave|swell|weather/)
      ? "weather"
      : r(/기관|점검|수리|선원/, /engine|inspection|repair|crew/)
        ? "mechanical"
        : r(/혼잡|대기|체선/, /congest|waiting|queue/)
          ? "congestion"
          : r(/일정|조정|생략/, /schedule change|reschedul|adjust|skip|omit/)
            ? "schedule"
            : "other",
    confirmed:
      (/확정/.test(t) && !/확정되면/.test(t)) || (/confirmed/.test(n) && !/(once|if|when) confirmed/.test(n))
        ? 1
        : 0,
    skip: +!!r(/생략|취소|기항하지/, /skip|cancel|omit|not call/),
  };
}
export const VesselNoticesSim = class {
  sim: any;
  notices: any = [];
  onNotice: any = null;
  stats = {
    total: 0,
    jev: 0,
    confirmed: 0,
    skipped: 0,
  };
  seq = 1;
  t = 90;
  rnd = 777;
  constructor(e) {
    this.sim = e;
  }
  rand() {
    this.rnd = (this.rnd * 1103515245 + 12345) % 2147483648;
    return this.rnd / 2147483648;
  }
  step(e) {
    if (((this.t -= e), this.t > 0)) return;
    this.t = 600 + this.rand() * 300;
    let t = (this.sim.port.berth.vessel + 1) % SHIPS.length;
    let n = VESSEL_TEXTS[Math.floor(this.rand() * VESSEL_TEXTS.length)].replace("{ship}", SHIPS[t].name);
    this.add(t, n);
  }
  add(e, t) {
    let n = {
      id: this.seq++,
      time: this.sim.clock,
      vessel: e,
      text: t,
      answer: null,
      by: null,
      status: "reading",
      decision: tr("판독 중", "Reading", "กำลังอ่าน"),
    };
    this.notices.unshift(n);
    this.notices.length > 12 && this.notices.pop();
    this.stats.total++;
    this.onNotice ? this.onNotice(n) : this.resolve(n, null);
    return n;
  }
  resolve(e, t) {
    if (e.status === "done") return;
    let n = t ?? parseVesselText(e.text);
    e.answer = n;
    e.by = t ? "jev" : "rule";
    e.status = "done";
    t && this.stats.jev++;
    let r = this.sim.port.berth;
    if (
      e.vessel !== (r.vessel + 1) % SHIPS.length &&
      (e.vessel !== r.vessel || (r.phase !== "away" && r.phase !== "departing"))
    ) {
      e.decision = tr(
        "이미 입항한 배 → 기록만",
        "Ship already in → log only",
        "เรือเข้ามาแล้ว → บันทึกเท่านั้น",
      );
      return;
    }
    if (n.skip > 0.6) {
      r.skip = true;
      this.stats.skipped++;
      let t = SHIPS[(e.vessel + 1) % SHIPS.length].name;
      e.decision = tr(
        `기항 취소 → 다음 배 ${t}를 먼저 받음`,
        `Call canceled → take next ship ${t} first`,
        `ยกเลิกการเทียบท่า → รับเรือลำถัดไป ${t} ก่อน`,
      );
      return;
    }
    let i = VESSEL_DELAY_H[Math.max(0, Math.min(3, Math.round(n.delay)))];
    if (!i) {
      e.decision = tr(
        "정시 입항 → 일정 그대로",
        "On-time arrival → schedule unchanged",
        "ถึงตรงเวลา → ตารางไม่เปลี่ยน",
      );
      return;
    }
    if (n.confirmed > 0.6) {
      let t = Math.min(VESSEL_NOTICE_GAP, i);
      r.extraAway = Math.max(r.extraAway, (t * 3600) / 12);
      this.stats.confirmed++;
      e.decision = tr(
        `확정 지연 ${i}시간 → 선석 일정 ${t}시간 늦춤`,
        `Confirmed delay ${i} h → berth schedule pushed back ${t} h`,
        `ยืนยันล่าช้า ${i} ชม. → เลื่อนตารางท่าเทียบ ${t} ชม.`,
      );
    } else
      e.decision = tr(
        `미확정 지연(약 ${i}시간) → 일정 그대로 · 주의`,
        `Unconfirmed delay (~${i} h) → schedule unchanged · watch`,
        `ล่าช้ายังไม่ยืนยัน (~${i} ชม.) → ตารางไม่เปลี่ยน · เฝ้าดู`,
      );
  }
};
