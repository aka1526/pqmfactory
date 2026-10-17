import { SITES } from "@/lib/data/sites";
import { tr } from "@/lib/i18n";
import { fmtClock, vehicleKindName, vehicleService, vehicleStatus } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { Badge, MiniStat } from "@/ui/primitives";
export const NET_SITES = ["GJ", "IN", "IC", "BS", "AP", "DJ"];
export const fmtMin = (e) =>
  tr(`${Math.round(e / 60)}분`, `${Math.round(e / 60)} min`, `${Math.round(e / 60)} นาที`);
export function NetworkPanel() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.site);
  let t = useUi((e) => e.view) === "network" ? "GJ" : e;
  if (!NET_SITES.includes(t))
    return (
      <div className="flex-1 py-6 text-center text-[12px] text-muted">
        {tr(
          `${SITES[e].name}에는 정문이 없습니다(배송차는 단지 도로를 돕니다)`,
          `${SITES[e].name} has no gate (delivery vans loop the complex roads)`,
          `${SITES[e].name} ไม่มีประตู (รถส่งของวิ่งวนถนนในโครงการ)`,
        )}
      </div>
    );
  let n = sim.gateLog;
  let r = n.stats[t];
  let i = n.of(t, 24);
  let a = n.queue(t);
  let o = sim.vehicles.filter((e) => e.visible && n.isInside(e.id, t)).length;
  let s = (e) =>
    useUi.getState().select(
      {
        kind: "vehicle",
        id: e,
      },
      t,
    );
  let c = n.xray;
  return (
    <div className="flex min-w-0 flex-1 gap-3">
      <div className="w-40 shrink-0 space-y-1.5 text-[11px]">
        <div className="text-[12px] font-semibold text-ink">
          {tr(`${SITES[t].name} 정문`, `${SITES[t].name} gate`, `ประตู ${SITES[t].name}`)}
        </div>
        <MiniStat
          label={tr("진입 · 출차", "Entry · exit", "เข้า · ออก")}
          value={`${r.in} · ${r.out}`}
          sub={tr("화면을 연 뒤", "Since page opened", "ตั้งแต่เปิดหน้า")}
        />
        <MiniStat
          label={tr("지금 정문 대기", "Gate queue now", "คิวที่ประตูตอนนี้")}
          value={tr(`${a.length}대`, String(a.length))}
          sub={tr(
            `평균 대기 ${r.in ? fmtMin(r.waitSum / r.in) : "-"}`,
            `Avg wait ${r.in ? fmtMin(r.waitSum / r.in) : "-"}`,
            `รอเฉลี่ย ${r.in ? fmtMin(r.waitSum / r.in) : "-"}`,
          )}
          warn={a.length >= 2}
        />
        <MiniStat
          label={tr("구내 체류", "On site", "อยู่ในไซต์")}
          value={tr(`${o}대`, String(o))}
          sub={tr(
            `평균 ${r.dwellN ? fmtMin(r.dwellSum / r.dwellN) : "-"}`,
            `Avg dwell ${r.dwellN ? fmtMin(r.dwellSum / r.dwellN) : "-"}`,
            `อยู่ในไซต์เฉลี่ย ${r.dwellN ? fmtMin(r.dwellSum / r.dwellN) : "-"}`,
          )}
        />
        {t === "BS" && (
          <MiniStat
            label={tr("세관 X-ray", "Customs X-ray", "เอกซเรย์ศุลกากร")}
            value={tr(
              `대기 ${c.pending.size + c.since.size}대`,
              `${c.pending.size + c.since.size} waiting`,
              `รออยู่ ${c.pending.size + c.since.size}`,
            )}
            sub={tr(
              `검사 ${c.done}대 · 평균 ${c.done ? fmtMin(c.sum / c.done) : "-"}`,
              `${c.done} checked · avg ${c.done ? fmtMin(c.sum / c.done) : "-"}`,
              `ตรวจแล้ว ${c.done} · เฉลี่ย ${c.done ? fmtMin(c.sum / c.done) : "-"}`,
            )}
            warn={c.pending.size + c.since.size >= 2}
          />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="grid grid-cols-[42px_44px_1fr_1fr_1.1fr_56px] gap-x-2 border-b border-line pb-1 text-[10px] font-semibold text-faint">
          <span>{tr("시각", "Time", "เวลา")}</span>
          <span>{tr("구분", "Dir", "ทิศ")}</span>
          <span>{tr("차량 · 번호", "Vehicle · plate", "รถ · ทะเบียน")}</span>
          <span>{tr("운송사 · 차종", "Carrier · type", "ผู้ขนส่ง · ประเภท")}</span>
          <span>{tr("상태", "Status", "สถานะ")}</span>
          <span className="text-right">{tr("시간", "Duration", "ระยะเวลา")}</span>
        </div>
        <div className="max-h-[132px] overflow-y-auto">
          {i.map((e) => {
            let r = sim.vehicle(e.vehicle);
            let i = r && n.isInside(r.id, t);
            let a =
              e.dir === "in"
                ? i && r
                  ? vehicleStatus(r)
                  : {
                      label: tr("출차함", "Exited", "ออกแล้ว"),
                      tone: "gray",
                    }
                : {
                    label: e.note ?? tr("출차", "Exit", "ออก"),
                    tone: e.note ? "red" : "gray",
                  };
            return (
              <button
                type="button"
                onClick={() => s(e.vehicle)}
                className="grid w-full grid-cols-[42px_44px_1fr_1fr_1.1fr_56px] items-center gap-x-2 border-b border-line-2 py-[3px] text-left text-[10.5px] hover:bg-line-2"
                key={e.id}
              >
                <span className="num text-faint">{fmtClock(e.t)}</span>
                <span>
                  <Badge tone={e.dir === "in" ? "blue" : "gray"}>
                    {e.dir === "in" ? tr("진입", "Entry", "เข้า") : tr("출차", "Exit", "ออก")}
                  </Badge>
                </span>
                <span className="min-w-0 truncate">
                  <b className="text-ink">{e.vehicle}</b> <span className="text-muted">{e.plate}</span>
                </span>
                <span className="min-w-0 truncate text-muted">
                  {r ? `${vehicleService(r)} · ${vehicleKindName(r).split(" (")[0]}` : "-"}
                </span>
                <span className="min-w-0 truncate">
                  <Badge tone={a.tone}>{a.label}</Badge>
                </span>
                <span className="num text-right text-ink-2">
                  {e.dir === "in"
                    ? e.wait && e.wait >= 30
                      ? tr(`대기 ${fmtMin(e.wait)}`, `Wait ${fmtMin(e.wait)}`, `รอ ${fmtMin(e.wait)}`)
                      : tr("바로", "No wait", "ไม่รอ")
                    : e.dwell === undefined
                      ? "-"
                      : tr(
                          `체류 ${fmtMin(e.dwell)}`,
                          `Dwell ${fmtMin(e.dwell)}`,
                          `อยู่ในไซต์ ${fmtMin(e.dwell)}`,
                        )}
                </span>
              </button>
            );
          })}
          {!i.length && (
            <div className="py-4 text-center text-[11px] text-muted">
              {tr(
                "아직 정문을 지난 차가 없습니다",
                "No vehicles have passed the gate yet",
                "ยังไม่มีรถผ่านประตู",
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
