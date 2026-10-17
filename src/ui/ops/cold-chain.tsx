import { LoaderCircleIcon, MoonIcon, SnowflakeIcon, SunIcon, ThermometerIcon } from "lucide-react";
import { useState } from "react";
import { plural, tr } from "@/lib/i18n";
import { fmtClock, fmtNum, vehicleStatus } from "@/lib/labels/status";
import { COLD_ACTIONS, COLD_MODES } from "@/lib/sim/cold-chain";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { fmtHoursMin } from "@/ui/ops/fleet";
import { ByBadge, StatTile } from "@/ui/primitives";
export function TempChart({ s: e }: any) {
  let t = COLD_MODES[e.mode];
  let n = t.set - 4;
  let r = Math.max(t.critical + 4, ...e.history, e.temp);
  let i = (e) => 74 - ((e - n) / (r - n)) * 74;
  let a = e.history.map((e, t) => `${(t / 95) * 300},${i(e).toFixed(1)}`).join(" ");
  return (
    <svg
      viewBox="0 0 300 74"
      className="h-[74px] w-full"
      role="img"
      aria-label={tr(`${e.id} 온도 그래프`, `${e.id} temperature chart`, `กราฟอุณหภูมิ ${e.id}`)}
    >
      <rect x={0} y={0} width={300} height={i(t.critical)} fill="#FDE7E7" />
      <rect x={0} y={i(t.critical)} width={300} height={i(t.warn) - i(t.critical)} fill="#FEF2DC" />
      <line
        x1={0}
        x2={300}
        y1={i(t.set)}
        y2={i(t.set)}
        stroke="#2F55E6"
        strokeDasharray="3 3"
        strokeWidth={1}
        opacity={0.5}
      />
      <polyline
        points={a}
        fill="none"
        stroke={e.alarm === "critical" ? "#DC2626" : e.alarm === "warn" ? "#D97706" : "#0E8C82"}
        strokeWidth={2}
        strokeLinejoin="round"
      />
      <text x={298} y={i(t.critical) - 2} textAnchor="end" fontSize={9} fill="#DC2626">
        {tr(`한계 ${t.critical}°C`, `Limit ${t.critical}°C`, `ขีดจำกัด ${t.critical}°C`)}
      </text>
      <text x={298} y={i(t.set) - 2} textAnchor="end" fontSize={9} fill="#2F55E6">
        {tr(`설정 ${t.set}°C`, `Set ${t.set}°C`, `ตั้งไว้ ${t.set}°C`)}
      </text>
    </svg>
  );
}
export function ReeferCard({ s: e }: any) {
  let t = sim.vehicle(e.id);
  let [n, r]: any = useState("");
  if (!t) return null;
  let i = COLD_MODES[e.mode];
  let a = vehicleStatus(t);
  let o = e.alarm === "critical" ? "text-bad" : e.alarm === "warn" ? "text-warn" : "text-[#0E8C82]";
  return (
    <div className="min-w-0 rounded-xl border border-line bg-white p-3">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          className="min-w-0 text-left"
          onClick={() =>
            useUi.getState().select({
              kind: "vehicle",
              id: t.id,
            })
          }
        >
          <div className="flex items-center gap-1.5 text-[12.5px] font-bold text-ink">
            <SnowflakeIcon size={13} className="text-[#13A39A]" />
            {t.id}
            {" · "}
            {i.label}
          </div>
          <div className="truncate text-[11px] text-muted">
            {t.visible ? a.label : tr("서울 새벽배송 거점", "Seoul dawn delivery depot", "ฐานส่งเช้ามืดโซล")}
            {" · "}
            {t.driver}
          </div>
        </button>
        <div className="text-right">
          <div className={`num text-[22px] font-extrabold leading-none tracking-[-0.03em] ${o}`}>
            {e.temp.toFixed(1)}°C
          </div>
          <div className="mt-0.5 text-[10.5px] text-muted">
            {tr(
              `설정 ${i.set}°C · 한계 ${i.critical}°C`,
              `Set ${i.set}°C · limit ${i.critical}°C`,
              `ตั้งไว้ ${i.set}°C · ขีดจำกัด ${i.critical}°C`,
            )}
          </div>
        </div>
      </div>
      <TempChart s={e} />
      <div className="flex flex-wrap items-center gap-1.5 text-[10.5px]">
        <span
          className={`rounded px-1.5 py-[2px] font-semibold ${e.alarm === "critical" ? "bg-bad-soft text-bad" : e.alarm === "warn" ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"}`}
        >
          {e.alarm === "critical"
            ? tr("한계 초과", "Over limit", "เกินขีดจำกัด")
            : e.alarm === "warn"
              ? tr("경고", "Warning", "เตือน")
              : tr("정상", "Normal", "ปกติ")}
        </span>
        {e.fault !== "none" && (
          <span className="rounded bg-line-2 px-1.5 py-[2px] font-semibold text-ink-2">
            {tr("실제 상태: ", "Actual: ", "ค่าจริง: ")}
            {e.fault === "compressor"
              ? tr("냉동기 고장", "Cooling unit failure", "เครื่องทำความเย็นขัดข้อง")
              : tr("문 틈", "Door gap", "ประตูแง้ม")}
          </span>
        )}
        {e.action !== "none" && (
          <span className="rounded bg-brand-soft px-1.5 py-[2px] font-semibold text-brand">
            {tr("조치: ", "Action: ", "การดำเนินการ: ")}
            {COLD_ACTIONS[e.action]}
          </span>
        )}
      </div>
      <div className="mt-2 flex gap-1.5">
        <button
          type="button"
          disabled={!t.visible || e.fault !== "none"}
          onClick={() => sim.cold.fail(t.id, "compressor")}
          className="h-7 rounded-lg border border-line px-2 text-[11px] font-semibold text-ink-2 hover:border-bad hover:text-bad disabled:opacity-40"
        >
          {tr("냉동기 고장 가정", "Simulate unit failure", "จำลองเครื่องขัดข้อง")}
        </button>
        <button
          type="button"
          disabled={!t.visible || e.fault !== "none"}
          onClick={() => sim.cold.fail(t.id, "door")}
          className="h-7 rounded-lg border border-line px-2 text-[11px] font-semibold text-ink-2 hover:border-warn hover:text-warn disabled:opacity-40"
        >
          {tr("문 틈 가정", "Simulate door gap", "จำลองประตูแง้ม")}
        </button>
      </div>
      <form
        className="mt-1.5 flex gap-1.5"
        onSubmit={(e) => {
          e.preventDefault();
          n.trim() && (sim.cold.report(t.id, n.trim()), r(""));
        }}
      >
        <input
          value={n}
          onChange={(e) => r(e.target.value)}
          placeholder={tr(
            "기사 메시지 (예: 찬바람이 안 나와요)",
            "Driver message (e.g. No cold air coming out)",
            "ข้อความจากคนขับ (เช่น No cold air coming out)",
          )}
          aria-label={tr(`${t.id} 기사 메시지`, `${t.id} driver message`, `ข้อความจากคนขับ ${t.id}`)}
          className="h-7 min-w-0 flex-1 rounded-lg border border-line px-2 text-[11px] outline-none focus:border-brand"
        />
        <button type="submit" className="h-7 rounded-lg bg-brand px-2 text-[11px] font-semibold text-white">
          {tr("전송", "Send", "ส่ง")}
        </button>
      </form>
    </div>
  );
}
export function ColdChainTab() {
  useUi((e) => e.tick);
  let e = sim.cold.dawn();
  let t = sim.cold.stats;
  let n = [...sim.cold.reefers.values()];
  return (
    <div className="space-y-3">
      <div
        className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 ${e.ordering ? "bg-[#EEF0FF]" : "bg-[#1F2A44] text-white"}`}
      >
        <span
          className={`grid h-9 w-9 place-items-center rounded-full ${e.ordering ? "bg-white text-[#5B5BD6]" : "bg-white/10 text-[#FFD27A]"}`}
        >
          {e.ordering ? <SunIcon size={17} /> : <MoonIcon size={17} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className={`text-[13px] font-bold ${e.ordering ? "text-ink" : "text-white"}`}>
            {e.ordering
              ? tr(
                  `새벽배송 주문 받는 중 · 23:00 마감까지 ${fmtHoursMin(e.toCutoff)}`,
                  `Taking dawn delivery orders · ${fmtHoursMin(e.toCutoff)} to 23:00 cutoff`,
                  `กำลังรับออเดอร์ส่งเช้ามืด · อีก ${fmtHoursMin(e.toCutoff)} ถึงเวลาปิดรับ 23:00`,
                )
              : tr(
                  `새벽배송 진행 중 · 07:00 도착 약속까지 ${fmtHoursMin(e.toPromise)}`,
                  `Dawn delivery underway · ${fmtHoursMin(e.toPromise)} to 07:00 arrival promise`,
                  `กำลังส่งเช้ามืด · อีก ${fmtHoursMin(e.toPromise)} ถึงสัญญาเวลาถึง 07:00`,
                )}
          </div>
          <div className={`text-[11px] ${e.ordering ? "text-muted" : "text-white/70"}`}>
            {tr(
              `지금 ${fmtClock(sim.clock)} · 23시까지 받은 주문은 이천 콜드체인에서 피킹해 냉동탑차로 서울 새벽배송 거점에 보내고, 다음 날 7시 전에 문 앞에 둡니다.`,
              `Now ${fmtClock(sim.clock)} · Orders placed by 23:00 are picked at the Icheon cold chain, sent by reefer truck to the Seoul dawn delivery depot and left at the door before 07:00 the next day.`,
              `ตอนนี้ ${fmtClock(sim.clock)} · ออเดอร์ที่สั่งก่อน 23:00 จะถูกหยิบที่โคลด์เชนอีชอน ส่งด้วยรถห้องเย็นไปฐานส่งเช้ามืดโซล และวางไว้ที่หน้าประตูก่อน 07:00 ของวันถัดไป`,
            )}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("오늘 새벽배송 주문", "Dawn orders today", "ออเดอร์เช้ามืดวันนี้")}
          value={fmtNum(t.dawnOrders)}
          sub={tr(
            `냉동탑차 ${t.dawnTrips}회 운행`,
            `${t.dawnTrips} reefer ${plural(t.dawnTrips, "trip")}`,
            `รถห้องเย็น ${t.dawnTrips} เที่ยว`,
          )}
        />
        <StatTile
          label={tr("적정 온도로 도착", "Arrived in range", "ถึงในช่วงอุณหภูมิ")}
          value={`${Math.round(e.okRate * 100)}%`}
          sub={tr("최근 10회 운행", "Last 10 trips", "10 เที่ยวล่าสุด")}
          tone={e.okRate < 0.9 ? "warn" : "ok"}
        />
        <StatTile
          label={tr("재냉각 지시", "Re-cool orders", "คำสั่งทำความเย็นใหม่")}
          value={tr(`${t.recool}회`, `${t.recool}`, `${t.recool}`)}
          sub={tr(
            `한계 전 메시지로 ${t.early} · 센서 경보 뒤 ${t.late} · 초과 ${t.excursions}`,
            `Early via message ${t.early} · after alarm ${t.late} · over limit ${t.excursions}`,
            `เร็วจากข้อความ ${t.early} · หลังสัญญาณเตือน ${t.late} · เกินขีดจำกัด ${t.excursions}`,
          )}
          tone={t.late ? "warn" : "ok"}
        />
        <StatTile
          label={tr("바깥 기온", "Outside temp", "อุณหภูมิภายนอก")}
          value={`${sim.cold.ambient}°C`}
          sub={tr("화면 계절·날씨 기준", "From on-screen season & weather", "จากฤดูและสภาพอากาศบนจอ")}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {n.map((e) => (
          <ReeferCard s={e} key={e.id} />
        ))}
      </div>
      <div>
        <div className="mb-1 flex items-center gap-1.5 text-[11.5px] font-semibold text-ink">
          <ThermometerIcon size={12} />
          {tr(
            "기사·센서 메시지와 조치",
            "Driver & sensor messages and actions",
            "ข้อความจากคนขับและเซนเซอร์ และการดำเนินการ",
          )}
        </div>
        <div className="space-y-1">
          {sim.cold.messages.slice(0, 10).map((e) => (
            <div className="rounded-lg border border-line bg-white px-2.5 py-1.5" key={e.id}>
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="num text-faint">{fmtClock(e.time)}</span>
                <span className="font-semibold text-ink-2">{e.vehicle}</span>
                <span
                  className={`rounded px-1 text-[9.5px] font-bold ${e.source === "sensor" ? "bg-bad-soft text-bad" : "bg-line-2 text-muted"}`}
                >
                  {e.source === "sensor" ? tr("센서", "Sensor", "เซนเซอร์") : tr("기사", "Driver", "คนขับ")}
                </span>
                <span className="num text-muted">{e.temp.toFixed(1)}°C</span>
                <span className="ml-auto flex items-center gap-1">
                  {e.status === "pending" ? (
                    <span className="flex items-center gap-1 text-muted">
                      <LoaderCircleIcon size={10} className="animate-spin" />
                      {tr("판독 중", "Reading…", "กำลังอ่าน…")}
                    </span>
                  ) : (
                    <ByBadge by={e.by} />
                  )}
                </span>
              </div>
              <div className="mt-0.5 text-[12px] text-ink">“{e.text}”</div>
              {e.status !== "pending" && (
                <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px]">
                  <span
                    className={`font-semibold ${e.action === "recool" ? "text-bad" : e.action === "door" ? "text-warn" : e.action === "watch" ? "text-brand" : "text-ok"}`}
                  >
                    {"→ "}
                    {COLD_ACTIONS[e.action]}
                  </span>
                  <span className="text-muted">{e.note}</span>
                  {e.ai && (
                    <span className="num text-faint">
                      {tr(
                        `냉동기 고장 ${e.ai.coolingFailure.toFixed(2)} · 문 ${e.ai.doorIssue.toFixed(2)} · 회복 중 ${e.ai.recovering.toFixed(2)} · 변질 위험 ${e.ai.risk.toFixed(1)}/3`,
                        `Unit failure ${e.ai.coolingFailure.toFixed(2)} · door ${e.ai.doorIssue.toFixed(2)} · recovering ${e.ai.recovering.toFixed(2)} · spoilage risk ${e.ai.risk.toFixed(1)}/3`,
                        `เครื่องขัดข้อง ${e.ai.coolingFailure.toFixed(2)} · ประตู ${e.ai.doorIssue.toFixed(2)} · กำลังฟื้นตัว ${e.ai.recovering.toFixed(2)} · เสี่ยงเน่าเสีย ${e.ai.risk.toFixed(1)}/3`,
                      )}
                    </span>
                  )}
                </div>
              )}
            </div>
          ))}
          {!sim.cold.messages.length && (
            <div className="py-4 text-center text-[12px] text-muted">
              {tr("아직 메시지가 없습니다", "No messages yet", "ยังไม่มีข้อความ")}
            </div>
          )}
        </div>
      </div>
      <table className="w-full text-[11px]">
        <thead>
          <tr className="border-b border-line text-left text-[10.5px] text-muted">
            <th className="py-1 font-semibold">{tr("운행", "Trip", "เที่ยว")}</th>
            <th className="font-semibold">{tr("출발", "Departed", "ออกเดินทาง")}</th>
            <th className="font-semibold">{tr("서울 거점 도착", "Seoul depot arrival", "ถึงฐานโซล")}</th>
            <th className="text-right font-semibold">{tr("주문", "Orders", "ออเดอร์")}</th>
            <th className="text-right font-semibold">{tr("최고 온도", "Max temp", "อุณหภูมิสูงสุด")}</th>
          </tr>
        </thead>
        <tbody>
          {[...sim.cold.trips]
            .reverse()
            .slice(0, 6)
            .map((e, t) => (
              <tr className="border-b border-line-2" key={`${e.vehicle}-${e.depart}-${t}`}>
                <td className="py-1 font-semibold text-ink-2">
                  {e.vehicle}
                  {" · "}
                  {COLD_MODES[e.mode].label}
                </td>
                <td className="num text-muted">{fmtClock(e.depart)}</td>
                <td className="num text-muted">
                  {e.arrive == null
                    ? tr("이동 중", "En route", "ระหว่างทาง")
                    : tr(
                        `${fmtClock(e.arrive)} (${Math.round((e.arrive - e.depart) / 60)}분)`,
                        `${fmtClock(e.arrive)} (${Math.round((e.arrive - e.depart) / 60)} min)`,
                        `${fmtClock(e.arrive)} (${Math.round((e.arrive - e.depart) / 60)} นาที)`,
                      )}
                </td>
                <td className="num text-right text-ink-2">{tr(`${fmtNum(e.orders)}건`, fmtNum(e.orders))}</td>
                <td className={`num text-right font-semibold ${e.excursion ? "text-bad" : "text-ink-2"}`}>
                  {e.maxTemp.toFixed(1)}°C
                </td>
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
