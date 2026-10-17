import { SparklesIcon } from "lucide-react";
import { SITES } from "@/lib/data/sites";
import { plural, tr } from "@/lib/i18n";
import {
  DROP_LABELS,
  aircraftStatus,
  craneName,
  craneStatus,
  fmtClock,
  fmtNum,
  siteCode,
  vehicleStatus,
} from "@/lib/labels/status";
import { SHIPS } from "@/lib/sim/port";
import { RAIL_PHASE_LABELS } from "@/lib/sim/rail";
import { VESSEL_NOTICE_TYPES } from "@/lib/sim/vessel-notices";
import { sim } from "@/lib/sim/world";
import { AP_LAYOUT } from "@/lib/sites/airport-layout";
import { useUi } from "@/store/ui-store";
import { EntityIcon } from "@/ui/icons";
import {
  ForkliftSummary,
  InspectorHead,
  InspectorNote,
  KeyValueRows,
  Meter,
} from "@/ui/inspector/primitives";
import { Badge, Bar, SectionTitle } from "@/ui/primitives";
export function SiteCard({ id: e }: any) {
  let t = SITES[e];
  let n = (
    <InspectorHead
      glyph={
        <EntityIcon kind={e === "BS" ? "crane" : e === "TW" ? "locker" : e === "IN" ? "sorter" : "site"} />
      }
      kicker={`${t.type} · ${t.code}`}
      title={t.name}
      sub={t.address}
    />
  );
  if (e === "GJ") {
    let e = sim.bays.filter((e) => e.vehicle).length + sim.docks.filter((e) => e.vehicle).length;
    let t = sim.vehicles.filter(
      (e) => e.visible && e.site === "GJ" && (e.phase === "enroute" || e.phase === "gate"),
    ).length;
    return (
      <>
        {n}
        <InspectorNote
          tone="green"
          label={tr("정상 운영", "Normal ops", "ดำเนินงานปกติ")}
          text={tr(
            `도크 ${e}/6 · ${t}대 진입 · CY ${sim.cy.count} TEU`,
            `Docks ${e}/6 · ${t} entering · CY ${sim.cy.count} TEU`,
            `ด็อก ${e}/6 · กำลังเข้า ${t} · CY ${sim.cy.count} TEU`,
          )}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Meter label={tr("보관 재고", "Stock", "สต็อก")} value={sim.stats.stock} total={1800} />
          <Meter label={tr("도크 사용", "Docks in use", "ด็อกที่ใช้งาน")} value={e} total={6} tone="green" />
          <Meter
            label={tr("오늘 간선 출고", "Linehaul out today", "สายหลักออกวันนี้")}
            value={sim.stats.trucksOut}
            unit={tr("대", plural(sim.stats.trucksOut, "truck"), "คัน")}
          />
          <Meter
            label={tr("오늘 입고", "Received today", "รับเข้าวันนี้")}
            value={sim.stats.palletsIn}
            unit={tr("파렛트", plural(sim.stats.palletsIn, "pallet"), "พาเลท")}
          />
        </div>
        <SectionTitle
          right={
            <span className="flex items-center gap-1">
              <SparklesIcon size={11} />
              Jev
            </span>
          }
        >
          {tr("분류동 크로스벨트 소터", "Cross-belt sorter", "เครื่องคัดแยกครอสเบลต์")}
        </SectionTitle>
        <button
          type="button"
          onClick={() =>
            useUi.getState().select(
              {
                kind: "sorter",
                id: "X1",
              },
              "GJ",
            )
          }
          className="flex w-full items-center gap-2 rounded-lg bg-[#FAFBFE] px-2.5 py-2 text-left text-[12px] hover:bg-line-2"
        >
          <span className="flex-1">
            <span className="font-semibold">
              {"X1 · "}
              {sim.hub.rate
                ? tr(
                    `${fmtNum(sim.hub.rate)} 박스/시`,
                    `${fmtNum(sim.hub.rate)} boxes/h`,
                    `${fmtNum(sim.hub.rate)} กล่อง/ชม.`,
                  )
                : tr("가동 중", "Running", "กำลังทำงาน")}
            </span>
            <span className="block text-[11px] text-muted">
              {tr(
                `리젝트 ${sim.hub.stats.rejects}건 중 Jev 재분류 ${sim.hub.stats.jev} · 수작업 ${sim.hub.stats.manual} · 이형물 ${sim.hub.stats.irregular}`,
                `${sim.hub.stats.rejects} rejects: Jev re-sorted ${sim.hub.stats.jev} · manual ${sim.hub.stats.manual} · irregular ${sim.hub.stats.irregular}`,
                `ตีกลับ ${sim.hub.stats.rejects}: Jev คัดแยกใหม่ ${sim.hub.stats.jev} · ด้วยมือ ${sim.hub.stats.manual} · รูปทรงพิเศษ ${sim.hub.stats.irregular}`,
              )}
            </span>
          </span>
          <span className="text-faint">›</span>
        </button>
        <SectionTitle right={tr("수량", "Qty", "จำนวน")}>
          {tr("주요 재고", "Key stock", "สต็อกหลัก")}
        </SectionTitle>
        <KeyValueRows
          rows={[
            {
              item: "water",
              qty: 1906,
            },
            {
              item: "rice",
              qty: 297,
            },
            {
              item: "tissue",
              qty: 212,
              low: true,
            },
            {
              item: "box",
              qty: 4448,
            },
          ]}
        />
        <ForkliftSummary site="GJ" />
      </>
    );
  }
  if (e === "IC") {
    let e = sim.vehicles.filter((e) => e.site === "IC" && e.kind === "wing" && e.phase === "loading").length;
    let t = sim.robots.filter((e) => e.state !== "idle").length;
    return (
      <>
        {n}
        <InspectorNote
          tone="green"
          label={tr("정상 운영", "Normal ops", "ดำเนินงานปกติ")}
          text={tr(
            `윙바디 ${e}대 상차 · AMR ${t}대 가동`,
            `${e} ${plural(e, "wing-body", "wing-bodies")} loading · ${t} ${plural(t, "AMR")} active`,
            `วิงบอดี้กำลังขนขึ้น ${e} คัน · AMR ทำงาน ${t} ตัว`,
          )}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Meter
            label={tr("오늘 출고 주문", "Orders out today", "ออเดอร์ออกวันนี้")}
            value={sim.orders}
            unit={tr("건", "", "")}
          />
          <Meter
            label={tr("AMR 가동", "AMRs active", "AMR ที่ทำงาน")}
            value={t}
            total={sim.robots.length}
            tone="green"
          />
          <Meter
            label={tr("출고 파렛트", "Pallets out", "พาเลทออก")}
            value={sim.stats.icPallets}
            unit={tr("개", "", "")}
          />
          <Meter
            label={tr("냉동 도크", "Reefer docks", "ด็อกห้องเย็น")}
            value={sim.icReefers.filter((e) => e.vehicle).length}
            total={2}
          />
        </div>
        <SectionTitle right={tr("재고", "Stock", "สต็อก")}>
          {tr("보관 재고 (상온·냉장)", "Stock (ambient · chilled)", "สต็อก (อุณหภูมิห้อง · แช่เย็น)")}
        </SectionTitle>
        <KeyValueRows
          rows={[
            {
              item: "water",
              qty: 8420,
            },
            {
              item: "ramen",
              qty: 6210,
            },
            {
              item: "detergent",
              qty: 1180,
            },
            {
              item: "petfood",
              qty: 640,
              low: true,
            },
          ]}
        />
        <ForkliftSummary site="IC" />
      </>
    );
  }
  if (e === "IN") {
    let e = sim.vehicles.filter((e) => e.home === "IN");
    let t = sim.inSlots.reduce((e, t) => e + t.held, 0) * 8;
    let r = sim.inDocks.filter((e) => e.vehicle && sim.vehicle(e.vehicle)?.phase === "unloading").length;
    return (
      <>
        {n}
        <InspectorNote
          tone="green"
          label={tr("분류 중", "Sorting", "คัดแยก")}
          text={tr(
            `간선 하차 ${r}/2 · 슈트 대기 ${fmtNum(t)}박스`,
            `Linehaul unloading ${r}/2 · ${fmtNum(t)} boxes at chutes`,
            `ขนลงสายหลัก ${r}/2 · กล่องที่ชูต ${fmtNum(t)}`,
          )}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Meter
            label={tr("터미널 대기 기사", "Drivers at terminal", "คนขับที่เทอร์มินัล")}
            value={e.filter((e) => e.site === "IN").length}
            total={12}
            tone="green"
          />
          <Meter
            label={tr("배송 중 기사", "Drivers delivering", "คนขับกำลังจัดส่ง")}
            value={e.filter((e) => e.site === "TW").length}
            total={12}
          />
          <Meter
            label={tr("벨트 위 상자", "Boxes on belt", "กล่องบนสายพาน")}
            value={sim.inParcels.filter((e) => e.phase < 2).length}
            unit={tr("개", "", "")}
          />
          <Meter
            label={tr("휠소터 인식률", "Wheel sorter read rate", "อัตราอ่านของเครื่องคัดแยกแบบล้อ")}
            value="99.6%"
          />
        </div>
        <SectionTitle right={tr("상차", "Loading", "ขนขึ้น")}>
          {tr("기사별 슬롯", "Driver slots", "ช่องของคนขับ")}
        </SectionTitle>
        <div className="grid grid-cols-6 gap-1">
          {sim.inSlots.map((e) => {
            let t = e.vehicle ? sim.vehicle(e.vehicle) : null;
            let n = t?.site === "IN";
            return (
              <button
                type="button"
                onClick={() =>
                  useUi.getState().select(
                    {
                      kind: "dock",
                      id: e.id,
                    },
                    "IN",
                  )
                }
                className={`rounded-md px-1 py-1 text-center text-[10.5px] font-semibold ${n ? "bg-ok-soft text-ok" : "bg-brand-soft text-brand"}`}
                key={e.id}
              >
                {e.id}
                <span className="num block text-[10px] font-medium opacity-80">
                  {n ? `${t.cargoDone}` : tr("배송", "Out", "ออก")}
                </span>
              </button>
            );
          })}
        </div>
      </>
    );
  }
  if (e === "AP") return <AirportCard head={n} />;
  if (e === "DJ") {
    let e = sim.vehicles.filter((e) => e.home === "DJ");
    return (
      <>
        {n}
        <InspectorNote
          tone="green"
          label={tr("정상 운영", "Normal ops", "ดำเนินงานปกติ")}
          text={tr(
            `대전·충청행 롤테이너 하역 · 도크 ${sim.djDocks.filter((e) => e.vehicle).length}/${sim.djDocks.length}`,
            `Unloading Daejeon-bound cages · Docks ${sim.djDocks.filter((e) => e.vehicle).length}/${sim.djDocks.length}`,
            `กำลังขนเคจไปแทจอนลง · ด็อก ${sim.djDocks.filter((e) => e.vehicle).length}/${sim.djDocks.length}`,
          )}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Meter
            label={tr("오늘 간선 하역", "Linehaul unloads today", "ขนลงสายหลักวันนี้")}
            value={sim.djDocks.reduce((e, t) => e + t.today, 0)}
            unit={tr("회", "", "")}
          />
          <Meter
            label={tr("대전행 분류(곤지암)", "Sorted to DJ (Gonjiam)", "คัดแยกไป DJ (กนจีอัม)")}
            value={sim.hub.stats.byDest.DJ}
            unit={tr("박스", plural(sim.hub.stats.byDest.DJ, "box", "boxes"), "กล่อง")}
          />
        </div>
        <SectionTitle right={tr("곤지암 ↔ 대전", "Gonjiam ↔ Daejeon", "กนจีอัม ↔ แทจอน")}>
          {tr("11톤 간선", "11-ton linehaul", "สายหลัก 11 ตัน")}
        </SectionTitle>
        <div className="divide-y divide-line-2">
          {e.map((e) => (
            <button
              type="button"
              onClick={() =>
                useUi.getState().select({
                  kind: "vehicle",
                  id: e.id,
                })
              }
              className="flex w-full items-center justify-between py-[7px] text-left text-[12px] hover:bg-line-2"
              key={e.id}
            >
              <span className="font-semibold text-ink">{e.id}</span>
              <span className="text-muted">
                {vehicleStatus(e).label}
                {" · "}
                {e.site === "DJ"
                  ? tr("대전", "Daejeon", "แทจอน")
                  : e.site === "GJ"
                    ? tr("곤지암", "Gonjiam", "กนจีอัม")
                    : tr("간선", "Linehaul", "สายหลัก")}
              </span>
            </button>
          ))}
        </div>
        <SectionTitle right={tr("도크", "Docks", "ด็อก")}>
          {tr("대전 하역 도크", "Daejeon unloading docks", "ด็อกขนลงแทจอน")}
        </SectionTitle>
        <div className="grid grid-cols-3 gap-1">
          {sim.djDocks.map((e) => (
            <button
              type="button"
              onClick={() =>
                useUi.getState().select(
                  {
                    kind: "dock",
                    id: e.id,
                  },
                  "DJ",
                )
              }
              className={`rounded-md px-1 py-1.5 text-center text-[11px] font-semibold ${e.vehicle ? "bg-ok-soft text-ok" : "bg-line-2 text-muted"}`}
              key={e.id}
            >
              {e.id}
              <span className="block text-[10px] font-medium opacity-80">
                {e.vehicle ?? tr("비어 있음", "Empty", "ว่างเปล่า")}
              </span>
            </button>
          ))}
        </div>
      </>
    );
  }
  if (e === "TW") {
    let e = sim.vehicles.filter((e) => e.home === "IN" && e.site === "TW");
    return (
      <>
        {n}
        <InspectorNote
          tone="blue"
          label={tr("배송 진행", "Delivering", "กำลังจัดส่ง")}
          text={tr(
            `1톤 ${e.length}대 운행 · 문 앞 배송 ${e.filter((e) => e.walk.on).length}명`,
            `${e.length} 1-ton ${plural(e.length, "van")} out · ${e.filter((e) => e.walk.on).length} at doorstep`,
            `รถ 1 ตันออก ${e.length} คัน · อยู่หน้าประตู ${e.filter((e) => e.walk.on).length}`,
          )}
        />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Meter
            label={tr("오늘 배송 완료", "Delivered today", "ส่งแล้ววันนี้")}
            value={sim.stats.delivered}
            unit={tr("박스", plural(sim.stats.delivered, "box", "boxes"), "กล่อง")}
          />
          <Meter
            label={tr("무인택배함", "Parcel locker", "ตู้รับพัสดุ")}
            value={sim.stats.lockerBoxes}
            unit={tr("건", "", "")}
          />
        </div>
        <SectionTitle
          right={
            <span className="flex items-center gap-1">
              <SparklesIcon size={11} />
              Jev
            </span>
          }
        >
          {tr("배송 메모 해석", "Delivery note reading", "อ่านโน้ตการจัดส่ง")}
        </SectionTitle>
        <div className="mb-1 flex flex-wrap gap-1 text-[10.5px]">
          {Object.entries(sim.memoStats)
            .filter(([, e]: any) => e > 0)
            .map(([e, t]: any) => (
              <span className="num rounded-md bg-line-2 px-1.5 py-0.5 font-semibold text-ink-2" key={e}>
                {DROP_LABELS[e]} {t}
              </span>
            ))}
        </div>
        <div className="space-y-1">
          {sim.memoLog.slice(0, 4).map((e, t) => (
            <div className="rounded-lg bg-[#FAFBFE] px-2 py-1.5 text-[11px]" key={t}>
              <div className="flex items-center justify-between">
                <span className="font-semibold text-ink">{e.stop}</span>
                <span className="num text-faint">{fmtClock(e.time)}</span>
              </div>
              <div className="truncate text-muted">“{e.text || tr("메모 없음", "No note", "ไม่มีโน้ต")}”</div>
              <div className="mt-0.5 flex items-center gap-1.5">
                <Badge tone={e.mode === "confirm" ? "amber" : "green"}>{DROP_LABELS[e.mode]}</Badge>
                {e.flags.map((e) => (
                  <Badge tone="amber" key={e}>
                    {e}
                  </Badge>
                ))}
                {e.confidence !== null && <span className="num text-faint">{e.confidence.toFixed(2)}</span>}
              </div>
              {e.note && <div className="mt-0.5 text-[10.5px] text-warn">{e.note}</div>}
            </div>
          ))}
        </div>
        <SectionTitle right={tr("배송지", "Next stop", "จุดถัดไป")}>
          {tr("운행 중 기사", "Drivers on route", "คนขับบนเส้นทาง")}
        </SectionTitle>
        <div className="divide-y divide-line-2">
          {e.slice(0, 6).map((e) => (
            <button
              type="button"
              onClick={() =>
                useUi.getState().select(
                  {
                    kind: "vehicle",
                    id: e.id,
                  },
                  "TW",
                )
              }
              className="flex w-full items-center gap-2 py-[6px] text-left text-[12px] hover:bg-line-2"
              key={e.id}
            >
              <span className="font-semibold">{e.id}</span>
              <span className="flex-1 truncate text-muted">
                {e.stops[e.stopIdx]?.label ?? tr("복귀 중", "Returning", "กำลังกลับ")}
              </span>
              <span className="num text-muted">
                {e.delivered}/{e.stops.length}
              </span>
            </button>
          ))}
        </div>
      </>
    );
  }
  let r = sim.port;
  let i = sim.vehicles.filter((e) => e.kind === "trailer");
  let a = r.ship.reduce((e, t) => e + t.length, 0);
  return (
    <>
      {n}
      {(() => {
        let e = r.berth;
        let t = SHIPS[e.vessel];
        let n =
          e.phase === "working"
            ? tr("접안 작업", "At berth", "เทียบท่าอยู่")
            : e.phase === "departing"
              ? tr("출항 중", "Departing", "กำลังออก")
              : e.phase === "away"
                ? tr("선석 비움", "Berth empty", "ท่าเทียบว่าง")
                : tr("입항 중", "Arriving", "กำลังเข้า");
        let i = Math.min(1, e.moves / e.target);
        let o = (r.clock() - e.since) / 3600;
        let s = e.phase === "working" && o > 0.05 ? e.moves / o : 0;
        let c = s > 0 ? Math.max(0, e.target - e.moves) / s : null;
        return (
          <>
            <InspectorNote
              tone={e.phase === "working" ? "green" : "blue"}
              label={n}
              text={tr(`${t.name} · 선박 위 ${a}개`, `${t.name} · ${a} on board`, `${t.name} · บนเรือ ${a}`)}
            />
            {sim.vessel.notices.slice(0, 2).map((e) => (
              <div className="mt-1.5 rounded-lg bg-line-2 px-2 py-1.5 text-[10.5px]" key={e.id}>
                <div className="flex items-center gap-1.5">
                  <span className="num text-faint">{fmtClock(e.time)}</span>
                  <span className="font-semibold text-ink-2">
                    {tr("선사 통보", "Line notice", "ประกาศสายเรือ")}
                  </span>
                  {e.answer && (
                    <Badge
                      tone={
                        e.answer.skip > 0.6
                          ? "red"
                          : e.answer.confirmed > 0.6 && e.answer.delay >= 0.5
                            ? "amber"
                            : "gray"
                      }
                    >
                      {VESSEL_NOTICE_TYPES[e.answer.cause] ?? e.answer.cause}
                      {e.answer.confirmed > 0.6
                        ? tr(" · 확정", " · confirmed", " · ยืนยันแล้ว")
                        : tr(" · 미확정", " · unconfirmed", " · ยังไม่ยืนยัน")}
                    </Badge>
                  )}
                  <span className="ml-auto text-faint">
                    {e.by === "jev"
                      ? "Jev"
                      : e.by === "rule"
                        ? tr("규칙", "Rule", "กฎ")
                        : tr("판독 중", "Reading…", "กำลังอ่าน…")}
                  </span>
                </div>
                <div className="mt-0.5 text-ink-2">{e.text}</div>
                <div className="text-muted">
                  {"→ "}
                  {e.decision}
                </div>
              </div>
            ))}
            <div className="mt-2">
              <div className="flex justify-between text-[11px] text-muted">
                <span>{tr("선박 작업 진행", "Vessel progress", "ความคืบหน้าเรือ")}</span>
                <span className="num">
                  {e.moves}/{e.target}
                  {tr(" 개", " moves", " มูฟ")}
                  {" · "}
                  {Math.round(i * 100)}%
                </span>
              </div>
              <Bar value={i} tone={e.phase === "working" ? "green" : "blue"} className="mt-1" />
              <div className="mt-1 text-[10.5px] text-faint">
                {e.phase === "working"
                  ? tr(
                      `크레인 시간당 ${s ? Math.round(s) : "-"}개 · 출항 예정 ${c === null ? "-" : fmtClock(r.clock() + c * 3600)}`,
                      `Cranes ${s ? Math.round(s) : "-"}/h · ETD ${c === null ? "-" : fmtClock(r.clock() + c * 3600)}`,
                      `เครน ${s ? Math.round(s) : "-"}/ชม. · กำหนดออก ${c === null ? "-" : fmtClock(r.clock() + c * 3600)}`,
                    )
                  : tr(
                      `다음 배 ${SHIPS[(e.vessel + (e.phase === "arriving" ? 0 : 1)) % SHIPS.length].name}`,
                      `Next vessel ${SHIPS[(e.vessel + (e.phase === "arriving" ? 0 : 1)) % SHIPS.length].name}`,
                      `เรือลำถัดไป ${SHIPS[(e.vessel + (e.phase === "arriving" ? 0 : 1)) % SHIPS.length].name}`,
                    )}
                {r.windFactor < 1
                  ? tr(
                      ` · 강풍 크레인 ${Math.round(r.windFactor * 100)}%`,
                      ` · high wind: cranes ${Math.round(r.windFactor * 100)}%`,
                      ` · ลมแรง: เครน ${Math.round(r.windFactor * 100)}%`,
                    )
                  : ""}
              </div>
            </div>
          </>
        );
      })()}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Meter
          label={tr("양하(수입)", "Discharged (import)", "ขนลงแล้ว (นำเข้า)")}
          value={r.stats.discharged}
          unit={tr("개", "", "")}
        />
        <Meter
          label={tr("적하(수출)", "Loaded (export)", "ขนขึ้นแล้ว (ส่งออก)")}
          value={r.stats.loaded}
          unit={tr("개", "", "")}
        />
        <Meter
          label={tr("위험물 블록 배정", "Dangerous goods block", "บล็อกสินค้าอันตราย")}
          value={r.stats.dg}
          unit={tr("개", "", "")}
        />
        <Meter
          label={tr("세관 X-ray", "Customs X-ray", "เอกซเรย์ศุลกากร")}
          value={r.stats.xray}
          unit={tr("대", plural(r.stats.xray, "truck"), "คัน")}
        />
      </div>
      <RailCard />
      <SectionTitle right={tr("상태", "Status", "สถานะ")}>{tr("장비", "Equipment", "อุปกรณ์")}</SectionTitle>
      <div className="divide-y divide-line-2">
        {[
          ...r.sts.map((e, t) => `sts-${t}`),
          ...r.armgs.map((e, t) => `armg-${t}`).filter((e, t) => t % 2 == 0),
        ].map((e) => (
          <button
            type="button"
            onClick={() =>
              useUi.getState().select(
                {
                  kind: "crane",
                  id: e,
                },
                "BS",
              )
            }
            className="flex w-full items-center gap-2 py-[6px] text-left text-[12px] hover:bg-line-2"
            key={e}
          >
            <span className="w-[86px] shrink-0 font-semibold">
              {craneName(e)
                .replace("안벽 크레인 ", "")
                .replace("야드 크레인 ", "")
                .replace("Quay crane ", "")
                .replace("Yard crane ", "")}
            </span>
            <span className="flex-1 truncate text-muted">{craneStatus(e)}</span>
          </button>
        ))}
      </div>
      <SectionTitle
        right={
          <span className="flex items-center gap-1">
            <SparklesIcon size={11} />
            Jev
          </span>
        }
      >
        {tr("적하목록 AI 검토", "Manifest AI review", "AI ตรวจบัญชีสินค้า")}
      </SectionTitle>
      <div className="space-y-1">
        {r.log.slice(0, 4).map((e, t) => {
          let n = e.manifest?.flags;
          return (
            <div className="rounded-lg bg-[#FAFBFE] px-2 py-1.5 text-[11px]" key={t}>
              <div className="flex items-center justify-between">
                <span className="num font-semibold text-ink">{e.id}</span>
                <span className="num text-faint">{fmtClock(e.time)}</span>
              </div>
              <div className="truncate text-muted">
                {tr(
                  `신고 “${e.manifest?.declared ?? ""}” · 실제 “${e.manifest?.description ?? ""}”`,
                  `Declared “${e.manifest?.declared ?? ""}” · actual “${e.manifest?.description ?? ""}”`,
                  `สำแดง “${e.manifest?.declared ?? ""}” · ของจริง “${e.manifest?.description ?? ""}”`,
                )}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-1">
                <Badge tone={n && n.dangerous > 0.5 ? "red" : n && n.reefer > 0.5 ? "blue" : "gray"}>
                  {e.decision}
                </Badge>
                {n && (
                  <span className="num text-faint">
                    {tr(
                      `위험 ${n.dangerous.toFixed(2)} · 냉동 ${n.reefer.toFixed(2)} · 불일치 ${n.mismatch.toFixed(2)}`,
                      `DG ${n.dangerous.toFixed(2)} · reefer ${n.reefer.toFixed(2)} · mismatch ${n.mismatch.toFixed(2)}`,
                      `อันตราย ${n.dangerous.toFixed(2)} · ห้องเย็น ${n.reefer.toFixed(2)} · ไม่ตรง ${n.mismatch.toFixed(2)}`,
                    )}
                  </span>
                )}
              </div>
            </div>
          );
        })}
        {!r.log.length && (
          <div className="text-[11.5px] text-muted">
            {tr("양하가 시작되면 표시됩니다", "Shown once discharge starts", "แสดงเมื่อเริ่มขนลง")}
          </div>
        )}
      </div>
      <SectionTitle right={tr("위치", "Location", "ตำแหน่ง")}>
        {tr("트레일러", "Trailers", "เทรลเลอร์")}
      </SectionTitle>
      {i.map((e) => (
        <button
          type="button"
          onClick={() =>
            useUi.getState().select(
              {
                kind: "vehicle",
                id: e.id,
              },
              e.site,
            )
          }
          className="flex w-full items-center gap-2 py-[6px] text-left text-[12px] hover:bg-line-2"
          key={e.id}
        >
          <span className="font-semibold">{e.id}</span>
          <span className="flex-1 truncate text-muted">
            {vehicleStatus(e).label}
            {" · "}
            {siteCode(e.phase === "highway" ? e.dest : e.site)}
          </span>
        </button>
      ))}
    </>
  );
}
export const VEHICLE_TABS = [
  ["overview", tr("개요", "Overview", "ภาพรวม")],
  ["route", tr("경로", "Route", "เส้นทาง")],
  ["load", tr("적재", "Load", "บรรทุก")],
  ["log", tr("기록", "Log", "บันทึก")],
];
export function RailCard() {
  let e = sim.rail;
  let t = sim.gateLog;
  let n = t.xray;
  let r = Math.max(...sim.port.occupancy());
  let i = t.stats.BS.out * 2;
  let a = e.stats.teuIn;
  let o = i + a ? a / (i + a) : 0;
  let s = e.untilNext;
  let c = (e, t, n) => useUi.getState().goZone(e, t, n, "BS");
  let l = [
    {
      name: tr("트럭 대기장", "Truck lot", "ลานจอดรถบรรทุก"),
      text: tr(
        `정문 대기 ${t.queue("BS").length}대 · 대기 트레일러 7대`,
        `${t.queue("BS").length} at gate · 7 trailers parked`,
        `ที่ประตู ${t.queue("BS").length} · เทรลเลอร์จอด 7 คัน`,
      ),
      warn: t.queue("BS").length >= 2,
      at: [92, 96, 70],
    },
    {
      name: tr("세관 검사동", "Customs", "ศุลกากร"),
      text: tr(
        `X-ray 대기 ${n.pending.size + n.since.size}대 · 검사 ${n.done}대${n.done ? ` · 평균 ${Math.round(n.sum / n.done / 60)}분` : ""}`,
        `X-ray queue ${n.pending.size + n.since.size} · ${n.done} inspected${n.done ? ` · avg ${Math.round(n.sum / n.done / 60)} min` : ""}`,
        `คิวเอกซเรย์ ${n.pending.size + n.since.size} · ตรวจแล้ว ${n.done}${n.done ? ` · เฉลี่ย ${Math.round(n.sum / n.done / 60)} นาที` : ""}`,
      ),
      warn: n.pending.size + n.since.size >= 2,
      at: [318, 80, 60],
    },
    {
      name: tr("장치장", "Yard", "ลาน"),
      text: tr(
        `블록 최고 ${Math.round(r * 100)}%${r >= 0.9 ? " · 포화 주의" : ""}`,
        `Peak block ${Math.round(r * 100)}%${r >= 0.9 ? " · near full" : ""}`,
        `บล็อกที่แน่นสุด ${Math.round(r * 100)}%${r >= 0.9 ? " · ใกล้เต็ม" : ""}`,
      ),
      warn: r >= 0.9,
      at: [258, 180, 150],
    },
    {
      name: tr("철송장", "Rail terminal", "สถานีราง"),
      text: tr(
        `${RAIL_PHASE_LABELS[e.phase]} · 장치 ${e.stack.flat().reduce((e, t) => e + t.length, 0)}개`,
        `${RAIL_PHASE_LABELS[e.phase]} · ${e.stack.flat().reduce((e, t) => e + t.length, 0)} stacked`,
        `${RAIL_PHASE_LABELS[e.phase]} · วางซ้อน ${e.stack.flat().reduce((e, t) => e + t.length, 0)}`,
      ),
      at: [485, 282, 120],
    },
  ];
  return (
    <>
      <SectionTitle right={<span className="num">{RAIL_PHASE_LABELS[e.phase]}</span>}>
        {tr("철송 셔틀", "Rail shuttle", "รถไฟชัตเทิล")}
      </SectionTitle>
      <div className="flex justify-between text-[11px] text-muted">
        <span>
          {e.phase === "working"
            ? tr(
                `상하차 ${e.work.done}/${e.work.total}`,
                `Handling ${e.work.done}/${e.work.total}`,
                `กำลังขนถ่าย ${e.work.done}/${e.work.total}`,
              )
            : e.phase === "away" || e.phase === "arriving"
              ? tr(
                  `다음 열차 ${s === null ? "-" : fmtClock(sim.clock + s * 12)} 도착 예정`,
                  `Next train due ${s === null ? "-" : fmtClock(sim.clock + s * 12)}`,
                  `ขบวนถัดไปถึง ${s === null ? "-" : fmtClock(sim.clock + s * 12)}`,
                )
              : tr("출발 · 내륙 기지 방면", "Departed · to inland depot", "ออกแล้ว · ไปคลังในแผ่นดิน")}
        </span>
        <span className="num">
          {tr(`오늘 ${e.stats.trains + 6}회`, `${e.stats.trains + 6} today`, `วันนี้ ${e.stats.trains + 6}`)}
        </span>
      </div>
      <Bar value={e.progress} tone={e.phase === "working" ? "green" : "blue"} className="mt-1" />
      <div className="mt-2 text-[11px] text-muted">
        {tr(
          "반출 수단(화면을 연 뒤, TEU)",
          "Outbound mode (since opening, TEU)",
          "รูปแบบขาออก (ตั้งแต่เปิด, TEU)",
        )}
      </div>
      <div className="mt-1 flex h-2 overflow-hidden rounded-full bg-line-2">
        <div
          className="h-full bg-brand"
          style={{
            width: `${(1 - o) * 100}%`,
          }}
        />
        <div
          className="h-full bg-ok"
          style={{
            width: `${o * 100}%`,
          }}
        />
      </div>
      <div className="num mt-0.5 flex justify-between text-[10.5px] text-faint">
        <span>
          {tr("도로 트레일러", "Road trailer", "เทรลเลอร์ทางถนน")} {i}
        </span>
        <span>
          {tr("철도", "Rail", "ราง")} {a}
          {" · "}
          {Math.round(o * 100)}%
        </span>
      </div>
      <SectionTitle>{tr("배후 시설", "Hinterland", "พื้นที่หลังท่า")}</SectionTitle>
      <div className="divide-y divide-line-2">
        {l.map((e) => (
          <button
            type="button"
            onClick={() => (c as any)(...e.at)}
            className="flex w-full items-center gap-2 py-[6px] text-left text-[12px] hover:bg-line-2"
            key={e.name}
          >
            <span className="w-[76px] shrink-0 font-semibold">{e.name}</span>
            <span className={`flex-1 truncate ${e.warn ? "text-warn" : "text-muted"}`}>{e.text}</span>
          </button>
        ))}
      </div>
    </>
  );
}
export const AIRLINES = {
  nuri: tr("누리항공", "Nuri Air", "นูรี แอร์"),
  hanbit: tr("한빛카고", "Hanbit Cargo", "ฮันบิท คาร์โก"),
};
export function AirportCard({ head: e }: any) {
  let t = sim.airport;
  let n = t.stats;
  let r = sim.vehicles.filter((e) => e.home === "AP");
  return (
    <>
      {e}
      <InspectorNote
        tone={t.runwayBusy ? "amber" : "green"}
        label={
          t.runwayBusy
            ? tr("활주로 사용 중", "Runway in use", "รันเวย์ใช้งานอยู่")
            : tr("활주로 비어 있음", "Runway clear", "รันเวย์ว่าง")
        }
        text={tr(
          `활주로 09/27 · 주기장 ${t.stands.filter((e) => e.ac >= 0).length}/${AP_LAYOUT.stands.length}`,
          `Runway 09/27 · Stands ${t.stands.filter((e) => e.ac >= 0).length}/${AP_LAYOUT.stands.length}`,
          `รันเวย์ 09/27 · หลุมจอด ${t.stands.filter((e) => e.ac >= 0).length}/${AP_LAYOUT.stands.length}`,
        )}
      />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Meter
          label={tr("도착 · 출발", "Arrivals · Departures", "ขาเข้า · ขาออก")}
          value={`${n.landed} · ${n.departed}`}
          unit={tr("편", "flights", "เที่ยวบิน")}
        />
        <Meter
          label={tr("ULD 하역 · 적재", "ULD in · out", "ULD เข้า · ออก")}
          value={`${n.uldIn} · ${n.uldOut}`}
          unit={tr("개", "", "")}
          tone="green"
        />
        <Meter
          label={tr("출발 탑재", "Loaded out", "ขนออกแล้ว")}
          value={fmtNum(n.tons)}
          unit={tr("톤", "t", "ตัน")}
        />
        <Meter
          label={tr("위험물 탑재 보류", "Dangerous goods held", "สินค้าอันตรายที่กักไว้")}
          value={n.held}
          unit={tr("건", "", "")}
          tone="amber"
        />
      </div>
      <SectionTitle right={tr("상태", "Status", "สถานะ")}>
        {tr("화물기", "Freighters", "เครื่องบินขนส่ง")}
      </SectionTitle>
      <div className="divide-y divide-line-2">
        {t.aircraft.map((e) => (
          <button
            type="button"
            onClick={() =>
              useUi.getState().select(
                {
                  kind: "aircraft",
                  id: e.id,
                },
                "AP",
              )
            }
            className="flex w-full items-center gap-2 py-[7px] text-left text-[12px] hover:bg-line-2"
            key={e.id}
          >
            <span className="w-[62px] shrink-0 font-semibold">{e.flight}</span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate text-ink-2">
                {AIRLINES[e.airline]} {e.type}
              </span>
              <span className="block truncate text-[11px] text-muted">{aircraftStatus(e)}</span>
            </span>
          </button>
        ))}
      </div>
      <SectionTitle
        right={
          <span className="flex items-center gap-1">
            <SparklesIcon size={11} />
            Jev
          </span>
        }
      >
        {tr("항공 위험물 사전 검사", "Air dangerous goods check", "ตรวจสินค้าอันตรายทางอากาศ")}
      </SectionTitle>
      <div className="space-y-1">
        {t.log.slice(0, 4).map((e, t) => (
          <div className="rounded-lg bg-[#FAFBFE] px-2 py-1.5 text-[11px]" key={t}>
            <div className="flex items-center justify-between gap-2">
              <span className="num font-semibold text-ink">
                {"AWB "}
                {e.awb}
                {" → "}
                {e.dest}
              </span>
              <span className="num shrink-0 text-faint">{fmtClock(e.time)}</span>
            </div>
            <div className="truncate text-muted">
              {tr(
                `신고 “${e.declared}” · 내용 “${e.description}”`,
                `Declared “${e.declared}” · contents “${e.description}”`,
                `สำแดง “${e.declared}” · สินค้าจริง “${e.description}”`,
              )}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              <Badge tone={e.tone}>{e.decision}</Badge>
              {e.flags && (
                <span className="num text-faint">
                  {tr(
                    `위험 ${e.flags.dangerous.toFixed(2)} · 냉장 ${e.flags.reefer.toFixed(2)} · 불일치 ${e.flags.mismatch.toFixed(2)}`,
                    `DG ${e.flags.dangerous.toFixed(2)} · chilled ${e.flags.reefer.toFixed(2)} · mismatch ${e.flags.mismatch.toFixed(2)}`,
                    `อันตราย ${e.flags.dangerous.toFixed(2)} · แช่เย็น ${e.flags.reefer.toFixed(2)} · ไม่ตรง ${e.flags.mismatch.toFixed(2)}`,
                  )}
                </span>
              )}
            </div>
          </div>
        ))}
        {!t.log.length && (
          <div className="text-[11.5px] text-muted">
            {tr(
              "곤지암에서 수출 화물 트럭이 도착하면 표시됩니다",
              "Shown when an export truck arrives from Gonjiam",
              "แสดงเมื่อรถส่งออกมาถึงจากกนจีอัม",
            )}
          </div>
        )}
      </div>
      <SectionTitle right={tr("위치", "Location", "ตำแหน่ง")}>
        {tr("항공 화물 트럭", "Air cargo trucks", "รถคาร์โกทางอากาศ")}
      </SectionTitle>
      {r.map((e) => (
        <button
          type="button"
          onClick={() =>
            useUi.getState().select(
              {
                kind: "vehicle",
                id: e.id,
              },
              e.site,
            )
          }
          className="flex w-full items-center gap-2 py-[6px] text-left text-[12px] hover:bg-line-2"
          key={e.id}
        >
          <span className="font-semibold">{e.id}</span>
          <span className="flex-1 truncate text-muted">
            {vehicleStatus(e).label}
            {" · "}
            {siteCode(e.phase === "highway" && e.dest && e.dest !== "OFF" ? e.dest : e.site)}
          </span>
        </button>
      ))}
    </>
  );
}
