import {
  CalendarClockIcon,
  CoffeeIcon,
  FileSearchIcon,
  LeafIcon,
  MapPinnedIcon,
  MessageCircleIcon,
  RadarIcon,
  RouteIcon,
  SnowflakeIcon,
  SparklesIcon,
  Undo2Icon,
  XIcon,
} from "lucide-react";
import { tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { useUi } from "@/store/ui-store";
import { AddressTab } from "@/ui/ops/address";
import { CarbonTab } from "@/ui/ops/carbon";
import { ColdChainTab } from "@/ui/ops/cold-chain";
import { InquiriesTab, ReturnsTab } from "@/ui/ops/customer-service";
import { CustomsTab } from "@/ui/ops/customs";
import { FleetTab } from "@/ui/ops/fleet";
import { PeakTab } from "@/ui/ops/peak";
import { PromisesTab } from "@/ui/ops/promises";
import { ZonesTab } from "@/ui/ops/zones";
export const CENTER_TABS = [
  {
    id: "brief",
    label: tr("관제 브리핑", "Briefing", "บรีฟฟิง"),
    icon: <RadarIcon size={14} />,
    title: tr(
      "관제 브리핑 · 간선 도착 약속",
      "Control briefing · Linehaul arrival promise",
      "บรีฟฟิงศูนย์ควบคุม · สัญญาเวลาถึงของสายหลัก",
    ),
    desc: tr(
      "간선이 출발할 때 도착 거점의 도크 예약 창을 정하고, 달리는 동안 남은 경로·돌발 속도·휴게로 도착 예정을 다시 계산해 위험한 운행과 원인을 먼저 보여 줍니다.",
      "When a linehaul truck departs, it books a dock window at the destination. While it drives, the ETA is recalculated from the remaining route, incident speeds and rest stops, so risky runs and their causes show first.",
      "เมื่อรถสายหลักออกเดินทาง จะจองช่วงเวลาด็อกที่ปลายทาง ระหว่างวิ่ง เวลาถึงจะถูกคำนวณใหม่จากเส้นทางที่เหลือ ความเร็วช่วงเกิดเหตุ และจุดพัก เที่ยวที่เสี่ยงและสาเหตุจึงแสดงก่อน",
    ),
  },
  {
    id: "inquiry",
    label: tr("고객 문의", "Inquiries", "สอบถาม"),
    icon: <MessageCircleIcon size={14} />,
    title: tr(
      "고객 문의 · 내 택배 어디쯤?",
      "Customer inquiries · Where’s my parcel?",
      "สอบถามจากลูกค้า · พัสดุของฉันอยู่ไหน?",
    ),
    desc: tr(
      "고객이 쓴 한 줄을 읽어 조회·장소 변경·배송일 변경·반품·민원으로 나누고, 코드가 배송차 상태로 실제 처리합니다.",
      "Reads the customer’s one-line message and sorts it into tracking, change of place, change of date, return or complaint. Code then handles it using the delivery van’s actual status.",
      "อ่านข้อความบรรทัดเดียวของลูกค้าแล้วจัดเป็น ติดตามพัสดุ เปลี่ยนจุดวาง เปลี่ยนวัน คืนสินค้า หรือร้องเรียน จากนั้นโค้ดจัดการโดยใช้สถานะจริงของรถส่งของ",
    ),
    jev: tr(
      "의도·맡길 곳·날짜·사유·미개봉·화남",
      "intent, drop place, date, reason, unopened, anger",
      "เจตนา, จุดวาง, วันที่, เหตุผล, ยังไม่แกะ, ความโกรธ",
    ),
  },
  {
    id: "returns",
    label: tr("반품·회수", "Returns", "คืนสินค้า"),
    icon: <Undo2Icon size={14} />,
    title: tr(
      "반품 · 회수(역물류)",
      "Returns · Pickups (reverse logistics)",
      "คืนสินค้า · รับคืน (โลจิสติกส์ย้อนกลับ)",
    ),
    desc: tr(
      "배송차가 배송하면서 반품을 회수하고, 빈 간선 회송차로 곤지암 반품 검수대까지 옮긴 뒤 처리 방법을 정합니다.",
      "Delivery vans pick up returns on their rounds, empty linehaul backhauls carry them to the Gonjiam returns inspection desk, and a disposition is decided there.",
      "รถส่งของรับสินค้าคืนระหว่างรอบวิ่ง เที่ยวเปล่าขากลับของสายหลักขนไปยังโต๊ะตรวจสินค้าคืนกนจีอัม แล้วตัดสินการจัดการที่นั่น",
    ),
    jev: tr(
      "반품 사유·미개봉·운송 중 파손",
      "return reason, unopened, damaged in transit",
      "เหตุผลการคืน, ยังไม่แกะ, เสียหายระหว่างขนส่ง",
    ),
  },
  {
    id: "cold",
    label: tr("새벽·콜드체인", "Cold chain", "โคลด์เชน"),
    icon: <SnowflakeIcon size={14} />,
    title: tr(
      "새벽배송 · 콜드체인 온도 관제",
      "Dawn delivery · Cold chain temperature control",
      "ส่งเช้ามืด · ควบคุมอุณหภูมิโคลด์เชน",
    ),
    desc: tr(
      "냉동탑차 온도를 실시간으로 보고, 기사·센서 메시지를 읽어 냉동기 고장이면 재냉각·검수를 지시합니다. 23시 마감 → 7시 도착 약속을 지켜봅니다.",
      "Watches reefer truck temperatures live and reads driver and sensor messages; on a refrigeration failure it orders re-cooling and inspection. Tracks the 23:00 cutoff → 07:00 arrival promise.",
      "เฝ้าดูอุณหภูมิรถห้องเย็นแบบสด และอ่านข้อความจากคนขับและเซนเซอร์ เมื่อระบบทำความเย็นขัดข้องจะสั่งทำความเย็นใหม่และตรวจสินค้า ติดตามสัญญาปิดรับ 23:00 → ถึง 07:00",
    ),
    jev: tr(
      "냉동기 고장·문 열림·변질 위험",
      "refrigeration failure, door open, spoilage risk",
      "ระบบทำความเย็นขัดข้อง, ประตูเปิด, เสี่ยงเน่าเสีย",
    ),
  },
  {
    id: "customs",
    label: tr("통관 HS", "Customs HS", "ศุลกากร HS"),
    icon: <FileSearchIcon size={14} />,
    title: tr(
      "통관 품목 분류(HS 코드)",
      "Customs item classification (HS code)",
      "จำแนกพิกัดสินค้าศุลกากร (รหัส HS)",
    ),
    desc: tr(
      "수입 컨테이너의 신고 품명과 상세 설명을 각각 HS 류(類)로 분류해 비교합니다. 예시 세율과 목록통관 여부는 코드 규칙으로 계산합니다.",
      "Classifies the declared item name and the detailed description of each import container into HS chapters and compares them. Sample duty rates and list-clearance eligibility come from code rules.",
      "จำแนกชื่อสินค้าที่สำแดงและรายละเอียดของตู้นำเข้าแต่ละตู้เป็นหมวด HS แล้วเปรียบเทียบกัน อัตราภาษีตัวอย่างและสิทธิ์พิธีการแบบรายการมาจากกฎในโค้ด",
    ),
    jev: tr(
      "상세 설명 HS 류·신고 품명 HS 류·개인 직구",
      "HS chapter of description, HS chapter of declared name, personal import",
      "หมวด HS ของรายละเอียด, หมวด HS ของชื่อที่สำแดง, นำเข้าส่วนบุคคล",
    ),
  },
  {
    id: "address",
    label: tr("주소 정정", "Address fix", "แก้ที่อยู่"),
    icon: <MapPinnedIcon size={14} />,
    title: tr("주소 오류 바로잡기", "Fixing address errors", "แก้ไขที่อยู่ผิดพลาด"),
    desc: tr(
      "오타·약칭·빠진 동이 섞인 주소를 코드가 비슷한 후보로 좁히고, Jev가 그중 맞는 곳을 고릅니다. 동·호수가 없으면 고객에게 확인합니다.",
      "Code narrows addresses with typos, abbreviations or a missing building down to similar candidates, and Jev picks the right one. If the building or unit number is missing, the customer is asked.",
      "โค้ดคัดที่อยู่ที่พิมพ์ผิด ใช้ตัวย่อ หรือไม่ระบุอาคาร ให้เหลือตัวเลือกที่คล้ายกัน แล้ว Jev เลือกตัวที่ถูก หากไม่มีเลขอาคารหรือเลขห้อง จะสอบถามลูกค้า",
    ),
    jev: tr(
      "후보 중 정답·동호수 누락",
      "correct candidate, missing building/unit",
      "ตัวเลือกที่ถูกต้อง, ไม่ระบุอาคาร/ห้อง",
    ),
  },
  {
    id: "scenario",
    label: tr("명절 시나리오", "Holiday scenario", "สถานการณ์วันหยุด"),
    icon: <CalendarClockIcon size={14} />,
    title: tr(
      '명절 물량 폭증 "만약에" 시나리오',
      'Holiday volume surge "what if" scenarios',
      'สถานการณ์ "ถ้าหาก" ปริมาณพุ่งช่วงวันหยุด',
    ),
    desc: tr(
      "추석·설·직구 대란·장마를 가정해 단계별 처리 능력과 병목, 밀린 물량이 풀리는 시간을 계산합니다. 공지 문장을 넣으면 Jev가 시나리오를 고릅니다.",
      "Assumes Chuseok, Lunar New Year, a cross-border shopping rush or the monsoon, and computes capacity per stage, bottlenecks and when the backlog clears. Paste a notice and Jev picks the scenario.",
      "สมมติช่วงชูซ็อก ตรุษจีน ช่วงช้อปข้ามแดน หรือมรสุม แล้วคำนวณกำลังการผลิตแต่ละขั้น คอขวด และเวลาที่งานค้างจะหมด วางประกาศลงไปแล้ว Jev จะเลือกสถานการณ์ให้",
    ),
    jev: tr(
      "시나리오·규모·영향 거점",
      "scenario, scale, affected sites",
      "สถานการณ์, ขนาด, ไซต์ที่ได้รับผลกระทบ",
    ),
  },
  {
    id: "routes",
    label: tr("경로 최적화", "Routes", "เส้นทาง"),
    icon: <RouteIcon size={14} />,
    title: tr(
      "배송 구역 · 경로 최적화",
      "Delivery zones · Route optimization",
      "เขตจัดส่ง · ปรับเส้นทางให้เหมาะสม",
    ),
    desc: tr(
      "누리마을은 일방통행 순환로라 정차 순서는 길이 정합니다. 그래서 어느 차가 어느 동을 맡을지를 다시 묶어 실제 주행 거리를 줄입니다.",
      "Nuri Village is a one-way loop, so the road sets the stop order. Instead, we regroup which van covers which building to cut the actual driving distance.",
      "หมู่บ้านนูรีเป็นทางวนทางเดียว ถนนจึงกำหนดลำดับจุดส่ง เราจึงจัดกลุ่มใหม่ว่ารถคันไหนรับอาคารไหน เพื่อลดระยะวิ่งจริง",
    ),
  },
  {
    id: "carbon",
    label: tr("탄소 배출", "Carbon", "คาร์บอน"),
    icon: <LeafIcon size={14} />,
    title: tr("탄소 배출 비교", "Carbon emissions comparison", "เปรียบเทียบการปล่อยคาร์บอน"),
    desc: tr(
      "육로·해상·항공 운송의 이동 거리와 무게로 배출량을 추정합니다(예시 배출 계수). 같은 상자를 배·비행기로 보낼 때 차이를 비교합니다.",
      "Estimates emissions from distance and weight for road, sea and air transport (sample emission factors), and compares sending the same box by ship or by plane.",
      "ประมาณการปล่อยจากระยะทางและน้ำหนักสำหรับการขนส่งทางถนน ทางเรือ และทางอากาศ (ค่าสัมประสิทธิ์ตัวอย่าง) และเปรียบเทียบการส่งกล่องเดียวกันทางเรือกับทางเครื่องบิน",
    ),
  },
  {
    id: "drivers",
    label: tr("운전 시간", "Drive time", "เวลาขับ"),
    icon: <CoffeeIcon size={14} />,
    title: tr("화물차 운전 시간 · 휴게", "Truck driving time · Rest stops", "เวลาขับรถบรรทุก · จุดพักรถ"),
    desc: tr(
      "2시간 연속 운전하면 15분 이상 쉬어야 합니다. 휴게소에 들르는 차, 기사 교대, 지금 쉬는 차를 봅니다.",
      "After 2 hours of continuous driving, drivers must rest at least 15 min. See trucks stopping at rest areas, driver swaps and trucks resting now.",
      "หลังขับต่อเนื่อง 2 ชั่วโมง คนขับต้องพักอย่างน้อย 15 นาที ดูรถที่แวะจุดพัก การสลับคนขับ และรถที่กำลังพักอยู่ตอนนี้",
    ),
  },
];
export function BriefButton() {
  let e = useUi((e) => e.center);
  return (
    <button
      type="button"
      onClick={() => useUi.getState().openCenter(e ? null : "brief")}
      aria-expanded={!!e}
      className={`flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[12px] font-semibold ${e ? "bg-ink text-white" : "bg-line-2 text-ink-2 hover:bg-brand-soft hover:text-brand"}`}
    >
      <MessageCircleIcon size={13} />
      {tr("운영 센터", "Ops center", "ศูนย์ปฏิบัติการ")}
    </button>
  );
}
export function CenterPanel() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.center);
  if (!e) return null;
  let t = CENTER_TABS.find((t) => t.id === e);
  let n = useUi.getState().openCenter;
  return (
    <section
      className="panel rise pointer-events-auto absolute bottom-4 left-4 top-[72px] z-30 flex w-[min(1000px,calc(100vw-420px))] overflow-hidden"
      aria-label={tr("운영 센터", "Operations center", "ศูนย์ปฏิบัติการ")}
    >
      <nav
        className="flex w-[148px] shrink-0 flex-col gap-0.5 border-r border-line bg-[#FAFBFE] p-2"
        aria-label={tr("운영 센터 탭", "Operations center tabs", "แท็บศูนย์ปฏิบัติการ")}
      >
        <div className="px-2 pb-2 pt-1 text-[12.5px] font-bold text-ink">
          {tr("운영 센터", "Operations center", "ศูนย์ปฏิบัติการ")}
        </div>
        {CENTER_TABS.map((t) => (
          <button
            type="button"
            onClick={() => n(t.id)}
            aria-current={e === t.id}
            className={`flex items-center gap-2 rounded-lg px-2 py-[7px] text-left text-[12px] font-semibold ${e === t.id ? "bg-white text-brand shadow-sm" : "text-ink-2 hover:bg-white/70"}`}
            key={t.id}
          >
            <span className={e === t.id ? "text-brand" : "text-muted"}>{t.icon}</span>
            {t.label}
          </button>
        ))}
        <div className="mt-auto rounded-lg bg-line-2 px-2 py-1.5 text-[10.5px] leading-snug text-muted">
          <span className="font-semibold text-ink-2">
            {"Jev "}
            {JEV.on ? tr("켜짐", "on", "เปิด") : tr("꺼짐", "off", "ปิด")}
          </span>
          <br />
          {JEV.on
            ? tr("Jev가 판단, 코드가 결정", "Jev judges, code decides", "Jev วินิจฉัย โค้ดตัดสิน")
            : tr("기본 규칙으로 처리 중", "Using default rules", "ใช้กฎเริ่มต้น")}
        </div>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-start gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0 flex-1">
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-ink">{t.title}</h2>
            <p className="mt-0.5 text-[11.5px] leading-snug text-muted">{t.desc}</p>
            {t.jev && (
              <span
                className={`mt-1.5 inline-flex items-center gap-1 rounded-md px-1.5 py-[3px] text-[10.5px] font-semibold ${JEV.on ? "bg-brand-soft text-brand" : "bg-line-2 text-muted"}`}
              >
                <SparklesIcon size={10} />
                {JEV.on
                  ? tr(`Jev 판단: ${t.jev}`, `Jev reads: ${t.jev}`, `Jev อ่าน: ${t.jev}`)
                  : tr(
                      `Jev 꺼짐 · 기본 규칙으로 ${t.jev}`,
                      `Jev off · Default rules for ${t.jev}`,
                      `Jev ปิด · ใช้กฎเริ่มต้นสำหรับ ${t.jev}`,
                    )}
              </span>
            )}
          </div>
          <button
            type="button"
            aria-label={tr("운영 센터 닫기", "Close operations center", "ปิดศูนย์ปฏิบัติการ")}
            onClick={() => n(null)}
            className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-line-2"
          >
            <XIcon size={15} />
          </button>
        </header>
        <div className="scroll-thin min-h-0 flex-1 overflow-y-auto p-4">
          {e === "inquiry" && <InquiriesTab />}
          {e === "returns" && <ReturnsTab />}
          {e === "cold" && <ColdChainTab />}
          {e === "customs" && <CustomsTab />}
          {e === "address" && <AddressTab />}
          {e === "scenario" && <PeakTab />}
          {e === "routes" && <ZonesTab />}
          {e === "carbon" && <CarbonTab />}
          {e === "brief" && <PromisesTab />}
          {e === "drivers" && <FleetTab />}
        </div>
      </div>
    </section>
  );
}
