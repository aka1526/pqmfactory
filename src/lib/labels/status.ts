import { CARRIERS, ITEMS } from "@/lib/data/content";
import { SITES } from "@/lib/data/sites";
import { isEn, plural, tr } from "@/lib/i18n";
import { ROBOT_TASKS, describePerson, isIdleLabel, siteAt } from "@/lib/labels/people";
import { sim } from "@/lib/sim/world";
import { VAN_BOX_SLOTS, VAN_DIMS, offsetPolar } from "@/lib/sites/gonjiam-layout";
import { TW_STOPS } from "@/lib/sites/town-layout";
export const pad2b = (e) => String(Math.floor(e)).padStart(2, "0");
export function fmtClock(e) {
  let t = ((e % 86400) + 86400) % 86400;
  return `${pad2b(t / 3600)}:${pad2b((t % 3600) / 60)}`;
}
export const fmtNum = (e) => Math.round(e).toLocaleString("ko-KR");
export const PHASE_LABELS = {
  offsite: [tr("지도 밖 운행", "Off map", "นอกแผนที่"), "gray"],
  highway: [tr("간선 주행", "On highway", "บนทางด่วน"), "blue"],
  enroute: [tr("진입 중", "Entering", "กำลังเข้า"), "blue"],
  gate: [tr("게이트 통과", "Passing gate", "ผ่านประตู"), "amber"],
  inbound: [tr("구내 이동", "Moving on site", "เคลื่อนที่ในไซต์"), "blue"],
  docking: [tr("도킹 중", "Docking", "กำลังเทียบด็อก"), "blue"],
  waiting: [tr("도크 대기", "Dock wait", "รอด็อก"), "amber"],
  departing: [tr("출차", "Exit", "ออก"), "gray"],
  closing: [tr("작업 완료", "Work done", "งานเสร็จ"), "green"],
  returning: [tr("복귀 중", "Returning", "กำลังกลับ"), "blue"],
  delivering: [tr("배송 중", "Delivering", "กำลังจัดส่ง"), "blue"],
  craning: [tr("ARMG 반출입", "ARMG handling", "ARMG กำลังทำงาน"), "amber"],
  inspecting: [tr("세관 X-ray 검사", "Customs X-ray", "เอกซเรย์ศุลกากร"), "red"],
  yard: [tr("야드 대기", "Yard wait", "รอในลาน"), "amber"],
  restArea: [tr("휴게소 진입", "Entering rest area", "เข้าจุดพักรถ"), "blue"],
  resting: [tr("휴게 중", "Resting", "พักอยู่"), "green"],
  swap: [tr("기사 교대", "Driver swap", "สลับคนขับ"), "blue"],
};
export const WORK_LABELS = {
  wing: {
    unloading: [tr("하차 중", "Unloading", "กำลังขนลง"), "green"],
    loading: [tr("상차 중", "Loading", "ขนขึ้น"), "green"],
    inbound: [tr("하차장 이동", "To unloading bay", "ไปช่องขนลง"), "blue"],
  },
  box: {
    unloading: [tr("하차 중", "Unloading", "กำลังขนลง"), "green"],
    loading: [tr("상차 중", "Loading", "ขนขึ้น"), "green"],
    inbound: [tr("도크 이동", "To dock", "ไปด็อก"), "blue"],
  },
  van: {
    loading: [tr("상차 중", "Loading", "ขนขึ้น"), "green"],
    inbound: [tr("분류장 이동", "To sort area", "ไปพื้นที่คัดแยก"), "blue"],
    departing: [tr("배송 출발", "Out for delivery", "ออกจัดส่ง"), "blue"],
    offsite: [tr("시내 배송 중", "City delivery", "จัดส่งในเมือง"), "gray"],
  },
  reefer: {
    loading: [tr("냉동 상차", "Reefer loading", "ขนขึ้นรถห้องเย็น"), "green"],
    offsite: [tr("새벽배송 운행", "Dawn delivery run", "วิ่งส่งเช้ามืด"), "gray"],
  },
  trailer: {
    unloading: [tr("컨테이너 하역", "Container unloading", "ขนตู้ลง"), "green"],
    inbound: [tr("구내 이동", "Moving on site", "เคลื่อนที่ในไซต์"), "blue"],
  },
};
export function vehicleStatus(e) {
  if (e.kind === "van" && e.phase === "delivering" && e.walk.on)
    return {
      label: DROP_LABELS[e.walk.mode] ?? tr("문 앞 배송", "Doorstep delivery", "ส่งถึงหน้าประตู"),
      tone: "green",
    };
  let [t, n]: any = WORK_LABELS[e.kind][e.phase] ??
    PHASE_LABELS[e.phase] ?? [tr("대기", "Waiting", "กำลังรอ"), "gray"];
  return {
    label: t,
    tone: n,
  };
}
export const DROP_LABELS = {
  door: tr("문 앞 배송", "Doorstep delivery", "ส่งถึงหน้าประตู"),
  guard: tr("경비실 맡김", "Security office", "ป้อมยาม"),
  locker: tr("무인택배함", "Parcel locker", "ตู้รับพัสดุ"),
  handover: tr("직접 전달", "Hand-over", "ส่งมอบกับมือ"),
  reschedule: tr("재배송 예약", "Redelivery booked", "นัดส่งใหม่แล้ว"),
  confirm: tr("확인 통화", "Confirm call", "โทรยืนยัน"),
  moved: tr("다음 차로 이관", "Moved to next van", "ย้ายไปรถคันถัดไป"),
};
export const DROP_SHORT = {
  door: tr("문 앞", "Doorstep", "หน้าประตู"),
  guard: tr("경비실", "Security office", "ป้อมยาม"),
  locker: tr("무인택배함", "Parcel locker", "ตู้รับพัสดุ"),
  handover: tr("직접 전달", "Hand-over", "ส่งมอบกับมือ"),
  reschedule: tr("재배송", "Redelivery", "ส่งใหม่"),
  unspecified: tr("지정 없음 → 문 앞", "None → Doorstep", "ไม่ระบุ → หน้าประตู"),
  confirm: tr("확인 필요", "Needs check", "ต้องตรวจสอบ"),
};
export function vehicleKindName(e) {
  return {
    wing: tr("5톤 윙바디 (간선)", "5-ton wing-body (linehaul)", "วิงบอดี้ 5 ตัน (สายหลัก)"),
    box: tr("11톤 간선 탑차", "11-ton linehaul box truck", "รถตู้ทึบสายหลัก 11 ตัน"),
    van: tr("1톤 배송 탑차", "1-ton delivery van", "รถส่งของ 1 ตัน"),
    reefer: tr("5톤 냉동탑차", "5-ton reefer truck", "รถห้องเย็น 5 ตัน"),
    trailer: tr("40ft 컨테이너 트레일러", "40ft container trailer", "เทรลเลอร์ตู้ 40 ฟุต"),
  }[e.kind];
}
export function vehicleService(e) {
  return e.kind === "van"
    ? tr("누리택배", "Nuri Parcel", "นูรี พาร์เซล")
    : e.kind === "reefer"
      ? tr("새벽팜 콜드체인", "Dawn Farm Cold Chain", "ดอว์นฟาร์ม โคลด์เชน")
      : CARRIERS[e.carrier].name;
}
export function siteCode(e) {
  return e ? (e === "OFF" ? tr("지도 밖", "Off map", "นอกแผนที่") : SITES[e].code) : "";
}
export function vehicleSlotLabel(e) {
  return e.res < 0 && e.kind !== "trailer"
    ? "-"
    : e.kind === "trailer"
      ? e.site === "BS"
        ? tr(
            `야드 블록 ${"ABCD"[e.crane]} 육측`,
            `Yard block ${"ABCD"[e.crane]} landside`,
            `บล็อกลาน ${"ABCD"[e.crane]} ฝั่งบก`,
          )
        : tr("CY 하역장", "CY unloading area", "พื้นที่ขนลง CY")
      : e.kind === "reefer"
        ? (sim.icReefers[e.res]?.id ?? "-")
        : e.kind === "van"
          ? e.home === "IN"
            ? (sim.inSlots[e.res]?.id ?? "-")
            : (sim.slots[e.res]?.id ?? "-")
          : e.kind === "wing"
            ? e.site === "IC"
              ? (sim.icBays[e.res]?.id ?? "-")
              : (sim.bays[e.res]?.id ?? "-")
            : e.home === "AP" && e.site === "AP"
              ? (sim.apDocks[e.res]?.id ?? "-")
              : e.home === "DJ" && e.site === "DJ"
                ? (sim.djDocks[e.res]?.id ?? "-")
                : e.site === "IN"
                  ? (sim.inDocks[e.res]?.id ?? "-")
                  : (sim.docks[e.res]?.id ?? "-");
}
export function isOnSiteRoute(e) {
  return (
    ["enroute", "gate", "inbound", "docking", "highway", "returning", "departing", "delivering"].includes(
      e.phase,
    ) && !e.walk.on
  );
}
export function vehicleEta(e) {
  if (e.route && !e.route.done && isOnSiteRoute(e)) {
    let t = (e.route.remainingTime() * 12) / sim.legFactor(e, e.route.leg);
    return {
      clock: sim.clock + t,
      min: Math.max(1, Math.round(t / 60)),
    };
  }
  if (e.phase === "unloading" || e.phase === "loading") {
    let t =
      (e.cargoTotal - e.cargoDone) *
      (e.kind === "wing" ? 14 : e.kind === "box" ? 1 / 18 : e.kind === "reefer" ? 2.5 : 0.18) *
      12;
    return {
      clock: sim.clock + t,
      min: Math.max(1, Math.round(t / 60)),
    };
  }
  return null;
}
export function cargoProgress(e) {
  return e.kind === "wing"
    ? tr(
        `${e.cargoDone}/${e.cargoTotal} 파렛트 ${e.site === "IC" ? "상차" : "하차"}`,
        `${e.cargoDone}/${e.cargoTotal} ${plural(e.cargoTotal, "pallet")} ${e.site === "IC" ? "loaded" : "unloaded"}`,
        `${e.site === "IC" ? "ขนขึ้นแล้ว" : "ขนลงแล้ว"} ${e.cargoDone}/${e.cargoTotal} พาเลท`,
      )
    : e.kind === "box"
      ? tr(
          `${fmtNum(e.cargoDone)}/${fmtNum(e.cargoTotal)} 박스 ${e.site === "IN" ? "하차" : "상차"}`,
          `${fmtNum(e.cargoDone)}/${fmtNum(e.cargoTotal)} ${plural(e.cargoTotal, "box", "boxes")} ${e.site === "IN" ? "unloaded" : "loaded"}`,
          `${e.site === "IN" ? "ขนลงแล้ว" : "ขนขึ้นแล้ว"} ${fmtNum(e.cargoDone)}/${fmtNum(e.cargoTotal)} กล่อง`,
        )
      : e.kind === "reefer"
        ? tr(
            `${Math.floor(e.cargoDone)}/${e.cargoTotal} 냉장 롤테이너`,
            `${Math.floor(e.cargoDone)}/${e.cargoTotal} chilled roll ${plural(e.cargoTotal, "cage")}`,
            `${Math.floor(e.cargoDone)}/${e.cargoTotal} โรลเคจแช่เย็น`,
          )
        : e.kind === "trailer"
          ? e.container
            ? tr("40ft 1개 적재", "1 × 40ft loaded", "บรรทุก 40 ฟุต × 1")
            : tr("공차", "Empty", "ว่างเปล่า")
          : e.home === "IN" && e.site === "TW"
            ? tr(
                `${e.delivered}/${e.stops.length}곳 배송`,
                `${e.delivered}/${e.stops.length} ${plural(e.stops.length, "stop")} delivered`,
                `ส่งแล้ว ${e.delivered}/${e.stops.length} จุด`,
              )
            : tr(
                `${e.cargoDone}/${e.cargoTotal} 박스 상차`,
                `${e.cargoDone}/${e.cargoTotal} ${plural(e.cargoTotal, "box", "boxes")} loaded`,
                `ขนขึ้นแล้ว ${e.cargoDone}/${e.cargoTotal} กล่อง`,
              );
}
export function cargoDoneCount(e) {
  return e.kind === "box"
    ? /^(빈 차 회송|Empty)/i.test(e.shipment.customer) && e.phase !== "loading"
      ? 0
      : e.site === "IN" && (e.phase === "unloading" || e.phase === "closing")
        ? e.cargoTotal - e.cargoDone
        : e.cargoDone
    : e.cargoDone;
}
export function cargoSummary(e) {
  if (e.kind === "wing") {
    let t = e.cargo.filter(Boolean).length;
    let n = e.cargo.reduce((e, t) => e + (t ? (sim.pallets.get(t)?.kg ?? 0) : 0), 0);
    return t
      ? tr(
          `${t} 파렛트 · ${(n / 1e3).toFixed(1)} t`,
          `${t} ${plural(t, "pallet")} · ${(n / 1e3).toFixed(1)} t`,
          `${t} พาเลท · ${(n / 1e3).toFixed(1)} ตัน`,
        )
      : tr("공 파렛트", "Empty pallets", "พาเลทเปล่า");
  }
  return e.kind === "box"
    ? tr(
        `택배 ${fmtNum(cargoDoneCount(e))}박스`,
        `${fmtNum(cargoDoneCount(e))} ${plural(cargoDoneCount(e), "parcel")}`,
        `${fmtNum(cargoDoneCount(e))} พัสดุ`,
      )
    : e.kind === "reefer"
      ? tr(
          `냉장 롤테이너 ${Math.floor(e.cargoDone)}대`,
          `${Math.floor(e.cargoDone)} chilled roll ${plural(Math.floor(e.cargoDone), "cage")}`,
          `${Math.floor(e.cargoDone)} โรลเคจแช่เย็น`,
        )
      : e.kind === "trailer"
        ? e.container
          ? tr("40ft 수입 컨테이너", "40ft import container", "ตู้นำเข้า 40 ฟุต")
          : tr("공차", "Empty", "ว่างเปล่า")
        : tr(
            `택배 ${e.cargoDone}박스`,
            `${e.cargoDone} ${plural(e.cargoDone, "parcel")}`,
            `${e.cargoDone} พัสดุ`,
          );
}
export const FORKLIFT_LABELS = {
  idle: [tr("대기", "Idle", "ว่าง"), "gray"],
  toJob: [tr("이동 중", "Moving", "กำลังเคลื่อนที่"), "blue"],
  unloading: [tr("하차 작업", "Unloading", "กำลังขนลง"), "green"],
  loading: [tr("상차 작업", "Loading", "ขนขึ้น"), "green"],
  putaway: [tr("입고 운반", "Put-away", "จัดเก็บ"), "green"],
  returning: [tr("복귀 중", "Returning", "กำลังกลับ"), "blue"],
  toCharge: [tr("충전 이동", "To charger", "ไปแท่นชาร์จ"), "amber"],
  charging: [tr("충전 중", "Charging", "กำลังชาร์จ"), "amber"],
  parking: [tr("주차 이동", "To parking", "ไปที่จอด"), "gray"],
};
export function forkliftStatus(e) {
  let [t, n]: any = FORKLIFT_LABELS[e.status];
  return {
    label: t,
    tone: n,
  };
}
export function forkliftDetail(e) {
  if (e.status === "charging")
    return tr(
      `${sim.chargers[e.charger]?.id ?? ""} 충전기에서 충전 중`,
      `Charging at ${sim.chargers[e.charger]?.id ?? ""}`,
      `กำลังชาร์จที่ ${sim.chargers[e.charger]?.id ?? ""}`,
    );
  if (e.status === "toCharge") return tr("충전 구역으로 이동", "To charging area", "ไปพื้นที่ชาร์จ");
  if (e.status === "returning")
    return e.site === "IC"
      ? tr("상차 완료 · 다음 파렛트", "Loaded · next pallet", "ขนขึ้นแล้ว · พาเลทถัดไป")
      : tr("입고 완료 · 다음 작업 대기", "Stored · awaiting next job", "เก็บแล้ว · รองานถัดไป");
  if (e.job) {
    let t = sim.vehicle(e.job.vehicleId);
    let n = t ? vehicleSlotLabel(t) : "";
    return e.status === "putaway"
      ? `${e.carrying ?? ""} → ${sim.doors[t?.res ?? 0]?.id ?? tr("입고문", "Inbound door", "ประตูขาเข้า")}`
      : e.site === "IC"
        ? `${e.carrying ?? tr("파렛트", "Pallet", "พาเลท")} → ${e.job.vehicleId} · ${n}`
        : tr(
            `${e.job.vehicleId} 하차 · ${n}`,
            `Unloading ${e.job.vehicleId} · ${n}`,
            `กำลังขนลง ${e.job.vehicleId} · ${n}`,
          );
  }
  return tr("작업 대기", "Awaiting job", "รองาน");
}
export function palletStatus(e) {
  return e.state === "onTruck"
    ? {
        label: tr("차량 적재", "On truck", "อยู่บนรถ"),
        tone: "blue",
        where: tr(`${e.vehicleId} 적재함`, `${e.vehicleId} cargo bed`, `กระบะบรรทุก ${e.vehicleId}`),
      }
    : e.state === "onFork"
      ? {
          label: tr("운반 중", "Moving", "กำลังเคลื่อนที่"),
          tone: "green",
          where: tr(`${e.forkliftId} 포크`, `${e.forkliftId} forks`, `งาของ ${e.forkliftId}`),
        }
      : e.state === "stored"
        ? {
            label: tr("입고 완료", "Stored", "จัดเก็บแล้ว"),
            tone: "gray",
            where: tr("본동 랙 보관", "Main building rack", "ชั้นวางอาคารหลัก"),
          }
        : e.state === "line"
          ? {
              label: e.wrapped
                ? tr("출고 대기", "Ready to ship", "พร้อมส่ง")
                : tr("랩핑 중", "Wrapping", "กำลังพันฟิล์ม"),
              tone: e.wrapped ? "blue" : "amber",
              where: tr("이천 FC 출고 라인", "Icheon FC outbound line", "ไลน์ขาออกอีชอน FC"),
            }
          : {
              label: e.pinned
                ? tr("확인 필요", "Needs check", "ต้องตรวจสอบ")
                : tr("적치", "Put-away", "จัดเก็บ"),
              tone: e.pinned ? "amber" : "gray",
              where: tr("입고 적치장", "Inbound staging area", "พื้นที่พักสินค้าขาเข้า"),
            };
}
export function selectionSite(e) {
  if (e.kind === "site") return e.id;
  if (e.kind === "vehicle") {
    let t = sim.vehicle(e.id);
    return t ? (t.dest && t.dest !== "OFF" && t.phase === "highway" ? t.dest : t.site) : undefined;
  }
  if (e.kind === "forklift") return sim.forklift(e.id)?.site;
  if (e.kind === "pallet") return sim.pallets.get(e.id)?.site;
  if (e.kind === "charger") return sim.chargers.find((t) => t.id === e.id)?.site;
  if (e.kind === "crane") return "BS";
  if (e.kind === "aircraft") return "AP";
  if (e.kind === "sorter") return e.id === "S2" ? "IN" : "GJ";
  if (e.kind === "story") return sim.journeyPos(e.id).site;
  if (e.kind === "dock") return dockInfo(e.id)?.site;
  if (e.kind === "robot") return "IC";
  if (e.kind === "equip") return "DJ";
  if (e.kind === "mover") {
    let t = sim.life.movers.find((t) => t.id === e.id);
    return t ? (siteAt(t.x, t.z) ?? undefined) : undefined;
  }
}
export function selectionStatus(e) {
  if (e.kind === "vehicle") {
    let t = sim.vehicle(e.id);
    if (!t)
      return {
        title: e.id,
        tone: "gray",
      };
    let n = vehicleStatus(t);
    return {
      title: t.id,
      status: n.label,
      tone: n.tone,
    };
  }
  if (e.kind === "forklift") {
    let t = sim.forklift(e.id);
    if (!t)
      return {
        title: e.id,
        tone: "gray",
      };
    let n = forkliftStatus(t);
    return {
      title: t.id,
      status: n.label,
      tone: n.tone,
    };
  }
  if (e.kind === "pallet") {
    let t = sim.pallets.get(e.id);
    return t
      ? {
          title: t.id,
          status: ITEMS[t.item].name,
          tone: palletStatus(t).tone,
        }
      : {
          title: e.id,
          tone: "gray",
        };
  }
  if (e.kind === "charger") {
    let t = sim.chargers.find((t) => t.id === e.id);
    return {
      title: tr(`충전기 ${e.id}`, `Charger ${e.id}`, `แท่นชาร์จ ${e.id}`),
      status: t?.forklift ? tr("사용 중", "In use", "ใช้งานอยู่") : tr("사용 가능", "Available", "ว่าง"),
      tone: t?.forklift ? "amber" : "green",
    };
  }
  if (e.kind === "dock") {
    let t = dockInfo(e.id);
    return {
      title: e.id,
      status: t?.status,
      tone: t?.tone ?? "gray",
    };
  }
  if (e.kind === "crane")
    return {
      title: craneName(e.id),
      status: craneStatus(e.id),
      tone: "blue",
    };
  if (e.kind === "sorter")
    return {
      title:
        e.id === "S2"
          ? tr("인천 휠소터 S2", "Incheon wheel sorter S2", "เครื่องคัดแยกแบบล้อ S2 อินชอน")
          : e.id === "X1"
            ? tr("크로스벨트 소터 X1", "Cross-belt sorter X1", "เครื่องคัดแยกครอสเบลต์ X1")
            : tr("분류 라인 S1", "Sort line S1", "ไลน์คัดแยก S1"),
      status:
        e.id === "X1"
          ? tr(
              `리젝트 대기 ${sim.hub.deskQ.length + +!!sim.hub.desk.cur}`,
              `Reject queue ${sim.hub.deskQ.length + +!!sim.hub.desk.cur}`,
              `คิวตีกลับ ${sim.hub.deskQ.length + +!!sim.hub.desk.cur}`,
            )
          : tr("가동 중", "Running", "กำลังทำงาน"),
      tone: "green",
    };
  if (e.kind === "story")
    return {
      title: "",
      tone: "blue",
    };
  if (e.kind === "aircraft") {
    let t = sim.airport.aircraft.find((t) => t.id === e.id);
    return {
      title: t?.flight ?? e.id,
      status: t ? aircraftStatus(t) : "",
      tone: "blue",
    };
  }
  if (e.kind === "mover") {
    let t = sim.life.movers.find((t) => t.id === e.id);
    if (!t)
      return {
        title: e.id,
        tone: "gray",
      };
    let n = describePerson(t);
    return {
      title: t.kind === "person" || t.kind === "moto" ? n.name : n.role,
      status: n.doing,
      tone: n.tone,
    };
  }
  if (e.kind === "robot") {
    let t = sim.robots.find((t) => t.id === e.id);
    return {
      title: e.id,
      status: t ? ROBOT_TASKS[t.state] : "",
      tone: "blue",
    };
  }
  if (e.kind === "equip") {
    let t = sim.djwh.equipById(e.id);
    return {
      title: e.id,
      status: t?.task,
      tone: isIdleLabel(t?.task) ? "gray" : "green",
    };
  }
  return {
    title: SITES[e.id]?.name ?? "",
    tone: "blue",
  };
}
export function aircraftStatus(e) {
  let t = sim.airport.stands[e.stand];
  switch (e.phase) {
    case "away":
      return tr("운항 중(지도 밖)", "In flight (off map)", "กำลังบิน (นอกแผนที่)");
    case "approach":
      return tr("착륙 접근 · 활주로 09", "Approach · runway 09", "ร่อนลง · รันเวย์ 09");
    case "rollout":
      return tr("착륙 감속", "Landing rollout", "วิ่งชะลอหลังลงจอด");
    case "taxiIn":
      return tr(
        `지상 이동 → 주기장 ${601 + Math.max(0, e.stand)}`,
        `Taxiing → stand ${601 + Math.max(0, e.stand)}`,
        `ขับเข้า → หลุมจอด ${601 + Math.max(0, e.stand)}`,
      );
    case "parked":
      return t?.label ?? tr("주기 중", "Parked", "จอดอยู่");
    case "pushback":
      return tr("푸시백", "Pushback", "ดันถอย");
    case "taxiOut":
      return tr("지상 이동 → 활주로 09", "Taxiing → runway 09", "ขับออก → รันเวย์ 09");
    case "hold":
      return tr("이륙 허가 대기", "Awaiting takeoff clearance", "รออนุญาตขึ้นบิน");
    case "lineup":
      return tr("활주로 진입", "Lining up", "เข้าตั้งลำ");
    case "takeoff":
      return tr("이륙 활주", "Takeoff roll", "วิ่งขึ้น");
    case "climb":
      return tr("상승 · 출발", "Climbing · departed", "ไต่ระดับ · ออกแล้ว");
  }
}
export function craneStatus(e) {
  let [t, n]: any = e.split("-");
  let r = Number(n);
  let i = sim.port;
  if (t === "sts") {
    let e = i.sts[r];
    return e
      ? e.agv === null
        ? tr("다음 AGV 대기", "Waiting for next AGV", "รอ AGV คันถัดไป")
        : e.acts[0]
          ? e.box
            ? e.trolleyZ > 300
              ? tr("선박에 적하 중", "Loading onto ship", "กำลังขนขึ้นเรือ")
              : tr("AGV에 내려놓는 중", "Setting down on AGV", "กำลังวางลงบน AGV")
            : e.trolleyZ > 300
              ? tr("선박에서 양하 중", "Discharging from ship", "กำลังขนลงจากเรือ")
              : tr("AGV에서 들어 올리는 중", "Lifting from AGV", "กำลังยกจาก AGV")
          : tr("대기", "Idle", "ว่าง")
      : "";
  }
  if (t === "armg") {
    let e = i.armgs[r];
    return e
      ? e.acts.length
        ? e.z < 110
          ? tr("육측 트레일러 반출입", "Landside trailer handling", "ทำงานกับเทรลเลอร์ฝั่งบก")
          : e.z > 250
            ? tr("해측 AGV 반출입", "Seaside AGV handling", "ทำงานกับ AGV ฝั่งทะเล")
            : e.box
              ? tr("장치 위치로 이동", "Moving to stack slot", "เคลื่อนไปช่องวางซ้อน")
              : tr("컨테이너 꺼내는 중", "Picking container", "กำลังหยิบตู้")
        : e.tasks.length
          ? tr("작업 준비", "Preparing job", "เตรียมงาน")
          : tr("대기", "Idle", "ว่าง")
      : "";
  }
  let a = i.agvs[r];
  return a
    ? {
        toBlock: tr(
          `블록 ${"ABCD"[a.block]}로 이동`,
          `To block ${"ABCD"[a.block]}`,
          `ไปบล็อก ${"ABCD"[a.block]}`,
        ),
        atBlock: tr(
          `블록 ${"ABCD"[a.block]} 반출입 대기`,
          `Waiting at block ${"ABCD"[a.block]}`,
          `รอที่บล็อก ${"ABCD"[a.block]}`,
        ),
        toCrane: tr(
          `안벽 크레인 ${a.crane + 1}로 이동`,
          `To quay crane ${a.crane + 1}`,
          `ไปเครนหน้าท่า ${a.crane + 1}`,
        ),
        queue: tr(`크레인 ${a.crane + 1} 대기열`, `Crane ${a.crane + 1} queue`, `คิวเครน ${a.crane + 1}`),
        atCrane: tr(
          `크레인 ${a.crane + 1} 듀얼 사이클`,
          `Crane ${a.crane + 1} dual cycle`,
          `เครน ${a.crane + 1} ดูอัลไซเคิล`,
        ),
        review: tr("적하목록 AI 검토 중", "AI manifest review", "AI ตรวจบัญชีสินค้า"),
      }[a.state]
    : "";
}
export function craneName(e) {
  let [t, n]: any = e.split("-");
  let r = Number(n);
  return t === "sts"
    ? tr(`안벽 크레인 STS-${r + 1}`, `Quay crane STS-${r + 1}`, `เครนหน้าท่า STS-${r + 1}`)
    : t === "armg"
      ? tr(
          `야드 크레인 ARMG-${"ABCD"[r >> 1]}${r % 2 ? "2 육측" : "1 해측"}`,
          `Yard crane ARMG-${"ABCD"[r >> 1]}${r % 2 ? "2 landside" : "1 seaside"}`,
          `เครนลาน ARMG-${"ABCD"[r >> 1]}${r % 2 ? "2 ฝั่งบก" : "1 ฝั่งทะเล"}`,
        )
      : (sim.port.agvs[r]?.id ?? "AGV");
}
export function dockInfo(e) {
  let t = [
    [tr("윙바디 측면 하차장", "Wing-body side unloading bay", "ช่องขนลงด้านข้างวิงบอดี้"), "GJ", sim.bays],
    [tr("레벨러 출고 도크", "Leveler outbound dock", "ด็อกขาออกแบบเลเวลเลอร์"), "GJ", sim.docks],
    [tr("배송 분류장 슬롯", "Delivery sort slot", "ช่องคัดแยกจัดส่ง"), "GJ", sim.slots],
    [tr("윙바디 상차장", "Wing-body loading bay", "ช่องขนขึ้นวิงบอดี้"), "IC", sim.icBays],
    [tr("냉동 도크", "Reefer dock", "ด็อกห้องเย็น"), "IC", sim.icReefers],
    [tr("간선 하차 도크", "Linehaul unloading dock", "ด็อกขนลงสายหลัก"), "IN", sim.inDocks],
    [tr("기사 배송 슬롯", "Driver delivery slot", "ช่องจัดส่งของคนขับ"), "IN", sim.inSlots],
    [tr("항공 화물 도크", "Air cargo dock", "ด็อกคาร์โกทางอากาศ"), "AP", sim.apDocks],
    [tr("대전 하역 도크", "Daejeon handling dock", "ด็อกขนถ่ายแทจอน"), "DJ", sim.djDocks],
  ];
  for (let [n, r, i] of t) {
    let t = i.find((t) => t.id === e);
    if (!t) continue;
    let a = t.vehicle ? (sim.vehicle(t.vehicle) ?? null) : null;
    let o = tr("사용 가능", "Available", "ว่าง");
    let s = "gray";
    if (a) {
      let e = a.site === r;
      e && ["unloading", "loading", "closing"].includes(a.phase)
        ? ((o = vehicleStatus(a).label), (s = "green"))
        : e && a.phase === "departing"
          ? (o = tr("출차 중", "Exiting", "กำลังออก"))
          : r === "IN" && /슬롯|slot/i.test(n) && a.site === "TW"
            ? ((o = tr("배송 중", "Delivering", "กำลังจัดส่ง")), (s = "blue"))
            : ((o = tr("도착 예정", "Arriving", "กำลังเข้า")), (s = "blue"));
    }
    return {
      id: t.id,
      type: n,
      site: r,
      vehicle: a,
      status: o,
      tone: s,
      today: t.today ?? 0,
    };
  }
  return null;
}
export function vehicleTimeline(e) {
  let t = [...e.shipment.times];
  let n = (e, n, r, i) => ({
    label: e,
    sub: n,
    time: t[r] ?? sim.clock,
    state: r < i ? "done" : r === i ? "active" : "todo",
  });
  let r = ["departing", "highway", "enroute", "gate", "inbound", "docking", "returning"].includes(e.phase);
  if (e.kind === "van" && e.home === "IN") {
    let t =
      e.site === "IN"
        ? e.phase === "loading" || e.phase === "closing"
          ? 1
          : e.phase === "departing"
            ? 2
            : 4
        : e.delivered >= e.stops.length
          ? 4
          : 3;
    return [
      n(tr("분류 완료", "Sorted", "คัดแยกแล้ว"), tr("휠소터", "Wheel sorter", "เครื่องคัดแยกแบบล้อ"), 0, t),
      n(
        tr("상차", "Loading", "ขนขึ้น"),
        tr(
          `${e.cargoDone}박스`,
          `${e.cargoDone} ${plural(e.cargoDone, "box", "boxes")}`,
          `${e.cargoDone} พัสดุ`,
        ),
        1,
        t,
      ),
      n(tr("배송 출발", "Depart", "ออกเดินทาง"), tr("누리마을", "Nuri Village", "หมู่บ้านนูรี"), 2, t),
      n(
        tr("배송 중", "Delivering", "กำลังจัดส่ง"),
        tr(
          `${e.delivered}/${e.stops.length}곳`,
          `${e.delivered}/${e.stops.length} ${plural(e.stops.length, "stop")}`,
          `${e.delivered}/${e.stops.length} จุด`,
        ),
        3,
        t,
      ),
      n(tr("복귀", "Return", "กลับ"), tr("인천 서브", "Incheon Sub", "ซับอินชอน"), 4, t),
    ];
  }
  if (e.kind === "trailer") {
    let t =
      e.site === "BS"
        ? e.phase === "craning"
          ? 1
          : e.phase === "inspecting" || e.phase === "departing"
            ? 2
            : 0
        : e.phase === "unloading"
          ? 4
          : 3;
    return [
      n(
        tr("수출 반입", "Export gate-in", "เข้าประตูขาออก"),
        tr("게이트 OCR", "Gate OCR", "OCR ที่ประตู"),
        0,
        t,
      ),
      n(tr("수입 반출", "Import gate-out", "ออกประตูขาเข้า"), `ARMG ${"ABCD"[e.crane]}`, 1, t),
      n(
        tr("통관", "Customs", "ศุลกากร"),
        e.box?.manifest?.flags && e.box.manifest.flags.mismatch > 0.6
          ? tr("X-ray 검사", "X-ray check", "ตรวจเอกซเรย์")
          : tr("서류 통과", "Docs cleared", "เอกสารผ่านแล้ว"),
        2,
        t,
      ),
      n(tr("육상 운송", "Road haul", "ขนส่งทางถนน"), tr("곤지암 CY", "Gonjiam CY", "กนจีอัม CY"), 3, t),
      n(tr("하역·교체", "Unload · swap", "ขนลง · สลับตู้"), "CY", 4, t),
    ];
  }
  let i = e.phase === "loading" || e.phase === "unloading" || e.phase === "closing" ? 3 : r ? 2 : 4;
  let a = e.promise;
  let o = a ? sim.promises.status(e) : null;
  a && o && ((t[1] = a.departed), (t[2] = a.arrived ?? o.eta), (t[3] = a.arrived ?? o.eta));
  let s = o?.incident
    ? tr(
        `돌발 · ${o.incident.split(" · ").pop()}`,
        `Incident · ${o.incident.split(" · ").pop()}`,
        `เหตุฉุกเฉิน · ${o.incident.split(" · ").pop()}`,
      )
    : o?.causes.includes("rest")
      ? tr("간선 · 휴게 포함", "Linehaul · incl. rest stop", "สายหลัก · รวมจุดพักรถ")
      : tr("간선도로", "Highway", "ทางด่วน");
  let c = (e) => (isEn ? e.replace(/^[A-Z]{2}-\d\d /, "") : e.split(" ").slice(-1)[0]);
  return [
    n(tr("배차", "Dispatch", "ปล่อยรถ"), e.shipment.customer, 0, i),
    n(tr("출발", "Depart", "ออกเดินทาง"), c(e.shipment.origin), 1, i),
    n(
      tr("운행", "In transit", "ระหว่างขนส่ง"),
      a && o && !a.arrived
        ? tr(
            `${s} · 예정 ${fmtClock(o.eta)}`,
            `${s} · ETA ${fmtClock(o.eta)}`,
            `${s} · ถึงประมาณ ${fmtClock(o.eta)}`,
          )
        : s,
      2,
      i,
    ),
    n(
      e.phase === "loading" ? tr("상차", "Loading", "ขนขึ้น") : tr("하차", "Unloading", "กำลังขนลง"),
      cargoProgress(e),
      3,
      i,
    ),
    n(tr("완료", "Done", "เสร็จ"), c(e.shipment.dest), 4, i),
  ];
}
export const STORY_STEPS = [
  {
    label: tr("주문·피킹", "Picking", "หยิบสินค้า"),
    sub: tr("이천 FC", "Icheon FC", "อีชอน FC"),
  },
  {
    label: tr("출고 상차", "Loading", "ขนขึ้น"),
    sub: tr("이천 FC", "Icheon FC", "อีชอน FC"),
  },
  {
    label: tr("간선 운송", "Linehaul", "สายหลัก"),
    sub: tr("→ 곤지암", "→ Gonjiam", "→ กนจีอัม"),
  },
  {
    label: tr("허브 분류", "Hub sort", "คัดแยกที่ฮับ"),
    sub: tr("곤지암", "Gonjiam", "กนจีอัม"),
  },
  {
    label: tr("간선 운송", "Linehaul", "สายหลัก"),
    sub: tr("→ 인천", "→ Incheon", "→ อินชอน"),
  },
  {
    label: tr("서브 분류", "Sub sort", "คัดแยกที่ซับ"),
    sub: tr("인천", "Incheon", "อินชอน"),
  },
  {
    label: tr("배송 출발", "Dispatch", "ปล่อยรถ"),
    sub: tr("1톤 탑차", "1-ton van", "รถ 1 ตัน"),
  },
  {
    label: tr("배송 완료", "Delivered", "ส่งแล้ว"),
    sub: tr("누리마을", "Nuri Village", "หมู่บ้านนูรี"),
  },
];
export function storyStepLabel(e) {
  return STORY_STEPS[Math.max(0, Math.min(7, e))]?.label ?? "";
}
export function storyStopName() {
  let e = sim.story;
  let t = TW_STOPS[e.stopId];
  return t ? (t.id.startsWith("A") ? `${t.label} ${e.unit}` : t.label) : "";
}
export function siteActivity(e) {
  if (e === "GJ") {
    let e = sim.bays.filter((e) => e.vehicle).length + sim.docks.filter((e) => e.vehicle).length;
    return tr(
      `도크 ${e}/${sim.bays.length + sim.docks.length} · 분류 ${fmtNum(sim.stats.boxes - sim.stats.boxesBase + 2140)}`,
      `Docks ${e}/${sim.bays.length + sim.docks.length} · Sorted ${fmtNum(sim.stats.boxes - sim.stats.boxesBase + 2140)}`,
      `ด็อก ${e}/${sim.bays.length + sim.docks.length} · คัดแยกแล้ว ${fmtNum(sim.stats.boxes - sim.stats.boxesBase + 2140)}`,
    );
  }
  if (e === "IC")
    return tr(
      `AMR 10대 · 출고 ${sim.stats.icPallets}파렛트`,
      `10 AMRs · ${sim.stats.icPallets} ${plural(sim.stats.icPallets, "pallet")} out`,
      `AMR 10 ตัว · ออกแล้ว ${sim.stats.icPallets} พาเลท`,
    );
  if (e === "IN") {
    let e = sim.vehicles.filter((e) => e.home === "IN" && e.site === "IN").length;
    let t = sim.inSlots.reduce((e, t) => e + t.held, 0) * 8;
    return tr(
      `기사 ${e}/12 대기 · 슈트 ${t}박스`,
      `Drivers ${e}/12 in · Chutes ${t} ${plural(t, "box", "boxes")}`,
      `คนขับเข้า ${e}/12 · ชูต ${t} กล่อง`,
    );
  }
  if (e === "TW") {
    let e = sim.vehicles.filter((e) => e.home === "IN" && e.site === "TW").length;
    return tr(
      `배송 차량 ${e}대 · 완료 ${fmtNum(sim.stats.delivered - sim.stats.deliveredBase)}`,
      `${e} delivery ${plural(e, "van")} · ${fmtNum(sim.stats.delivered - sim.stats.deliveredBase)} done`,
      `รถส่งของ ${e} คัน · เสร็จ ${fmtNum(sim.stats.delivered - sim.stats.deliveredBase)}`,
    );
  }
  if (e === "DJ") {
    let e = sim.djDocks.filter((e) => e.vehicle && sim.vehicle(e.vehicle)?.site === "DJ").length;
    let t = sim.djDocks.reduce((e, t) => e + t.today, 0);
    return tr(
      `도크 ${e}/${sim.djDocks.length} · 간선 ${t}회`,
      `Docks ${e}/${sim.djDocks.length} · ${t} linehaul ${plural(t, "trip")}`,
      `ด็อก ${e}/${sim.djDocks.length} · สายหลัก ${t} เที่ยว`,
    );
  }
  if (e === "AP") {
    let e = sim.airport.aircraft.filter((e) => e.phase === "parked").length;
    return tr(
      `화물기 ${e}/2 주기 · ULD ${sim.airport.stats.uldIn + sim.airport.stats.uldOut}`,
      `Freighters ${e}/2 parked · ULD ${sim.airport.stats.uldIn + sim.airport.stats.uldOut}`,
      `เครื่องบินขนส่งจอด ${e}/2 · ULD ${sim.airport.stats.uldIn + sim.airport.stats.uldOut}`,
    );
  }
  return `STS 3 · AGV 6 · ${fmtNum(sim.teu)} TEU`;
}
export function promiseLabel(e) {
  let t = sim.promises.status(e);
  if (!t) return null;
  if (t.state === "done-ontime")
    return {
      label: tr("약속 안 도착", "Arrived on time", "ถึงตรงเวลา"),
      tone: "green",
      delta: t.delta,
    };
  if (t.state === "done-late")
    return {
      label: tr("약속 지연 도착", "Arrived late", "ถึงล่าช้า"),
      tone: "red",
      delta: t.delta,
    };
  if (t.state === "late") {
    let n = Math.max(1, Math.round((sim.clock - e.promise.win[1]) / 60));
    return {
      label: tr(`지연 +${n}분`, `Late +${n} min`, `ช้า +${n} นาที`),
      tone: "red",
      delta: t.delta,
    };
  }
  if (t.state === "risk") {
    let n = Math.max(1, Math.round((t.eta - e.promise.win[1]) / 60));
    return {
      label: tr(`위험 +${n}분`, `At risk +${n} min`, `เสี่ยงช้า +${n} นาที`),
      tone: "amber",
      delta: t.delta,
    };
  }
  return {
    label: tr("정시", "On time", "ตรงเวลา"),
    tone: "green",
    delta: t.delta,
  };
}
export const ROUTE_BLUE = "#3D63FF";
export function selectionSize(e) {
  if (e.kind === "vehicle") {
    let t = sim.vehicle(e.id);
    return t?.kind === "van"
      ? [2.5, 3.1, 5.6]
      : t?.kind === "box"
        ? [3.2, 4.5, 11.8]
        : t?.kind === "reefer"
          ? [3.1, 4.3, 9.8]
          : t?.kind === "trailer"
            ? [3.2, 4.6, 19]
            : [3.2, 4.4, 11];
  }
  if (e.kind === "forklift") return [1.7, 2.7, 3.7];
  if (e.kind === "pallet") return [1.5, 1.6, 1.5];
  if (e.kind === "charger") return [1.5, 2, 1.2];
  if (e.kind === "dock") return [4.4, 4.6, 4.4];
  if (e.kind === "sorter") return e.id === "X1" ? [34, 3.2, 12] : [41, 3.2, 4.2];
  if (e.kind === "crane")
    return e.id.startsWith("agv") ? [3.4, 4.4, 13.6] : e.id.startsWith("armg") ? [20, 23, 14] : [18, 40, 17];
  if (e.kind === "story") return [1.6, 1.6, 1.6];
  if (e.kind === "aircraft") return [58, 20, 60];
  if (e.kind === "mover") {
    let t = sim.life.movers.find((t) => t.id === e.id);
    return t?.kind === "drone"
      ? [1.6, 0.8, 1.6]
      : t?.kind === "moto"
        ? [1, 1.9, 2.2]
        : t?.kind === "robot"
          ? [0.9, 1.1, 1.2]
          : [0.9, 1.9, 0.9];
  }
  return e.kind === "robot" ? [1.3, 2.4, 1.3] : e.kind === "equip" ? [1.6, 3.4, 3.2] : [76, 13, 38];
}
export function selectionHeading(e) {
  if (e.kind === "vehicle") return sim.vehicle(e.id)?.heading ?? 0;
  if (e.kind === "forklift") return sim.forklift(e.id)?.heading ?? 0;
  if (e.kind === "aircraft") return sim.airport.aircraft.find((t) => t.id === e.id)?.heading ?? 0;
  if (e.kind === "mover") return sim.life.movers.find((t) => t.id === e.id)?.heading ?? 0;
  if (e.kind === "robot") return sim.robots.find((t) => t.id === e.id)?.heading ?? 0;
  if (e.kind === "equip") return sim.djwh.equipById(e.id)?.heading ?? 0;
  if (e.kind === "pallet") {
    let t = sim.pallets.get(e.id);
    if (t?.state === "onTruck" && t.vehicleId) return sim.vehicle(t.vehicleId)?.heading ?? 0;
    if (t?.state === "onFork" && t.forkliftId) return sim.forklift(t.forkliftId)?.heading ?? 0;
  }
  return 0;
}
export function palletPos(e) {
  let t = sim.pallets.get(e);
  if (!t) return null;
  if (t.state === "staged")
    return {
      x: t.x,
      y: 0,
      z: t.z,
    };
  if (t.state === "onTruck" && t.vehicleId) {
    let n = sim.vehicle(t.vehicleId);
    let r = n?.cargo.indexOf(e) ?? -1;
    if (!n || r < 0) return null;
    let i = VAN_BOX_SLOTS[r];
    let a = offsetPolar(n.x, n.z, n.heading, i.lx, i.lz);
    return {
      x: a.x,
      y: VAN_DIMS.bedY,
      z: a.z,
    };
  }
  if (t.state === "onFork" && t.forkliftId) {
    let e = sim.forklift(t.forkliftId);
    if (!e) return null;
    let n = offsetPolar(e.x, e.z, e.heading, 0, 1.55);
    return {
      x: n.x,
      y: e.fork,
      z: n.z,
    };
  }
  return null;
}
export function selectionPos(e) {
  if (e.kind === "pallet") return palletPos(e.id);
  if (e.kind === "site")
    return {
      x: -22,
      y: 0,
      z: -27,
    };
  let t = sim.locate(e.kind, e.id);
  return t
    ? {
        x: t.x,
        y: 0,
        z: t.z,
      }
    : null;
}
