import {
  BellIcon,
  ChevronDownIcon,
  LayersIcon,
  LoaderCircleIcon,
  SparklesIcon,
  WarehouseIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { STATE_DOT } from "@/factory/board";
import { clockTime, useFaults } from "@/factory/faults";
import { useFactory } from "@/factory/store";
import { MANAGER } from "@/lib/data/content";
import { SITES, SITE_ORDER } from "@/lib/data/sites";
import { isTh, pick, tr } from "@/lib/i18n";
import { isUrgentReport, reportWeight } from "@/lib/jev/client";
import { JEV } from "@/lib/jev/flag";
import { fmtClock, siteActivity } from "@/lib/labels/status";
import { MANAGER_LABEL } from "@/lib/sim/approvals";
import { LINK_NAMES, incidentSpeedFactor } from "@/lib/sim/incidents";
import { sim } from "@/lib/sim/world";
import { flyToFactory, showMachineInWorld } from "@/scene/factory/factory-site";
import { stopReplay, useUi } from "@/store/ui-store";
import { BriefButton } from "@/ui/center-panel";
import { EnvMenu, LangToggle } from "@/ui/header-controls";
import { Avatar, NuriLogo, RotateCcwClockIcon } from "@/ui/icons";
import { ApprovalsButton, Badge, setApprovalHighlight } from "@/ui/primitives";
import { SearchBox } from "@/ui/search";
export function SitePicker() {
  let [e, t]: any = useState(false);
  let n = useUi((e) => e.site);
  let r = useUi((e) => e.view);
  useUi((e) => e.tick);
  let i = SITES[n];
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => t((e) => !e)}
        className="flex h-10 items-center gap-2.5 whitespace-nowrap rounded-xl border border-line bg-white py-1 pl-1.5 pr-2 hover:bg-line-2"
        aria-expanded={e}
      >
        <span
          className={`grid h-7 shrink-0 place-items-center whitespace-nowrap rounded-lg px-1.5 text-[11px] font-bold text-white ${r === "network" ? "bg-ink" : "bg-brand"}`}
        >
          {r === "network" ? "ALL" : i.code}
        </span>
        <span className="text-left leading-tight">
          <span className="block max-w-[150px] truncate text-[13px] font-semibold text-ink">
            {r === "network" ? tr("전국 네트워크", "National network", "เครือข่ายทั่วประเทศ") : i.name}
          </span>
          <span className="num block max-w-[150px] truncate text-[11px] text-muted">
            {r === "network"
              ? tr(
                  `${SITE_ORDER.length}개 거점 · 간선 운행 중`,
                  `${SITE_ORDER.length} sites · Linehaul running`,
                  `${SITE_ORDER.length} ไซต์ · สายหลักกำลังวิ่ง`,
                )
              : siteActivity(n)}
          </span>
        </span>
        <ChevronDownIcon size={15} className={`text-muted transition-transform ${e ? "rotate-180" : ""}`} />
      </button>
      {e && (
        <div className="panel rise absolute right-0 top-12 z-50 w-[320px] p-1.5">
          <button
            type="button"
            onClick={() => {
              t(false);
              useUi.getState().showNetwork();
            }}
            className={`flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left ${r === "network" ? "bg-brand-soft" : "hover:bg-line-2"}`}
          >
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-ink text-white">
              <LayersIcon size={15} />
            </span>
            <span className="leading-tight">
              <span className="block text-[13px] font-semibold">
                {tr("전국 네트워크", "National network", "เครือข่ายทั่วประเทศ")}
              </span>
              <span className="block text-[11px] text-muted">
                {tr(
                  `${SITE_ORDER.length}개 거점과 간선 흐름 한눈에 보기`,
                  `All ${SITE_ORDER.length} sites and linehaul flows at a glance`,
                  `ดูทั้ง ${SITE_ORDER.length} ไซต์และการไหลของสายหลักในหน้าเดียว`,
                )}
              </span>
            </span>
          </button>
          {SITE_ORDER.map((e) => {
            let i = SITES[e];
            return (
              <button
                type="button"
                onClick={() => {
                  t(false);
                  useUi.getState().setSite(e);
                }}
                className={`mt-0.5 flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left ${r === "site" && e === n ? "bg-brand-soft" : "hover:bg-line-2"}`}
                key={e}
              >
                <span className="grid h-8 w-12 shrink-0 place-items-center rounded-lg bg-brand text-[11px] font-bold text-white">
                  {i.code}
                </span>
                <span className="min-w-0 flex-1 leading-tight">
                  <span className="flex items-center justify-between text-[12px] font-semibold">
                    {i.name}
                    <span className="text-[10.5px] font-medium text-muted">{i.type}</span>
                  </span>
                  <span className="num mt-0.5 block truncate text-[11px] text-muted">{siteActivity(e)}</span>
                </span>
              </button>
            );
          })}
          {/* the CNC factory is not a logistics site, so it gets its own row: fly there on the map */}
          <button
            type="button"
            onClick={() => {
              t(false);
              flyToFactory();
            }}
            className="mt-0.5 flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-left hover:bg-line-2"
          >
            <span className="grid h-8 w-12 shrink-0 place-items-center rounded-lg bg-ink text-[10.5px] font-bold text-white">
              CNC-01
            </span>
            <span className="min-w-0 flex-1 leading-tight">
              <span className="flex items-center justify-between text-[12px] font-semibold">
                {tr("PQM 공장", "PQM Factory", "โรงงาน PQM")}
                <span className="text-[10.5px] font-medium text-muted">
                  {tr("생산", "Production", "การผลิต")}
                </span>
              </span>
              <span className="mt-0.5 block truncate text-[11px] text-muted">
                {tr("지도에서 공장 보기", "Show the factory on the map", "ดูโรงงานบนแผนที่")}
              </span>
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
export function SpeedControl() {
  let e = useUi((e) => e.speed);
  let t = useUi((e) => e.timeline);
  return (
    <div
      className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
      role="group"
      aria-label={tr("시뮬레이션 속도", "Simulation speed", "ความเร็วการจำลอง")}
    >
      <button
        type="button"
        onClick={() => {
          t && stopReplay();
          useUi.getState().setTimeline(!t);
        }}
        aria-pressed={t}
        title={tr(
          "재생 막대(지난 60분 되감기)",
          "Replay bar (rewind the last 60 min)",
          "แถบเล่นย้อน (ย้อนดู 60 นาทีล่าสุด)",
        )}
        aria-label={tr("재생 막대", "Replay bar", "แถบเล่นย้อน")}
        className={`flex h-7 items-center rounded-full px-2 ${t ? "bg-white text-brand shadow-sm" : "text-muted hover:text-ink"}`}
      >
        <RotateCcwClockIcon size={13} />
      </button>
      {[1, 2, 4, 8].map((t) => (
        <button
          type="button"
          onClick={() => useUi.getState().setSpeed(t)}
          aria-pressed={e === t}
          className={`num h-7 rounded-full px-2 text-[11.5px] font-semibold ${e === t ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
          key={t}
        >
          ×{t}
        </button>
      ))}
    </div>
  );
}
export const REPORT_CATEGORIES = {
  equipment: [tr("설비", "Equipment", "อุปกรณ์"), "blue"],
  safety: [tr("안전", "Safety", "ความปลอดภัย"), "red"],
  cargo: [tr("화물", "Cargo", "สินค้า"), "amber"],
  delay: [tr("지연", "Delay", "ล่าช้า"), "amber"],
  customer: [tr("고객", "Customer", "ลูกค้า"), "blue"],
  other: [tr("기타", "Other", "อื่น ๆ"), "gray"],
};
export const REPORT_PRIORITIES = pick(
  ["정보", "근무 중 처리", "긴급", "최우선"],
  ["Info", "This shift", "Urgent", "Top priority"],
  ["ข้อมูล", "จัดการในกะนี้", "เร่งด่วน", "สำคัญที่สุด"],
);
export function ReportRow({ r: e }: any) {
  let t = e.triage;
  let n = isUrgentReport(t);
  let [r, i]: any = t
    ? (REPORT_CATEGORIES[t.category] ?? [tr("기타", "Other", "อื่น ๆ"), "gray"])
    : [
        e.status === "error"
          ? tr("미분류", "Unclassified", "ยังไม่จัดประเภท")
          : tr("분류 중", "Classifying", "กำลังจัดประเภท"),
        "gray",
      ];
  let a = t ? Math.round(t.severity) : 0;
  return (
    <div className={`rounded-lg px-2 py-2 ${n ? "bg-bad-soft" : "hover:bg-line-2"}`}>
      <div className="flex items-center gap-1.5 text-[11px]">
        {e.status === "pending" ? (
          <LoaderCircleIcon size={11} className="animate-spin text-muted" />
        ) : (
          <Badge tone={i}>{r}</Badge>
        )}
        {t && (
          <span className={`font-semibold ${a >= 2 ? "text-bad" : a === 1 ? "text-warn" : "text-muted"}`}>
            {REPORT_PRIORITIES[Math.min(3, Math.max(0, a))]}
          </span>
        )}
        {t && t.stopWork > 0.6 && <Badge tone="red">{tr("작업 중지", "Stop work", "หยุดงาน")}</Badge>}
        <span className="ml-auto text-faint">
          {SITES[e.site]?.code}
          {" · "}
          {fmtClock(e.time)}
        </span>
      </div>
      <div className="mt-1 text-[12px] leading-snug text-ink">{e.text}</div>
      <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-faint">
        <span>{e.source}</span>
        {t && (
          <span className="num">
            {tr(
              `Jev 심각도 ${t.severity.toFixed(2)} · 분류 신뢰도 ${t.categoryConfidence.toFixed(2)}`,
              `Jev severity ${t.severity.toFixed(2)} · Category conf. ${t.categoryConfidence.toFixed(2)}`,
              `ความรุนแรงโดย Jev ${t.severity.toFixed(2)} · ความมั่นใจประเภท ${t.categoryConfidence.toFixed(2)}`,
            )}
          </span>
        )}
        {e.status === "error" && (
          <span className={JEV.on ? "text-warn" : ""}>
            {JEV.on
              ? tr("분류 실패 · 수동 확인", "Triage failed · Check manually", "คัดแยกไม่สำเร็จ · ตรวจด้วยมือ")
              : tr(
                  "Jev 꺼짐 · 관제사가 직접 확인",
                  "Jev off · Controller checks manually",
                  "Jev ปิด · ผู้ควบคุมตรวจด้วยมือ",
                )}
          </span>
        )}
      </div>
    </div>
  );
}
export const IMPACT_LABELS = pick(
  ["영향 없음", "경미한 지연", "심한 지연", "전면 통제"],
  ["No impact", "Minor delay", "Major delay", "Full closure"],
  ["ไม่มีผลกระทบ", "ล่าช้าเล็กน้อย", "ล่าช้ามาก", "ปิดทั้งหมด"],
);
export const INCIDENT_STATES = {
  reading: [tr("판독 중", "Reading", "กำลังอ่าน"), "gray"],
  active: [tr("적용 중", "Applied", "ใช้แล้ว"), "red"],
  confirm: [tr("확인 필요", "Needs review", "ต้องตรวจสอบ"), "amber"],
  info: [tr("정보", "Info", "ข้อมูล"), "blue"],
  ignored: [tr("조치 없음", "No action", "ไม่ต้องดำเนินการ"), "gray"],
  cleared: [tr("해제", "Cleared", "คลี่คลายแล้ว"), "green"],
};
export function IncidentRow({ i: e }: any) {
  let t = e.ai;
  let [n, r]: any = INCIDENT_STATES[e.state];
  let i = t ? Math.round(t.impact) : 0;
  return (
    <div
      className={`rounded-lg px-2 py-2 ${e.state === "active" ? "bg-bad-soft" : e.state === "confirm" ? "bg-warn-soft" : "hover:bg-line-2"}`}
    >
      <div className="flex items-center gap-1.5 text-[11px]">
        {e.status === "pending" ? (
          <LoaderCircleIcon size={11} className="animate-spin text-muted" />
        ) : (
          <Badge tone={r}>{n}</Badge>
        )}
        {t && <span className="font-semibold text-ink-2">{LINK_NAMES[t.link] ?? t.link}</span>}
        {t && t.link !== "none" && (
          <span className={`font-semibold ${i >= 2 ? "text-bad" : i === 1 ? "text-warn" : "text-muted"}`}>
            {IMPACT_LABELS[Math.min(3, Math.max(0, i))]}
          </span>
        )}
        <span className="ml-auto text-faint">{fmtClock(e.time)}</span>
      </div>
      <div className="mt-1 text-[12px] leading-snug text-ink">{e.text}</div>
      <div className="mt-0.5 text-[11px] font-medium text-ink-2">
        {"→ "}
        {e.decision}
      </div>
      <div className="mt-0.5 flex items-center gap-2 text-[10.5px] text-faint">
        <span>{e.source}</span>
        {t && (
          <span className="num">
            {tr(
              `구간 신뢰도 ${t.linkConfidence.toFixed(2)} · 영향 ${t.impact.toFixed(2)}`,
              `Segment conf. ${t.linkConfidence.toFixed(2)} · Impact ${t.impact.toFixed(2)}`,
              `ความมั่นใจช่วงถนน ${t.linkConfidence.toFixed(2)} · ผลกระทบ ${t.impact.toFixed(2)}`,
            )}
          </span>
        )}
      </div>
      {e.state === "confirm" && (
        <div className="mt-1.5 flex gap-1.5">
          <button
            type="button"
            onClick={() => incidentKpi(e)}
            className="h-7 rounded-md bg-bad px-2.5 text-[11.5px] font-semibold text-white"
          >
            {tr("제한 적용", "Apply limit", "ใช้ข้อจำกัด")}
          </button>
          <button
            type="button"
            onClick={() => {
              sim.confirmIncident(e.id, false);
              sim.approvals.log(
                MANAGER_LABEL,
                tr("무시", "Ignored", "ละเว้นแล้ว"),
                tr(
                  `돌발 상황 #${e.id} ${e.text.slice(0, 24)}`,
                  `Incident #${e.id} ${e.text.slice(0, 24)}`,
                  `เหตุฉุกเฉิน #${e.id} ${e.text.slice(0, 24)}`,
                ),
              );
            }}
            className="h-7 rounded-md border border-line px-2.5 text-[11.5px] font-semibold text-ink-2"
          >
            {tr("무시", "Ignore", "ละเว้น")}
          </button>
        </div>
      )}
    </div>
  );
}
export function ReportsMenu() {
  let [e, t]: any = useState(false);
  let [n, r]: any = useState("reports");
  let [i, a]: any = useState("");
  let o = useUi((e) => e.site);
  useUi((e) => e.tick);
  let s = [...sim.reports].sort((e, t) => reportWeight(t) - reportWeight(e));
  let c = sim.reports.filter((e) => e.triage && (e.triage.severity >= 2 || e.triage.stopWork > 0.6)).length;
  let l = sim.incidents.filter((e) => e.state === "active" || e.state === "confirm").length;
  let u = [...sim.incidents].sort(
    (e, t) =>
      Number(t.state === "active" || t.state === "confirm") -
        Number(e.state === "active" || e.state === "confirm") || t.time - e.time,
  );
  // machines with an open repair request, newest first (same data as the factory card)
  let openTk = useFaults((e) => e.open);
  let fItems = useFactory((e) => e.items);
  let tickets = Object.values(openTk).sort((a, b) => b.reportedAt - a.reportedAt);
  let mcName = (id: string) => fItems.find((x) => x.id === id)?.name ?? id;
  let d = () => {
    let e = i.trim();
    e &&
      (n === "reports"
        ? sim.addReport(o, tr("관제사 입력", "Controller input", "ผู้ควบคุมป้อน"), e)
        : sim.addIncident(e, tr("관제사 입력", "Controller input", "ผู้ควบคุมป้อน")),
      a(""));
  };
  let f = (e) =>
    `h-7 rounded-md px-2.5 text-[12px] font-semibold ${e ? "bg-white text-ink shadow-sm" : "text-muted"}`;
  return (
    <div className="relative">
      <button
        type="button"
        aria-label={tr("현장 보고·돌발 상황", "Field reports & incidents", "รายงานหน้างานและเหตุฉุกเฉิน")}
        onClick={() => t((e) => !e)}
        className="relative grid h-9 w-9 place-items-center rounded-xl text-ink-2 hover:bg-line-2"
      >
        <BellIcon size={18} />
        {c + l + tickets.length > 0 && (
          <span className="num absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {c + l + tickets.length}
          </span>
        )}
      </button>
      {e && (
        <div className="panel rise absolute right-0 top-11 z-50 w-[370px] p-1.5">
          <div className="flex items-center justify-between px-1.5 py-1">
            <div className="flex gap-0.5 rounded-lg bg-line-2 p-0.5">
              <button type="button" className={f(n === "reports")} onClick={() => r("reports")}>
                {tr("현장 보고", "Field reports", "รายงานหน้างาน")}
                {c ? ` ${c}` : ""}
              </button>
              <button type="button" className={f(n === "incidents")} onClick={() => r("incidents")}>
                {tr("돌발 상황", "Incidents", "เหตุฉุกเฉิน")}
                {l ? ` ${l}` : ""}
              </button>
              <button type="button" className={f(n === "repairs")} onClick={() => r("repairs")}>
                {tr("수리 요청", "Repairs", "แจ้งซ่อม")}
                {tickets.length ? ` ${tickets.length}` : ""}
              </button>
            </div>
            <span className="flex items-center gap-1 text-[11px] text-muted">
              <SparklesIcon size={11} />
              {n === "repairs"
                ? tr("기계를 누르면 카드가 열립니다", "Click a machine to open its card", "คลิกเครื่องเพื่อเปิดการ์ด")
                : n === "reports"
                  ? tr("Jev 자동 분류", "Jev auto-triage", "Jev คัดแยกอัตโนมัติ")
                  : tr("Jev 구간·영향 판독", "Jev reads segment & impact", "Jev อ่านช่วงถนนและผลกระทบ")}
            </span>
          </div>
          {n !== "repairs" && (
            <form
              className="flex gap-1.5 px-1.5 pb-1.5"
              onSubmit={(e) => {
                e.preventDefault();
                d();
              }}
            >
              <input
                value={i}
                onChange={(e) => a(e.target.value)}
                placeholder={
                  n === "reports"
                    ? tr(
                        `${SITES[o].code} 현장 보고 입력 (예: 3번 도크 바닥 미끄러움)`,
                        `${SITES[o].code} field report (e.g. Dock 3 floor is slippery)`,
                        `รายงานหน้างาน ${SITES[o].code} (เช่น Dock 3 floor is slippery)`,
                      )
                    : tr(
                        "교통·기상 정보 입력 (예: 이천IC 사고로 2개 차로 통제)",
                        "Traffic or weather info (e.g. Crash at Icheon IC, 2 lanes closed)",
                        "ข้อมูลจราจรหรือสภาพอากาศ (เช่น Crash at Icheon IC, 2 lanes closed)",
                      )
                }
                aria-label={
                  n === "reports"
                    ? tr("현장 보고 입력", "Enter field report", "ป้อนรายงานหน้างาน")
                    : tr("돌발 상황 입력", "Enter incident", "ป้อนเหตุฉุกเฉิน")
                }
                className="h-8 min-w-0 flex-1 rounded-lg border border-line px-2 text-[12px] outline-none focus:border-brand"
              />
              <button
                type="submit"
                className="h-8 rounded-lg bg-brand px-2.5 text-[12px] font-semibold text-white"
              >
                {n === "reports" ? tr("보고", "Report", "รายงาน") : tr("전달", "Send", "ส่ง")}
              </button>
            </form>
          )}
          <div className="scroll-thin max-h-[420px] space-y-0.5 overflow-y-auto">
            {n === "reports" && s.slice(0, 14).map((e) => <ReportRow r={e} key={e.id} />)}
            {n === "reports" && !s.length && (
              <div className="px-2 py-6 text-center text-[12px] text-muted">
                {tr("아직 보고가 없습니다", "No reports yet", "ยังไม่มีรายงาน")}
              </div>
            )}
            {n === "incidents" && u.slice(0, 12).map((e) => <IncidentRow i={e} key={e.id} />)}
            {n === "incidents" && !u.length && (
              <div className="px-2 py-6 text-center text-[12px] text-muted">
                {tr(
                  "들어온 교통·기상 정보가 없습니다",
                  "No traffic or weather info yet",
                  "ยังไม่มีข้อมูลจราจรหรือสภาพอากาศ",
                )}
              </div>
            )}
            {n === "repairs" &&
              tickets.slice(0, 14).map((tk) => {
                const it = fItems.find((x) => x.id === tk.machineId);
                return (
                  <button
                    key={tk.no}
                    type="button"
                    onClick={() => {
                      t(false);
                      if (it) showMachineInWorld(it);
                    }}
                    className="flex w-full items-center gap-2 rounded-md px-2 py-[5px] text-left text-[12px] hover:bg-line-2"
                  >
                    <i
                      className={`h-2 w-2 shrink-0 rounded-full ${STATE_DOT[tk.state === "repairing" ? "repair" : "down"]}`}
                    />
                    <span className="num w-[54px] shrink-0 font-bold text-ink">{mcName(tk.machineId)}</span>
                    <span className="min-w-0 flex-1 truncate text-ink-2">{tk.symptom}</span>
                    <span
                      className={`shrink-0 text-[10.5px] font-semibold ${tk.state === "repairing" ? "text-warn" : "text-bad"}`}
                    >
                      {tk.state === "repairing"
                        ? tr("수리 중", "Under repair", "กำลังซ่อม")
                        : tr("고장", "Down", "เครื่องเสีย")}
                    </span>
                    <span className="num shrink-0 text-[11px] text-muted">
                      {clockTime(tk.reportedAt).slice(0, 5)}
                    </span>
                  </button>
                );
              })}
            {n === "repairs" && !tickets.length && (
              <div className="px-2 py-6 text-center text-[12px] text-muted">
                {tr(
                  "현재 고장 설비가 없습니다",
                  "No machine is down right now",
                  "ตอนนี้ไม่มีเครื่องเสีย",
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
export function Header() {
  useUi((e) => e.tick);
  return (
    <header className="pointer-events-auto absolute inset-x-0 top-0 z-30 flex h-14 items-center gap-4 border-b border-line bg-white/95 px-4 backdrop-blur">
      <div className="flex shrink-0 items-center gap-2">
        <NuriLogo size={26} />
        <span className="text-[17px] font-extrabold tracking-[-0.02em]">PQM</span>
        {/* Thai labels in the header run longer, so the tagline chip only appears on wider screens in Thai. */}
        <span
          className={`hidden whitespace-nowrap rounded-md bg-line-2 px-1.5 py-0.5 text-[11px] font-semibold text-muted ${isTh ? "min-[1760px]:inline" : "2xl:inline"}`}
        >
          {tr("생산 관제 보드", "Production Control Board", "กระดานควบคุมการผลิต")}
        </span>
      </div>
      {/* The search box absorbs the slack so the right-hand controls never get clipped (Thai labels run long). */}
      <div className="ml-2 min-w-[120px] flex-1 2xl:ml-6">
        <SearchBox />
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2.5">
        <Link
          href="/factory"
          title={tr("PQM 공장 배치 편집", "CNC factory layout editor", "แก้ไขผังโรงงาน PQM")}
          className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-line-2 px-2.5 text-[12px] font-semibold text-ink-2 hover:bg-brand-soft hover:text-brand"
        >
          <WarehouseIcon size={14} />
          {tr("공장", "Factory", "โรงงาน")}
        </Link>
        <BriefButton />
        <ApprovalsButton />
        <SitePicker />
        <SpeedControl />
        <EnvMenu />
        <LangToggle />
        <ReportsMenu />
        <div className="flex items-center gap-2 border-l border-line pl-3">
          <Avatar size={32} />
          <span className="hidden leading-tight 2xl:block">
            <span className="block whitespace-nowrap text-[13px] font-semibold">{MANAGER.name}</span>
            <span className="block whitespace-nowrap text-[11px] text-muted">{MANAGER.role}</span>
          </span>
          <ChevronDownIcon size={15} className="text-muted" />
        </div>
      </div>
    </header>
  );
}
export function incidentKpi(e) {
  let t =
    e.ai?.link && e.ai.link !== "none" ? e.ai.link : e.truth && e.truth.link !== "none" ? e.truth.link : null;
  let n = sim.approvals.list.find(
    (t) => t.kind === "incident" && t.target === String(e.id) && t.state === "pending",
  );
  if (n) return setApprovalHighlight(n.id);
  let r = Math.max(1, e.ai?.impact ?? 2);
  setApprovalHighlight(
    sim.approvals.propose({
      kind: "incident",
      target: String(e.id),
      impact: "high",
      title: tr(
        `${t ? LINK_NAMES[t] : "구간 미확정"} 속도 제한`,
        `${t ? LINK_NAMES[t] : "Unconfirmed segment"} speed limit`,
        `จำกัดความเร็ว ${t ? LINK_NAMES[t] : "ช่วงถนนที่ยังไม่ยืนยัน"}`,
      ),
      why: tr(
        `"${e.text}" — 판독 신뢰도가 낮아 관제사 확인이 필요합니다.`,
        `"${e.text}" — Reading confidence is low, so a controller needs to confirm.`,
        `"${e.text}" — ความมั่นใจในการอ่านต่ำ จึงต้องให้ผู้ควบคุมยืนยัน`,
      ),
      cur: {
        title: tr("제한 없음", "No limit", "ไม่จำกัด"),
        lines: [
          tr(
            "운행 중인 차는 평소 속도로 달립니다",
            "Vehicles on the road run at normal speed",
            "รถบนถนนวิ่งด้วยความเร็วปกติ",
          ),
        ],
      },
      next: {
        title: tr(
          `속도 ${Math.round(incidentSpeedFactor(r) * 100)}%로 제한`,
          `Limit speed to ${Math.round(incidentSpeedFactor(r) * 100)}%`,
          `จำกัดความเร็วเหลือ ${Math.round(incidentSpeedFactor(r) * 100)}%`,
        ),
        lines: [
          tr(
            `${t ? LINK_NAMES[t] : "해당 구간"}을 지나는 차의 도착 예정을 다시 계산`,
            `Recalculate ETAs for vehicles passing ${t ? LINK_NAMES[t] : "the segment"}`,
            `คำนวณเวลาถึงใหม่ให้รถที่ผ่าน${t ? LINK_NAMES[t] : "ช่วงถนนนั้น"}`,
          ),
          tr(
            "지도에 경고 표지 · 간선 흐름 빨강",
            "Warning sign on the map · Linehaul flow in red",
            "ป้ายเตือนบนแผนที่ · การไหลของสายหลักเป็นสีแดง",
          ),
        ],
      },
      effect: [
        tr(
          "도착 약속 위험이 화면에 바로 반영",
          "Arrival promise risk shows on screen right away",
          "ความเสี่ยงต่อสัญญาเวลาถึงแสดงบนจอทันที",
        ),
        tr(
          "제한은 정해진 시간 뒤 자동 해제",
          "Limit lifts automatically after a set time",
          "ข้อจำกัดยกเลิกอัตโนมัติเมื่อครบเวลาที่ตั้งไว้",
        ),
      ],
      apply: () => {
        sim.confirmIncident(e.id, true);
        return e.decision;
      },
      valid: () => e.state === "confirm",
    }).id,
  );
}
