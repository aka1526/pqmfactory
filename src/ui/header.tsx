import {
  BellIcon,
  LoaderCircleIcon,
  SparklesIcon,
  WarehouseIcon,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { STATE_DOT } from "@/factory/board";
import { codeKey, erpTicketAsTicket, useErp, useErpTicker } from "@/factory/erp";
import { clockTime, useFaults } from "@/factory/faults";
import { useFactory } from "@/factory/store";
import { SITES } from "@/lib/data/sites";
import { isTh, pick, tr } from "@/lib/i18n";
import { isUrgentReport, reportWeight } from "@/lib/jev/client";
import { JEV } from "@/lib/jev/flag";
import { fmtClock } from "@/lib/labels/status";
import { MANAGER_LABEL } from "@/lib/sim/approvals";
import { LINK_NAMES, incidentSpeedFactor } from "@/lib/sim/incidents";
import { sim } from "@/lib/sim/world";
import { showMachineInWorld } from "@/scene/factory/factory-site";
import { useUi } from "@/store/ui-store";
import { LangToggle } from "@/ui/header-controls";
import { NuriLogo } from "@/ui/icons";
import { ApprovalsButton, Badge, setApprovalHighlight } from "@/ui/primitives";
import { SearchBox } from "@/ui/search";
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
  let [n, r]: any = useState("repairs");
  let [i, a]: any = useState("");
  let o = useUi((e) => e.site);
  useUi((e) => e.tick);
  // the field-report and incident tabs were mock logistics data: only repair requests remain
  // machines with an open repair request, newest first (same data as the factory card);
  // ERP tickets for layout machines are listed first, simulated ones follow without duplicates
  let openTk = useFaults((e) => e.open);
  let fItems = useFactory((e) => e.items);
  let erpTk = useErp((e) => e.tickets);
  let erpAt = useErp((e) => e.fetchedAt);
  let byCode = new Map(fItems.map((x) => [codeKey(x.name ?? ""), x] as const));
  let erpList = Object.values(erpTk)
    .sort((a: any, b: any) => Date.parse(b.reportedAt) - Date.parse(a.reportedAt))
    .flatMap((t: any) => {
      let it = byCode.get(codeKey(t.machineCode));
      return it ? [erpTicketAsTicket(t, it.id)] : [];
    });
  let simList = Object.values(openTk)
    .filter((t) => {
      let it = fItems.find((x) => x.id === t.machineId);
      return !(it && erpTk[codeKey(it.name ?? "")]);
    })
    .sort((a, b) => b.reportedAt - a.reportedAt);
  let tickets: any[] = [...erpList, ...simList];
  let mcName = (id: string) => fItems.find((x) => x.id === id)?.name ?? id;
  let f = (e) =>
    `h-7 rounded-md px-2.5 text-[12px] font-semibold ${e ? "bg-white text-ink shadow-sm" : "text-muted"}`;
  return (
    <div className="relative">
      <button
        type="button"
        aria-label={tr("수리 요청", "Repair requests", "แจ้งซ่อม")}
        onClick={() => t((e) => !e)}
        className="relative grid h-9 w-9 place-items-center rounded-xl text-ink-2 hover:bg-line-2"
      >
        <BellIcon size={18} />
        {tickets.length > 0 && (
          <span className="num absolute -right-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-bad px-1 text-[10px] font-bold text-white ring-2 ring-white">
            {tickets.length}
          </span>
        )}
      </button>
      {e && (
        <div className="panel rise absolute right-0 top-11 z-50 w-[370px] p-1.5">
          <div className="flex items-center justify-between px-1.5 py-1">
            <div className="flex gap-0.5 rounded-lg bg-line-2 p-0.5">
              <button type="button" className={f(n === "repairs")} onClick={() => r("repairs")}>
                {tr("수리 요청", "Repairs", "แจ้งซ่อม")}
                {tickets.length ? ` ${tickets.length}` : ""}
              </button>
            </div>
            <span className="flex items-center gap-1 text-[11px] text-muted">
              <SparklesIcon size={11} />
              {tr("기계를 누르면 카드가 열립니다", "Click a machine to open its card", "คลิกเครื่องเพื่อเปิดการ์ด")}
            </span>
          </div>
          <div className="scroll-thin max-h-[420px] space-y-0.5 overflow-y-auto">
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
  // polls the ERP proxies once a minute, for every page that shows the header
  useErpTicker();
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
          {tr("레이아웃 설정", "Setup Layout", "Setup Layout")}
        </Link>
        <ApprovalsButton />
        <LangToggle />
        <ReportsMenu />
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
