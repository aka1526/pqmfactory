import { SparklesIcon } from "lucide-react";
import { FLOW_LINKS, ITEMS } from "@/lib/data/content";
import { SITES, SITE_ORDER } from "@/lib/data/sites";
import { plural, tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { DROP_LABELS, STORY_STEPS, fmtClock, siteActivity, storyStopName } from "@/lib/labels/status";
import { RETURN_DISPOSITIONS, RETURN_REASONS, RETURN_STAGES } from "@/lib/sim/customer-service";
import { LINK_NAMES } from "@/lib/sim/incidents";
import { sim } from "@/lib/sim/world";
import { TW_STOPS } from "@/lib/sites/town-layout";
import { useUi } from "@/store/ui-store";
import { EntityIcon } from "@/ui/icons";
import { InspectorHead, InspectorNote } from "@/ui/inspector/primitives";
import { DropPlanChips } from "@/ui/inspector/vehicle-card";
import { Badge, Row, SectionTitle } from "@/ui/primitives";
export function StoryCard() {
  let e = sim.story;
  let t = sim.storyPos();
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="story" color="#FF6B3D" />}
        kicker={
          <span
            style={{
              color: "#D9531E",
            }}
          >
            {tr(`택배 한 상자의 여정 · ${e.n}번째`, `Parcel journey · #${e.n}`, `เส้นทางพัสดุ · #${e.n}`)}
          </span>
        }
        title={`#${e.no}`}
        sub={`${ITEMS[e.item].name} · ${e.seller}`}
        sel={{
          kind: "story",
          id: "story",
        }}
        followable
      />
      <InspectorNote
        tone={e.stage >= 7 ? "green" : "blue"}
        label={STORY_STEPS[Math.max(0, e.stage)].label}
        text={t.label}
      />
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("받는 분", "Recipient", "ผู้รับ")}>{tr(`${e.customer} 고객`, e.customer)}</Row>
        <Row label={tr("배송지", "Address", "ที่อยู่")}>{storyStopName()}</Row>
        <Row label={tr("현재 거점", "Current site", "ไซต์ปัจจุบัน")}>{SITES[t.site].name}</Row>
        <Row label={tr("주문 시각", "Ordered at", "สั่งซื้อเมื่อ")}>{fmtClock(e.times[0])}</Row>
      </div>
      <div className="mt-2 rounded-lg bg-[#FAFBFE] px-2.5 py-2 text-[11.5px]">
        <div className="flex items-center gap-1 font-semibold text-ink">
          <SparklesIcon size={11} className="text-brand" />
          {tr("배송 요청 메모", "Delivery note", "โน้ตการจัดส่ง")}
        </div>
        <div className="mt-0.5 text-muted">“{e.memo || tr("메모 없음", "No note", "ไม่มีโน้ต")}”</div>
        <div className="mt-1">
          {e.memoPlan ? (
            <DropPlanChips plan={e.memoPlan} />
          ) : e.memoStatus === "pending" ? (
            <span className="text-faint">{tr("Jev 해석 중…", "Jev reading…", "Jev กำลังอ่าน…")}</span>
          ) : (
            <span className="text-faint">
              {JEV.on || !e.memo ? "" : tr("Jev 꺼짐 · ", "Jev off · ", "Jev ปิด · ")}
              {tr("기본 규칙: 문 앞", "Default rule: doorstep", "กฎเริ่มต้น: หน้าประตู")}
            </span>
          )}
        </div>
        {e.dropMode && (
          <div className="mt-1 text-[11px] text-ok">
            {tr("실제 처리: ", "Handled as: ", "จัดการเป็น: ")}
            {DROP_LABELS[e.dropMode]}
          </div>
        )}
      </div>
      <ol className="mt-2 space-y-1">
        {STORY_STEPS.map((t, n) => (
          <li className="flex items-center gap-2 text-[11.5px]" key={n}>
            <span
              className={`grid h-4 w-4 place-items-center rounded-full text-[9px] font-bold ${n < e.stage || e.stage === 7 ? "bg-brand text-white" : n === e.stage ? "bg-[#FF6B3D] text-white" : "bg-line text-muted"}`}
            >
              {n + 1}
            </span>
            <span className={n <= e.stage ? "text-ink" : "text-muted"}>{t.label}</span>
            <span className="text-faint">{t.sub}</span>
            <span className="num ml-auto text-faint">{e.times[n] ? fmtClock(e.times[n]) : ""}</span>
          </li>
        ))}
      </ol>
    </>
  );
}
export function ReturnStoryCard() {
  let e = sim.cs.focus;
  if (!e)
    return (
      <div className="text-[12px] text-muted">
        {tr("따라갈 반품이 없습니다", "No return to follow", "ไม่มีการคืนสินค้าให้ติดตาม")}
      </div>
    );
  let t = sim.journeyPos("ret");
  let n = RETURN_STAGES[e.stage];
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="van" color="#D97706" />}
        kicker={
          <span className="text-warn">
            {tr(
              "반품 회수 · 역물류",
              "Return pickup · reverse logistics",
              "รับคืนสินค้า · โลจิสติกส์ย้อนกลับ",
            )}
          </span>
        }
        title={tr(`반품 ${e.no}`, `Return ${e.no}`, `คืนสินค้า ${e.no}`)}
        sub={`${e.item.name} · ${e.customer}`}
        sel={{
          kind: "story",
          id: "ret",
        }}
        followable
      />
      <InspectorNote
        tone={e.stage === 6 ? "green" : "amber"}
        label={e.stage === 6 && e.disposition ? RETURN_DISPOSITIONS[e.disposition] : n.label}
        text={t.label}
      />
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("회수지", "Pickup at", "รับคืนที่")}>{TW_STOPS[e.stopId]?.label}</Row>
        <Row label={tr("반품 사유", "Reason", "เหตุผล")}>
          {RETURN_REASONS[e.reason]}
          {e.by === "jev" ? " (Jev)" : tr(" (규칙)", " (rule)", " (กฎ)")}
        </Row>
        <Row label={tr("미개봉", "Unopened", "ยังไม่แกะ")}>
          {e.unopened ? tr("예", "Yes", "ใช่") : tr("아니오", "No", "ไม่")}
        </Row>
        <Row label={tr("회수 차량", "Pickup van", "รถรับคืน")}>
          {e.van ?? tr("배정 전", "Unassigned", "ยังไม่มอบหมาย")}
        </Row>
        <Row label={tr("간선 회송", "Linehaul back", "สายหลักขากลับ")}>{e.truck ?? "-"}</Row>
        <Row label={tr("처리", "Disposition", "การจัดการ")}>
          {e.disposition ? RETURN_DISPOSITIONS[e.disposition] : tr("검수 전", "Not inspected", "ยังไม่ตรวจ")}
        </Row>
      </div>
      <div className="mt-2 rounded-lg bg-[#FAFBFE] px-2.5 py-2 text-[11.5px]">
        <div className="font-semibold text-ink">
          {tr("고객이 쓴 사유", "Customer’s reason", "เหตุผลของลูกค้า")}
        </div>
        <div className="mt-0.5 text-muted">“{e.text}”</div>
        {e.note && (
          <div className="mt-1 text-[11px] font-medium text-ink-2">
            {"→ "}
            {e.note}
          </div>
        )}
      </div>
      <SectionTitle
        right={tr("단계별로 일어나는 일", "What happens at each step", "สิ่งที่เกิดขึ้นในแต่ละขั้น")}
      >
        {tr("여정", "Journey", "เส้นทาง")}
      </SectionTitle>
      <ol className="space-y-2">
        {RETURN_STAGES.map((t, n) => {
          let r = e.stage === 6 || n < e.stage;
          let i = n === e.stage && e.stage !== 6;
          return (
            <li className={`rounded-lg px-2 py-1.5 ${i ? "bg-warn-soft" : ""}`} key={n}>
              <div className="flex items-center gap-2 text-[11.5px]">
                <span
                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold ${r ? "bg-brand text-white" : i ? "bg-[#FF6B3D] text-white" : "bg-line text-muted"}`}
                >
                  {n + 1}
                </span>
                <span className={`font-semibold ${r || i ? "text-ink" : "text-muted"}`}>{t.label}</span>
                <span className="truncate text-faint">{t.sub}</span>
                <span className="num ml-auto shrink-0 text-faint">
                  {e.times[n] == null ? "" : fmtClock(e.times[n])}
                </span>
              </div>
              <p className={`mt-0.5 pl-6 text-[11px] leading-snug ${r || i ? "text-ink-2" : "text-muted"}`}>
                {t.desc}
              </p>
            </li>
          );
        })}
      </ol>
    </>
  );
}
export function JourneyCard({ mode: e }: any) {
  let t = e === "sea";
  let n = t ? sim.sea : sim.air;
  let r = n.pos();
  let i = t ? sim.sea.box?.manifest : null;
  let a = sim.air;
  let o = n.status === "held";
  let s = n.steps[Math.max(0, n.stage)];
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind={t ? "trailer" : "box"} color={t ? "#2563EB" : "#5B5BD6"} />}
        kicker={
          <span
            style={{
              color: t ? "#2563EB" : "#5B5BD6",
            }}
          >
            {t
              ? tr("배로 오는 여정 · 해상 수입", "Journey by sea · import", "เส้นทางทางทะเล · นำเข้า")
              : tr("비행기로 가는 여정 · 항공 수출", "Journey by air · export", "เส้นทางทางอากาศ · ส่งออก")}
            {tr(` · ${n.n}번째`, ` · #${n.n}`, ` · #${n.n}`)}
          </span>
        }
        title={
          t
            ? tr(`컨테이너 ${n.no}`, `Container ${n.no}`, `ตู้ ${n.no}`)
            : n.no || tr(`항공 화물 #${n.n}`, `Air cargo #${n.n}`, `คาร์โกทางอากาศ #${n.n}`)
        }
        sub={
          t
            ? i
              ? `${i.declared} · ${i.shipper}`
              : tr("해외 직구 수입 컨테이너", "Cross-border import container", "ตู้นำเข้าข้ามแดน")
            : tr(`${a.item} · ${a.dest}행`, `${a.item} · to ${a.dest}`, `${a.item} · ไป${a.dest}`)
        }
        sel={{
          kind: "story",
          id: e,
        }}
        followable
      />
      <InspectorNote
        tone={o ? "amber" : n.status === "done" ? "green" : "blue"}
        label={
          o ? tr("탑재 보류 · 해상 전환", "Held · switched to sea", "ระงับ · เปลี่ยนเป็นทางเรือ") : s.label
        }
        text={r.label}
      />
      <div className="mt-2 divide-y divide-line-2">
        {t ? (
          <>
            <Row label={tr("경로", "Route", "เส้นทาง")}>
              {tr(
                "상하이 → 부산신항 → 곤지암 CY",
                "Shanghai → Busan New Port → Gonjiam CY",
                "เซี่ยงไฮ้ → ท่าเรือใหม่ปูซาน → กนจีอัม CY",
              )}
            </Row>
            <Row label={tr("신고 품명", "Declared goods", "สินค้าที่สำแดง")}>{i?.declared ?? "-"}</Row>
            <Row label={tr("화주", "Shipper", "ผู้ส่ง")}>{i?.shipper ?? "-"}</Row>
            <Row label={tr("트레일러", "Trailer", "เทรลเลอร์")}>
              {sim.sea.truck ?? tr("배차 전", "Not dispatched", "ยังไม่ปล่อยรถ")}
            </Row>
          </>
        ) : (
          <>
            <Row label={tr("경로", "Route", "เส้นทาง")}>
              {tr("곤지암 → 인천공항 → ", "Gonjiam → Incheon Airport → ", "กนจีอัม → สนามบินอินชอน → ")}
              {a.dest}
            </Row>
            <Row label={tr("신고 품명", "Declared goods", "สินค้าที่สำแดง")}>
              {a.shipment?.declared ?? tr("반입 전", "Not received", "ยังไม่ได้รับ")}
            </Row>
            <Row label={tr("트럭", "Truck", "รถบรรทุก")}>{a.truck ?? "-"}</Row>
            <Row label={tr("화물기", "Freighter", "เครื่องบินขนส่ง")}>
              {a.ac
                ? `${a.ac.flight} · ${a.ac.type}`
                : tr("ULD 배정 전", "ULD not assigned", "ยังไม่กำหนด ULD")}
            </Row>
          </>
        )}
        <Row label={tr("현재 거점", "Current site", "ไซต์ปัจจุบัน")}>{SITES[r.site].name}</Row>
        <Row label={tr("출발 시각", "Departed at", "ออกเดินทางเมื่อ")}>
          {fmtClock(n.times[0] ?? sim.clock)}
        </Row>
      </div>
      {(t ? i?.description : a.shipment?.description) && (
        <div className="mt-2 rounded-lg bg-[#FAFBFE] px-2.5 py-2 text-[11.5px]">
          <div className="flex items-center gap-1 font-semibold text-ink">
            <SparklesIcon size={11} className="text-brand" />
            {t
              ? tr("적하목록 심사", "Manifest review", "ตรวจบัญชีสินค้า")
              : tr("위험물 사전 검사", "Dangerous goods check", "ตรวจสินค้าอันตราย")}
            {JEV.on ? " (Jev)" : tr(" (기본 규칙)", " (default rules)", " (กฎเริ่มต้น)")}
          </div>
          <div className="mt-0.5 text-muted">“{t ? i?.description : a.shipment?.description}”</div>
          <div className="mt-1 text-[11px] font-medium text-ink-2">
            {n.decision ? `→ ${n.decision}` : tr("심사 전", "Not reviewed", "ยังไม่ตรวจ")}
          </div>
        </div>
      )}
      <SectionTitle
        right={tr("단계별로 일어나는 일", "What happens at each step", "สิ่งที่เกิดขึ้นในแต่ละขั้น")}
      >
        {tr("여정", "Journey", "เส้นทาง")}
      </SectionTitle>
      <ol className="space-y-2">
        {n.steps.map((e, t) => {
          let r = n.status === "done" || t < n.stage;
          let i = t === n.stage && n.status !== "done";
          return (
            <li
              className={`rounded-lg px-2 py-1.5 ${i ? (o ? "bg-warn-soft" : "bg-brand-soft") : ""}`}
              key={t}
            >
              <div className="flex items-center gap-2 text-[11.5px]">
                <span
                  className={`grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold ${r ? "bg-brand text-white" : i ? "bg-[#FF6B3D] text-white" : "bg-line text-muted"}`}
                >
                  {t + 1}
                </span>
                <span className={`font-semibold ${r || i ? "text-ink" : "text-muted"}`}>{e.label}</span>
                <span className="truncate text-faint">{e.sub}</span>
                <span className="num ml-auto shrink-0 text-faint">
                  {n.times[t] && (r || i) ? fmtClock(n.times[t]) : ""}
                </span>
              </div>
              <p className={`mt-0.5 pl-6 text-[11px] leading-snug ${r || i ? "text-ink-2" : "text-muted"}`}>
                {e.desc}
              </p>
            </li>
          );
        })}
      </ol>
    </>
  );
}
export function FleetOverviewCard() {
  let e = (e) =>
    sim.vehicles.filter(
      (t) =>
        t.kind === e &&
        t.visible &&
        (t.phase === "highway" || t.phase === "delivering" || t.phase === "returning"),
    ).length;
  let t = sim.vehicles.filter(
    (e) =>
      e.home === "AP" &&
      e.visible &&
      (e.phase === "highway" || e.phase === "departing" || e.phase === "enroute"),
  ).length;
  let n = {
    icgj: e("wing"),
    gjin: e("box") - t,
    intw: e("van"),
    bsgj: e("trailer"),
    gjap: t,
  };
  let r = {
    icgj: "hw_ic_gj",
    gjin: "hw_gj_in",
    intw: "town_gate",
    bsgj: "hw_gj_bs",
  };
  let i = sim.incidents.filter((e) => e.state === "active" || e.state === "confirm");
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="site" />}
        kicker={tr("전국 네트워크", "National network", "เครือข่ายทั่วประเทศ")}
        title={tr("누리로지스 물류망", "Nuri Logistics network", "เครือข่ายนูรี โลจิสติกส์")}
        sub={tr(
          `허브 앤 스포크 · ${SITE_ORDER.length}개 거점`,
          `Hub & spoke · ${SITE_ORDER.length} sites`,
          `ฮับแอนด์สโป๊ก · ${SITE_ORDER.length} ไซต์`,
        )}
      />
      <InspectorNote
        tone={i.length ? "amber" : "green"}
        label={
          i.length
            ? tr(
                `돌발 상황 ${i.length}건`,
                `${i.length} ${plural(i.length, "incident")}`,
                `${i.length} พัสดุ`,
              )
            : tr("정상 운영", "Normal ops", "ดำเนินงานปกติ")
        }
        text={tr(
          `운행 차량 ${sim.vehicles.filter((e) => e.visible).length}대 · 택배 여정 #${sim.story.n}`,
          `Vehicles on road ${sim.vehicles.filter((e) => e.visible).length} · Parcel journey #${sim.story.n}`,
          `รถบนถนน ${sim.vehicles.filter((e) => e.visible).length} · เส้นทางพัสดุ #${sim.story.n}`,
        )}
      />
      {i.length > 0 && (
        <>
          <SectionTitle
            right={
              <span className="flex items-center gap-1">
                <SparklesIcon size={11} />
                {tr("Jev 판독 → 코드 적용", "Jev reads → code applies", "Jev อ่าน → โค้ดนำไปใช้")}
              </span>
            }
          >
            {tr("돌발 상황", "Incidents", "เหตุฉุกเฉิน")}
          </SectionTitle>
          <div className="space-y-1">
            {i.map((e) => (
              <div
                className={`rounded-lg px-2 py-1.5 text-[11px] ${e.state === "active" ? "bg-bad-soft" : "bg-warn-soft"}`}
                key={e.id}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-ink">
                    {e.applied ? LINK_NAMES[e.applied.link] : tr("확인 필요", "Needs check", "ต้องตรวจสอบ")}
                  </span>
                  <span className="num text-faint">{fmtClock(e.time)}</span>
                </div>
                <div className="truncate text-muted">{e.text}</div>
                <div className="font-medium text-ink-2">
                  {"→ "}
                  {e.decision}
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      <SectionTitle right={tr("상태", "Status", "สถานะ")}>{tr("거점", "Sites", "ไซต์")}</SectionTitle>
      <div className="divide-y divide-line-2">
        {SITE_ORDER.map((e) => (
          <button
            type="button"
            onClick={() => useUi.getState().setSite(e)}
            className="flex w-full items-center gap-2 py-[7px] text-left text-[12px] hover:bg-line-2"
            key={e}
          >
            <span className="w-11 shrink-0 rounded-md bg-brand-soft py-0.5 text-center text-[10.5px] font-bold text-brand">
              {SITES[e].code}
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="block truncate font-semibold text-ink">{SITES[e].name}</span>
              <span className="num block truncate text-[11px] text-muted">{siteActivity(e)}</span>
            </span>
          </button>
        ))}
      </div>
      <SectionTitle right={tr("운행 중", "Active", "ทำงานอยู่")}>
        {tr("간선 흐름", "Linehaul flows", "การไหลของสายหลัก")}
      </SectionTitle>
      <div className="space-y-1.5">
        {FLOW_LINKS.map((e) => (
          <div className="flex items-center gap-2 text-[12px]" key={e.key}>
            <span
              className="h-1.5 w-5 rounded-full"
              style={{
                background: e.color,
              }}
            />
            <span className="flex-1 truncate text-ink-2">{e.label}</span>
            {r[e.key] && sim.linkFactor[r[e.key]] < 0.99 && (
              <Badge tone="red">{Math.round(sim.linkFactor[r[e.key]] * 100)}%</Badge>
            )}
            <span className="num font-semibold text-ink">
              {n[e.key]}
              {tr("대", "", "")}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
