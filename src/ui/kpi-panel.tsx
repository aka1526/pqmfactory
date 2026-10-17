import {
  ArrowUpIcon,
  BotIcon,
  BoxesIcon,
  Clock3Icon,
  InboxIcon,
  NetworkIcon,
  PackageCheckIcon,
  PackageIcon,
  PlaneIcon,
  ShipIcon,
  ShoppingCartIcon,
  SparklesIcon,
  TruckIcon,
} from "lucide-react";
import { plural, tr } from "@/lib/i18n";
import { fmtNum } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { GJ_SITE } from "@/lib/sites/gonjiam-layout";
import { useUi } from "@/store/ui-store";
export function KpiCard({ icon: e, label: t, value: n, unit: r, delta: i, sub: a }: any) {
  return (
    <div className="panel flex min-w-[188px] items-center gap-3 whitespace-nowrap py-2.5 pl-3 pr-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
        {e}
      </span>
      <span className="min-w-0 leading-tight">
        <span className="block text-[11px] font-medium text-muted">{t}</span>
        <span className="mt-0.5 flex items-baseline gap-1.5">
          <span className="num text-[19px] font-bold tracking-[-0.02em] text-ink">{n}</span>
          {r && <span className="text-[11px] font-semibold text-muted">{r}</span>}
          <span className="num flex items-center text-[11px] font-semibold text-ok">
            <ArrowUpIcon size={11} strokeWidth={3} />
            {i}
          </span>
        </span>
        <span className="block text-[11px] text-faint">{a}</span>
      </span>
    </div>
  );
}
export function siteKpis(e) {
  let t = sim.stats;
  if (e === "IC") {
    let e = sim.robots.filter((e) => e.state !== "idle").length;
    return [
      {
        icon: <ShoppingCartIcon size={19} />,
        label: tr("오늘 출고 주문", "Orders out today", "ออเดอร์ออกวันนี้"),
        value: fmtNum(sim.orders),
        unit: tr("건", "", ""),
        delta: fmtNum(sim.orders - 8412 + 120),
        sub: tr("AMR 피킹 · IC-03", "AMR picking · IC-03", "AMR หยิบ · IC-03"),
      },
      {
        icon: <BotIcon size={19} />,
        label: tr("AMR 가동", "AMRs active", "AMR ที่ทำงาน"),
        value: `${e}/${sim.robots.length}`,
        unit: tr("대", "", ""),
        delta: String(e),
        sub: tr("피킹 스테이션 4곳 · IC-03", "4 picking stations · IC-03", "สถานีหยิบ 4 จุด · IC-03"),
      },
      {
        icon: <PackageIcon size={19} />,
        label: tr("출고 파렛트", "Outbound pallets", "พาเลทขาออก"),
        value: fmtNum(t.icPallets),
        unit: tr("개", "", ""),
        delta: String(t.icPallets - t.icPalletsBase + 12),
        sub: tr("랩핑 후 윙바디 상차", "Wrapped, then loaded on wing-body", "พันฟิล์มแล้วขนขึ้นวิงบอดี้"),
      },
    ];
  }
  if (e === "IN") {
    let e = sim.inSlots.reduce((e, t) => e + t.held, 0) * 8;
    let t = sim.vehicles.filter((e) => e.home === "IN" && e.site === "TW").length;
    return [
      {
        icon: <PackageIcon size={19} />,
        label: tr("슈트 분류 대기", "Waiting at chutes", "รอที่ชูต"),
        value: fmtNum(e),
        unit: tr("박스", "boxes", "กล่อง"),
        delta: String(sim.inParcels.length),
        sub: tr(
          "휠소터 → 기사별 슈트",
          "Wheel sorter → per-driver chutes",
          "เครื่องคัดแยกแบบล้อ → ชูตรายคนขับ",
        ),
      },
      {
        icon: <TruckIcon size={19} />,
        label: tr("배송 출발 차량", "Vans out", "รถที่ออกแล้ว"),
        value: `${t}/12`,
        unit: tr("대", "", ""),
        delta: String(t),
        sub: tr("누리마을 라스트마일", "Nuri Village last mile", "ลาสต์ไมล์หมู่บ้านนูรี"),
      },
      {
        icon: <Clock3Icon size={19} />,
        label: tr("당일 배송률", "Same-day delivery", "ส่งภายในวันเดียว"),
        value: "99.1%",
        delta: "0.2%",
        sub: tr("최근 30일 · IN-05", "Last 30 days · IN-05", "30 วันล่าสุด · IN-05"),
      },
    ];
  }
  if (e === "TW") {
    let e = sim.vehicles.filter((e) => e.home === "IN" && e.site === "TW");
    let n = e.filter((e) => e.walk.on).length;
    return [
      {
        icon: <PackageCheckIcon size={19} />,
        label: tr("오늘 배송 완료", "Delivered today", "ส่งแล้ววันนี้"),
        value: fmtNum(t.delivered),
        unit: tr("박스", "boxes", "กล่อง"),
        delta: fmtNum(t.delivered - t.deliveredBase + 64),
        sub: tr("누리마을 배송구역", "Nuri Village Delivery Zone", "เขตจัดส่งหมู่บ้านนูรี"),
      },
      {
        icon: <TruckIcon size={19} />,
        label: tr("운행 중 1톤", "1-ton vans out", "รถ 1 ตันที่ออกแล้ว"),
        value: String(e.length),
        unit: tr("대", "", ""),
        delta: String(n),
        sub: tr(`${n}명 문 앞 배송 중`, `${n} delivering to doorsteps`, `กำลังส่งถึงหน้าประตู ${n}`),
      },
      {
        icon: <InboxIcon size={19} />,
        label: tr("무인택배함 보관", "In parcel lockers", "ในตู้รับพัสดุ"),
        value: String(t.lockerBoxes),
        unit: tr("건", "", ""),
        delta: "3",
        sub: tr("관리동 무인택배함", "Admin building parcel locker", "ตู้รับพัสดุอาคารนิติบุคคล"),
      },
    ];
  }
  if (e === "DJ") {
    let e = sim.vehicles.filter((e) => e.home === "DJ");
    let t = e.filter((e) => e.site === "DJ" && e.visible).length;
    let n = e.filter(
      (e) => e.visible && (e.phase === "highway" || e.phase === "enroute" || e.phase === "departing"),
    ).length;
    let r = sim.djDocks.reduce((e, t) => e + t.today, 0);
    let i = sim.hub.cages.find((e) => e.dest === "DJ");
    return [
      {
        icon: <TruckIcon size={19} />,
        label: tr("곤지암 ↔ 대전 간선", "Gonjiam ↔ Daejeon linehaul", "สายหลัก กนจีอัม ↔ แทจอน"),
        value: String(r),
        unit: tr("회", plural(r, "trip"), "เที่ยว"),
        delta: String(n),
        sub: tr(
          `${n}대 운행 중 · 도크 ${t}/${sim.djDocks.length}`,
          `${n} on the road · Docks ${t}/${sim.djDocks.length}`,
          `บนถนน ${n} · ด็อก ${t}/${sim.djDocks.length}`,
        ),
      },
      {
        icon: <BoxesIcon size={19} />,
        label: tr("대전행 분류(곤지암)", "Sorted for Daejeon (Gonjiam)", "คัดแยกไปแทจอน (กนจีอัม)"),
        value: fmtNum(sim.hub.stats.byDest.DJ),
        unit: tr("박스", "boxes", "กล่อง"),
        delta: String(i?.count ?? 0),
        sub: tr(
          `대전 롤테이너 적재 ${i?.count ?? 0}/24`,
          `Daejeon roll cage ${i?.count ?? 0}/24`,
          `โรลเคจแทจอน ${i?.count ?? 0}/24`,
        ),
      },
      {
        icon: <PackageIcon size={19} />,
        label: tr("대전 하역 물량", "Unloaded at Daejeon", "ขนลงที่แทจอน"),
        value: fmtNum(r * 1200),
        unit: tr("박스", "boxes", "กล่อง"),
        delta: "1,200",
        sub: tr("11톤 1대 = 1,200박스", "1 × 11-ton truck = 1,200 boxes", "รถ 11 ตัน 1 คัน = 1,200 กล่อง"),
      },
    ];
  }
  if (e === "AP") {
    let e = sim.airport;
    let t = e.stats;
    let n = e.aircraft.filter((e) => e.phase === "parked").length;
    return [
      {
        icon: <PlaneIcon size={19} />,
        label: tr("오늘 화물기 운항", "Freighter flights today", "เที่ยวบินขนส่งวันนี้"),
        value: `${t.landed + 14} · ${t.departed + 13}`,
        unit: tr("편", "", ""),
        delta: String(n),
        sub: tr(
          `도착 · 출발 · 주기장 ${n}/2 작업 중`,
          `Arr · Dep · ${n}/2 stands working`,
          `เข้า · ออก · หลุมจอดทำงาน ${n}/2`,
        ),
      },
      {
        icon: <BoxesIcon size={19} />,
        label: tr("ULD 하역 · 적재", "ULDs unloaded · loaded", "ULD ขนลง · ขนขึ้น"),
        value: `${t.uldIn} · ${t.uldOut}`,
        unit: tr("개", "", ""),
        delta: fmtNum(t.tons + 412),
        sub: tr(
          `탑재 ${fmtNum(t.tons + 412)}톤 · 메인덱 로더`,
          `${fmtNum(t.tons + 412)} t loaded · Main-deck loader`,
          `ขนขึ้นแล้ว ${fmtNum(t.tons + 412)} ตัน · โหลดเดอร์ชั้นหลัก`,
        ),
      },
      {
        icon: <SparklesIcon size={19} />,
        label: tr("AI 항공 위험물 검사", "AI air DG screening", "AI คัดกรองสินค้าอันตรายทางอากาศ"),
        value: String(t.screened),
        unit: tr("건", "", ""),
        delta: String(t.held),
        sub: tr(
          `탑재 보류 ${t.held} · 냉장 ${t.cold} · X-ray ${t.xray}`,
          `Held ${t.held} · Chilled ${t.cold} · X-ray ${t.xray}`,
          `กักไว้ ${t.held} · แช่เย็น ${t.cold} · เอกซเรย์ ${t.xray}`,
        ),
      },
    ];
  }
  if (e === "BS") {
    let e = sim.port.stats;
    let t = sim.port.agvs.filter((e) => e.box).length;
    return [
      {
        icon: <ShipIcon size={19} />,
        label: tr("양하 · 적하", "Discharged · Loaded", "ขนลง · ขนขึ้น"),
        value: `${e.discharged} · ${e.loaded}`,
        unit: tr("개", "", ""),
        delta: String(e.cycles),
        sub: tr(
          `누적 ${fmtNum(sim.teu)} TEU · 듀얼 사이클링`,
          `${fmtNum(sim.teu)} TEU total · Dual cycling`,
          `รวม ${fmtNum(sim.teu)} TEU · ดูอัลไซคลิง`,
        ),
      },
      {
        icon: <BotIcon size={19} />,
        label: tr("AGV 적재 운행", "AGVs carrying", "AGV ที่กำลังขน"),
        value: `${t}/${sim.port.agvs.length}`,
        unit: tr("대", "", ""),
        delta: String(t),
        sub: tr("안벽 ↔ 자동화 야드", "Quay ↔ automated yard", "หน้าท่า ↔ ลานอัตโนมัติ"),
      },
      {
        icon: <SparklesIcon size={19} />,
        label: tr("AI 통관 검토", "AI customs review", "AI ตรวจศุลกากร"),
        value: String(e.dg + e.reefer + e.xray),
        unit: tr("건", "", ""),
        delta: String(e.xray),
        sub: tr(
          `위험물 ${e.dg} · 냉동 ${e.reefer} · X-ray ${e.xray}`,
          `DG ${e.dg} · Reefer ${e.reefer} · X-ray ${e.xray}`,
          `อันตราย ${e.dg} · ห้องเย็น ${e.reefer} · เอกซเรย์ ${e.xray}`,
        ),
      },
    ];
  }
  let n = sim.vehicles.filter(
    (e) => e.visible && e.x > GJ_SITE.x0 && e.x < GJ_SITE.x1 + 2 && e.z > GJ_SITE.z0 && e.z < GJ_SITE.z1,
  ).length;
  let r = sim.vehicles.filter(
    (e) => e.visible && e.site === "GJ" && (e.phase === "enroute" || e.phase === "highway"),
  ).length;
  return [
    {
      icon: <PackageIcon size={19} />,
      label: tr("오늘 처리 물량", "Processed today", "ดำเนินการวันนี้"),
      value: fmtNum(t.boxes),
      unit: tr("박스", "boxes", "กล่อง"),
      delta: fmtNum(2140 + t.boxes - t.boxesBase),
      sub: tr("분류 완료 · GJ-01", "Sorted · GJ-01", "คัดแยกแล้ว · GJ-01"),
    },
    {
      icon: <TruckIcon size={19} />,
      label: tr("구내 차량", "Vehicles on site", "รถในไซต์"),
      value: String(n),
      unit: tr("대", "", ""),
      delta: String(r),
      sub: tr(
        `${r}대 진입 중 · CY ${sim.cy.count}TEU`,
        `${r} inbound · CY ${sim.cy.count} TEU`,
        `ขาเข้า ${r} · CY ${sim.cy.count} TEU`,
      ),
    },
    (() => {
      let e = sim.promises.onTimeRate;
      let n = sim.promises.stats.ontime + sim.promises.stats.late;
      return e === null
        ? {
            icon: <Clock3Icon size={19} />,
            label: tr("정시 도착률", "On-time arrival", "ถึงตรงเวลา"),
            value: `${t.onTime.toFixed(1)}%`,
            delta: "0.4%",
            sub: tr(
              "최근 30일 · 간선 도착 약속",
              "Last 30 days · Linehaul arrival promise",
              "30 วันล่าสุด · สัญญาเวลาถึงของสายหลัก",
            ),
          }
        : {
            icon: <Clock3Icon size={19} />,
            label: tr("정시 도착률", "On-time arrival", "ถึงตรงเวลา"),
            value: `${e.toFixed(1)}%`,
            delta: String(n),
            sub: tr(
              `화면을 연 뒤 간선 ${n}회 · 지연 ${sim.promises.stats.late}`,
              `${n} linehaul ${plural(n, "run")} since open · ${sim.promises.stats.late} late`,
              `สายหลัก ${n} เที่ยวตั้งแต่เปิด · ช้า ${sim.promises.stats.late}`,
            ),
          };
    })(),
  ];
}
export function KpiPanel() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.site);
  let t =
    useUi((e) => e.view) === "network"
      ? [
          (() => {
            let e = 0;
            let t = 0;
            for (let n of sim.vehicles) {
              let r = sim.promises.status(n);
              r?.state === "risk" ? e++ : r?.state === "late" && t++;
            }
            return {
              icon: <NetworkIcon size={19} />,
              label: tr("운행 중 차량", "Vehicles on the road", "รถบนถนน"),
              value: String(
                sim.vehicles.filter((e) => e.visible && (e.phase === "highway" || e.phase === "delivering"))
                  .length,
              ),
              unit: tr("대", "", ""),
              delta: String(sim.vehicles.length),
              sub: tr(
                `도착 약속 위험 ${e} · 지연 ${t}`,
                `Promise at risk ${e} · Late ${t}`,
                `สัญญาเสี่ยง ${e} · ช้า ${t}`,
              ),
            };
          })(),
          {
            icon: <PackageIcon size={19} />,
            label: tr("오늘 처리 물량", "Processed today", "ดำเนินการวันนี้"),
            value: fmtNum(sim.stats.boxes),
            unit: tr("박스", "boxes", "กล่อง"),
            delta: fmtNum(2140 + sim.stats.boxes - sim.stats.boxesBase),
            sub: tr("곤지암 허브 기준", "At Gonjiam Hub", "ที่ฮับกนจีอัม"),
          },
          {
            icon: <PackageCheckIcon size={19} />,
            label: tr("오늘 배송 완료", "Delivered today", "ส่งแล้ววันนี้"),
            value: fmtNum(sim.stats.delivered),
            unit: tr("박스", "boxes", "กล่อง"),
            delta: fmtNum(sim.stats.delivered - sim.stats.deliveredBase + 64),
            sub: tr("누리마을 배송구역", "Nuri Village Delivery Zone", "เขตจัดส่งหมู่บ้านนูรี"),
          },
        ]
      : siteKpis(e);
  return (
    <div className="pointer-events-auto absolute left-4 top-[72px] z-20 flex gap-2.5">
      {t.map((e) => (
        <KpiCard key={e.label} {...e} />
      ))}
    </div>
  );
}
