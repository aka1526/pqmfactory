import { fmtClockDriver } from "@/lib/format";
import { plural, tr } from "@/lib/i18n";
export const ACTION_TYPES = {
  zones: tr("노선 변경", "Route change", "เปลี่ยนเส้นทาง"),
  move: tr("정차지 이관", "Stop transfer", "โอนจุดส่ง"),
  notify: tr("지연 안내 발송", "Delay notice", "แจ้งความล่าช้า"),
  incident: tr("돌발 속도 제한", "Incident speed limit", "จำกัดความเร็วช่วงเกิดเหตุ"),
};
export const MANAGER_LABEL = tr(
  "이수민 운영 매니저",
  "Lee Su-min, Operations manager",
  "อี ซูมิน ผู้จัดการฝ่ายปฏิบัติการ",
);
export const ApprovalsSim = class {
  sim: any;
  list: any = [];
  audit: any = [];
  seq = 1;
  acc = 0;
  constructor(e) {
    this.sim = e;
  }
  get pending() {
    return this.list.filter((e) => e.state === "pending");
  }
  has(e, t) {
    return this.list.some((n) => n.kind === e && n.target === t && n.state === "pending");
  }
  propose(e) {
    let t = {
      ...e,
      id: this.seq++,
      state: "pending",
      created: this.sim.clock,
    };
    this.list.unshift(t);
    this.list.length > 30 && this.list.pop();
    this.log(
      tr("시스템", "System", "ระบบ"),
      tr("제안", "Proposed", "เสนอแล้ว"),
      `${ACTION_TYPES[e.kind]} · ${e.title}`,
      "propose",
    );
    return t;
  }
  approve(e, t = MANAGER_LABEL) {
    let n = this.list.find((t) => t.id === e);
    return !n || n.state !== "pending"
      ? null
      : n.valid && !n.valid()
        ? (this.expire(n), n)
        : ((n.state = "approved"),
          (n.by = t),
          (n.at = this.sim.clock),
          (n.outcome = n.apply()),
          this.log(
            t,
            tr("승인", "Approved", "อนุมัติแล้ว"),
            `${ACTION_TYPES[n.kind]} · ${n.title} → ${n.outcome}`,
            "approve",
          ),
          n);
  }
  reject(e, t = MANAGER_LABEL) {
    let n = this.list.find((t) => t.id === e);
    return !n || n.state !== "pending"
      ? null
      : ((n.state = "rejected"),
        (n.by = t),
        (n.at = this.sim.clock),
        this.log(t, tr("거절", "Rejected", "ปฏิเสธแล้ว"), `${ACTION_TYPES[n.kind]} · ${n.title}`, "reject"),
        n);
  }
  expire(e) {
    e.state = "expired";
    e.at = this.sim.clock;
    this.log(
      tr("시스템", "System", "ระบบ"),
      tr("만료", "Expired", "หมดอายุ"),
      `${ACTION_TYPES[e.kind]} · ${e.title}${tr("(대상이 이미 지나감)", " (target already passed)", " (เป้าหมายผ่านไปแล้ว)")}`,
      "expire",
    );
  }
  log(e, t, n, r = "other") {
    this.audit.unshift({
      t: this.sim.clock,
      who: e,
      action: t,
      text: n,
      kind: r,
    });
    this.audit.length > 40 && this.audit.pop();
  }
  step(e) {
    if (((this.acc += e), this.acc < 1)) return;
    this.acc = 0;
    for (let e of this.pending) e.valid && !e.valid() && this.expire(e);
    let t = this.sim.vehicles
      .filter((e) => e.kind === "van" && e.home === "IN" && e.site === "TW")
      .map((e) => ({
        v: e,
        risky: this.sim.promises.vanRisks(e),
      }))
      .filter((e) => e.risky.length)
      .sort((e, t) => t.risky.length - e.risky.length);
    for (let { v: e, risky: n } of t) {
      if (this.pending.filter((e) => e.kind === "notify").length >= 3) break;
      this.list.some((t) => t.kind === "notify" && t.target === `${e.id}#${e.trip}`) ||
        this.proposeNotify(
          e,
          n.map((e) => e.stop),
        );
    }
    if (!this.pending.some((e) => e.kind === "move")) {
      let e = this.sim.linkFactor.town_gate < 0.7;
      let n = t.find(
        ({ v: t }: any) =>
          (e || this.sim.driverOut.has(t.id)) &&
          t.stops.length - t.stopIdx >= 2 &&
          !this.sim.movedStops.has(t.id),
      );
      n &&
        this.proposeMove(
          n.v,
          this.sim.driverOut.has(n.v.id)
            ? tr(
                "기사 운행 불가 메시지",
                "Driver's can't-continue message",
                "ข้อความแจ้งวิ่งต่อไม่ได้จากคนขับ",
              )
            : tr(
                "누리마을 정문 돌발(단지 안 서행)",
                "Nuri Village gate incident (slow inside complex)",
                "เหตุที่ประตูหมู่บ้านนูรี (วิ่งช้าในโครงการ)",
              ),
        );
    }
  }
  proposeNotify(e, t) {
    let n = t.map((t) => e.stops.find((e) => e.id === t)).filter(Boolean);
    let r = t.map((t) => this.sim.promises.vanEta(e, t));
    let i = r[0];
    let a = i ? fmtClockDriver(i) : "-";
    let o = tr(
      `[누리택배] 고객님 택배가 길이 막혀 예정보다 늦어지고 있습니다. 새 도착 예정 ${a} 전후입니다. 불편을 드려 죄송합니다.`,
      `[Nuri Parcel] Your parcel is running late due to traffic. New estimated arrival: around ${a}. We apologize for the inconvenience.`,
      `[นูรี พาร์เซล] พัสดุของคุณล่าช้าเนื่องจากการจราจร เวลาถึงโดยประมาณใหม่: ราว ${a} ขออภัยในความไม่สะดวก`,
    );
    this.propose({
      kind: "notify",
      target: `${e.id}#${e.trip}`,
      impact: "high",
      title: tr(
        `${e.id} 지연 안내 ${n.length}곳`,
        `${e.id} delay notice · ${n.length} ${plural(n.length, "stop")}`,
        `${e.id} แจ้งความล่าช้า · ${n.length} จุด`,
      ),
      why: tr(
        `${e.id}의 남은 정차지 ${n.length}곳이 고객 안내 시간대를 넘길 것으로 보입니다.`,
        `${n.length} remaining ${plural(n.length, "stop")} on ${e.id} look likely to miss the promised customer window.`,
        `จุดส่งที่เหลือ ${n.length} จุดของ ${e.id} มีแนวโน้มไม่ทันช่วงเวลาที่สัญญากับลูกค้า`,
      ),
      cur: {
        title: tr("안내 없음", "No notice", "ไม่แจ้ง"),
        lines: n.map((t, n) => {
          let i = fmtClockDriver(this.sim.promises.vanWin(e, t.id)?.[1] ?? 0);
          let a = r[n] ? fmtClockDriver(r[n]) : "-";
          return tr(
            `${t.label} · 약속 ${i}까지 · 예정 ${a}`,
            `${t.label} · promised by ${i} · ETA ${a}`,
            `${t.label} · สัญญาภายใน ${i} · ถึงประมาณ ${a}`,
          );
        }),
        inWin: false,
      },
      next: {
        title: tr("알림톡 발송", "Send text notice", "ส่งข้อความแจ้ง"),
        lines: [o],
      },
      effect: [
        tr(
          `고객 ${n.length}명에게 새 도착 예정 안내`,
          `New ETA sent to ${n.length} ${plural(n.length, "customer")}`,
          `ส่งเวลาถึงใหม่ให้ลูกค้า ${n.length} รายแล้ว`,
        ),
        tr(
          '고객 답장은 운영 센터 "고객 문의"에서 처리(⑧)',
          'Customer replies are handled in Operations center "Customer inquiries" (⑧)',
          'การตอบกลับของลูกค้าจัดการที่ศูนย์ปฏิบัติการ "สอบถามจากลูกค้า" (⑧)',
        ),
      ],
      apply: () => {
        this.sim.logV(
          e,
          "notify",
          tr(
            `지연 안내 알림톡 ${n.length}곳 발송`,
            `Delay notice sent to ${n.length} ${plural(n.length, "stop")}`,
            `ส่งแจ้งความล่าช้าไป ${n.length} จุดแล้ว`,
          ),
        );
        return tr(
          `알림톡 ${n.length}건 발송`,
          `${n.length} ${plural(n.length, "notice")} sent`,
          `ส่งแล้ว ${n.length} ข้อความ`,
        );
      },
      valid: () => e.site === "TW" && t.some((t) => e.stops.findIndex((e) => e.id === t) >= e.stopIdx),
    });
  }
  proposeMove(e, t) {
    let n = this.sim.vehicles
      .filter(
        (t) =>
          t !== e && t.kind === "van" && t.home === "IN" && t.site === "IN" && !this.sim.extraStops[t.id],
      )
      .sort(
        (e, t) =>
          (t.phase === "loading" ? t.cargoDone / Math.max(1, t.cargoTotal) : -1) -
          (e.phase === "loading" ? e.cargoDone / Math.max(1, e.cargoTotal) : -1),
      )[0];
    if (!n) return;
    let r = e.stops.slice(e.stopIdx);
    let i = r.slice(-2);
    let a = Math.round((i.length * 14 * 12) / 60);
    this.propose({
      kind: "move",
      target: e.id,
      impact: "high",
      title: tr(
        `${e.id} → ${n.id} 정차지 ${i.length}곳 이관`,
        `${e.id} → ${n.id}: move ${i.length} ${plural(i.length, "stop")}`,
        `${e.id} → ${n.id}: ย้าย ${i.length} จุด`,
      ),
      why: tr(
        `${t}으로 ${e.id}의 남은 정차지가 늦어집니다. 뒤쪽 ${i.length}곳을 곧 출발할 ${n.id}로 넘기면 나머지가 약속 안에 들 수 있습니다.`,
        `${t}: ${e.id}'s remaining stops are running late. Handing the last ${i.length} ${plural(i.length, "stop")} to ${n.id}, which leaves soon, can keep the rest within the promise.`,
        `${t}: จุดส่งที่เหลือของ ${e.id} กำลังล่าช้า หากโอน ${i.length} จุดสุดท้ายให้ ${n.id} ซึ่งจะออกเร็ว ๆ นี้ ที่เหลือจะทันตามสัญญา`,
      ),
      cur: {
        title: tr(`${e.id} 그대로`, `${e.id} as is`, `${e.id} คงเดิม`),
        lines: r.map((e) => e.label),
        inWin: false,
      },
      next: {
        title: tr(
          `${e.id} ${r.length - i.length}곳 · ${n.id} +${i.length}곳`,
          `${e.id} ${r.length - i.length} ${plural(r.length - i.length, "stop")} · ${n.id} +${i.length}`,
          `${e.id} ${r.length - i.length} จุด · ${n.id} +${i.length}`,
        ),
        lines: i.map((e) => `${e.label} → ${n.id}`),
        inWin: true,
      },
      effect: [
        tr(
          `${e.id} 약 ${a}분 단축(정차지당 배송 시간)`,
          `${e.id} about ${a} min sooner (delivery time per stop)`,
          `${e.id} เร็วขึ้นราว ${a} นาที (เวลาส่งต่อจุด)`,
        ),
        tr(
          `${n.id} 정차지 ${i.length}곳 늘어남(출발 때 경로에 붙임)`,
          `${n.id} gets ${i.length} more ${plural(i.length, "stop")} (added to its route at departure)`,
          `${n.id} รับเพิ่ม ${i.length} จุด (เพิ่มในเส้นทางตอนออกรถ)`,
        ),
        tr(
          "주행 거리는 같음(일방통행 순환로)",
          "Same driving distance (one-way loop)",
          "ระยะวิ่งเท่าเดิม (วนทางเดียว)",
        ),
      ],
      apply: () => {
        let t = this.sim.movedStops.get(e.id) ?? new Set();
        for (let e of i) t.add(e.id);
        this.sim.movedStops.set(e.id, t);
        this.sim.extraStops[n.id] = [
          ...new Set([...(this.sim.extraStops[n.id] ?? []), ...i.map((e) => e.id)]),
        ].slice(0, 6);
        let r = i
          .map((e) =>
            e.label.replace(tr("누리마을 아파트 ", "Nuri Village Apt ", "อพาร์ตเมนต์หมู่บ้านนูรี "), ""),
          )
          .join("·");
        this.sim.logV(
          e,
          "move",
          tr(`정차지 ${r} → ${n.id} 이관`, `Stops ${r} → moved to ${n.id}`, `จุดส่ง ${r} → ย้ายไป ${n.id}`),
        );
        this.sim.logV(n, "move", tr(`이관 받음: ${r}`, `Took over: ${r}`, `รับช่วงต่อ: ${r}`));
        return tr(
          `${i.length}곳 이관`,
          `${i.length} ${plural(i.length, "stop")} moved`,
          `ย้ายแล้ว ${i.length} จุด`,
        );
      },
      valid: () =>
        e.site === "TW" &&
        i.every((t) => e.stops.findIndex((e) => e.id === t.id) >= e.stopIdx) &&
        n.site === "IN",
    });
  }
};
