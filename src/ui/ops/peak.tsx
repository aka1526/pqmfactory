import { LoaderCircleIcon, SparklesIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { pick, tr } from "@/lib/i18n";
import { readNotice } from "@/lib/jev/client";
import { fmtNum } from "@/lib/labels/status";
import { PEAK_EVENTS, PEAK_LEVERS, evalPeakPlan, peakDemand } from "@/lib/scenario/peak-plan";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { StatTile } from "@/ui/primitives";
export const PEAK_BRIEF = pick(
  [
    "다음 주 추석 연휴를 앞두고 선물세트 주문이 평소의 두 배 가까이 몰릴 예정입니다. 특히 한우·과일 같은 냉장 선물이 많습니다.",
    "광군제 주간에 중국발 해외 직구 물량이 크게 늘어 부산신항 수입 컨테이너가 평소보다 많이 들어옵니다.",
    "이번 주말 태풍 북상으로 중부지방에 강한 비바람이 예상됩니다. 물량은 평소와 비슷합니다.",
  ],
  [
    "Ahead of the Chuseok holiday next week, gift set orders are expected to reach nearly twice the usual volume. Many are chilled gifts such as Hanwoo beef and fruit.",
    "During Singles' Day week, direct-purchase volume from China rises sharply, and more import containers than usual arrive at Busan New Port.",
    "A typhoon moving north this weekend is expected to bring strong wind and rain to the central region. Volume will be about the same as usual.",
  ],
);
export const PEAK_NODE_KEYS = new Set(["ic", "lh1", "hub", "lh2", "sub", "lm"]);
export const fmtPct = (e) => `${Math.round(e * 100)}%`;
export function PeakTab() {
  useUi((e) => e.tick);
  let [e, t]: any = useState("chuseok");
  let [n, r]: any = useState(null);
  let [i, a]: any = useState([]);
  let [o, s]: any = useState("");
  let [c, l]: any = useState(false);
  let u = n ?? PEAK_EVENTS.find((t) => t.key === e);
  let d = useMemo(() => evalPeakPlan(u.load, u.cap, i), [u, i]);
  let f = (sim.elapsed * 12) / 3600;
  let p = {
    delivered: (sim.stats.delivered - sim.stats.deliveredBase) / Math.max(0.1, f),
    hub: sim.hub.rate,
  };
  let m = async () => {
    let e = o.trim();
    if (!e || c) return;
    l(true);
    let t = await readNotice(e);
    l(false);
    let n = peakDemand(t.answer);
    r({
      ...n,
      by: t.by,
      a: t.answer,
      ms: t.ms,
    });
    a([]);
  };
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-1.5">
        {PEAK_EVENTS.map((i) => (
          <button
            type="button"
            onClick={() => {
              t(i.key);
              r(null);
              a([]);
            }}
            title={i.desc}
            className={`h-8 rounded-full px-3 text-[12px] font-semibold ${!n && e === i.key ? "bg-ink text-white" : "bg-line-2 text-ink-2 hover:bg-brand-soft"}`}
            key={i.key}
          >
            {i.label}
          </button>
        ))}
        {n && (
          <span className="h-8 rounded-full bg-brand px-3 text-[12px] font-semibold leading-8 text-white">
            {tr("공지 기반", "From notice", "จากประกาศ")}
            {" · "}
            {n.label}
          </span>
        )}
      </div>
      <div className="rounded-xl border border-line bg-[#FAFBFE] p-2.5">
        <div className="flex gap-1.5">
          <textarea
            value={o}
            onChange={(e) => s(e.target.value)}
            rows={2}
            placeholder={tr(
              "운영 공지를 붙여 넣으면 시나리오를 만듭니다",
              "Paste an operations notice to build a scenario",
              "วางประกาศการปฏิบัติงานเพื่อสร้างสถานการณ์",
            )}
            aria-label={tr("물량 공지", "Volume notice", "ประกาศปริมาณงาน")}
            className="min-w-0 flex-1 resize-none rounded-lg border border-line bg-white px-2.5 py-1.5 text-[12px] outline-none focus:border-brand"
          />
          <button
            type="button"
            onClick={() => void m()}
            disabled={!o.trim() || c}
            className="flex w-[118px] shrink-0 items-center justify-center gap-1 rounded-lg bg-brand text-[12px] font-semibold text-white disabled:opacity-50"
          >
            {c ? <LoaderCircleIcon size={13} className="animate-spin" /> : <SparklesIcon size={13} />}
            {tr("시나리오 만들기", "Build scenario", "สร้างสถานการณ์")}
          </button>
        </div>
        <div className="mt-1.5 flex flex-wrap gap-1">
          {PEAK_BRIEF.map((e) => (
            <button
              type="button"
              onClick={() => s(e)}
              className="max-w-[300px] truncate rounded-md bg-white px-1.5 py-[3px] text-left text-[10.5px] text-muted ring-1 ring-line hover:text-brand"
              key={e}
            >
              {e}
            </button>
          ))}
        </div>
        {n && (
          <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[11px]">
            <span
              className={`flex items-center gap-1 rounded px-1.5 py-[2px] font-semibold ${n.by === "jev" ? "bg-brand-soft text-brand" : "bg-line-2 text-muted"}`}
            >
              <SparklesIcon size={10} />
              {n.by === "jev" ? `Jev ${Math.round(n.ms)}ms` : tr("규칙", "Rule", "กฎ")}
            </span>
            {n.summary.map((e) => (
              <span
                className="rounded bg-white px-1.5 py-[2px] font-semibold text-ink-2 ring-1 ring-line"
                key={e}
              >
                {e}
              </span>
            ))}
            {n.by === "jev" && (
              <span className="num text-faint">
                {tr(
                  `행사 ${n.a.eventConfidence.toFixed(2)} · 규모 ${n.a.scale.toFixed(2)}/3 · 냉장 ${n.a.cold.toFixed(2)} · 수입 ${n.a.imports.toFixed(2)} · 날씨 ${n.a.weather.toFixed(2)}`,
                  `Event ${n.a.eventConfidence.toFixed(2)} · scale ${n.a.scale.toFixed(2)}/3 · cold ${n.a.cold.toFixed(2)} · imports ${n.a.imports.toFixed(2)} · weather ${n.a.weather.toFixed(2)}`,
                  `อีเวนต์ ${n.a.eventConfidence.toFixed(2)} · ขนาด ${n.a.scale.toFixed(2)}/3 · ของเย็น ${n.a.cold.toFixed(2)} · นำเข้า ${n.a.imports.toFixed(2)} · สภาพอากาศ ${n.a.weather.toFixed(2)}`,
                )}
              </span>
            )}
          </div>
        )}
      </div>
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("병목 단계", "Bottleneck", "คอขวด")}
          value={d.worst.stage.label.replace(/^간선 /, "간선 ")}
          sub={`${tr("가동률", "Utilization", "อัตราการใช้งาน")} ${fmtPct(d.worst.util)}${i.length ? ` → ${fmtPct(d.worstAfter.utilAfter)}` : ""}`}
          tone={d.worst.util > 1 ? "bad" : "ok"}
        />
        <StatTile
          label={tr("당일 처리율(택배)", "Same-day rate (parcels)", "อัตราส่งในวันเดียว (พัสดุ)")}
          value={`${fmtPct(d.sameDay)}${i.length ? ` → ${fmtPct(d.sameDayAfter)}` : ""}`}
          sub={tr("가장 좁은 단계가 정함", "Set by the narrowest stage", "กำหนดโดยขั้นที่แคบที่สุด")}
          tone={d.sameDayAfter < 0.95 ? "warn" : "ok"}
        />
        <StatTile
          label={tr("하루 밀리는 물량(택배)", "Daily backlog (parcels)", "งานค้างรายวัน (พัสดุ)")}
          value={fmtNum(
            d.rows
              .filter((e) => PEAK_NODE_KEYS.has(e.stage.id))
              .reduce((e, t) => e + (i.length ? t.backlogAfter : t.backlog), 0),
          )}
          sub={tr("상자 · 운영 10시간 기준", "Boxes · 10-hour operating day", "กล่อง · วันทำงาน 10 ชั่วโมง")}
        />
        <StatTile
          label={tr("시뮬레이션 실측", "Measured in sim", "วัดในการจำลอง")}
          value={tr(`${fmtNum(p.delivered)}/시`, `${fmtNum(p.delivered)}/h`, `${fmtNum(p.delivered)}/ชม.`)}
          sub={tr(
            `누리마을 배송 · 허브 분류 ${fmtNum(p.hub)}/시`,
            `Nuri Village deliveries · hub sort ${fmtNum(p.hub)}/h`,
            `จัดส่งหมู่บ้านนูรี · คัดแยกที่ฮับ ${fmtNum(p.hub)}/ชม.`,
          )}
        />
      </div>
      <div className="flex flex-wrap gap-1.5">
        {PEAK_LEVERS.map((e) => {
          let t = i.includes(e.key);
          let n = d.recommend.includes(e.key);
          return (
            <button
              type="button"
              onClick={() => a(t ? i.filter((t) => t !== e.key) : [...i, e.key])}
              title={e.desc}
              className={`rounded-lg border px-2.5 py-1.5 text-left text-[11.5px] ${t ? "border-ok bg-ok-soft text-ok" : n ? "border-warn bg-warn-soft/50 text-ink-2" : "border-line bg-white text-muted"}`}
              key={e.key}
            >
              <div className="font-semibold">
                {t ? "✓ " : n ? tr("추천 · ", "Suggested · ", "แนะนำ · ") : ""}
                {e.label}
              </div>
              <div className="text-[10px] opacity-80">{e.desc}</div>
            </button>
          );
        })}
      </div>
      <table className="w-full text-[11.5px]">
        <thead>
          <tr className="border-b border-line text-left text-[10.5px] text-muted">
            <th className="py-1.5 font-semibold">{tr("단계", "Stage", "ขั้นตอน")}</th>
            <th className="text-right font-semibold">{tr("물량/시", "Load/h", "โหลด/ชม.")}</th>
            <th className="text-right font-semibold">{tr("능력/시", "Capacity/h", "กำลังการผลิต/ชม.")}</th>
            <th className="w-[30%] pl-3 font-semibold">
              {tr("가동률", "Utilization", "อัตราการใช้งาน")}
              {i.length ? tr("(대응 후)", " (after)", " (หลัง)") : ""}
            </th>
            <th className="text-right font-semibold">
              {tr("밀린 물량 · 해소", "Backlog · clears in", "งานค้าง · หมดใน")}
            </th>
            <th className="text-right font-semibold">{tr("부족분", "Shortfall", "ส่วนที่ขาด")}</th>
          </tr>
        </thead>
        <tbody>
          {d.rows.map((e) => {
            let t = i.length ? e.utilAfter : e.util;
            let n = i.length ? e.backlogAfter : e.backlog;
            let r = i.length ? e.clearHAfter : e.clearH;
            return (
              <tr className="border-b border-line-2" key={e.stage.id}>
                <td className="py-1.5 font-semibold text-ink">
                  {e.stage.label}
                  <div className="text-[10px] font-normal text-faint">{e.stage.unit}</div>
                </td>
                <td className="num text-right text-ink-2">{fmtNum(e.load)}</td>
                <td className="num text-right text-ink-2">{fmtNum(i.length ? e.capAfter : e.cap)}</td>
                <td className="pl-3">
                  <div className="relative h-2 overflow-hidden rounded-full bg-line-2">
                    <div
                      className={`h-full rounded-full ${t > 1 ? "bg-bad" : t > 0.85 ? "bg-warn" : "bg-ok"}`}
                      style={{
                        width: `${Math.min(100, t * 100)}%`,
                      }}
                    />
                  </div>
                  <div className={`num mt-0.5 text-[10px] ${t > 1 ? "font-bold text-bad" : "text-muted"}`}>
                    {fmtPct(t)}
                    {i.length && e.util !== e.utilAfter
                      ? tr(
                          ` (대응 전 ${fmtPct(e.util)})`,
                          ` (before ${fmtPct(e.util)})`,
                          ` (ก่อน ${fmtPct(e.util)})`,
                        )
                      : ""}
                  </div>
                </td>
                <td className="num text-right text-ink-2">
                  {n
                    ? `${fmtNum(n)} · ${r > 48 ? tr("48시간+", "48 h+", "48 ชม.+") : tr(`${r.toFixed(1)}시간`, `${r.toFixed(1)} h`, `${r.toFixed(1)} ชม.`)}`
                    : "-"}
                </td>
                <td className="num text-right text-ink-2">
                  {e.need && !i.length ? `${e.stage.perLabel} +${e.need}` : "-"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-[10.5px] leading-snug text-faint">
        {tr(
          "기준 물량·처리 능력은 평일 하루(운영 10시간)를 가정한 설명용 값이고, 시나리오 배수와 대응 효과도 가정입니다. 밀린 물량 해소 시간은 다음 날 평상 물량을 처리하고 남는 능력으로 계산합니다. 실제 계획에는 거점별 실측 처리량과 인력·차량 계약 조건이 필요합니다.",
          "Base volume and capacity are illustrative values for one weekday (10 operating hours); scenario multipliers and response effects are assumptions too. Backlog clearing time uses the capacity left after the next day's normal volume. Real planning needs measured throughput per site and staff and vehicle contract terms.",
          "ปริมาณฐานและกำลังการผลิตเป็นค่าตัวอย่างของวันธรรมดาหนึ่งวัน (ทำงาน 10 ชั่วโมง) ตัวคูณของสถานการณ์และผลของมาตรการรับมือก็เป็นสมมติฐานเช่นกัน เวลาที่งานค้างหมดคิดจากกำลังการผลิตที่เหลือหลังปริมาณปกติของวันถัดไป การวางแผนจริงต้องใช้ปริมาณงานที่วัดได้รายไซต์ และเงื่อนไขสัญญาของพนักงานและรถ",
        )}
      </p>
    </div>
  );
}
