import { SITES } from "@/lib/data/sites";
import { tr } from "@/lib/i18n";
import { fmtClock } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
export const DOCK_SLOT = 3600;
export const DOCK_TONES = {
  unloading: "bg-ok",
  loading: "bg-brand",
  waiting: "bg-warn",
  docking: "bg-faint",
  other: "bg-faint",
};
export const DOCK_LABELS = {
  unloading: tr("하차", "Unloading", "กำลังขนลง"),
  loading: tr("상차", "Loading", "ขนขึ้น"),
  waiting: tr("대기", "Waiting", "กำลังรอ"),
  docking: tr("접안", "Docking", "กำลังเทียบด็อก"),
  other: tr("기타", "Other", "อื่น ๆ"),
};
export function DockSchedule() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.site);
  let t = useUi((e) => e.view) === "network" ? "GJ" : e;
  let { rows: n, planned: r }: any = sim.schedule.of(t);
  let i = sim.clock;
  let a = i - DOCK_SLOT;
  let o = 5400;
  let s = (e) => `${(Math.max(0, Math.min(o, e - a)) / o) * 100}%`;
  let c = (e, t) => `${(Math.max(0, Math.min(a + o, t) - Math.max(a, e)) / o) * 100}%`;
  let l = [-60, -45, -30, -15, 0, 15, 30];
  let u = (e) =>
    useUi.getState().select(
      {
        kind: "vehicle",
        id: e,
      },
      t,
    );
  return n.length ? (
    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between text-[12px]">
        <span className="font-semibold text-ink">
          {tr(`${SITES[t].name} 도크 일정`, `${SITES[t].name} dock schedule`, `ตารางด็อก ${SITES[t].name}`)}
        </span>
        <span className="flex gap-2 text-[10.5px] text-muted">
          {["unloading", "loading", "waiting"].map((e) => (
            <span className="flex items-center gap-1" key={e}>
              <span className={`h-2 w-3 rounded-sm ${DOCK_TONES[e]}`} />
              {DOCK_LABELS[e]}
            </span>
          ))}
          <span className="flex items-center gap-1">
            <span className="h-2 w-3 rounded-sm border border-dashed border-brand bg-brand-soft" />
            {tr("예정 도착", "Expected arrival", "คาดว่าจะถึง")}
          </span>
        </span>
      </div>
      <div className="relative mt-2">
        <div className="ml-14 flex justify-between text-[9.5px] text-faint">
          {l.map((e) => (
            <span key={e}>{e === 0 ? tr("지금", "Now", "ตอนนี้") : fmtClock(i + e * 60)}</span>
          ))}
        </div>
        <div className="mt-1 space-y-1">
          {n.map((e) => (
            <div className="flex items-center gap-2" key={e.key}>
              <span className="w-12 shrink-0 truncate text-right text-[10.5px] font-semibold text-ink-2">
                {e.label}
              </span>
              <div className="relative h-4 flex-1 overflow-hidden rounded bg-line-2">
                {e.slots.map((e, t) => (
                  <button
                    type="button"
                    title={`${e.vehicle} · ${DOCK_LABELS[e.work]} ${fmtClock(e.start)}~${e.end ? fmtClock(e.end) : tr("지금", "now", "ตอนนี้")}`}
                    onClick={() => u(e.vehicle)}
                    className={`absolute top-0.5 h-3 rounded-sm ${DOCK_TONES[e.work]} opacity-90 hover:opacity-100`}
                    style={{
                      left: s(e.start),
                      width: c(e.start, e.end ?? i),
                    }}
                    key={t}
                  />
                ))}
                {r
                  .filter((t) => t.key === e.key)
                  .map((e) => (
                    <button
                      type="button"
                      title={tr(
                        `${e.vehicle} 도착 예정 ${fmtClock(e.eta)}`,
                        `${e.vehicle} expected ${fmtClock(e.eta)}`,
                        `${e.vehicle} คาดว่าถึง ${fmtClock(e.eta)}`,
                      )}
                      onClick={() => u(e.vehicle)}
                      className="absolute top-0.5 h-3 rounded-sm border border-dashed border-brand bg-brand-soft"
                      style={{
                        left: s(e.eta),
                        width: c(e.eta, e.eta + 480),
                      }}
                      key={e.vehicle}
                    />
                  ))}
              </div>
            </div>
          ))}
        </div>
        <div
          className="pointer-events-none absolute bottom-0 top-4 w-px bg-bad"
          style={{
            left: `calc(3.5rem + (100% - 3.5rem) * ${DOCK_SLOT / o})`,
          }}
        />
      </div>
    </div>
  ) : (
    <div className="flex-1 py-6 text-center text-[12px] text-muted">
      {tr(
        `${SITES[t].name}에는 도크 일정이 없습니다(배송구역·항만은 다른 화면)`,
        `${SITES[t].name} has no dock schedule (delivery zones and ports use other views)`,
        `${SITES[t].name} ไม่มีตารางด็อก (เขตจัดส่งและท่าเรือใช้มุมมองอื่น)`,
      )}
    </div>
  );
}
