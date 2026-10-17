import { CoffeeIcon } from "lucide-react";
import { tr } from "@/lib/i18n";
import { vehicleKindName, vehicleStatus } from "@/lib/labels/status";
import { REST_AREAS } from "@/lib/sim/rest-areas";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { Bar, StatTile } from "@/ui/primitives";
export const fmtDriveTime = (e) => {
  let t = Math.round((e * 12) / 60);
  return t >= 60
    ? tr(
        `${Math.floor(t / 60)}시간 ${t % 60}분`,
        `${Math.floor(t / 60)} h ${t % 60} min`,
        `${Math.floor(t / 60)} ชม. ${t % 60} นาที`,
      )
    : tr(`${t}분`, `${t} min`, `${t} นาที`);
};
export function FleetTab() {
  useUi((e) => e.tick);
  let e = sim.vehicles.filter((e) => e.kind !== "van").sort((e, t) => t.driveT - e.driveT);
  let t = sim.restStats;
  let n = e.filter((e) => e.driveT > 600 && !e.rest).length;
  let r = e.filter((e) => e.rest?.parked);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("휴게소 휴식", "Rest-area stops", "การแวะจุดพักรถ")}
          value={tr(`${t.stops}회`, `${t.stops}`, `${t.stops}`)}
          sub={tr(
            `의무 ${t.stops - t.voluntary} · 피곤해서 ${t.voluntary}`,
            `Mandatory ${t.stops - t.voluntary} · Tired ${t.voluntary}`,
            `ตามข้อบังคับ ${t.stops - t.voluntary} · เหนื่อยล้า ${t.voluntary}`,
          )}
          tone="ok"
        />
        <StatTile
          label={tr("기사 교대", "Driver swaps", "การสลับคนขับ")}
          value={tr(`${t.swaps}회`, `${t.swaps}`, `${t.swaps}`)}
          sub={tr(
            "휴게소 없는 셔틀 경로",
            "Shuttle routes without a rest area",
            "เส้นทางชัตเทิลที่ไม่มีจุดพักรถ",
          )}
        />
        <StatTile
          label={tr("지금 쉬는 차", "Resting now", "กำลังพักอยู่")}
          value={tr(`${r.length}대`, `${r.length}`, `${r.length}`)}
          sub={r.map((e) => e.id).join(" · ") || tr("없음", "None", "ไม่มี")}
          tone="brand"
        />
        <StatTile
          label={tr("2시간 넘게 운전 중", "Driving over 2 h", "ขับเกิน 2 ชม.")}
          value={tr(`${n}대`, `${n}`, `${n}`)}
          sub={
            n
              ? tr("다음 휴게소에서 쉼", "Resting at the next area", "จะพักที่จุดถัดไป")
              : tr("모두 한도 안", "All within limit", "อยู่ในเกณฑ์ทั้งหมด")
          }
          tone={n ? "warn" : "ok"}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {sim.restAreas.map((e) => {
          let t = REST_AREAS.find((t) => t.id === e.id);
          let n = e.bays.filter((e) => e.vehicle);
          return (
            <div className="rounded-xl border border-line bg-white p-2.5" key={e.id}>
              <div className="flex items-center justify-between text-[12px]">
                <span className="flex items-center gap-1.5 font-semibold text-ink">
                  <CoffeeIcon size={13} className="text-[#17734A]" />
                  {t.name}
                </span>
                <span className="num text-muted">
                  {tr(
                    `화물차 칸 ${n.length}/${e.bays.length}`,
                    `Truck bays ${n.length}/${e.bays.length}`,
                    `ช่องจอดรถบรรทุก ${n.length}/${e.bays.length}`,
                  )}
                </span>
              </div>
              <div className="mt-2 flex gap-[3px]">
                {e.bays.map((e, t) => (
                  <span
                    title={e.vehicle ?? tr("빈 칸", "Empty bay", "ช่องว่าง")}
                    className={`h-5 flex-1 rounded-sm ${e.vehicle ? "bg-[#17734A]" : "bg-line-2"}`}
                    key={t}
                  />
                ))}
              </div>
              <div className="mt-1 truncate text-[10.5px] text-muted">
                {n.length
                  ? n.map((e) => e.vehicle).join(" · ")
                  : tr("쉬는 차 없음", "No trucks resting", "ไม่มีรถบรรทุกพักอยู่")}
              </div>
            </div>
          );
        })}
      </div>
      <table className="w-full text-[11.5px]">
        <thead>
          <tr className="border-b border-line text-left text-[10.5px] text-muted">
            <th className="py-1.5 font-semibold">{tr("차량", "Vehicle", "รถ")}</th>
            <th className="font-semibold">{tr("상태", "Status", "สถานะ")}</th>
            <th className="w-[38%] font-semibold">
              {tr("연속 운전(한도 2시간)", "Continuous driving (2 h limit)", "ขับต่อเนื่อง (จำกัด 2 ชม.)")}
            </th>
            <th className="text-right font-semibold">{tr("휴게 · 교대", "Rests · Swaps", "พัก · สลับ")}</th>
          </tr>
        </thead>
        <tbody>
          {e.map((e) => {
            let t = vehicleStatus(e);
            let n = e.driveT > 600 ? "red" : e.driveT > 400 ? "amber" : "green";
            return (
              <tr
                className="cursor-pointer border-b border-line-2 hover:bg-line-2/60"
                onClick={() =>
                  useUi.getState().select({
                    kind: "vehicle",
                    id: e.id,
                  })
                }
                key={e.id}
              >
                <td className="py-1.5">
                  <div className="font-semibold text-ink">{e.id}</div>
                  <div className="text-[10px] text-muted">{vehicleKindName(e)}</div>
                </td>
                <td className="text-ink-2">
                  {e.rest?.parked
                    ? e.rest.area
                      ? tr("☕ 휴게 중", "☕ Resting", "☕ กำลังพัก")
                      : tr("기사 교대", "Driver swap", "สลับคนขับ")
                    : t.label}
                </td>
                <td>
                  <Bar value={e.driveT / 600} tone={n} />
                  <div className="num mt-0.5 text-[10px] text-muted">{fmtDriveTime(e.driveT)}</div>
                </td>
                <td className="num text-right text-ink-2">
                  {tr(
                    `${e.rests}회 · ${e.swaps}회`,
                    `${e.rests} · ${e.swaps}`,
                    `${e.rests} ครั้ง · ${e.swaps} ครั้ง`,
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
      <p className="text-[10.5px] leading-snug text-faint">
        {tr(
          "기준: 화물자동차 운수사업법 시행규칙(2시간 연속 운전 후 15분 이상 휴게). 시뮬레이션은 시계를 12배로 돌려 2시간 = 600초입니다. 출발 전에 이번 운행으로 한도를 넘길지 보고 경로 위 휴게소에 들르게 하므로, 막히는 길에서는 몇 분 넘길 수 있습니다.",
          "Basis: Enforcement Rules of the Trucking Transport Business Act (rest at least 15 min after 2 hours of continuous driving). The simulation runs the clock 12× faster, so 2 hours = 600 s. Before departure it checks whether the run would exceed the limit and routes the truck via a rest area on the way, so on congested roads it may go a few minutes over.",
          "อ้างอิง: กฎบังคับใช้ของกฎหมายธุรกิจขนส่งด้วยรถบรรทุก (พักอย่างน้อย 15 นาทีหลังขับต่อเนื่อง 2 ชั่วโมง) การจำลองเดินนาฬิกาเร็ว 12 เท่า ดังนั้น 2 ชั่วโมง = 600 วินาที ก่อนออกรถ ระบบจะตรวจว่าเที่ยวนั้นจะเกินขีดจำกัดหรือไม่ แล้วจัดเส้นทางให้แวะจุดพักระหว่างทาง บนถนนที่แออัดจึงอาจเกินไปไม่กี่นาที",
        )}
      </p>
    </div>
  );
}
export const fmtHoursMin = (e) => {
  let t = Math.max(0, Math.round(e / 60));
  return tr(
    `${Math.floor(t / 60)}시간 ${t % 60}분`,
    `${Math.floor(t / 60)} h ${t % 60} min`,
    `${Math.floor(t / 60)} ชม. ${t % 60} นาที`,
  );
};
