import { isEn, plural, tr } from "@/lib/i18n";
import { fmtClock, fmtNum, promiseLabel, siteCode } from "@/lib/labels/status";
import { ACTION_TYPES } from "@/lib/sim/approvals";
import { DELAY_BUCKETS, DRIVER_MSG_TYPES } from "@/lib/sim/driver-messages";
import { DELAY_CAUSES } from "@/lib/sim/promises";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { Badge, StatTile, setApprovalHighlight } from "@/ui/primitives";
export function PromisesTab() {
  useUi((e) => e.tick);
  let e: any = [];
  let t = 0;
  for (let n of sim.vehicles) {
    let r = sim.promises.status(n);
    r &&
      !r.state.startsWith("done") &&
      (t++,
      r.state !== "ontime" &&
        e.push({
          v: n,
          state: r.state,
          eta: r.eta,
          delta: r.delta,
          causes: r.causes,
          incident: r.incident,
        }));
  }
  e.sort((e, t) => (e.state === "late" ? 0 : 1) - (t.state === "late" ? 0 : 1) || t.delta - e.delta);
  let n: any = {};
  for (let t of e) for (let e of t.causes) n[e] = (n[e] ?? 0) + 1;
  let r = Math.max(1, ...Object.values<number>(n));
  let i = sim.promises.stats;
  let a = sim.promises.onTimeRate;
  let o = sim.incidents.filter((e) => e.state === "active");
  let s = e.filter((e) => e.state === "late").length;
  let c = e.length - s;
  let l = Object.entries<number>(n).sort((e, t) => t[1] - e[1])[0]?.[0] ?? null;
  let u = e.length
    ? tr(
        `간선 ${t}대 운행 중 ${c ? `${c}대가 약속 시간대를 넘길 위험` : ""}${c && s ? ", " : ""}${s ? `${s}대가 이미 지연` : ""}입니다. 주된 원인은 ${l ? DELAY_CAUSES[l] : "혼잡"}${o.length ? `, 돌발 상황 ${o.length}건이 적용 중` : ""}입니다.`,
        `${t} linehaul ${plural(t, "truck")} running: ${c ? `${c} at risk of missing the promise window` : ""}${c && s ? ", " : ""}${s ? `${s} already late` : ""}. Main cause: ${l ? DELAY_CAUSES[l] : "Congestion"}${o.length ? `; ${o.length} ${plural(o.length, "incident")} in effect` : ""}.`,
        `สายหลักกำลังวิ่ง ${t} คัน: ${c ? `เสี่ยงไม่ทันช่วงเวลาที่สัญญา ${c} คัน` : ""}${c && s ? ", " : ""}${s ? `ช้าแล้ว ${s} คัน` : ""} สาเหตุหลัก: ${l ? DELAY_CAUSES[l] : "การจราจรแออัด"}${o.length ? ` · มีเหตุฉุกเฉินที่มีผลอยู่ ${o.length} รายการ` : ""}`,
      )
    : tr(
        `간선 ${t}대 운행 중이며 모두 약속 시간대 안에 도착할 예정입니다.${o.length ? ` 돌발 상황 ${o.length}건이 적용 중입니다.` : ""}`,
        `${t} linehaul ${plural(t, "truck")} running, all due within the promise window.${o.length ? ` ${o.length} ${plural(o.length, "incident")} in effect.` : ""}`,
        `สายหลักกำลังวิ่ง ${t} คัน ทุกคันจะถึงในช่วงเวลาที่สัญญา${o.length ? ` มีเหตุฉุกเฉินที่มีผลอยู่ ${o.length} รายการ` : ""}`,
      );
  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-line bg-white px-3.5 py-3 text-[13px] leading-relaxed text-ink">
        {u}
      </div>
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("운행 중 간선", "Linehaul running", "สายหลักที่กำลังวิ่ง")}
          value={t}
          sub={tr("도착 약속이 있는 운행", "Runs with an arrival promise", "เที่ยวที่มีสัญญาเวลาถึง")}
        />
        <StatTile
          label={tr("위험", "At risk", "เสี่ยง")}
          value={c}
          sub={tr("도착 예정 > 약속 끝", "ETA > window end", "เวลาถึง > สิ้นสุดช่วงเวลา")}
          tone={c ? "warn" : undefined}
        />
        <StatTile
          label={tr("지연", "Late", "ช้า")}
          value={s}
          sub={tr(
            "약속 끝이 지났는데 미도착",
            "Past window end, not arrived",
            "เลยสิ้นสุดช่วงเวลาแล้ว ยังไม่ถึง",
          )}
          tone={s ? "bad" : undefined}
        />
        <StatTile
          label={tr("정시 도착률", "On-time arrival", "ถึงตรงเวลา")}
          value={a === null ? "-" : `${a.toFixed(1)}%`}
          sub={tr(
            `화면을 연 뒤 ${fmtNum(i.ontime + i.late)}회 · 지연 ${i.late}`,
            `${fmtNum(i.ontime + i.late)} ${plural(i.ontime + i.late, "run")} since open · ${i.late} late`,
            `${fmtNum(i.ontime + i.late)} เที่ยวตั้งแต่เปิด · ช้า ${i.late}`,
          )}
          tone="ok"
        />
      </div>
      <div className="grid grid-cols-[1fr_1.5fr] gap-3">
        <div>
          <div className="mb-1.5 text-[11.5px] font-semibold text-ink">{tr("원인", "Causes", "สาเหตุ")}</div>
          {Object.keys(n).length ? (
            <div className="space-y-1.5">
              {Object.entries<number>(n)
                .sort((e, t) => t[1] - e[1])
                .map(([e, t]: any) => (
                  <div className="text-[11px]" key={e}>
                    <div className="flex justify-between text-ink-2">
                      <span>{DELAY_CAUSES[e]}</span>
                      <span className="num font-semibold">{tr(`${t}대`, `${t}`, `${t}`)}</span>
                    </div>
                    <div className="mt-0.5 h-1.5 overflow-hidden rounded-full bg-line-2">
                      <div
                        className="h-full rounded-full bg-warn"
                        style={{
                          width: `${(t / r) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div className="text-[11px] text-muted">
              {tr("위험한 운행이 없습니다", "No runs at risk", "ไม่มีเที่ยวที่เสี่ยง")}
            </div>
          )}
          <div className="mb-1 mt-3 text-[11.5px] font-semibold text-ink">
            {tr("기사 메시지", "Driver messages", "ข้อความจากคนขับ")}{" "}
            <span className="font-normal text-muted">
              {tr(
                "· Jev가 사유·운행 불가·지연 판단(⑮)",
                "· Jev reads reason, can’t continue, delay (⑮)",
                "· Jev อ่านเหตุผล วิ่งต่อไม่ได้ ความล่าช้า (⑮)",
              )}
            </span>
          </div>
          <div className="space-y-1">
            {sim.driver.messages.slice(0, 4).map((e) => (
              <div className="rounded-lg bg-white px-2 py-1.5 text-[11px] ring-1 ring-line" key={e.id}>
                <div className="flex items-center gap-1.5">
                  <span className="num text-faint">{fmtClock(e.time)}</span>
                  <span className="font-semibold text-ink">{e.vehicle}</span>
                  {e.answer && (
                    <Badge
                      tone={e.answer.cannotContinue > 0.6 ? "red" : e.answer.delay >= 1.5 ? "amber" : "gray"}
                    >
                      {DRIVER_MSG_TYPES[e.answer.reason] ?? e.answer.reason}
                      {" · "}
                      {DELAY_BUCKETS[Math.max(0, Math.min(3, Math.round(e.answer.delay)))]}
                    </Badge>
                  )}
                  <span className="ml-auto text-faint">
                    {e.by === "jev"
                      ? "Jev"
                      : e.by === "rule"
                        ? tr("규칙", "Rule", "กฎ")
                        : tr("판독 중", "Reading", "กำลังอ่าน")}
                  </span>
                </div>
                <div className="mt-0.5 text-ink-2">"{e.text}"</div>
                <div className="text-muted">
                  {"→ "}
                  {e.decision}
                </div>
              </div>
            ))}
            {!sim.driver.messages.length && (
              <div className="text-[11px] text-muted">
                {tr("아직 메시지가 없습니다", "No messages yet", "ยังไม่มีข้อความ")}
              </div>
            )}
          </div>
          <div className="mb-1 mt-3 text-[11.5px] font-semibold text-ink">
            {tr("자동으로 처리한 일", "Handled automatically", "จัดการอัตโนมัติแล้ว")}
          </div>
          <ul className="space-y-0.5 text-[11px] text-ink-2">
            <li>
              {tr(
                `돌발 상황 자동 적용 ${sim.incidents.filter((e) => e.applied).length}건(속도 제한·경고 표지)`,
                `Incidents auto-applied: ${sim.incidents.filter((e) => e.applied).length} (speed limits, warning signs)`,
                `เหตุฉุกเฉินที่ใช้อัตโนมัติ: ${sim.incidents.filter((e) => e.applied).length} (จำกัดความเร็ว ป้ายเตือน)`,
              )}
            </li>
            <li>
              {tr(
                `의무 휴게 편성 ${sim.restStats.stops}회 · 기사 교대 ${sim.restStats.swaps}회`,
                `Mandatory rest stops: ${sim.restStats.stops} · Driver swaps: ${sim.restStats.swaps}`,
                `แวะพักตามข้อบังคับ: ${sim.restStats.stops} · สลับคนขับ: ${sim.restStats.swaps}`,
              )}
            </li>
            <li>
              {tr(
                `고객 문의 자동 처리 ${sim.cs.stats.auto}건 · 상담원 ${sim.cs.stats.human}건`,
                `Inquiries handled automatically: ${sim.cs.stats.auto} · By agents: ${sim.cs.stats.human}`,
                `คำถามที่จัดการอัตโนมัติ: ${sim.cs.stats.auto} · โดยเจ้าหน้าที่: ${sim.cs.stats.human}`,
              )}
            </li>
            <li>
              {tr(
                `노선별 운행 시간 학습 ${Object.keys(sim.promises.ratio).length}개 노선`,
                `Run times learned for ${Object.keys(sim.promises.ratio).length} ${plural(Object.keys(sim.promises.ratio).length, "route")}`,
                `เรียนรู้เวลาวิ่งแล้ว ${Object.keys(sim.promises.ratio).length} เส้นทาง`,
              )}
            </li>
          </ul>
        </div>
        <div>
          <div className="mb-1.5 text-[11.5px] font-semibold text-ink">
            {tr("위험·지연 차량", "At-risk & late vehicles", "รถที่เสี่ยงและช้า")}
          </div>
          {e.length ? (
            <div className="divide-y divide-line-2 rounded-xl border border-line bg-white">
              {e.slice(0, 10).map((e) => {
                let t = promiseLabel(e.v);
                return (
                  <button
                    type="button"
                    onClick={() =>
                      useUi.getState().select(
                        {
                          kind: "vehicle",
                          id: e.v.id,
                        },
                        e.v.site,
                      )
                    }
                    className="flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-[11.5px] hover:bg-line-2"
                    key={e.v.id}
                  >
                    <span className="w-16 shrink-0 font-semibold text-ink">{e.v.id}</span>
                    <span className="min-w-0 flex-1 truncate text-muted">
                      {siteCode(e.v.site)}
                      {" → "}
                      {e.v.promise.dest}
                      {" · "}
                      {tr(
                        `약속 ${fmtClock(e.v.promise.win[1])}까지 · 예정 ${fmtClock(e.eta)}`,
                        `Due by ${fmtClock(e.v.promise.win[1])} · ETA ${fmtClock(e.eta)}`,
                        `กำหนดภายใน ${fmtClock(e.v.promise.win[1])} · ถึงประมาณ ${fmtClock(e.eta)}`,
                      )}
                      {" · "}
                      {e.causes
                        .map((t) => (t === "incident" && e.incident ? e.incident : DELAY_CAUSES[t]))
                        .join(", ")}
                    </span>
                    {t && <Badge tone={t.tone}>{t.label}</Badge>}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl border border-line bg-white px-3 py-4 text-center text-[11.5px] text-muted">
              {tr(
                "모든 간선이 약속 시간대 안입니다",
                "All linehaul runs are within the promise window",
                "สายหลักทุกเที่ยวอยู่ในช่วงเวลาที่สัญญา",
              )}
            </div>
          )}
          <div className="mb-1.5 mt-3 text-[11.5px] font-semibold text-ink">
            {tr("승인 대기 · 감사 기록", "Pending approvals · Audit log", "รออนุมัติ · บันทึกตรวจสอบ")}
          </div>
          <div className="space-y-1">
            {sim.approvals.pending.map((e) => (
              <button
                type="button"
                onClick={() => setApprovalHighlight(e.id)}
                className="flex w-full items-center gap-2 rounded-lg bg-warn-soft px-2.5 py-1.5 text-left text-[11.5px] hover:brightness-95"
                key={e.id}
              >
                <Badge tone="amber">{ACTION_TYPES[e.kind]}</Badge>
                <span className="min-w-0 flex-1 truncate font-semibold text-ink">{e.title}</span>
                <span className="text-warn">{tr("검토", "Review", "ตรวจ")}</span>
              </button>
            ))}
            {sim.approvals.audit.slice(0, 6).map((e, t) => (
              <div className="flex gap-2 text-[10.5px]" key={`${e.t}-${t}`}>
                <span className="num w-9 shrink-0 text-faint">{fmtClock(e.t)}</span>
                <span className={`${isEn ? "w-12" : "w-10"} shrink-0 font-semibold text-ink-2`}>
                  {e.action}
                </span>
                <span className="min-w-0 flex-1 truncate text-muted">
                  {e.who}
                  {" · "}
                  {e.text}
                </span>
              </div>
            ))}
            {!sim.approvals.pending.length && !sim.approvals.audit.length && (
              <div className="text-[11px] text-muted">
                {tr("아직 제안이 없습니다", "No proposals yet", "ยังไม่มีข้อเสนอ")}
              </div>
            )}
          </div>
          <p className="mt-2 text-[10.5px] leading-snug text-faint">
            {tr(
              "약속 시간대는 간선이 출발할 때 노선별 실측 운행 시간(지수 이동 평균)으로 정한 계획 도착의 앞 25%·뒤 60%입니다. 달리는 동안 남은 경로·돌발 속도·휴게·정문을 다시 더해 도착 예정을 냅니다(`src/sim/promise.ts`).",
              "The promise window spans 25% before to 60% after the planned arrival, set at departure from the measured run time per route (exponential moving average). While driving, the remaining route, incident speeds, rest stops and gates are added back to get the ETA (`src/sim/promise.ts`).",
              "ช่วงเวลาที่สัญญาครอบคลุมตั้งแต่ 25% ก่อนถึง 60% หลังเวลาถึงตามแผน กำหนดตอนออกรถจากเวลาวิ่งที่วัดได้รายเส้นทาง (ค่าเฉลี่ยเคลื่อนที่แบบเอ็กซ์โพเนนเชียล) ระหว่างวิ่ง เส้นทางที่เหลือ ความเร็วช่วงเกิดเหตุ จุดพัก และประตูจะถูกบวกกลับเพื่อคำนวณเวลาถึง (`src/sim/promise.ts`)",
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
