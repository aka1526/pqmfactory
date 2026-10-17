import { SITES } from "@/lib/data/sites";
import { plural, tr } from "@/lib/i18n";
import { jevPost } from "@/lib/jev/client";
import { JEV } from "@/lib/jev/flag";
import { vehicleEta } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { startReplay, stopReplay, useUi } from "@/store/ui-store";
export const INTENT_LABELS = {
  show_site: tr("거점 이동", "Go to site", "ไปที่ไซต์"),
  network: tr("전국 네트워크", "National network", "เครือข่ายทั่วประเทศ"),
  follow_story: tr("택배 여정 따라가기", "Follow parcel journey", "ติดตามเส้นทางพัสดุ"),
  find_vehicle: tr("차량 찾기", "Find vehicle", "ค้นหารถ"),
  find_forklift: tr("지게차 찾기", "Find forklift", "ค้นหาโฟล์คลิฟต์"),
  set_speed: tr("속도 변경", "Change speed", "เปลี่ยนความเร็ว"),
  rewind: tr("되감기", "Rewind", "ย้อนเวลา"),
  live: tr("LIVE로", "Back to LIVE", "กลับสู่ LIVE"),
  none: tr("관제와 무관", "Not a control command", "ไม่ใช่คำสั่งควบคุม"),
};
export const MINUTE_PRESETS = {
  m5: 5,
  m10: 10,
  m15: 15,
  m20: 20,
  m30: 30,
  m45: 45,
  m60: 60,
};
export const TOPIC_LABELS = {
  incident: tr("돌발 상황", "Incident", "เหตุฉุกเฉิน"),
  gate: tr("정문 혼잡", "Gate congestion", "ประตูแออัด"),
  report: tr("현장 보고", "Field report", "รายงานหน้างาน"),
  vessel: tr("선사 통보", "Shipping line notice", "ประกาศจากสายเรือ"),
  driver: tr("기사 메시지", "Driver message", "ข้อความจากคนขับ"),
};
export const KIND_LABELS = {
  wing: tr("5톤 윙바디", "5-ton wing-body", "วิงบอดี้ 5 ตัน"),
  box: tr("11톤 간선", "11-ton linehaul", "สายหลัก 11 ตัน"),
  van: tr("1톤 배송", "1-ton delivery", "รถส่ง 1 ตัน"),
  reefer: tr("냉동탑차", "Reefer truck", "รถห้องเย็น"),
  trailer: tr("트레일러", "Trailer", "เทรลเลอร์"),
};
export const STATE_LABELS = {
  highway: tr("간선 주행 중", "On the highway", "อยู่บนทางด่วน"),
  loading: tr("상차 중", "Loading", "ขนขึ้น"),
  unloading: tr("하차 중", "Unloading", "กำลังขนลง"),
  waiting: tr("도크 대기", "Waiting for dock", "รอด็อก"),
  delivering: tr("배송 중", "Delivering", "กำลังจัดส่ง"),
};
export const SORT_LABELS = {
  latest: tr("제일 늦는 순", "Latest first", "ช้าที่สุดก่อน"),
  most_cargo: tr("많이 실은 순", "Most cargo first", "บรรทุกมากที่สุดก่อน"),
};
export const FORK_FILTER_LABELS = {
  low_battery: tr("배터리 부족", "Low battery", "แบตเตอรี่ต่ำ"),
  working: tr("작업 중", "Working", "กำลังทำงาน"),
  idle: tr("대기 중", "Idle", "ว่าง"),
};
export const SPEED_PRESETS = {
  x1: 1,
  x2: 2,
  x4: 4,
  x8: 8,
};
export const BATTERY_LOW = 0.5;
export const LATE_RATIO = 0.45;
export function cargoKg(e) {
  return e.kind === "wing"
    ? e.cargo.filter(Boolean).length * 100
    : e.kind === "box"
      ? e.site === "IN"
        ? e.cargoTotal - e.cargoDone
        : e.cargoDone
      : e.kind === "trailer"
        ? e.container
          ? 1e3
          : 0
        : e.cargoDone;
}
export function matchesState(e, t) {
  return t === "delivering"
    ? e.phase === "delivering" || (e.kind === "van" && e.site === "TW")
    : e.phase === t;
}
export async function askJev(e) {
  let t = performance.now();
  if (!JEV.on)
    return {
      text: e,
      ms: 0,
      chips: [],
      matches: [],
      ok: false,
      action: "off",
      confidence: 0,
      summary: tr(
        "Jev가 꺼져 있어요. 상단 Jev 스위치를 켜면 말로 명령할 수 있어요",
        "Jev is off. Turn on the Jev switch at the top to give commands in plain words",
        "Jev ปิดอยู่ เปิดสวิตช์ Jev ด้านบนเพื่อสั่งงานด้วยภาษาพูด",
      ),
    };
  let n = await jevPost("/api/jev/command", {
    text: e,
  });
  let r = performance.now() - t;
  let i = useUi.getState();
  let a = {
    text: e,
    ms: r,
    chips: [],
    matches: [],
  };
  if (!n)
    return {
      ...a,
      ok: false,
      action: "error",
      confidence: 0,
      summary: tr(
        "Jev에 연결하지 못했어요. 잠시 후 다시 시도해 주세요",
        "Could not reach Jev. Please try again shortly",
        "เชื่อมต่อ Jev ไม่ได้ โปรดลองใหม่อีกครั้ง",
      ),
    };
  let o = n.answers;
  let s = (e, t) => (o[e].confidence >= BATTERY_LOW ? o[e].choice : t);
  let c = o.action.choice;
  let l = [
    {
      label: INTENT_LABELS[c] ?? c,
      confidence: o.action.confidence,
    },
  ];
  let u = (e, t, n) => {
    let r = s(e, n);
    r !== n &&
      t[r] &&
      l.push({
        label: t[r],
        confidence: o[e].confidence,
      });
    return r;
  };
  let d = (e, t, n: any = []) => ({
    ...a,
    ok: e,
    action: c,
    confidence: o.action.confidence,
    chips: l,
    summary: t,
    matches: n,
  });
  if (c === "none" || o.action.confidence < LATE_RATIO)
    return d(
      false,
      tr(
        '관제 명령으로 이해하지 못했어요. 예: "부산 항만 보여줘", "배터리 부족한 지게차"',
        'Not understood as a control command. E.g. "Show Busan port", "Forklifts with low battery"',
        'ไม่เข้าใจว่าเป็นคำสั่งควบคุม เช่น "Show Busan port", "Forklifts with low battery"',
      ),
    );
  let f = u("site", Object.fromEntries(Object.entries(SITES).map(([e, t]: any) => [e, t.name])), "none");
  if (c === "show_site")
    return f === "none"
      ? d(
          false,
          tr(
            "어느 거점인지 확실하지 않아요. 거점 이름을 함께 말해 주세요",
            "Not sure which site. Please include the site name",
            "ไม่แน่ใจว่าเป็นไซต์ไหน โปรดระบุชื่อไซต์",
          ),
        )
      : (i.setSite(f),
        d(
          true,
          tr(
            `${SITES[f].name}(으)로 이동했어요`,
            `Moved to ${SITES[f].name}`,
            `ย้ายไปที่ ${SITES[f].name} แล้ว`,
          ),
        ));
  if (c === "network") {
    i.showNetwork();
    return d(
      true,
      tr("전국 네트워크를 보여 드려요", "Showing the national network", "กำลังแสดงเครือข่ายทั่วประเทศ"),
    );
  }
  if (c === "follow_story") {
    i.select(
      {
        kind: "story",
        id: "story",
      },
      sim.storyPos().site,
    );
    return d(
      true,
      tr(
        `택배 ${sim.story.no}의 여정을 따라갑니다`,
        `Following the journey of parcel ${sim.story.no}`,
        `กำลังติดตามเส้นทางของพัสดุ ${sim.story.no}`,
      ),
    );
  }
  if (c === "set_speed") {
    let e = u(
      "speed",
      {
        x1: "×1",
        x2: "×2",
        x4: "×4",
        x8: "×8",
      },
      "none",
    );
    return e === "none"
      ? d(false, tr("몇 배속인지 확실하지 않아요", "Not sure which speed", "ไม่แน่ใจว่าเป็นความเร็วเท่าไร"))
      : (i.setSpeed(SPEED_PRESETS[e]),
        d(
          true,
          tr(
            `시뮬레이션을 ×${SPEED_PRESETS[e]}로 바꿨어요`,
            `Simulation set to ×${SPEED_PRESETS[e]}`,
            `ตั้งการจำลองเป็น ×${SPEED_PRESETS[e]} แล้ว`,
          ),
        ));
  }
  if (c === "live")
    return i.replay.on
      ? (stopReplay(), d(true, tr("LIVE로 돌아왔어요", "Back to LIVE", "กลับสู่ LIVE")))
      : d(true, tr("이미 LIVE예요", "Already LIVE", "เป็น LIVE อยู่แล้ว"));
  if (c === "rewind") {
    let { t0: e, t1: t }: any = sim.history.range();
    let n = u(
      "minutes_ago",
      Object.fromEntries(
        Object.entries(MINUTE_PRESETS).map(([e, t]: any) => [
          e,
          tr(`${t}분 전`, `${t} min ago`, `${t} นาทีก่อน`),
        ]),
      ),
      "none",
    );
    let r = u("event", TOPIC_LABELS, "none");
    let a = n === "none" ? null : t - MINUTE_PRESETS[n] * 60;
    let o = a;
    let s = "";
    let c = (e) => (a === null ? e : e.filter((e) => Math.abs(e.t - a) <= 600));
    if (r === "gate") {
      let n = f !== "none" && f !== "TW" ? f : null;
      let r = c(
        sim.gateLog.entries.filter(
          (r) => r.dir === "in" && r.t >= e && r.t <= t && (!n || r.gate === n) && (r.wait ?? 0) >= 60,
        ),
      ).sort((e, t) => (t.wait ?? 0) - (e.wait ?? 0))[0];
      r &&
        ((o = r.t - (r.wait ?? 0) / 2),
        (s = tr(
          `${SITES[r.gate].name} 정문에서 ${r.vehicle}이(가) ${Math.round((r.wait ?? 0) / 60)}분 기다리던 때`,
          `when ${r.vehicle} waited ${Math.round((r.wait ?? 0) / 60)} min at the ${SITES[r.gate].name} gate`,
          `ตอนที่ ${r.vehicle} รอ ${Math.round((r.wait ?? 0) / 60)} นาทีที่ประตู ${SITES[r.gate].name}`,
        )));
    } else if (r !== "none") {
      let n = c(
        sim.history
          .events(e, t)
          .filter(
            (e) =>
              e.kind === r &&
              (f === "none" || r !== "report" || sim.reports.some((t) => t.time === e.t && t.site === f)),
          ),
      );
      let i = a === null ? n[n.length - 1] : n.sort((e, t) => Math.abs(e.t - a) - Math.abs(t.t - a))[0];
      i && ((o = i.t), (s = i.label));
    }
    if (r !== "none" && !s) {
      if (a === null)
        return d(
          false,
          tr(
            `지난 60분 기록에 ${f === "none" ? "" : `${SITES[f].name} `}${TOPIC_LABELS[r]}이(가) 없어요`,
            `No ${TOPIC_LABELS[r].toLowerCase()}${f === "none" ? "" : ` at ${SITES[f].name}`} in the last 60 min`,
            `ไม่มี${TOPIC_LABELS[r]}${f === "none" ? "" : `ที่ ${SITES[f].name}`} ใน 60 นาทีที่ผ่านมา`,
          ),
        );
      s = tr(
        `그 무렵 ${TOPIC_LABELS[r]} 기록은 없어 말씀하신 시각으로`,
        `no ${TOPIC_LABELS[r].toLowerCase()} around then, so to the time you asked`,
        `ช่วงนั้นไม่มี${TOPIC_LABELS[r]} จึงย้อนไปยังเวลาที่ขอ`,
      );
    }
    o === null && (o = t - 900);
    i.setTimeline(true);
    startReplay(Math.max(e, o), false);
    f !== "none" && i.setSite(f);
    let l = Math.round((t - Math.max(e, o)) / 60);
    return d(
      true,
      tr(
        `${l}분 전으로 되감았어요${s ? ` · ${s}` : ""}. 아래 막대에서 재생하거나 LIVE로 돌아갈 수 있어요`,
        `Rewound ${l} min${s ? ` · ${s}` : ""}. Play from the bar below or go back to LIVE`,
        `ย้อนกลับ ${l} นาที${s ? ` · ${s}` : ""} กดเล่นจากแถบด้านล่างหรือกลับสู่ LIVE`,
      ),
    );
  }
  if (c === "find_forklift") {
    let e = u("forklift", FORK_FILTER_LABELS, "any");
    let t = sim.forklifts.filter((e) => f === "none" || e.site === f);
    e === "low_battery" && (t = t.filter((e) => e.battery < 35));
    e === "working" && (t = t.filter((e) => ["toJob", "unloading", "loading", "putaway"].includes(e.status)));
    e === "idle" && (t = t.filter((e) => e.status === "idle" || e.status === "parking"));
    t.sort((e, t) => e.battery - t.battery);
    let n = t.map((e) => ({
      sel: {
        kind: "forklift",
        id: e.id,
      },
      site: e.site,
      title: e.id,
      sub: tr(
        `${SITES[e.site].code} · 배터리 ${Math.round(e.battery)}%`,
        `${SITES[e.site].code} · Battery ${Math.round(e.battery)}%`,
        `${SITES[e.site].code} · แบตเตอรี่ ${Math.round(e.battery)}%`,
      ),
    }));
    return n.length
      ? (i.select(n[0].sel, n[0].site),
        d(
          true,
          tr(
            `지게차 ${n.length}대를 찾았어요`,
            `Found ${n.length} ${plural(n.length, "forklift")}`,
            `พบโฟล์คลิฟต์ ${n.length} คัน`,
          ),
          n,
        ))
      : d(
          true,
          tr(
            "조건에 맞는 지게차가 지금은 없어요",
            "No forklifts match right now",
            "ตอนนี้ไม่มีโฟล์คลิฟต์ที่ตรงเงื่อนไข",
          ),
        );
  }
  if (c === "find_vehicle") {
    let e = u("vehicle_kind", KIND_LABELS, "any");
    let t = u("vehicle_status", STATE_LABELS, "any");
    let n = u("rank", SORT_LABELS, "none");
    let r = (n) =>
      sim.vehicles.filter(
        (r) =>
          r.visible &&
          (e === "any" || r.kind === e) &&
          (!n || t === "any" || matchesState(r, t)) &&
          (f === "none" || r.site === f || r.dest === f),
      );
    let a = r(true);
    let o = false;
    !a.length && t !== "any" && ((a = r(false)), (o = true));
    n === "latest"
      ? a.sort((e, t) => (vehicleEta(t)?.min ?? -1) - (vehicleEta(e)?.min ?? -1))
      : n === "most_cargo" && a.sort((e, t) => cargoKg(t) - cargoKg(e));
    let s = a.map((e) => {
      let t = vehicleEta(e);
      return {
        sel: {
          kind: "vehicle",
          id: e.id,
        },
        site: e.site,
        title: e.id,
        sub: `${SITES[e.site].code} · ${t ? tr(`${t.min}분`, `${t.min} min`, `${t.min} นาที`) : tr("작업 중", "Working", "กำลังทำงาน")}`,
      };
    });
    if (!s.length)
      return d(
        true,
        tr("조건에 맞는 차량이 지금은 없어요", "No vehicles match right now", "ตอนนี้ไม่มีรถที่ตรงเงื่อนไข"),
      );
    i.select(s[0].sel, s[0].site);
    let c =
      n === "none"
        ? tr(
            `차량 ${s.length}대를 찾았어요`,
            `Found ${s.length} ${plural(s.length, "vehicle")}`,
            `พบโฟล์คลิฟต์ ${s.length} คัน`,
          )
        : tr(
            `${s[0].title}이(가) ${SORT_LABELS[n].replace(" 순", "")} 차량이에요`,
            n === "latest" ? `${s[0].title} is the latest vehicle` : `${s[0].title} carries the most cargo`,
            n === "latest" ? `${s[0].title} คือรถที่ช้าที่สุด` : `${s[0].title} บรรทุกมากที่สุด`,
          );
    return d(
      true,
      o
        ? tr(
            `${STATE_LABELS[t]} 차량은 없어서 조건을 넓혔어요. ${c}`,
            `No vehicles ${STATE_LABELS[t].toLowerCase()}, so I widened the search. ${c}`,
            `ไม่มีรถที่${STATE_LABELS[t]} จึงขยายการค้นหา ${c}`,
          )
        : c,
      s,
    );
  }
  return d(
    false,
    tr("아직 지원하지 않는 명령이에요", "That command is not supported yet", "ยังไม่รองรับคำสั่งนี้"),
  );
}
