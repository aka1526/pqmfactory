import { SITES, SITE_ORDER } from "@/lib/data/sites";
import { plural, tr } from "@/lib/i18n";
import { isIdleLabel } from "@/lib/labels/people";
import { fmtNum, siteActivity } from "@/lib/labels/status";
import { DJ_RACKS } from "@/lib/sim/daejeon-warehouse";
import { SHIPS } from "@/lib/sim/port";
import { RAIL_PHASE_LABELS } from "@/lib/sim/rail";
import { sim } from "@/lib/sim/world";
import { AP_LAYOUT } from "@/lib/sites/airport-layout";
import { BS_LAYOUT } from "@/lib/sites/busan-layout";
import { GJ_SITE } from "@/lib/sites/gonjiam-layout";
import { IC_LAYOUT } from "@/lib/sites/icheon-layout";
import { TW_LAYOUT } from "@/lib/sites/town-layout";
export const visibleVehicles = (e) => sim.vehicles.filter((t) => t.visible && e(t));
export const firstVehicleSel = (e) =>
  e[0]
    ? {
        kind: "vehicle",
        id: e[0].id,
      }
    : undefined;
export const isArrivingPhase = (e) =>
  e.phase === "inbound" ||
  e.phase === "departing" ||
  e.phase === "docking" ||
  e.phase === "gate" ||
  e.phase === "yard";
export function gjFlow() {
  let e = visibleVehicles((e) => e.site === "GJ" && e.x > GJ_SITE.x0 - 4 && e.x < GJ_SITE.x1 + 4 && e.z < 40);
  let t = visibleVehicles((e) => e.kind === "wing" && e.site === "GJ" && e.phase === "unloading");
  let n = sim.forklifts.filter((e) => e.site === "GJ");
  let r = n.filter((e) => e.status !== "idle" && e.status !== "parking");
  let i = visibleVehicles(
    (e) => e.site === "GJ" && e.kind === "box" && (e.phase === "loading" || e.phase === "unloading"),
  );
  let a = visibleVehicles((e) => e.home === "GJ" && e.kind === "van" && e.site === "GJ");
  let o = visibleVehicles((e) => e.kind === "trailer" && e.site === "GJ");
  return [
    {
      key: "gj-gate",
      label: tr("정문·야드", "Gate · yard", "ประตู · ลานจอด"),
      icon: "gate",
      count: String(e.filter(isArrivingPhase).length),
      status: tr(
        `${e.filter(isArrivingPhase).length}대 구내 이동 · 구내 ${e.length}대`,
        `${e.filter(isArrivingPhase).length} moving · ${e.length} on site`,
        `กำลังเคลื่อนที่ ${e.filter(isArrivingPhase).length} · อยู่ในไซต์ ${e.length}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(e.filter(isArrivingPhase)),
        zone: {
          x: 62,
          z: 24,
          d: 70,
        },
      }),
      desc: tr(
        "트럭이 정문 차단기를 지나 하차장·출고 도크·컨테이너 야드로 갑니다",
        "Trucks pass the gate barrier and head to the unloading bays, outbound docks and container yard",
        "รถบรรทุกผ่านไม้กั้นประตูแล้วมุ่งไปยังช่องขนลง ด็อกขาออก และลานตู้คอนเทนเนอร์",
      ),
    },
    {
      key: "gj-bays",
      label: tr("측면 하차(윙바디)", "Side unloading", "ขนลงด้านข้าง"),
      icon: "dock",
      count: `${sim.bays.filter((e) => e.vehicle).length}/3`,
      status: tr(
        `하차 중 ${t.length}대 · 오늘 ${sim.bays.reduce((e, t) => e + (t.today ?? 0), 0)}대`,
        `${t.length} unloading · ${sim.bays.reduce((e, t) => e + (t.today ?? 0), 0)} today`,
        `กำลังขนลง ${t.length} · วันนี้ ${sim.bays.reduce((e, t) => e + (t.today ?? 0), 0)}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(t),
        zone: {
          x: -42,
          z: 9,
          d: 60,
        },
      }),
      desc: tr(
        "이천 FC에서 온 윙바디가 날개를 열고, 지게차가 옆에서 파렛트를 내립니다",
        "Wing-body trucks from Icheon FC open their wings and forklifts unload pallets from the side",
        "รถวิงบอดี้จากอีชอน FC เปิดปีกข้าง แล้วโฟล์คลิฟต์ขนพาเลทลงจากด้านข้าง",
      ),
    },
    {
      key: "gj-store",
      label: tr("입고·보관", "Receiving · storage", "รับเข้า · จัดเก็บ"),
      icon: "down",
      count: fmtNum(sim.stats.stock),
      status: tr(
        `지게차 ${r.length}/${n.length} 작업 · 보관 ${fmtNum(sim.stats.stock)}파렛트`,
        `Forklifts ${r.length}/${n.length} busy · ${fmtNum(sim.stats.stock)} pallets stored`,
        `โฟล์คลิฟต์ทำงาน ${r.length}/${n.length} · เก็บอยู่ ${fmtNum(sim.stats.stock)} พาเลท`,
      ),
      focus: () => ({
        sel: r[0]
          ? {
              kind: "forklift",
              id: r[0].id,
            }
          : undefined,
        zone: {
          x: -40,
          z: -26,
          d: 70,
        },
      }),
      desc: tr(
        "내린 파렛트를 지게차가 입고문으로 들여 보관합니다",
        "Forklifts carry the unloaded pallets through the inbound door into storage",
        "โฟล์คลิฟต์นำพาเลทที่ขนลงแล้วผ่านประตูขาเข้าไปยังพื้นที่จัดเก็บ",
      ),
    },
    {
      key: "gj-sort",
      label: tr("허브 분류(X1)", "Hub sort (X1)", "คัดแยกที่ฮับ (X1)"),
      icon: "sort",
      count: sim.hub.rate ? fmtNum(sim.hub.rate) : "-",
      status: tr(
        `리젝트 대기 ${sim.hub.deskQ.length} · 시간당 ${fmtNum(sim.hub.rate)}박스`,
        `Reject queue ${sim.hub.deskQ.length} · ${fmtNum(sim.hub.rate)} boxes/h`,
        `คิวตีกลับ ${sim.hub.deskQ.length} · ${fmtNum(sim.hub.rate)} กล่อง/ชม.`,
      ),
      focus: () => ({
        sel: {
          kind: "sorter",
          id: "X1",
        },
      }),
      desc: tr(
        "크로스벨트 소터가 상자를 행선지 슈트로 나누고, 바코드를 못 읽은 상자는 리젝트 데스크로 갑니다",
        "The cross-belt sorter splits boxes into destination chutes; boxes with unreadable barcodes go to the reject desk",
        "เครื่องคัดแยกแบบครอสเบลต์แยกกล่องลงชูตตามปลายทาง กล่องที่อ่านบาร์โค้ดไม่ได้จะไปที่โต๊ะตีกลับ",
      ),
    },
    {
      key: "gj-out",
      label: tr("간선 출고 도크", "Linehaul outbound docks", "ด็อกขาออกสายหลัก"),
      icon: "truck",
      count: `${sim.docks.filter((e) => e.vehicle).length}/4`,
      status: tr(
        `상차·하차 ${i.length}대 · 오늘 출고 ${sim.stats.trucksOut}대`,
        `${i.length} loading/unloading · ${sim.stats.trucksOut} out today`,
        `กำลังขนขึ้น/ลง ${i.length} · ออกวันนี้ ${sim.stats.trucksOut}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(i),
        zone: {
          x: -2,
          z: -4,
          d: 60,
        },
      }),
      desc: tr(
        "인천·대전·인천공항으로 가는 11톤 간선이 도크에 붙어 상차합니다",
        "11-ton linehaul trucks bound for Incheon, Daejeon and Incheon Airport back onto the docks and load",
        "รถสายหลัก 11 ตันที่ไปอินชอน แทจอน และสนามบินอินชอน ถอยเข้าด็อกแล้วขนขึ้น",
      ),
    },
    {
      key: "gj-van",
      label: tr("배송 분류장", "Delivery sort area", "พื้นที่คัดแยกจัดส่ง"),
      icon: "box",
      count: `${sim.slots.filter((e) => e.vehicle).length}/12`,
      status: tr(
        `1톤 상차 ${a.filter((e) => e.phase === "loading").length}대`,
        `${a.filter((e) => e.phase === "loading").length} 1-ton ${plural(a.filter((e) => e.phase === "loading").length, "van")} loading`,
        `รถ 1 ตันกำลังขนขึ้น ${a.filter((e) => e.phase === "loading").length} คัน`,
      ),
      focus: () => ({
        zone: {
          x: 36,
          z: -30,
          d: 62,
        },
      }),
      desc: tr(
        "곤지암 지역 1톤 택배차가 슈트 옆에서 상자를 싣습니다",
        "Gonjiam-area 1-ton delivery vans load boxes beside the chutes",
        "รถส่งของ 1 ตันโซนกนจีอัมขนกล่องขึ้นข้างชูต",
      ),
    },
    {
      key: "gj-cy",
      label: tr("컨테이너 야드", "Container yard", "ลานตู้คอนเทนเนอร์"),
      icon: "ship",
      count: `${sim.cy.count} TEU`,
      status: tr(
        `트레일러 ${o.length}대 · 오늘 ${sim.cy.today}개`,
        `${o.length} ${plural(o.length, "trailer")} · ${sim.cy.today} today`,
        `เทรลเลอร์ ${o.length} คัน · วันนี้ ${sim.cy.today}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(o),
        zone: {
          x: 85,
          z: -5,
          d: 72,
        },
      }),
      desc: tr(
        "부산신항에서 온 컨테이너를 내리고 적출합니다",
        "Containers from Busan New Port are unloaded and devanned",
        "ขนตู้จากท่าเรือใหม่ปูซานลงและเปิดตู้นำสินค้าออก",
      ),
    },
  ];
}
export const IC_LINES = IC_LAYOUT.lines;
export function icFlow() {
  let e = sim.robots.filter((e) => e.state !== "idle");
  let t = sim.robots.filter((e) => e.state === "atStation");
  let n = visibleVehicles(
    (e) => e.kind === "wing" && e.site === "IC" && (e.phase === "loading" || e.phase === "closing"),
  );
  let r = visibleVehicles((e) => e.kind === "reefer" && e.site === "IC");
  let i = visibleVehicles((e) => e.site === "IC" && isArrivingPhase(e));
  return [
    {
      key: "ic-gate",
      label: tr("정문·야드", "Gate · yard", "ประตู · ลานจอด"),
      icon: "gate",
      count: String(i.length),
      status: tr(
        `${i.length}대 구내 이동`,
        `${i.length} moving on site`,
        `กำลังเคลื่อนที่ในไซต์ ${i.length}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(i),
        zone: {
          x: 372,
          z: 22,
          d: 70,
        },
      }),
      desc: tr(
        "윙바디와 냉동탑차가 정문을 지나 상차장·냉동 도크로 갑니다",
        "Wing-body and reefer trucks pass the gate to the loading bays and reefer docks",
        "รถวิงบอดี้และรถห้องเย็นผ่านประตูไปยังช่องขนขึ้นและด็อกห้องเย็น",
      ),
    },
    {
      key: "ic-amr",
      label: tr("로봇 포드 운반", "Robot pod transport", "หุ่นยนต์ขนพ็อด"),
      icon: "robot",
      count: `${e.length}/${sim.robots.length}`,
      status: tr(`포드 운반 ${e.length}대`, `${e.length} carrying pods`, `กำลังขนพ็อด ${e.length}`),
      focus: () => ({
        sel: e[0]
          ? {
              kind: "robot",
              id: e[0].id,
            }
          : undefined,
        zone: {
          x: 420,
          z: -50,
          d: 60,
        },
      }),
      desc: tr(
        "구동 로봇이 상품이 든 포드를 들어 피킹 스테이션으로 가져옵니다",
        "Drive robots lift pods full of goods and bring them to the picking stations",
        "หุ่นยนต์ขับเคลื่อนยกพ็อดที่เต็มไปด้วยสินค้าไปส่งที่สถานีหยิบ",
      ),
    },
    {
      key: "ic-pick",
      label: tr("피킹", "Picking", "หยิบสินค้า"),
      icon: "hand",
      count: fmtNum(sim.orders),
      status: tr(
        `피킹 중 ${t.length}/4 스테이션`,
        `Picking at ${t.length}/4 stations`,
        `กำลังหยิบที่ ${t.length}/4 สถานี`,
      ),
      focus: () => ({
        sel: {
          kind: "mover",
          id: `pk-${(t[0]?.station ?? 0) + 1}`,
        },
      }),
      desc: tr(
        "작업자가 포드에서 주문 상품을 꺼내 토트에 담습니다",
        "Workers take ordered items from the pod and put them in totes",
        "พนักงานหยิบสินค้าตามออเดอร์จากพ็อดใส่ลังโท้ต",
      ),
    },
    {
      key: "ic-pack",
      label: tr("포장·분류", "Packing · sorting", "แพ็ก · คัดแยก"),
      icon: "sort",
      count: fmtNum(sim.icSort.total),
      status: tr(
        `분류 중 ${sim.icSort.onBelt} · 적재 ${IC_LINES.map((e, t) => `${sim.icSort.stackOf(t)}/8`).join(" ")}${sim.icSort.rush ? " · 웨이브" : ""}`,
        `Sorting ${sim.icSort.onBelt} · Stacks ${IC_LINES.map((e, t) => `${sim.icSort.stackOf(t)}/8`).join(" ")}${sim.icSort.rush ? " · wave" : ""}`,
        `กำลังคัดแยก ${sim.icSort.onBelt} · กองซ้อน ${IC_LINES.map((e, t) => `${sim.icSort.stackOf(t)}/8`).join(" ")}${sim.icSort.rush ? " · เวฟ" : ""}`,
      ),
      focus: () => ({
        zone: {
          x: 440,
          z: -19.5,
          d: 46,
        },
      }),
      desc: tr(
        "포장한 상자가 슬라이딩 슈 분류기를 지나 롤러 슈트로 내려가 파렛트에 쌓입니다. 8개가 쌓이면 파렛트 하나가 출고 라인으로 나가고, 윙바디가 배차되면 그 차 몫 주문을 먼저 내보냅니다(웨이브)",
        "Packed boxes pass the sliding-shoe sorter and roll down chutes onto pallets. Every 8 boxes, a pallet moves to the outbound line; when a wing-body truck is dispatched, its orders go out first (wave)",
        "กล่องที่แพ็กแล้วผ่านเครื่องคัดแยกแบบสไลดิ้งชู แล้วไหลลงชูตไปบนพาเลท ทุก 8 กล่อง พาเลทจะเลื่อนไปยังไลน์ขาออก เมื่อมีการจัดรถวิงบอดี้ ออเดอร์ของคันนั้นจะออกก่อน (เวฟ)",
      ),
    },
    {
      key: "ic-wrap",
      label: tr("랩핑·출고 라인", "Wrapping · outbound line", "พันฟิล์ม · ไลน์ขาออก"),
      icon: "box",
      count: String(sim.icLines.reduce((e, t) => e + t.pallets.length, 0)),
      status: tr(
        `랩핑 중 ${sim.icLines.filter((e) => e.wrapping).length}/3`,
        `Wrapping ${sim.icLines.filter((e) => e.wrapping).length}/3`,
        `กำลังพันฟิล์ม ${sim.icLines.filter((e) => e.wrapping).length}/3`,
      ),
      focus: () => ({
        zone: {
          x: 443,
          z: -6,
          d: 50,
        },
      }),
      desc: tr(
        "파렛트를 랩으로 감아 출고 라인으로 내보냅니다",
        "Pallets are stretch-wrapped and sent to the outbound line",
        "พาเลทถูกพันฟิล์มยืดแล้วส่งไปยังไลน์ขาออก",
      ),
    },
    {
      key: "ic-load",
      label: tr("윙바디 상차", "Wing-body loading", "ขนขึ้นรถวิงบอดี้"),
      icon: "truck",
      count: `${sim.icBays.filter((e) => e.vehicle).length}/3`,
      status: tr(`상차 중 ${n.length}대`, `${n.length} loading`, `กำลังขนขึ้น ${n.length}`),
      focus: () => ({
        sel: firstVehicleSel(n),
        zone: {
          x: 456,
          z: 10,
          d: 60,
        },
      }),
      desc: tr(
        "지게차가 파렛트를 윙바디 옆으로 싣습니다",
        "Forklifts load pallets into the wing-body truck from the side",
        "โฟล์คลิฟต์ขนพาเลทขึ้นรถวิงบอดี้จากด้านข้าง",
      ),
    },
    {
      key: "ic-cold",
      label: tr("냉동 도크", "Reefer dock", "ด็อกห้องเย็น"),
      icon: "dock",
      count: `${sim.icReefers.filter((e) => e.vehicle).length}/2`,
      status: tr(
        `냉동탑차 ${r.length}대 · 새벽배송`,
        `${r.length} reefer ${plural(r.length, "truck")} · dawn delivery`,
        `รถห้องเย็น ${r.length} คัน · ส่งเช้ามืด`,
      ),
      focus: () => ({
        sel: firstVehicleSel(r),
        zone: {
          x: 500,
          z: -8,
          d: 55,
        },
      }),
      desc: tr(
        "냉동탑차가 새벽배송 물량을 싣고 서울 새벽배송 거점으로 떠납니다",
        "Reefer trucks load dawn-delivery orders and leave for the Seoul dawn-delivery hub",
        "รถห้องเย็นขนออเดอร์ส่งเช้ามืดแล้วออกไปยังฮับส่งเช้ามืดโซล",
      ),
    },
  ];
}
export function inFlow() {
  let e = visibleVehicles((e) => e.site === "IN" && e.kind === "box" && e.phase === "unloading");
  let t = sim.vehicles.filter((e) => e.home === "IN");
  let n = t.filter((e) => e.site === "IN" && e.visible && e.phase === "loading");
  let r = t.filter((e) => e.site === "TW");
  return [
    {
      key: "in-dock",
      label: tr("간선 하차", "Linehaul unloading", "ขนลงสายหลัก"),
      icon: "dock",
      count: `${sim.inDocks.filter((e) => e.vehicle).length}/2`,
      status: tr(`하차 중 ${e.length}대`, `${e.length} unloading`, `กำลังขนลง ${e.length}`),
      focus: () => ({
        sel: firstVehicleSel(e),
        zone: {
          x: -412,
          z: -26,
          d: 55,
        },
      }),
      desc: tr(
        "곤지암에서 온 11톤 간선이 후진으로 붙어 상자를 내립니다",
        "11-ton linehaul trucks from Gonjiam back onto the docks and unload boxes",
        "รถสายหลัก 11 ตันจากกนจีอัมถอยเข้าด็อกแล้วขนกล่องลง",
      ),
    },
    {
      key: "in-sort",
      label: tr("휠소터 분류", "Wheel sorter", "เครื่องคัดแยกแบบล้อ"),
      icon: "sort",
      count: "8,640",
      status: tr(
        "시간당 8,640박스 · 인식률 99.6%",
        "8,640 boxes/h · 99.6% read rate",
        "8,640 กล่อง/ชม. · อัตราอ่านได้ 99.6%",
      ),
      focus: () => ({
        sel: {
          kind: "sorter",
          id: "S2",
        },
      }),
      desc: tr(
        "ITS 스캐너가 송장을 읽고 휠소터가 기사별 슈트로 보냅니다",
        "ITS scanners read the labels and the wheel sorter sends each box to its driver's chute",
        "สแกนเนอร์ ITS อ่านฉลาก แล้วเครื่องคัดแยกแบบล้อส่งแต่ละกล่องไปยังชูตของคนขับ",
      ),
    },
    {
      key: "in-chute",
      label: tr("기사별 슈트", "Driver chutes", "ชูตของคนขับ"),
      icon: "box",
      count: fmtNum(sim.inSlots.reduce((e, t) => e + t.held, 0) * 8),
      status: tr("슈트 대기 상자", "Boxes waiting in chutes", "กล่องที่รออยู่ในชูต"),
      focus: () => ({
        zone: {
          x: -488,
          z: -26,
          d: 50,
        },
      }),
      desc: tr(
        "슈트 끝에 쌓인 상자를 기사가 차에 싣습니다",
        "Drivers load the boxes piled at the chute ends into their vans",
        "คนขับขนกล่องที่กองอยู่ปลายชูตขึ้นรถของตน",
      ),
    },
    {
      key: "in-load",
      label: tr("1톤 상차", "1-ton loading", "ขนขึ้นรถ 1 ตัน"),
      icon: "truck",
      count: `${n.length}/12`,
      status: tr(`상차 중 ${n.length}대`, `${n.length} loading`, `กำลังขนขึ้น ${n.length}`),
      focus: () => ({
        sel: firstVehicleSel(n),
        zone: {
          x: -488,
          z: -26,
          d: 50,
        },
      }),
      desc: tr(
        "1톤 탑차가 자기 슬롯에서 상자를 싣고 배송 준비를 합니다",
        "1-ton vans load boxes at their own slots and get ready for delivery",
        "รถ 1 ตันขนกล่องขึ้นที่ช่องของตนและเตรียมออกจัดส่ง",
      ),
    },
    {
      key: "in-go",
      label: tr("배송 출발", "Out for delivery", "ออกจัดส่ง"),
      icon: "home",
      count: String(r.length),
      status: tr(
        `누리마을 배송 ${r.length}대`,
        `${r.length} delivering in Nuri Village`,
        `กำลังจัดส่งในหมู่บ้านนูรี ${r.length}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(r.filter((e) => e.visible)),
        zone: {
          x: -392,
          z: 60,
          d: 80,
        },
      }),
      desc: tr(
        "배송차가 누리마을로 출발합니다",
        "Delivery vans head out to Nuri Village",
        "รถส่งของมุ่งหน้าไปหมู่บ้านนูรี",
      ),
    },
  ];
}
export function twFlow() {
  let e = sim.vehicles.filter((e) => e.home === "IN" && e.site === "TW" && e.visible);
  let t = e.filter((e) => e.walk.on);
  let n = sim.life.movers.find((e) => e.id === "r-bot");
  return [
    {
      key: "tw-in",
      label: tr("배송 진입", "Vans in zone", "รถในโซน"),
      icon: "truck",
      count: String(e.length),
      status: tr(
        `배송차 ${e.length}대`,
        `${e.length} delivery ${plural(e.length, "van")}`,
        `รถส่งของ ${e.length} คัน`,
      ),
      focus: () => ({
        sel: firstVehicleSel(e),
        zone: {
          x: -392,
          z: 120,
          d: 80,
        },
      }),
      desc: tr(
        "1톤 탑차가 단지 순환로와 빌라 골목을 돕니다",
        "1-ton vans circle the complex loop road and the villa alleys",
        "รถ 1 ตันวิ่งวนถนนรอบโครงการและซอยบ้านพัก",
      ),
    },
    {
      key: "tw-door",
      label: tr("문 앞 배송", "Doorstep delivery", "ส่งถึงหน้าประตู"),
      icon: "home",
      count: String(t.length),
      status: tr(
        `${t.length}명 걸어서 배송 · 완료 ${fmtNum(sim.stats.delivered - sim.stats.deliveredBase)}`,
        `${t.length} on foot · ${fmtNum(sim.stats.delivered - sim.stats.deliveredBase)} done`,
        `เดินส่ง ${t.length} · เสร็จ ${fmtNum(sim.stats.delivered - sim.stats.deliveredBase)}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(t),
        zone: {
          x: -480,
          z: 150,
          d: 70,
        },
      }),
      desc: tr(
        "기사가 핸드카트로 문 앞·경비실·택배함에 상자를 둡니다(메모는 Jev가 읽음)",
        "Drivers use hand carts to leave boxes at the door, security office or parcel locker (Jev reads the notes)",
        "คนขับใช้รถเข็นนำกล่องไปวางหน้าประตู ป้อมยาม หรือตู้รับพัสดุ (Jev อ่านโน้ตให้)",
      ),
    },
    {
      key: "tw-locker",
      label: tr("무인택배함", "Parcel locker", "ตู้รับพัสดุ"),
      icon: "box",
      count: String(sim.stats.lockerBoxes),
      status: tr(
        "관리동 무인택배함 보관",
        "Held in the office parcel lockers",
        "ฝากไว้ในตู้รับพัสดุของสำนักงาน",
      ),
      focus: () => ({
        zone: {
          x: TW_LAYOUT.locker.x,
          z: TW_LAYOUT.locker.z,
          d: 40,
        },
      }),
      desc: tr(
        "주민이 택배함에서 상자를 찾아갑니다",
        "Residents collect their boxes from the parcel locker",
        "ผู้พักอาศัยมารับกล่องจากตู้รับพัสดุ",
      ),
    },
    {
      key: "tw-life",
      label: tr("로봇·드론 배송", "Robot · drone delivery", "จัดส่งด้วยหุ่นยนต์ · โดรน"),
      icon: "robot",
      count: String(sim.life.stats.robot + sim.life.stats.drone),
      status: tr(
        `로봇 ${sim.life.stats.robot} · 드론 ${sim.life.stats.drone}`,
        `Robot ${sim.life.stats.robot} · Drone ${sim.life.stats.drone}`,
        `หุ่นยนต์ ${sim.life.stats.robot} · โดรน ${sim.life.stats.drone}`,
      ),
      focus: () => ({
        sel: n
          ? {
              kind: "mover",
              id: n.id,
            }
          : undefined,
        zone: {
          x: -470,
          z: 120,
          d: 70,
        },
      }),
      desc: tr(
        "실외 배송 로봇과 드론이 편의점·드론 거점에서 동 앞까지 배송합니다",
        "Outdoor delivery robots and drones deliver from the convenience store and drone hub to the building entrances",
        "หุ่นยนต์ส่งของกลางแจ้งและโดรนนำส่งจากร้านสะดวกซื้อและฮับโดรนไปยังทางเข้าอาคาร",
      ),
    },
  ];
}
export function bsFlow() {
  let e = sim.port;
  let t = e.agvs.filter((e) => e.box);
  let n = e.blocks.reduce((e, t) => e + t.reduce((e, t) => e + t.length, 0), 0);
  let r = visibleVehicles((e) => e.kind === "trailer" && e.site === "BS");
  return [
    {
      key: "bs-sts",
      label: tr("입항·양하", "Arrival · discharge", "เรือเข้า · ขนถ่าย"),
      icon: "ship",
      count: `${Math.round(Math.min(1, e.berth.moves / e.berth.target) * 100)}%`,
      status: `${SHIPS[e.berth.vessel].name} · ${e.berth.phase === "working" ? tr(`작업 ${e.berth.moves}/${e.berth.target}`, `Moves ${e.berth.moves}/${e.berth.target}`, `มูฟ ${e.berth.moves}/${e.berth.target}`) : e.berth.phase === "departing" ? tr("출항 중", "Departing", "กำลังออก") : e.berth.phase === "away" ? tr("선석 비움", "Berth empty", "ท่าเทียบว่าง") : tr("입항 중", "Arriving", "กำลังเข้า")}`,
      focus: () => ({
        sel: {
          kind: "crane",
          id: "sts-1",
        },
      }),
      desc: tr(
        "배가 접안하면 안벽 크레인이 컨테이너를 내리고 싣고(듀얼 사이클링), 작업량을 채우면 출항하고 묘박지의 다음 배가 들어옵니다",
        "Once a ship berths, quay cranes unload and load containers (dual cycling); when the moves are done it departs and the next ship comes in from the anchorage",
        "เมื่อเรือเทียบท่า เครนหน้าท่าจะขนตู้ลงและขึ้น (ดูอัลไซคลิง) เมื่อครบจำนวนมูฟเรือจะออก แล้วเรือลำถัดไปจะเข้ามาจากจุดทอดสมอ",
      ),
    },
    {
      key: "bs-agv",
      label: tr("AGV 이송", "AGV transfer", "ขนย้ายด้วย AGV"),
      icon: "robot",
      count: `${t.length}/${e.agvs.length}`,
      status: tr(
        `운반 중 ${t.length}대 · 적하목록 심사`,
        `${t.length} carrying · manifest review`,
        `กำลังขน ${t.length} · ตรวจบัญชีสินค้า`,
      ),
      focus: () => ({
        sel: {
          kind: "crane",
          id: `agv-${Math.max(0, e.agvs.indexOf(t[0]))}`,
        },
      }),
      desc: tr(
        "무인 운반차가 컨테이너를 장치장 블록으로 나르고, 적하목록은 Jev가 심사합니다",
        "AGVs carry containers to the yard blocks, and Jev reviews the manifests",
        "AGV ขนตู้ไปยังบล็อกลาน และ Jev ตรวจบัญชีสินค้า",
      ),
    },
    {
      key: "bs-yard",
      label: tr("장치장 블록", "Yard blocks", "บล็อกลาน"),
      icon: "rack",
      count: String(n),
      status: (() => {
        let e = sim.port.occupancy();
        let t = Math.max(...e);
        return tr(
          `최고 ${Math.round(t * 100)}%${t >= 0.9 ? " · 포화 주의" : ""} · ARMG 8기`,
          `Peak ${Math.round(t * 100)}%${t >= 0.9 ? " · near full" : ""} · 8 ARMGs`,
          `สูงสุด ${Math.round(t * 100)}%${t >= 0.9 ? " · ใกล้เต็ม" : ""} · ARMG 8 ตัว`,
        );
      })(),
      focus: () => ({
        sel: {
          kind: "crane",
          id: "armg-2",
        },
      }),
      desc: tr(
        "자동화 야드 크레인이 블록에 쌓고 꺼냅니다",
        "Automated yard cranes stack and retrieve containers in the blocks",
        "เครนลานอัตโนมัติวางซ้อนและหยิบตู้ในบล็อก",
      ),
    },
    {
      key: "bs-rail",
      label: tr("철송", "Rail", "ราง"),
      icon: "train",
      count: tr(
        `${sim.rail.stats.trains + 6}회`,
        `${sim.rail.stats.trains + 6} runs`,
        `${sim.rail.stats.trains + 6} เที่ยว`,
      ),
      status: `${RAIL_PHASE_LABELS[sim.rail.phase]}${sim.rail.phase === "working" ? ` · ${sim.rail.work.done}/${sim.rail.work.total}` : ""} · ${tr("철도", "Rail", "ราง")} ${sim.rail.stats.teuIn} TEU`,
      focus: () => ({
        zone: {
          x: 485,
          z: 282,
          d: 120,
        },
      }),
      desc: tr(
        "철송장에 셔틀 열차가 서면 레일 위 갠트리 크레인이 수출 컨테이너를 내리고 내륙 기지로 갈 수입 컨테이너를 싣습니다",
        "When a shuttle train stops at the rail terminal, a rail-mounted gantry crane unloads export containers and loads import containers bound for the inland depot",
        "เมื่อรถไฟชัตเทิลจอดที่สถานีราง เครนแกนทรีบนรางจะขนตู้ส่งออกลง และขนตู้นำเข้าที่ไปคลังในแผ่นดินขึ้น",
      ),
    },
    {
      key: "bs-out",
      label: tr("반출·게이트", "Gate-out", "ออกประตู"),
      icon: "truck",
      count: String(r.length),
      status: tr(
        `트레일러 ${r.length}대 · X-ray ${e.stats.xray}`,
        `${r.length} ${plural(r.length, "trailer")} · X-ray ${e.stats.xray}`,
        `เทรลเลอร์ ${r.length} คัน · เอกซเรย์ ${e.stats.xray}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(r),
        zone: {
          x: BS_LAYOUT.entry.x,
          z: 80,
          d: 70,
        },
      }),
      desc: tr(
        "트레일러가 컨테이너를 싣고 게이트를 나갑니다(신고 불일치는 X-ray)",
        "Trailers carry containers out through the gate (declaration mismatches go to X-ray)",
        "เทรลเลอร์ขนตู้ออกทางประตู (รายการที่สำแดงไม่ตรงจะไปเอกซเรย์)",
      ),
    },
  ];
}
export function apFlow() {
  let e = sim.airport;
  let t = e.aircraft.filter((e) => e.phase !== "parked" && e.phase !== "away");
  let n = e.aircraft.filter((e) => e.phase === "parked");
  let r = visibleVehicles((e) => e.home === "AP" && e.site === "AP");
  return [
    {
      key: "ap-land",
      label: tr("착륙·지상 이동", "Landing · taxiing", "ลงจอด · ขับเคลื่อนบนพื้น"),
      icon: "plane",
      count: String(t.length),
      status: tr(
        `움직이는 화물기 ${t.length}대`,
        `${t.length} ${plural(t.length, "freighter")} moving`,
        `เครื่องบินขนส่งกำลังเคลื่อนที่ ${t.length} ลำ`,
      ),
      focus: () => ({
        sel: t[0]
          ? {
              kind: "aircraft",
              id: t[0].id,
            }
          : undefined,
        zone: {
          x: -900,
          z: -200,
          d: 200,
        },
      }),
      desc: tr(
        "화물기가 착륙해 유도로로 주기장까지 갑니다",
        "Freighters land and taxi along the taxiway to their stands",
        "เครื่องบินขนส่งลงจอดแล้วขับไปตามแท็กซี่เวย์สู่หลุมจอด",
      ),
    },
    {
      key: "ap-stand",
      label: tr("주기장 ULD 작업", "ULD work at stand", "งาน ULD ที่หลุมจอด"),
      icon: "box",
      count: `${n.length}/2`,
      status: tr(
        `ULD 하역 ${e.stats.uldIn} · 적재 ${e.stats.uldOut}`,
        `ULD off ${e.stats.uldIn} · on ${e.stats.uldOut}`,
        `ULD ลง ${e.stats.uldIn} · ขึ้น ${e.stats.uldOut}`,
      ),
      focus: () => ({
        sel: n[0]
          ? {
              kind: "aircraft",
              id: n[0].id,
            }
          : undefined,
        zone: {
          x: AP_LAYOUT.stands[0].x,
          z: AP_LAYOUT.stands[0].z,
          d: 110,
        },
      }),
      desc: tr(
        "메인덱 로더와 돌리 열차가 ULD를 내리고 싣습니다",
        "Main-deck loaders and dolly trains unload and load ULDs",
        "โหลดเดอร์ชั้นหลักและขบวนดอลลีขน ULD ลงและขึ้น",
      ),
    },
    {
      key: "ap-dock",
      label: tr("화물터미널 도크", "Cargo terminal docks", "ด็อกอาคารคลังสินค้า"),
      icon: "dock",
      count: `${sim.apDocks.filter((e) => e.vehicle).length}/${sim.apDocks.length}`,
      status: tr(
        `항공 트럭 ${r.length}대`,
        `${r.length} air cargo ${plural(r.length, "truck")}`,
        `รถคาร์โกทางอากาศ ${r.length} คัน`,
      ),
      focus: () => ({
        sel: firstVehicleSel(r),
        zone: {
          x: -950,
          z: -20,
          d: 70,
        },
      }),
      desc: tr(
        "곤지암에서 온 항공 화물 트럭이 수출 화물을 내립니다",
        "Air cargo trucks from Gonjiam unload export freight",
        "รถคาร์โกทางอากาศจากกนจีอัมขนสินค้าส่งออกลง",
      ),
    },
    {
      key: "ap-screen",
      label: tr("위험물 검사", "Dangerous goods check", "ตรวจสินค้าอันตราย"),
      icon: "scan",
      count: String(e.stats.screened),
      status: tr(
        `탑재 보류 ${e.stats.held} · 냉장 ${e.stats.cold}`,
        `Held ${e.stats.held} · Chilled ${e.stats.cold}`,
        `กักไว้ ${e.stats.held} · แช่เย็น ${e.stats.cold}`,
      ),
      focus: () => ({
        zone: {
          x: -900,
          z: -58,
          d: 80,
        },
      }),
      desc: tr(
        "신고 품명과 설명을 대조해 미신고 위험물을 가려냅니다(Jev)",
        "Declared item names are checked against descriptions to catch undeclared dangerous goods (Jev)",
        "ตรวจชื่อสินค้าที่สำแดงเทียบกับรายละเอียด เพื่อจับสินค้าอันตรายที่ไม่ได้สำแดง (Jev)",
      ),
    },
    {
      key: "ap-takeoff",
      label: tr("이륙", "Takeoff", "ขึ้นบิน"),
      icon: "plane",
      count: String(e.stats.departed),
      status: tr(
        `오늘 출발 ${e.stats.departed + 13}편`,
        `${e.stats.departed + 13} departures today`,
        `ออกเดินทางวันนี้ ${e.stats.departed + 13} เที่ยว`,
      ),
      focus: () => ({
        zone: {
          x: -900,
          z: -280,
          d: 260,
        },
      }),
      desc: tr(
        "푸시백 뒤 활주로 대기점에서 허가를 받아 이륙합니다",
        "After pushback, freighters get clearance at the runway holding point and take off",
        "หลังดันถอย เครื่องบินขนส่งรับอนุญาตที่จุดรอก่อนเข้ารันเวย์แล้วขึ้นบิน",
      ),
    },
  ];
}
export function djFlow() {
  let e = sim.djwh;
  let t = e.summary();
  let n = visibleVehicles((e) => e.site === "DJ" && e.phase === "yard");
  let r = visibleVehicles((e) => e.site === "DJ" && e.phase === "unloading");
  let i = visibleVehicles((e) => e.site === "DJ" && e.phase === "loading");
  let a = e.equip.filter((e) => e.kind === "reach" && !isIdleLabel(e.task));
  let o = e.equip.filter((e) => e.kind === "fl" && !isIdleLabel(e.task));
  let s = visibleVehicles((e) => e.site === "DJ" && (isArrivingPhase(e) || e.phase === "yard"));
  return [
    {
      key: "dj-gate",
      label: tr("정문·야드", "Gate · yard", "ประตู · ลานจอด"),
      icon: "gate",
      count: String(s.length),
      status: tr(
        `야드 대기 ${n.length}대 · 이동 ${s.filter(isArrivingPhase).length}대`,
        `Yard wait ${n.length} · Moving ${s.filter(isArrivingPhase).length}`,
        `รอในลาน ${n.length} · กำลังเคลื่อนที่ ${s.filter(isArrivingPhase).length}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(n.length ? n : s),
        zone: {
          x: 706,
          z: 8,
          d: 60,
        },
      }),
      desc: tr(
        "도크가 다 차 있으면 트럭은 야드 대기 칸 Y1·Y2에서 기다렸다가 도크가 비면 후진으로 붙습니다",
        "When all docks are full, trucks wait in yard slots Y1 and Y2, then back onto a dock as soon as one frees up",
        "เมื่อด็อกเต็มทุกช่อง รถจะรอที่ช่องลาน Y1 และ Y2 แล้วถอยเข้าด็อกทันทีที่มีช่องว่าง",
      ),
    },
    {
      key: "dj-dock",
      label: tr("도크 하차", "Dock unloading", "ขนลงที่ด็อก"),
      icon: "dock",
      count: `${r.length}/3`,
      status: tr(
        `하차 중 ${r.length}대 · 입고 레인 ${t.laneIn}`,
        `${r.length} unloading · Inbound lane ${t.laneIn}`,
        `กำลังขนลง ${r.length} · เลนขาเข้า ${t.laneIn}`,
      ),
      focus: () => ({
        sel: firstVehicleSel(r),
        zone: {
          x: 641,
          z: -30,
          d: 50,
        },
      }),
      desc: tr(
        "도크 작업자가 파렛트를 입고 레인에 내립니다. 레인이 차면 하차가 잠깐 멈춥니다",
        "Dock workers set pallets down in the inbound lane. When the lane is full, unloading pauses briefly",
        "พนักงานด็อกวางพาเลทลงในเลนขาเข้า เมื่อเลนเต็ม การขนลงจะหยุดชั่วครู่",
      ),
    },
    {
      key: "dj-qc",
      label: tr("입고 검수", "Inbound QC", "QC ขาเข้า"),
      icon: "scan",
      count: String(t.qcWait),
      status: tr(
        `스캔 대기 ${t.qcWait} · 보류 ${t.hold}`,
        `Scan queue ${t.qcWait} · Hold ${t.hold}`,
        `คิวสแกน ${t.qcWait} · กักไว้ ${t.hold}`,
      ),
      focus: () => ({
        sel: {
          kind: "mover",
          id: "qc-1",
        },
      }),
      desc: tr(
        "검수원이 파렛트를 스캔하고, 검수 메모(파손·수량·들기 위험·라벨)는 Jev가 읽어 보류 여부를 정합니다",
        "Inspectors scan each pallet; Jev reads the QC notes (damage, quantity, lifting risk, label) and decides whether to hold it",
        "ผู้ตรวจสแกนทุกพาเลท Jev อ่านโน้ต QC (ความเสียหาย จำนวน ความเสี่ยงในการยก ฉลาก) แล้วตัดสินว่าจะกักไว้หรือไม่",
      ),
    },
    {
      key: "dj-put",
      label: tr("적치(리치트럭)", "Put-away (reach truck)", "จัดเก็บ (รีชทรัค)"),
      icon: "down",
      count: `${a.length}/4`,
      status: tr(
        `리치트럭 ${a.length}/4 작업 · P&D ${t.pd}`,
        `Reach trucks ${a.length}/4 busy · P&D ${t.pd}`,
        `รีชทรัคทำงาน ${a.length}/4 · P&D ${t.pd}`,
      ),
      focus: () => ({
        sel: a[0]
          ? {
              kind: "equip",
              id: a[0].id,
            }
          : {
              kind: "equip",
              id: "RT-1",
            },
      }),
      desc: tr(
        "지게차가 P&D 칸에 놓은 파렛트를 리치트럭이 통로로 가져가 랙 위치(예: A07-05-3)에 올립니다",
        "Reach trucks take the pallets forklifts left in P&D slots down the aisle and lift them into rack locations (e.g. A07-05-3)",
        "รีชทรัครับพาเลทที่โฟล์คลิฟต์วางไว้ในช่อง P&D เข้าไปตามช่องทางเดิน แล้วยกขึ้นเก็บในตำแหน่งชั้นวาง (เช่น A07-05-3)",
      ),
    },
    {
      key: "dj-store",
      label: tr("보관(고층 랙)", "Storage (high-bay rack)", "จัดเก็บ (ชั้นวางสูง)"),
      icon: "rack",
      count: fmtNum(t.stored),
      status: tr(
        `${t.locations}칸 중 ${Math.round((t.stored / t.locations) * 100)}% 사용`,
        `${Math.round((t.stored / t.locations) * 100)}% of ${t.locations} slots used`,
        `ใช้ไป ${Math.round((t.stored / t.locations) * 100)}% จาก ${t.locations} ช่อง`,
      ),
      focus: () => ({
        zone: {
          x: 640,
          z: (DJ_RACKS.frontZ + DJ_RACKS.backZ) / 2,
          d: 80,
        },
      }),
      desc: tr(
        "통로 15개 × 양쪽 × 베이 6 × 단 5 = 900칸 고층 랙",
        "15 aisles × 2 sides × 6 bays × 5 levels = 900-slot high-bay rack",
        "15 ช่องทาง × 2 ฝั่ง × 6 เบย์ × 5 ชั้น = ชั้นวางสูง 900 ช่อง",
      ),
    },
    {
      key: "dj-pick",
      label: tr("반출·출고 레인", "Retrieval · outbound lane", "เบิกออก · เลนขาออก"),
      icon: "box",
      count: String(t.laneOut),
      status: tr(
        `출고 레인 ${t.laneOut} · 지게차 ${o.length}/3`,
        `Outbound lane ${t.laneOut} · Forklifts ${o.length}/3`,
        `เลนขาออก ${t.laneOut} · โฟล์คลิฟต์ ${o.length}/3`,
      ),
      focus: () => ({
        sel: o[0]
          ? {
              kind: "equip",
              id: o[0].id,
            }
          : {
              kind: "equip",
              id: "FL-D2",
            },
      }),
      desc: tr(
        "리치트럭이 꺼낸 파렛트를 지게차가 출고 레인으로 옮깁니다",
        "Forklifts move the pallets that reach trucks retrieved to the outbound lane",
        "โฟล์คลิฟต์ย้ายพาเลทที่รีชทรัคเบิกออกมาไปยังเลนขาออก",
      ),
    },
    {
      key: "dj-load",
      label: tr("상차", "Loading", "ขนขึ้น"),
      icon: "truck",
      count: `${i.length}/3`,
      status: tr(
        `상차 중 ${i.length}대 · 오늘 출고 ${e.stats.shipped}파렛트`,
        `${i.length} loading · ${e.stats.shipped} ${plural(e.stats.shipped, "pallet")} out today`,
        `กำลังขนขึ้น ${i.length} · ออกวันนี้ ${e.stats.shipped} พาเลท`,
      ),
      focus: () => ({
        sel: firstVehicleSel(i),
        zone: {
          x: 641,
          z: -24,
          d: 55,
        },
      }),
      desc: tr(
        "출고 레인 파렛트를 트럭에 싣고 곤지암·대전·충청 거래처로 보냅니다",
        "Outbound-lane pallets are loaded onto trucks for Gonjiam and for Daejeon and Chungcheong customers",
        "พาเลทในเลนขาออกถูกขนขึ้นรถไปกนจีอัม และไปยังลูกค้าในแทจอนและชุงชอง",
      ),
    },
  ];
}
export function networkFlow() {
  return SITE_ORDER.map((e) => ({
    key: `net-${e}`,
    label: SITES[e].name,
    icon: "site",
    count: SITES[e].code,
    status: siteActivity(e),
    focus: () => ({
      sel: {
        kind: "site",
        id: e,
      },
    }),
    desc: SITES[e].type,
  }));
}
export function siteFlow(e, t) {
  if (t === "network") return networkFlow();
  switch (e) {
    case "GJ":
      return gjFlow();
    case "IC":
      return icFlow();
    case "IN":
      return inFlow();
    case "TW":
      return twFlow();
    case "BS":
      return bsFlow();
    case "AP":
      return apFlow();
    case "DJ":
      return djFlow();
  }
}
