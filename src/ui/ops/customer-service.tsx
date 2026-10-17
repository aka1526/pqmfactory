import { CrosshairIcon, LoaderCircleIcon, SendIcon, TruckIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { plural, tr } from "@/lib/i18n";
import { DROP_LABELS, fmtClock, fmtNum } from "@/lib/labels/status";
import {
  INQUIRY_TYPES,
  RETURN_DISPOSITIONS,
  RETURN_REASONS,
  RETURN_STAGES,
} from "@/lib/sim/customer-service";
import { sim } from "@/lib/sim/world";
import { TW_LAYOUT, TW_STOPS, TW_ZONE_PLANS } from "@/lib/sites/town-layout";
import { useUi } from "@/store/ui-store";
import { ByBadge, StatTile } from "@/ui/primitives";
export const PARCEL_STAGES = [
  tr("집하", "Picked up", "รับคืนแล้ว"),
  tr("간선 이동", "Linehaul", "สายหลัก"),
  tr("터미널 도착", "At terminal", "อยู่ที่เทอร์มินัล"),
  tr("배송 출발", "Out for delivery", "ออกจัดส่ง"),
  tr("배송 완료", "Delivered", "ส่งแล้ว"),
];
export function inquiryContext(e) {
  let t = sim.vehicle(e.van);
  let n = t ? t.stops.findIndex((t) => t.id === e.stopId) : -1;
  if (t?.memos[e.stopId]?.plan?.drop === "reschedule" && t && n >= t.stopIdx)
    return {
      step: 2,
      label: tr("재배송 예약", "Redelivery booked", "นัดส่งใหม่แล้ว"),
      eta: null,
      v: t,
    };
  if (!t || t.dest !== "TW" || n < 0 || n < t.stopIdx)
    return {
      step: 4,
      label: tr("배송 완료", "Delivered", "ส่งแล้ว"),
      eta: null,
      v: t,
    };
  let r = sim.cs.eta(t, e.stopId);
  return {
    step: 3,
    label: tr("배송 중", "On the way", "กำลังมา"),
    eta: r,
    v: t,
  };
}
export function TownMiniMap({ q: e, v: t }: any) {
  let n = TW_STOPS[e.stopId];
  let r = -566;
  let i = t && t.visible && t.x < -362 && t.x > r && t.z > 52 && t.z < 270;
  return (
    <svg
      viewBox={`${r} 52 204 218`}
      className="h-[150px] w-full rounded-xl bg-[#EEF3EC]"
      role="img"
      aria-label={tr("누리마을 지도", "Nuri Village map", "แผนที่หมู่บ้านนูรี")}
    >
      <path
        d={`M ${TW_LAYOUT.road.x} 52 L ${TW_LAYOUT.road.x} 262`}
        stroke="#FFFFFF"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${TW_LAYOUT.apt.x0} ${TW_LAYOUT.apt.roadZ} L ${TW_LAYOUT.apt.x1} ${TW_LAYOUT.apt.roadZ}`}
        stroke="#FFFFFF"
        strokeWidth="9"
        fill="none"
        strokeLinecap="round"
      />
      <path
        d={`M ${TW_LAYOUT.road.x} ${TW_LAYOUT.apt.roadZ} L ${TW_LAYOUT.apt.x0} ${TW_LAYOUT.apt.roadZ}`}
        stroke="#FFFFFF"
        strokeWidth="9"
        fill="none"
      />
      {[
        ...TW_LAYOUT.northRow.map((e) => [e, TW_LAYOUT.northZ]),
        ...TW_LAYOUT.southRow.map((e) => [e, TW_LAYOUT.southZ]),
      ].map(([e, t]: any) => (
        <rect x={e - 14} y={t - 7} width={28} height={14} rx={2} fill="#D7DEEA" key={`${e}-${t}`} />
      ))}
      {TW_LAYOUT.villas.map((e) => (
        <rect x={TW_LAYOUT.villaX - 4} y={e - 8} width={14} height={16} rx={2} fill="#E5DDD0" key={e} />
      ))}
      {Object.values(TW_STOPS).map((t) => (
        <circle cx={t.door.x} cy={t.door.z} r={t.id === e.stopId ? 0 : 3} fill="#A3ABBF" key={t.id} />
      ))}
      <g transform={`translate(${n.door.x} ${n.door.z})`}>
        <circle r={11} fill="#2F55E6" opacity={0.15} />
        <circle r={5.5} fill="#2F55E6" stroke="#fff" strokeWidth={2} />
      </g>
      {i && (
        <g transform={`translate(${t.x} ${t.z})`}>
          <circle r={9} fill="#FF6B3D" opacity={0.2}>
            <animate attributeName="r" values="7;12;7" dur="1.6s" repeatCount="indefinite" />
          </circle>
          <circle r={5} fill="#FF6B3D" stroke="#fff" strokeWidth={2} />
        </g>
      )}
    </svg>
  );
}
export const shortName = (e) =>
  e.includes(" ")
    ? `${e.split(" ")[0]} ${e.split(" ")[1]?.[0] ?? ""}.`
    : e.length >= 3
      ? `${e[0]}*${e.slice(2)}`
      : `${e[0]}*`;
export const nameHash = (e) => {
  let t = 0;
  for (let n of e) t = (t * 31 + n.charCodeAt(0)) % 1e8;
  let n = String(t).padStart(8, "0");
  return `0504-${n.slice(0, 4)}-${n.slice(4)}`;
};
export function ProofPhoto({ q: e }: any) {
  let t = sim.proofs.get(`${e.van}:${e.stopId}`);
  if (!t) return null;
  let n = DROP_LABELS[t.mode] ?? tr("문 앞", "Doorstep", "หน้าประตู");
  return (
    <div className="flex items-center gap-2 rounded-lg bg-white p-1.5 shadow-sm">
      <div className="relative h-11 w-14 shrink-0 overflow-hidden rounded-md bg-[#D9DFEA]">
        <div className="absolute inset-x-0 bottom-0 h-3 bg-[#B9AFA2]" />
        <div className="absolute bottom-3 left-2 h-7 w-5 rounded-t-sm bg-[#8A94A8]" />
        <div className="absolute bottom-3 right-2 h-4 w-5 rounded-sm bg-[#D7A86E]" />
        <div className="absolute bottom-[22px] right-[13px] h-1 w-2 bg-white" />
      </div>
      <div className="min-w-0 text-[10.5px] leading-snug">
        <div className="font-semibold text-ink">
          {tr("배송 완료 사진", "Delivery photo", "รูปถ่ายการจัดส่ง")}
        </div>
        <div className="text-muted">
          {fmtClock(t.time)}
          {" · "}
          {n}
        </div>
      </div>
    </div>
  );
}
export function InquiryDetail({ q: e }: any) {
  let t = inquiryContext(e);
  let [n, r]: any = useState("");
  let i = useRef(null);
  let a = sim.cs.inquiries
    .filter((t) => t.parcelNo === e.parcelNo)
    .slice()
    .reverse();
  useEffect(() => {
    i.current?.scrollTo({
      top: i.current.scrollHeight,
    });
  }, [a.length, e.id]);
  let o = () => {
    let t = n.trim();
    t &&
      (sim.cs.ask(
        t,
        {
          van: e.van,
          stopId: e.stopId,
          parcelNo: e.parcelNo,
          customer: e.customer,
          item: e.item,
        },
        "user",
      ),
      r(""),
      useUi.getState().bump());
  };
  let s = TW_STOPS[e.stopId];
  return (
    <div className="sticky top-0 flex h-[min(700px,calc(100vh-200px))] w-[300px] shrink-0 flex-col overflow-hidden rounded-[28px] border-[6px] border-ink bg-white shadow-[0_18px_40px_rgba(18,25,51,0.25)]">
      <div className="flex items-center justify-between bg-brand px-4 pb-2 pt-3 text-white">
        <span className="text-[12px] font-bold">{tr("누리택배", "Nuri Parcel", "นูรี พาร์เซล")}</span>
        <span className="num text-[10.5px] opacity-80">{fmtClock(sim.clock)}</span>
      </div>
      <div className="space-y-2 border-b border-line bg-[#F7F9FD] px-3 py-2.5">
        <div className="flex items-baseline justify-between">
          <span className="num text-[11px] text-muted">{e.parcelNo}</span>
          <span className={`text-[11px] font-bold ${t.step === 4 ? "text-ok" : "text-brand"}`}>
            {t.label}
          </span>
        </div>
        <div className="text-[13px] font-bold text-ink">{e.item.name}</div>
        <div className="flex gap-1">
          {PARCEL_STAGES.map((e, n) => (
            <div className="min-w-0 flex-1" key={e}>
              <div className={`h-1 rounded-full ${n <= t.step ? "bg-brand" : "bg-line"}`} />
              <div
                className={`mt-0.5 truncate text-[9px] ${n === t.step ? "font-bold text-ink" : "text-faint"}`}
              >
                {e}
              </div>
            </div>
          ))}
        </div>
        {t.eta ? (
          <div className="rounded-lg bg-white px-2.5 py-1.5 shadow-sm">
            <div className="num text-[18px] font-extrabold tracking-[-0.02em] text-ink">
              {fmtClock(t.eta.clock)}{" "}
              <span className="text-[11px] font-semibold text-muted">
                {tr("도착 예정", "ETA", "เวลาถึง")}
              </span>
            </div>
            <div className="text-[10.5px] text-muted">
              {tr(
                `${t.eta.ahead ? `앞에 ${t.eta.ahead}곳 남음` : "다음 정차지가 우리 동"} · 약 ${t.eta.min}분 · ${s.label}`,
                `${t.eta.ahead ? `${t.eta.ahead} ${plural(t.eta.ahead, "stop")} ahead` : "Your building is next"} · ~${t.eta.min} min · ${s.label}`,
                `${t.eta.ahead ? `อีก ${t.eta.ahead} จุด` : "อาคารของคุณเป็นจุดถัดไป"} · ~${t.eta.min} นาที · ${s.label}`,
              )}
            </div>
          </div>
        ) : (
          <div className="rounded-lg bg-white px-2.5 py-1.5 text-[11px] text-muted shadow-sm">
            {t.step === 4
              ? tr(`${s.label} 배송을 마쳤어요`, `Delivered to ${s.label}`, `ส่งที่ ${s.label} แล้ว`)
              : tr(
                  "재배송 날짜에 다시 출발합니다",
                  "We will set out again on the redelivery date",
                  "เราจะออกส่งอีกครั้งในวันนัดส่งใหม่",
                )}
          </div>
        )}
        <TownMiniMap q={e} v={t.v} />
        {t.v && (
          <div className="flex items-center gap-1.5 text-[10.5px] text-muted">
            <TruckIcon size={11} className="text-[#FF6B3D]" />
            {tr(
              `${shortName(t.v.driver)} 기사님 · 안심번호 ${nameHash(t.v.id)}`,
              `Driver ${shortName(t.v.driver)} · Relay no. ${nameHash(t.v.id)}`,
              `คนขับ ${shortName(t.v.driver)} · หมายเลขติดต่อผ่านระบบ ${nameHash(t.v.id)}`,
            )}
          </div>
        )}
        {t.step === 4 && <ProofPhoto q={e} />}
      </div>
      <div
        ref={i}
        className="scroll-thin min-h-[120px] flex-1 space-y-1.5 overflow-y-auto bg-white px-3 py-2"
      >
        {a.map((e) => (
          <div className="space-y-1" key={e.id}>
            <div className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm bg-brand px-2.5 py-1.5 text-[11.5px] leading-snug text-white">
              {e.text}
            </div>
            <div className="w-fit max-w-[88%] rounded-2xl rounded-bl-sm bg-line-2 px-2.5 py-1.5 text-[11.5px] leading-snug text-ink">
              {e.status === "pending" ? (
                <span className="flex items-center gap-1 text-muted">
                  <LoaderCircleIcon size={11} className="animate-spin" />
                  {tr("확인 중…", "Checking…", "กำลังตรวจสอบ…")}
                </span>
              ) : (
                e.reply
              )}
            </div>
          </div>
        ))}
      </div>
      <form
        className="flex gap-1.5 border-t border-line bg-white p-2"
        onSubmit={(e) => {
          e.preventDefault();
          o();
        }}
      >
        <input
          value={n}
          onChange={(e) => r(e.target.value)}
          placeholder={tr(
            "문의 입력 (예: 경비실에 맡겨 주세요)",
            "Type a message (e.g. Leave it at the security office)",
            "พิมพ์ข้อความ (เช่น Leave it at the security office)",
          )}
          aria-label={tr("고객 문의 입력", "Customer message", "ข้อความจากลูกค้า")}
          className="h-8 min-w-0 flex-1 rounded-full border border-line px-3 text-[11.5px] outline-none focus:border-brand"
        />
        <button
          type="submit"
          aria-label={tr("보내기", "Send", "ส่ง")}
          className="grid h-8 w-8 place-items-center rounded-full bg-brand text-white"
        >
          <SendIcon size={13} />
        </button>
      </form>
    </div>
  );
}
export const INQUIRY_BADGES = {
  where_is: "bg-brand-soft text-brand",
  change_drop: "bg-[#E6F6F4] text-[#0E8C82]",
  reschedule: "bg-[#EEF0FF] text-[#5B5BD6]",
  return: "bg-warn-soft text-warn",
  complaint: "bg-bad-soft text-bad",
  contact_driver: "bg-line-2 text-ink-2",
  other: "bg-line-2 text-muted",
};
export function InquiriesTab() {
  useUi((e) => e.tick);
  let [e, t]: any = useState(null);
  let n = sim.cs.inquiries;
  let r = n.find((t) => t.id === e) ?? n.find((e) => e.source === "user") ?? n[0];
  let i = sim.cs.stats;
  let a = Object.entries<number>(i.byIntent).sort((e, t) => t[1] - e[1]);
  let o = Math.max(
    1,
    a.reduce((e, [, t]: any) => e + t, 0),
  );
  return (
    <div className="flex items-start gap-4">
      {r ? (
        <InquiryDetail q={r} />
      ) : (
        <div className="grid w-[300px] place-items-center text-[12px] text-muted">
          {tr("문의를 기다리는 중…", "Waiting for inquiries…", "กำลังรอคำถาม…")}
        </div>
      )}
      <div className="min-w-0 flex-1 space-y-3">
        <div className="grid grid-cols-3 gap-2">
          <StatTile
            label={tr("오늘 문의", "Inquiries today", "คำถามวันนี้")}
            value={fmtNum(i.inquiries)}
            sub={tr("고객 앱 · 채팅", "Customer app · chat", "แอปลูกค้า · แชต")}
          />
          <StatTile
            label={tr("자동 처리", "Auto-handled", "จัดการอัตโนมัติ")}
            value={`${Math.round((i.auto / Math.max(1, i.inquiries)) * 100)}%`}
            sub={tr(
              `${fmtNum(i.auto)}건 · 코드가 바로 처리`,
              `${fmtNum(i.auto)} · handled by code at once`,
              `${fmtNum(i.auto)} · โค้ดจัดการทันที`,
            )}
            tone="ok"
          />
          <StatTile
            label={tr("상담원 연결", "To an agent", "ส่งต่อเจ้าหน้าที่")}
            value={fmtNum(i.human)}
            sub={tr("불확실·화난 고객", "Unclear or upset customers", "ลูกค้าที่ไม่ชัดเจนหรือไม่พอใจ")}
            tone={i.human ? "warn" : undefined}
          />
        </div>
        <div>
          <div className="mb-1 text-[11.5px] font-semibold text-ink">
            {tr("문의 유형", "Inquiry types", "ประเภทคำถาม")}
          </div>
          <div className="flex h-2.5 overflow-hidden rounded-full bg-line-2">
            {a.map(([e, t]: any) => (
              <div
                className={INQUIRY_BADGES[e]?.split(" ")[0] ?? "bg-line"}
                style={{
                  width: `${(t / o) * 100}%`,
                }}
                title={`${INQUIRY_TYPES[e]} ${t}`}
                key={e}
              />
            ))}
          </div>
          <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px] text-muted">
            {a.map(([e, t]: any) => (
              <span key={e}>
                {INQUIRY_TYPES[e]} {t}
              </span>
            ))}
          </div>
        </div>
        <div className="space-y-1">
          {n.slice(0, 14).map((e) => (
            <button
              type="button"
              onClick={() => t(e.id)}
              className={`block w-full rounded-lg border px-2.5 py-2 text-left ${r?.id === e.id ? "border-brand bg-brand-soft/40" : "border-line bg-white hover:border-brand/40"}`}
              key={e.id}
            >
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="num text-faint">{fmtClock(e.time)}</span>
                <span className="font-semibold text-ink-2">{e.customer}</span>
                <span className="truncate text-muted">{TW_STOPS[e.stopId]?.label}</span>
                {e.source === "user" && (
                  <span className="rounded bg-ink px-1 text-[9.5px] font-bold text-white">
                    {tr("직접 입력", "Typed", "พิมพ์เอง")}
                  </span>
                )}
                <span className="ml-auto flex items-center gap-1">
                  {e.status === "pending" ? (
                    <span className="flex items-center gap-1 text-muted">
                      <LoaderCircleIcon size={10} className="animate-spin" />
                      {tr("판독 중", "Reading…", "กำลังอ่าน…")}
                    </span>
                  ) : (
                    <>
                      <span
                        className={`rounded px-1.5 py-[2px] text-[10px] font-semibold ${INQUIRY_BADGES[e.intent]}`}
                      >
                        {INQUIRY_TYPES[e.intent]}
                      </span>
                      <ByBadge by={e.by} conf={e.ai?.intentConfidence} />
                    </>
                  )}
                </span>
              </div>
              <div className="mt-0.5 truncate text-[12px] text-ink">“{e.text}”</div>
              {e.status !== "pending" && (
                <div className={`mt-0.5 truncate text-[11px] ${e.human ? "text-warn" : "text-ok"}`}>
                  {"→ "}
                  {e.action}
                </div>
              )}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
export const DISPOSITION_BADGES = {
  restock: "bg-ok-soft text-ok",
  refurb: "bg-brand-soft text-brand",
  seller: "bg-warn-soft text-warn",
  dispose: "bg-bad-soft text-bad",
};
export const APT_PREFIX_RE =
  /^(누리마을 아파트|อพาร์ตเมนต์หมู่บ้านนูรี|Nuri Village Apt\.?|Nuri Village Apartments?)\s+/;
export function ReturnStageDots({ r: e }: any) {
  return (
    <div
      className="flex items-center gap-[3px]"
      aria-label={tr(
        `${RETURN_STAGES[e.stage].label} 단계`,
        `Stage: ${RETURN_STAGES[e.stage].label}`,
        `ขั้น: ${RETURN_STAGES[e.stage].label}`,
      )}
    >
      {RETURN_STAGES.map((t, n) => (
        <span
          title={t.label}
          className={`h-1.5 w-4 rounded-full ${n < e.stage ? "bg-brand" : n === e.stage ? (e.stage === 6 ? "bg-ok" : "bg-brand/50") : "bg-line"}`}
          key={t.label}
        />
      ))}
    </div>
  );
}
export function ReturnCard({ r: e }: any) {
  let t = useUi((e) => e.selected?.kind === "story" && e.selected.id === "ret");
  let n = sim.cs.focus === e;
  return (
    <div className="rounded-xl border border-line bg-[#FAFBFE] p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="num text-[13px] font-bold text-ink">
            {e.no}
            {" · "}
            {e.item.name}
          </div>
          <div className="truncate text-[11px] text-muted">
            {e.customer}
            {" · "}
            {TW_STOPS[e.stopId]?.label}
            {" · "}
            {tr(`접수 ${fmtClock(e.time)}`, `Received ${fmtClock(e.time)}`, `รับเมื่อ ${fmtClock(e.time)}`)}
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            let r = useUi.getState();
            if (((sim.cs.focus = e), t && n)) r.select(null);
            else {
              let e = sim.journeyPos("ret");
              r.select(
                {
                  kind: "story",
                  id: "ret",
                },
                e.site,
              );
              r.speed < 4 && r.setSpeed(4);
            }
          }}
          className={`flex h-7 shrink-0 items-center gap-1 rounded-lg px-2 text-[11px] font-semibold ${t && n ? "bg-[#FF6B3D] text-white" : "bg-brand text-white"}`}
        >
          <CrosshairIcon size={12} />
          {t && n
            ? tr("따라가는 중", "Following", "กำลังติดตาม")
            : tr("반품 여정 따라가기", "Follow return journey", "ติดตามเส้นทางการคืน")}
        </button>
      </div>
      <div className="mt-2 rounded-lg bg-white px-2.5 py-1.5 text-[11.5px] text-ink-2">“{e.text}”</div>
      <div className="mt-1.5 flex flex-wrap items-center gap-1.5 text-[11px]">
        {e.status === "pending" ? (
          <span className="flex items-center gap-1 text-muted">
            <LoaderCircleIcon size={11} className="animate-spin" />
            {tr("사유 판독 중", "Reading reason", "กำลังอ่านเหตุผล")}
          </span>
        ) : (
          <>
            <span className="rounded bg-line-2 px-1.5 py-[2px] font-semibold text-ink-2">
              {tr(
                `사유 ${RETURN_REASONS[e.reason]}`,
                `Reason: ${RETURN_REASONS[e.reason]}`,
                `เหตุผล: ${RETURN_REASONS[e.reason]}`,
              )}
            </span>
            <ByBadge by={e.by} conf={e.ai?.reasonConfidence} />
            <span className="rounded bg-line-2 px-1.5 py-[2px] font-semibold text-ink-2">
              {e.unopened ? tr("미개봉", "Unopened", "ยังไม่แกะ") : tr("개봉", "Opened", "แกะแล้ว")}
              {e.ai ? ` ${e.ai.unopened.toFixed(2)}` : ""}
            </span>
            {e.carrierDamage && (
              <span className="rounded bg-bad-soft px-1.5 py-[2px] font-semibold text-bad">
                {tr("운송 중 파손", "Damaged in transit", "เสียหายระหว่างขนส่ง")}
              </span>
            )}
          </>
        )}
      </div>
      <ol className="mt-2.5 space-y-1.5">
        {RETURN_STAGES.map((t, n) => (
          <li className="flex gap-2" key={t.label}>
            <span
              className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full text-[9px] font-bold ${n < e.stage || e.stage === 6 ? "bg-brand text-white" : n === e.stage ? "bg-brand-soft text-brand ring-2 ring-brand/30" : "bg-line-2 text-faint"}`}
            >
              {n + 1}
            </span>
            <div className="min-w-0">
              <div className="flex items-baseline gap-1.5 text-[11.5px]">
                <span className={`font-semibold ${n <= e.stage ? "text-ink" : "text-faint"}`}>{t.label}</span>
                <span className="text-[10.5px] text-muted">
                  {n === 1 && e.van ? e.van : n === 4 && e.truck ? e.truck : t.sub}
                </span>
                {e.times[n] != null && (
                  <span className="num ml-auto text-[10.5px] text-faint">{fmtClock(e.times[n])}</span>
                )}
              </div>
              {n === e.stage && <p className="mt-0.5 text-[10.5px] leading-snug text-muted">{t.desc}</p>}
              {n === 5 && e.disposition && (
                <p className="mt-0.5 text-[11px] font-semibold text-ink-2">
                  {"→ "}
                  {RETURN_DISPOSITIONS[e.disposition]}
                  {" · "}
                  {e.note}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
export function ReturnsTab() {
  useUi((e) => e.tick);
  let [e, t]: any = useState(null);
  let [n, r]: any = useState("");
  let [i, a]: any = useState("A101");
  let o = sim.cs.returns;
  let s = o.find((t) => t.id === e) ?? sim.cs.focus ?? o[0];
  let c = sim.cs.stats;
  let l = o.filter((e) => e.stage < 6).length;
  let u = [...new Set(Object.values(TW_ZONE_PLANS).flat())];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("오늘 반품 접수", "Returns today", "คืนสินค้าวันนี้")}
          value={fmtNum(c.returns)}
          sub={tr("앱 신청 + 고객 문의", "App requests + inquiries", "คำขอในแอป + คำถาม")}
        />
        <StatTile
          label={tr("진행 중", "In progress", "กำลังดำเนินการ")}
          value={fmtNum(l)}
          sub={tr("회수·회송·검수", "Pickup · Backhaul · Inspection", "รับคืน · เที่ยวกลับ · ตรวจ")}
          tone="brand"
        />
        <StatTile
          label={tr("처리 완료", "Completed", "เสร็จสิ้น")}
          value={fmtNum(c.done)}
          sub={tr("환불 승인", "Refund approved", "อนุมัติคืนเงินแล้ว")}
          tone="ok"
        />
        <div className="rounded-xl border border-line bg-white px-3 py-2">
          <div className="text-[11px] text-muted">{tr("처리 방법", "Disposition", "การจัดการ")}</div>
          <div className="mt-1 space-y-0.5">
            {Object.keys(RETURN_DISPOSITIONS).map((e) => (
              <div className="flex items-center justify-between text-[10.5px]" key={e}>
                <span className={`rounded px-1 font-semibold ${DISPOSITION_BADGES[e]}`}>
                  {RETURN_DISPOSITIONS[e]}
                </span>
                <span className="num text-ink-2">{c.byDisp[e]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="flex gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          <form
            className="mb-2 flex gap-1.5"
            onSubmit={(e) => {
              e.preventDefault();
              let a = n.trim();
              if (!a) return;
              let o = sim.cs.openReturn(
                a,
                i,
                {
                  name: tr("블루투스 스피커", "Bluetooth speaker", "ลำโพงบลูทูธ"),
                  cat: "electronics",
                },
                tr("관리자 입력", "Admin input", "ผู้ดูแลป้อน"),
              );
              t(o.id);
              r("");
            }}
          >
            <select
              value={i}
              onChange={(e) => a(e.target.value)}
              aria-label={tr("회수할 동", "Pickup building", "อาคารที่รับคืน")}
              className="h-8 rounded-lg border border-line bg-white px-1.5 text-[11.5px]"
            >
              {u.map((e) => (
                <option value={e} key={e}>
                  {TW_STOPS[e].label.replace(APT_PREFIX_RE, "")}
                </option>
              ))}
            </select>
            <input
              value={n}
              onChange={(e) => r(e.target.value)}
              placeholder={tr(
                "반품 사유 입력 (예: 박스가 젖어서 왔어요)",
                "Return reason (e.g. The box arrived wet)",
                "เหตุผลการคืน (เช่น The box arrived wet)",
              )}
              aria-label={tr("반품 사유", "Return reason", "เหตุผลการคืน")}
              className="h-8 min-w-0 flex-1 rounded-lg border border-line px-2 text-[11.5px] outline-none focus:border-brand"
            />
            <button
              type="submit"
              className="h-8 rounded-lg bg-brand px-2.5 text-[11.5px] font-semibold text-white"
            >
              {tr("반품 신청", "Request return", "ขอคืนสินค้า")}
            </button>
          </form>
          {o.slice(0, 16).map((e) => (
            <button
              type="button"
              onClick={() => t(e.id)}
              className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-1.5 text-left ${s?.id === e.id ? "border-brand bg-brand-soft/40" : "border-line bg-white hover:border-brand/40"}`}
              key={e.id}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[11px]">
                  <span className="num font-semibold text-ink">{e.no}</span>
                  <span className="truncate text-muted">{e.item.name}</span>
                </div>
                <div className="truncate text-[11px] text-ink-2">
                  {e.status === "pending"
                    ? tr("사유 판독 중…", "Reading reason…", "กำลังอ่านเหตุผล…")
                    : `${RETURN_REASONS[e.reason]}${e.unopened ? tr(" · 미개봉", " · Unopened", " · ยังไม่แกะ") : ""}`}
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <ReturnStageDots r={e} />
                <span
                  className={`text-[10.5px] font-semibold ${e.stage === 6 && e.disposition ? DISPOSITION_BADGES[e.disposition].split(" ")[1] : "text-muted"}`}
                >
                  {e.stage === 6 && e.disposition
                    ? RETURN_DISPOSITIONS[e.disposition]
                    : RETURN_STAGES[e.stage].label}
                </span>
              </div>
            </button>
          ))}
        </div>
        <div className="w-[360px] shrink-0">
          {s ? (
            <ReturnCard r={s} />
          ) : (
            <div className="text-[12px] text-muted">
              {tr("반품이 아직 없습니다", "No returns yet", "ยังไม่มีการคืนสินค้า")}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
