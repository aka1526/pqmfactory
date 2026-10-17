import { useState } from "react";
import {
  BoxesIcon,
  CalendarRangeIcon,
  CheckIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ChevronUpIcon,
  ClipboardCheckIcon,
  ConstructionIcon,
  ContainerIcon,
  CrosshairIcon,
  DoorOpenIcon,
  FactoryIcon,
  HouseIcon,
  LayersIcon,
  PackageCheckIcon,
  PackageIcon,
  PackageOpenIcon,
  PlaneIcon,
  PlaneTakeoffIcon,
  RouteIcon,
  ScanSearchIcon,
  ShieldCheckIcon,
  ShipIcon,
  TruckIcon,
  Undo2Icon,
  WarehouseIcon,
} from "lucide-react";
import { CARRIERS, ITEMS } from "@/lib/data/content";
import { tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import {
  DROP_SHORT,
  STORY_STEPS,
  fmtClock,
  fmtNum,
  isOnSiteRoute,
  storyStopName,
  vehicleEta,
  vehicleService,
  vehicleSlotLabel,
  vehicleStatus,
  vehicleTimeline,
} from "@/lib/labels/status";
import { RETURN_DISPOSITIONS, RETURN_REASONS, RETURN_STAGES } from "@/lib/sim/customer-service";
import { sim } from "@/lib/sim/world";
import { TW_STOPS } from "@/lib/sites/town-layout";
import { useUi } from "@/store/ui-store";
import { DockSchedule } from "@/ui/dock-schedule";
import { EntityIcon } from "@/ui/icons";
import { NetworkPanel } from "@/ui/network-panel";
import { Badge } from "@/ui/primitives";
export const ROAD_STEP_ICONS = [
  <ClipboardCheckIcon size={13} />,
  <FactoryIcon size={13} />,
  <TruckIcon size={13} />,
  <WarehouseIcon size={13} />,
  <TruckIcon size={13} />,
  <BoxesIcon size={13} />,
  <RouteIcon size={13} />,
  <HouseIcon size={13} />,
];
export const SEA_STEP_ICONS = [
  <ShipIcon size={13} />,
  <ConstructionIcon size={13} />,
  <ScanSearchIcon size={13} />,
  <ContainerIcon size={13} />,
  <LayersIcon size={13} />,
  <TruckIcon size={13} />,
  <RouteIcon size={13} />,
  <PackageOpenIcon size={13} />,
];
export const AIR_STEP_ICONS = [
  <WarehouseIcon size={13} />,
  <TruckIcon size={13} />,
  <PackageCheckIcon size={13} />,
  <ShieldCheckIcon size={13} />,
  <BoxesIcon size={13} />,
  <PlaneIcon size={13} />,
  <RouteIcon size={13} />,
  <PlaneTakeoffIcon size={13} />,
];
export const RETURN_STEP_ICONS = [
  <ClipboardCheckIcon size={13} />,
  <TruckIcon size={13} />,
  <HouseIcon size={13} />,
  <WarehouseIcon size={13} />,
  <RouteIcon size={13} />,
  <ScanSearchIcon size={13} />,
  <PackageCheckIcon size={13} />,
];
export const LEG_ICONS = [
  <ClipboardCheckIcon size={14} />,
  <PackageIcon size={14} />,
  <TruckIcon size={14} />,
  <BoxesIcon size={14} />,
  <PackageCheckIcon size={14} />,
];
export function linehaulSummary() {
  let e = (e, t, n) =>
    sim.vehicles.filter(
      (r) =>
        r.visible &&
        r.kind === n &&
        r.site === e &&
        r.dest === t &&
        (r.phase === "highway" || r.phase === "enroute" || r.phase === "departing"),
    ).length;
  let t = sim.vehicles.filter((e) => e.kind === "wing" && e.site === "IC" && e.phase === "loading").length;
  let n = e("IC", "GJ", "wing");
  let r = e("GJ", "IN", "box");
  let i = sim.vehicles.filter((e) => e.home === "IN" && e.site === "TW").length;
  return [
    tr(
      `피킹 ${sim.robots.filter((e) => e.state === "atStation").length}/4`,
      `Picking ${sim.robots.filter((e) => e.state === "atStation").length}/4`,
      `กำลังหยิบ ${sim.robots.filter((e) => e.state === "atStation").length}/4`,
    ),
    tr(`상차 ${t}대`, `${t} loading`, `กำลังขนขึ้น ${t}`),
    tr(`운행 ${n}대`, `${n} en route`, `ระหว่างทาง ${n}`),
    tr(`${fmtNum(sim.hub.rate)}/시`, `${fmtNum(sim.hub.rate)}/h`, `${fmtNum(sim.hub.rate)}/ชม.`),
    tr(`운행 ${r}대`, `${r} en route`, `ระหว่างทาง ${r}`),
    tr(
      `슈트 ${fmtNum(sim.inSlots.reduce((e, t) => e + t.held, 0) * 8)}`,
      `Chutes ${fmtNum(sim.inSlots.reduce((e, t) => e + t.held, 0) * 8)}`,
      `ชูต ${fmtNum(sim.inSlots.reduce((e, t) => e + t.held, 0) * 8)}`,
    ),
    tr(`배송 ${i}대`, `${i} out`, `ออกแล้ว ${i}`),
    tr(
      `오늘 ${fmtNum(sim.stats.delivered)}`,
      `${fmtNum(sim.stats.delivered)} today`,
      `วันนี้ ${fmtNum(sim.stats.delivered)}`,
    ),
  ];
}
export function StepTimeline({ steps: e, icons: t, live: n }: any) {
  let r = e.findIndex((e) => e.state !== "done");
  let i = r < 0 ? 1 : r / (e.length - 1);
  let a = 100 / e.length;
  return (
    <div className="relative mt-3">
      <div
        className="absolute top-[13px] h-[3px] rounded-full bg-line"
        style={{
          left: `${a / 2}%`,
          right: `${a / 2}%`,
        }}
      />
      <div
        className="absolute top-[13px] h-[3px] rounded-full bg-brand transition-[width] duration-500"
        style={{
          left: `${a / 2}%`,
          width: `${(100 - a) * i}%`,
        }}
      />
      <ol className="relative flex">
        {e.map((e, r) => (
          <li className="flex min-w-0 flex-1 flex-col items-center text-center" key={r}>
            <span
              className={`grid h-[28px] w-[28px] place-items-center rounded-full border-2 ${e.state === "done" ? "border-brand bg-brand text-white" : e.state === "active" ? "pulse-ring border-brand bg-white text-brand" : "border-line bg-white text-faint"}`}
            >
              {e.state === "done" ? <CheckIcon size={13} strokeWidth={3} /> : t[r]}
            </span>
            <span
              className={`mt-1.5 w-full truncate px-0.5 text-[11px] font-semibold ${e.state === "todo" ? "text-muted" : "text-ink"}`}
            >
              {e.label}
            </span>
            <span className="w-full truncate px-0.5 text-[10px] text-faint">{e.sub}</span>
            <span className="num text-[10.5px] text-faint">
              {e.state === "todo"
                ? e.eta
                  ? tr(`예정 ${fmtClock(e.eta)}`, `ETA ${fmtClock(e.eta)}`, `ถึงประมาณ ${fmtClock(e.eta)}`)
                  : ""
                : e.state === "active"
                  ? tr("진행 중", "In progress", "กำลังดำเนินการ")
                  : fmtClock(e.time)}
            </span>
            {n?.[r] && (
              <span
                className="num mt-0.5 max-w-full truncate rounded bg-line-2 px-1 py-px text-[9.5px] font-semibold text-ink-2"
                title={tr("지금 이 단계 현장 수치", "Live count at this step", "จำนวนสดที่ขั้นนี้")}
              >
                {n[r]}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
export const STORY_STEP_SECS = [2, 43, 59, 28, 25, 54, 20].map((e) => e * 60);
export const storyToastSeen = new Set();
export function storyStepStates() {
  let e = sim.story;
  for (let t = 1; t < e.times.length; t++) {
    let n = `${e.n}:${t}`;
    e.times[t] &&
      e.times[t - 1] &&
      !storyToastSeen.has(n) &&
      (storyToastSeen.add(n),
      (STORY_STEP_SECS[t - 1] = STORY_STEP_SECS[t - 1] * 0.6 + (e.times[t] - e.times[t - 1]) * 0.4));
  }
  let t: any = [];
  if (e.stage < 0 || e.stage >= 7) return t;
  let n = e.stage;
  let r = e.vehicle ? sim.vehicle(e.vehicle) : null;
  let i = r && (n === 2 || n === 4) ? sim.promises.status(r) : null;
  let a =
    i && !i.state.startsWith("done")
      ? i.eta
      : Math.max(sim.clock + 60, (e.times[n] || sim.clock) + STORY_STEP_SECS[n]);
  for (let e = n + 1; e < STORY_STEPS.length; e++) {
    t[e] = a;
    a += STORY_STEP_SECS[e] ?? 0;
  }
  return t;
}
export function StoryTracking() {
  let e = sim.story;
  let t = sim.storyPos();
  let n = storyStepStates();
  let r = STORY_STEPS.map((t, r) => ({
    label: t.label,
    sub: t.sub,
    time: e.times[r] || sim.clock,
    state: e.stage === 7 || r < e.stage ? "done" : r === e.stage ? "active" : "todo",
    eta: n[r],
  }));
  let i = useUi((e) => e.selected?.kind === "story");
  return (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-[12px]">
          <span className="flex items-center gap-2 font-semibold text-ink">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-[#FFF1EB] text-[#D9531E]">
              <PackageIcon size={13} />
            </span>
            {tr("택배 한 상자의 여정", "Journey of one parcel", "เส้นทางของพัสดุหนึ่งกล่อง")}
            <span className="rounded-md bg-line-2 px-1.5 py-0.5 text-[10.5px] font-semibold text-muted">
              #{e.n}
            </span>
          </span>
          <span className="truncate text-muted">
            {tr(
              "이천 FC → 곤지암 → 인천 → 누리마을",
              "Icheon FC → Gonjiam → Incheon → Nuri Village",
              "อีชอน FC → กนจีอัม → อินชอน → หมู่บ้านนูรี",
            )}
          </span>
        </div>
        <StepTimeline steps={r} icons={ROAD_STEP_ICONS} live={linehaulSummary()} />
      </div>
      <div className="flex w-[226px] shrink-0 flex-col justify-between rounded-xl border border-line bg-[#FAFBFE] p-2.5">
        <div className="min-w-0 leading-tight">
          <div className="truncate text-[12.5px] font-bold text-ink">#{e.no}</div>
          <div className="truncate text-[11px] text-muted">
            {ITEMS[e.item].name}
            {" · "}
            {e.seller}
          </div>
          <div className="mt-0.5 truncate text-[11px] text-muted">
            {tr("받는 분", "To", "ถึง")} {e.customer}
            {" · "}
            {storyStopName()}
          </div>
          {e.memo && (
            <div className="mt-0.5 truncate text-[11px] text-brand" title={e.memo}>
              ✦ “{e.memo}
              {"” → "}
              {e.memoPlan
                ? e.memoPlan.dropConfidence >= 0.6
                  ? DROP_SHORT[e.memoPlan.drop]
                  : tr("확인 필요", "Needs check", "ต้องตรวจสอบ")
                : e.memoStatus === "pending"
                  ? tr("해석 중", "Reading…", "กำลังอ่าน…")
                  : JEV.on
                    ? tr("해석 실패 · 문 앞", "Read failed · Doorstep", "อ่านไม่สำเร็จ · หน้าประตู")
                    : tr("Jev 꺼짐 · 문 앞", "Jev off · Doorstep", "Jev ปิด · หน้าประตู")}
            </div>
          )}
          <div className="mt-1.5 flex items-center gap-1.5">
            <Badge tone={e.stage >= 7 ? "green" : "blue"}>{STORY_STEPS[Math.max(0, e.stage)].label}</Badge>
            <span className="truncate text-[11px] text-muted">{t.label}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            let e = useUi.getState();
            i
              ? e.select(null)
              : (e.select(
                  {
                    kind: "story",
                    id: "story",
                  },
                  t.site,
                ),
                e.speed < 4 && e.setSpeed(4));
          }}
          className={`mt-2 flex h-8 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold ${i ? "bg-[#FF6B3D] text-white" : "bg-brand text-white hover:bg-brand-2"}`}
        >
          <CrosshairIcon size={13} />
          {i
            ? tr("따라가는 중 · 해제", "Following · stop", "กำลังติดตาม · หยุด")
            : tr("여정 따라가기 (×4)", "Follow journey (×4)", "ติดตามเส้นทาง (×4)")}
        </button>
      </div>
    </>
  );
}
export function JourneyTracking({ mode: e }: any) {
  let t = e === "sea" ? sim.sea : sim.air;
  let n = t.pos();
  let r = t.status === "running";
  let i = t.steps.map((e, n) => ({
    label: e.label,
    sub: e.sub,
    time: t.times[n] || sim.clock,
    state: (!r && t.status === "done") || n < t.stage ? "done" : n === t.stage ? "active" : "todo",
  }));
  let a = t.steps[Math.max(0, t.stage)];
  let o = useUi((t) => t.selected?.kind === "story" && t.selected.id === e);
  let s = e === "sea";
  let c = s ? sim.sea.box?.manifest : null;
  let l = t.status === "held";
  return (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-[12px]">
          <span className="flex items-center gap-2 font-semibold text-ink">
            <span
              className={`grid h-6 w-6 place-items-center rounded-md ${s ? "bg-[#E8F1FF] text-[#2563EB]" : "bg-[#EEF0FF] text-[#5B5BD6]"}`}
            >
              {s ? <ShipIcon size={13} /> : <PlaneIcon size={13} />}
            </span>
            {s
              ? tr("배로 오는 해외 직구 컨테이너", "Import container by sea", "ตู้นำเข้าทางทะเล")
              : tr("비행기로 가는 역직구 상자", "Export parcel by air", "พัสดุส่งออกทางอากาศ")}
            <span className="rounded-md bg-line-2 px-1.5 py-0.5 text-[10.5px] font-semibold text-muted">
              #{t.n}
            </span>
          </span>
          <span className="truncate text-muted">
            {s
              ? tr(
                  "상하이 → 부산신항 → 곤지암",
                  "Shanghai → Busan New Port → Gonjiam",
                  "เซี่ยงไฮ้ → ท่าเรือใหม่ปูซาน → กนจีอัม",
                )
              : tr(
                  `곤지암 → 인천공항 → ${sim.air.dest || "해외"}`,
                  `Gonjiam → Incheon Airport → ${sim.air.dest || "Overseas"}`,
                  `กนจีอัม → สนามบินอินชอน → ${sim.air.dest || "ต่างประเทศ"}`,
                )}
          </span>
        </div>
        <StepTimeline steps={i} icons={s ? SEA_STEP_ICONS : AIR_STEP_ICONS} />
        <p
          className="mt-2 line-clamp-2 rounded-lg bg-line-2 px-2 py-1.5 text-[11px] leading-snug text-ink-2"
          title={a.desc}
        >
          <span className="font-semibold text-ink">
            {l
              ? tr("탑재 보류 · ", "Loading held · ", "ระงับการขนขึ้น · ")
              : t.status === "done"
                ? tr("완료 · ", "Done · ", "เสร็จ · ")
                : tr("지금 · ", "Now · ", "ตอนนี้ · ")}
            {a.label}
          </span>{" "}
          {l
            ? tr(
                "신고하지 않은 위험물이 의심되어 항공 탑재를 보류하고 해상 운송으로 돌렸습니다.",
                "Suspected undeclared dangerous goods: air loading was held and the shipment moved to sea freight.",
                "สงสัยสินค้าอันตรายไม่สำแดง: ระงับการขนขึ้นเครื่องและย้ายสินค้าไปขนส่งทางเรือแล้ว",
              )
            : a.desc}
        </p>
      </div>
      <div className="flex w-[226px] shrink-0 flex-col justify-between rounded-xl border border-line bg-[#FAFBFE] p-2.5">
        <div className="min-w-0 leading-tight">
          <div className="num truncate text-[12.5px] font-bold text-ink">
            {s
              ? tr(`컨테이너 ${t.no}`, `Container ${t.no}`, `ตู้ ${t.no}`)
              : t.no ||
                tr(
                  `항공 화물 #${t.n} · AWB 발급 전`,
                  `Air cargo #${t.n} · no AWB yet`,
                  `คาร์โกทางอากาศ #${t.n} · ยังไม่มี AWB`,
                )}
          </div>
          {s ? (
            <>
              <div className="truncate text-[11px] text-muted" title={c?.description}>
                {c
                  ? `${c.declared} · ${c.shipper}`
                  : tr("적하목록 확인 중", "Checking manifest", "กำลังตรวจบัญชีสินค้า")}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-muted">
                {sim.sea.truck
                  ? tr(`트레일러 ${sim.sea.truck}`, `Trailer ${sim.sea.truck}`, `เทรลเลอร์ ${sim.sea.truck}`)
                  : tr("40ft 수입 컨테이너", "40ft import container", "ตู้นำเข้า 40 ฟุต")}
              </div>
            </>
          ) : (
            <>
              <div className="truncate text-[11px] text-muted">
                {sim.air.item}
                {" · "}
                {sim.air.dest}
              </div>
              <div className="mt-0.5 truncate text-[11px] text-muted">
                {sim.air.ac
                  ? `${sim.air.ac.flight} · ${sim.air.ac.type}`
                  : tr(
                      `트럭 ${sim.air.truck ?? "-"}`,
                      `Truck ${sim.air.truck ?? "-"}`,
                      `รถบรรทุก ${sim.air.truck ?? "-"}`,
                    )}
              </div>
            </>
          )}
          {t.decision && (
            <div className="mt-0.5 truncate text-[11px] text-brand" title={t.decision}>
              {"✦ "}
              {t.decision}
            </div>
          )}
          <div className="mt-1.5 flex items-center gap-1.5">
            <Badge tone={l ? "amber" : t.status === "done" ? "green" : "blue"}>
              {l ? tr("탑재 보류", "Loading held", "ระงับการขนขึ้น") : a.label}
            </Badge>
            <span className="truncate text-[11px] text-muted">{n.label}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            let t = useUi.getState();
            o
              ? t.select(null)
              : (t.select(
                  {
                    kind: "story",
                    id: e,
                  },
                  n.site,
                ),
                t.speed < 4 && t.setSpeed(4));
          }}
          className={`mt-2 flex h-8 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold ${o ? "bg-[#FF6B3D] text-white" : "bg-brand text-white hover:bg-brand-2"}`}
        >
          <CrosshairIcon size={13} />
          {o
            ? tr("따라가는 중 · 해제", "Following · stop", "กำลังติดตาม · หยุด")
            : tr("여정 따라가기 (×4)", "Follow journey (×4)", "ติดตามเส้นทาง (×4)")}
        </button>
      </div>
    </>
  );
}
export function ReturnTracking() {
  let e = sim.cs.focus;
  let t = useUi((e) => e.selected?.kind === "story" && e.selected.id === "ret");
  if (!e)
    return (
      <div className="flex-1 py-6 text-center text-[12px] text-muted">
        {tr("반품 접수를 기다리는 중입니다", "Waiting for a return request", "กำลังรอคำขอคืนสินค้า")}
      </div>
    );
  let n = sim.journeyPos("ret");
  let r = RETURN_STAGES.map((t, n) => ({
    label: t.label,
    sub: n === 1 && e.van ? e.van : n === 4 && e.truck ? e.truck : t.sub,
    time: e.times[n] ?? sim.clock,
    state: e.stage === 6 || n < e.stage ? "done" : n === e.stage ? "active" : "todo",
  }));
  let i = RETURN_STAGES[e.stage];
  return (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-[12px]">
          <span className="flex items-center gap-2 font-semibold text-ink">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-warn-soft text-warn">
              <Undo2Icon size={13} />
            </span>
            {tr(
              "고객이 돌려보내는 반품 상자",
              "Return box sent back by a customer",
              "กล่องคืนสินค้าที่ลูกค้าส่งกลับ",
            )}
            <span className="rounded-md bg-line-2 px-1.5 py-0.5 text-[10.5px] font-semibold text-muted">
              {e.no}
            </span>
          </span>
          <span className="truncate text-muted">
            {TW_STOPS[e.stopId]?.label}{" "}
            {tr("→ 인천 서브 → 곤지암 검수", "→ Incheon Sub → Gonjiam QC", "→ ซับอินชอน → QC กนจีอัม")}
          </span>
        </div>
        <StepTimeline steps={r} icons={RETURN_STEP_ICONS} />
        <p
          className="mt-2 line-clamp-2 rounded-lg bg-line-2 px-2 py-1.5 text-[11px] leading-snug text-ink-2"
          title={i.desc}
        >
          <span className="font-semibold text-ink">
            {e.stage === 6 ? tr("완료 · ", "Done · ", "เสร็จ · ") : tr("지금 · ", "Now · ", "ตอนนี้ · ")}
            {i.label}
          </span>{" "}
          {e.stage >= 5 && e.note ? `${e.note}.` : i.desc}
        </p>
      </div>
      <div className="flex w-[226px] shrink-0 flex-col justify-between rounded-xl border border-line bg-[#FAFBFE] p-2.5">
        <div className="min-w-0 leading-tight">
          <div className="num truncate text-[12.5px] font-bold text-ink">{e.item.name}</div>
          <div className="truncate text-[11px] text-muted">
            {e.customer}
            {" · “"}
            {e.text}”
          </div>
          <div className="mt-0.5 truncate text-[11px] text-brand">
            {"✦ "}
            {e.status === "pending"
              ? tr("사유 판독 중", "Reading reason…", "กำลังอ่านเหตุผล…")
              : `${RETURN_REASONS[e.reason]}${e.unopened ? tr(" · 미개봉", " · unopened", " · ยังไม่แกะ") : ""} (${e.by === "jev" ? "Jev" : tr("규칙", "Rules", "กฎ")})`}
          </div>
          <div className="mt-1.5 flex items-center gap-1.5">
            <Badge tone={e.stage === 6 ? "green" : "amber"}>
              {e.stage === 6 && e.disposition ? RETURN_DISPOSITIONS[e.disposition] : i.label}
            </Badge>
            <span className="truncate text-[11px] text-muted">{n.label}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            let e = useUi.getState();
            t
              ? e.select(null)
              : (e.select(
                  {
                    kind: "story",
                    id: "ret",
                  },
                  n.site,
                ),
                e.speed < 4 && e.setSpeed(4));
          }}
          className={`mt-2 flex h-8 items-center justify-center gap-1.5 rounded-lg text-[12px] font-semibold ${t ? "bg-[#FF6B3D] text-white" : "bg-brand text-white hover:bg-brand-2"}`}
        >
          <CrosshairIcon size={13} />
          {t
            ? tr("따라가는 중 · 해제", "Following · stop", "กำลังติดตาม · หยุด")
            : tr("여정 따라가기 (×4)", "Follow journey (×4)", "ติดตามเส้นทาง (×4)")}
        </button>
      </div>
    </>
  );
}
export function VehicleTracking({ v: e }: any) {
  let t = vehicleTimeline(e);
  let n = vehicleStatus(e);
  let r = vehicleEta(e);
  let i = CARRIERS[e.carrier];
  let a = e.kind === "reefer" ? "reefer" : e.kind === "trailer" ? "trailer" : e.kind;
  return (
    <>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between text-[12px]">
          <span className="flex items-center gap-2 font-semibold text-ink">
            <span className="grid h-6 w-6 place-items-center rounded-md bg-brand-soft text-brand">
              <TruckIcon size={13} />
            </span>
            {tr("차량 운송 추적", "Vehicle tracking", "ติดตามรถ")}
          </span>
          <span className="text-muted">
            {e.id}
            {" · "}
            {vehicleService(e)}
          </span>
        </div>
        <StepTimeline steps={t} icons={LEG_ICONS} />
      </div>
      <button
        type="button"
        onClick={() =>
          useUi.getState().select({
            kind: "vehicle",
            id: e.id,
          })
        }
        className="flex w-[226px] shrink-0 items-center gap-2.5 rounded-xl border border-line bg-[#FAFBFE] px-2.5 text-left hover:border-brand/40"
      >
        <EntityIcon kind={a} color={i.color} size={38} />
        <span className="min-w-0 flex-1 leading-tight">
          <span className="block truncate text-[12.5px] font-bold text-ink">#{e.shipment.no}</span>
          <span className="block truncate text-[11px] text-muted">
            {e.shipment.origin.replace(/^[A-Z]{2}-\d\d /, "")}
            {" → "}
            {e.shipment.dest.replace(/^[A-Z]{2}-\d\d /, "")}
          </span>
          <Badge tone={n.tone} className="mt-1">
            {n.label}
          </Badge>
          <span className="num mt-1 block truncate text-[11px] text-muted">
            {vehicleSlotLabel(e)}
            {r
              ? isOnSiteRoute(e)
                ? tr(` · ${r.min}분 후 도착`, ` · arrives in ${r.min} min`, ` · ถึงในอีก ${r.min} นาที`)
                : tr(` · ${r.min}분 남음`, ` · ${r.min} min left`, ` · เหลือ ${r.min} นาที`)
              : ""}
          </span>
        </span>
        <ChevronRightIcon size={15} className="text-faint" />
      </button>
    </>
  );
}
export function TrackingPanel() {
  useUi((e) => e.tick);
  // folded: only the row of tabs stays on screen
  const [folded, setFolded] = useState(false);
  let e = useUi((e) => e.trackMode);
  let t = useUi((e) => e.tracked);
  let n = sim.vehicle(t);
  let r = e === "vehicle" && n;
  let i = [
    {
      m: "story",
      label: (
        <>
          <TruckIcon size={12} />
          {tr("육로 택배", "Road parcel", "พัสดุทางถนน")}
        </>
      ),
    },
    {
      m: "sea",
      label: (
        <>
          <ShipIcon size={12} />
          {tr("해상 수입", "Sea import", "นำเข้าทางทะเล")}
        </>
      ),
    },
    {
      m: "air",
      label: (
        <>
          <PlaneIcon size={12} />
          {tr("항공 수출", "Air export", "ส่งออกทางอากาศ")}
        </>
      ),
    },
    {
      m: "ret",
      label: (
        <>
          <Undo2Icon size={12} />
          {tr("반품 회수", "Return pickup", "รับคืนสินค้า")}
        </>
      ),
    },
    {
      m: "dock",
      label: (
        <>
          <CalendarRangeIcon size={12} />
          {tr("도크 일정", "Dock schedule", "ตารางด็อก")}
        </>
      ),
    },
    {
      m: "gate",
      label: (
        <>
          <DoorOpenIcon size={12} />
          {tr("정문 출입", "Gate log", "บันทึกประตู")}
        </>
      ),
    },
    {
      m: "vehicle",
      label: tr(`차량 ${n ? n.id : ""}`, `Vehicle ${n ? n.id : ""}`, `รถ ${n ? n.id : ""}`),
    },
  ];
  return (
    <section
      className={`pointer-events-auto absolute left-4 z-20 w-[min(780px,calc(100vw-440px))] ${
        folded ? "h-0" : "panel p-3.5"
      }`}
      style={{
        bottom: "calc(1rem + var(--tl, 0px))",
      }}
      aria-label={tr("배송 추적", "Delivery tracking", "ติดตามการจัดส่ง")}
    >
      <div className="absolute -top-8 left-0 flex gap-1" role="tablist">
        {i.map(({ m: t, label: n }: any) => (
          <button
            type="button"
            role="tab"
            aria-selected={e === t}
            onClick={() => {
              useUi.getState().setTrackMode(t);
              setFolded(false);
            }}
            className={`flex items-center gap-1 rounded-t-lg px-2.5 py-1 text-[11.5px] font-semibold ${e === t ? "bg-white text-ink shadow-sm" : "bg-white/60 text-muted hover:text-ink"}`}
            key={t}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          onClick={() => setFolded(!folded)}
          aria-expanded={!folded}
          aria-label={
            folded
              ? tr("패널 펼치기", "Expand panel", "ขยายแผง")
              : tr("패널 접기", "Collapse panel", "หุบเก็บแผง")
          }
          title={
            folded
              ? tr("패널 펼치기", "Expand panel", "ขยายแผง")
              : tr("패널 접기", "Collapse panel", "หุบเก็บแผง")
          }
          className="flex items-center rounded-t-lg bg-white px-2 py-1 text-ink shadow-sm hover:text-brand"
        >
          {folded ? <ChevronUpIcon size={14} /> : <ChevronDownIcon size={14} />}
        </button>
      </div>
      <div className={folded ? "hidden" : "flex items-stretch gap-4"}>
        {r ? (
          <VehicleTracking v={n} />
        ) : e === "dock" ? (
          <DockSchedule />
        ) : e === "gate" ? (
          <NetworkPanel />
        ) : e === "sea" || e === "air" ? (
          <JourneyTracking mode={e} />
        ) : e === "ret" ? (
          <ReturnTracking />
        ) : (
          <StoryTracking />
        )}
      </div>
    </section>
  );
}
