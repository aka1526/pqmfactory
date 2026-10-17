import { plural, tr } from "@/lib/i18n";
import { fmtNum } from "@/lib/labels/status";
import { MANAGER_LABEL } from "@/lib/sim/approvals";
import { sim } from "@/lib/sim/world";
import { ZONE_PLANS, routeLen, routePts } from "@/lib/sim/zones";
import { TW_LAYOUT, TW_STOPS } from "@/lib/sites/town-layout";
import { useUi } from "@/store/ui-store";
import { StatTile, setApprovalHighlight } from "@/ui/primitives";
export const ZONE_COLORS = {
  apt: "#2F55E6",
  mix: "#FF8A3D",
  villa: "#16A34A",
  west: "#7A5CFF",
};
export const ZONE_LABELS = {
  apt: tr("1노선", "Route 1", "สาย 1"),
  mix: tr("2노선", "Route 2", "สาย 2"),
  villa: tr("3노선", "Route 3", "สาย 3"),
  west: tr("4노선", "Route 4", "สาย 4"),
};
export const stopShortLabel = (e) =>
  /^A\d+$/.test(e)
    ? tr(`${e.slice(1)}동`, `Bldg ${e.slice(1)}`, `อาคาร ${e.slice(1)}`)
    : e === "LOCK"
      ? tr("택배함", "Locker", "ตู้พัสดุ")
      : e === "STORE"
        ? tr("편의점", "Store", "ร้าน")
        : TW_STOPS[e].label;
export function ZonePlanCard({ plan: e, title: t, total: n }: any) {
  let r = Object.keys(e);
  return (
    <div className="min-w-0 flex-1 rounded-xl border border-line bg-white p-2.5">
      <div className="flex items-baseline justify-between text-[12px]">
        <span className="font-semibold text-ink">{t}</span>
        <span className="num text-muted">
          {tr(
            `배송차 12대 합계 ${fmtNum(n)} m`,
            `12 vans total ${fmtNum(n)} m`,
            `รถ 12 คัน รวม ${fmtNum(n)} ม.`,
          )}
        </span>
      </div>
      <svg
        viewBox="-568 48 210 226"
        className="mt-1 h-[230px] w-full rounded-lg bg-[#F1F5EE]"
        role="img"
        aria-label={tr(`${t} 노선 지도`, `${t} map`, `แผนที่ ${t}`)}
      >
        <path
          d={`M ${TW_LAYOUT.road.x} 50 L ${TW_LAYOUT.road.x} 266`}
          stroke="#fff"
          strokeWidth={10}
          strokeLinecap="round"
        />
        <path
          d={`M ${TW_LAYOUT.road.x} ${TW_LAYOUT.apt.roadZ} L ${TW_LAYOUT.apt.x1} ${TW_LAYOUT.apt.roadZ}`}
          stroke="#fff"
          strokeWidth={10}
          strokeLinecap="round"
        />
        {[
          ...TW_LAYOUT.northRow.map((e) => [e, TW_LAYOUT.northZ]),
          ...TW_LAYOUT.southRow.map((e) => [e, TW_LAYOUT.southZ]),
        ].map(([e, t]: any) => (
          <rect x={e - 14} y={t - 7} width={28} height={14} rx={2} fill="#DCE2EE" key={`${e}-${t}`} />
        ))}
        {TW_LAYOUT.villas.map((e) => (
          <rect x={TW_LAYOUT.villaX - 4} y={e - 8} width={14} height={16} rx={2} fill="#E9E1D3" key={e} />
        ))}
        {r.map((t, n) => {
          let r = (n - 1.5) * 1.8;
          let i = routePts(e[t])
            .map((e) => `${(e.x + r).toFixed(1)},${(e.z + r).toFixed(1)}`)
            .join(" ");
          return (
            <polyline
              points={i}
              fill="none"
              stroke={ZONE_COLORS[t]}
              strokeWidth={1.8}
              strokeLinejoin="round"
              opacity={0.9}
              key={t}
            />
          );
        })}
        {Object.values(TW_STOPS).map((e) => (
          <circle cx={e.van.x} cy={e.van.z} r={2.6} fill="#121933" key={e.id} />
        ))}
      </svg>
      <div className="mt-1.5 space-y-1">
        {r.map((t) => (
          <div className="flex items-center gap-1.5 text-[10.5px]" key={t}>
            <span
              className="h-2 w-3 shrink-0 rounded-sm"
              style={{
                background: ZONE_COLORS[t],
              }}
            />
            <span className="min-w-9 shrink-0 font-semibold text-ink-2">{ZONE_LABELS[t]}</span>
            <span className="min-w-0 flex-1 truncate text-muted">{e[t].map(stopShortLabel).join(" · ")}</span>
            <span className="num shrink-0 text-ink-2">
              {fmtNum(routeLen(e[t]))}
              {" m"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
export function ZonesTab() {
  useUi((e) => e.tick);
  let e = sim.zones;
  let t = e.result();
  let n = 1 - t.total / t.base;
  let r = (t) => e.trips.filter((e) => e.optimized === t);
  let i = (e) => (e.length ? e.reduce((e, t) => e + t.dist, 0) / e.length : 0);
  let a = r(false);
  let o = r(true);
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("지금 노선 합계", "Current routes total", "เส้นทางปัจจุบันรวม")}
          value={`${fmtNum(t.base)} m`}
          sub={tr("12대가 한 바퀴씩 돌 때", "One loop by each of 12 vans", "รถ 12 คัน คันละหนึ่งรอบ")}
        />
        <StatTile
          label={tr("최적 노선 합계", "Optimized routes total", "เส้นทางที่ปรับแล้วรวม")}
          value={`${fmtNum(t.total)} m`}
          sub={tr(
            `${Math.round(n * 100)}% 짧음 · 정차 횟수 같음`,
            `${Math.round(n * 100)}% shorter · same stops`,
            `สั้นลง ${Math.round(n * 100)}% · จุดส่งเท่าเดิม`,
          )}
          tone="ok"
        />
        <StatTile
          label={tr("실측 한 바퀴(지금 노선)", "Measured loop (current)", "รอบที่วัดได้ (ปัจจุบัน)")}
          value={a.length ? `${fmtNum(i(a))} m` : "-"}
          sub={tr(
            `${a.length}회 운행 · 터미널 출발~복귀`,
            `${a.length} ${plural(a.length, "trip")} · terminal out & back`,
            `${a.length} เที่ยว · ออกจากเทอร์มินัลและกลับ`,
          )}
        />
        <StatTile
          label={tr("실측 한 바퀴(최적 노선)", "Measured loop (optimized)", "รอบที่วัดได้ (ปรับแล้ว)")}
          value={o.length ? `${fmtNum(i(o))} m` : "-"}
          sub={
            o.length
              ? tr(`${o.length}회 운행`, `${o.length} ${plural(o.length, "trip")}`, `${o.length} พัสดุ`)
              : tr("적용 뒤 운행부터", "Trips after applying", "เที่ยวหลังใช้เส้นทางใหม่")
          }
          tone={o.length ? "ok" : undefined}
        />
      </div>
      <div className="flex items-center gap-2 rounded-xl bg-[#FAFBFE] px-3 py-2 ring-1 ring-line">
        <div className="min-w-0 flex-1 text-[11.5px] text-ink-2">
          {e.applied
            ? tr(
                "최적 노선을 쓰는 중입니다. 다음에 출발하는 배송차부터 새 노선을 탑니다(이미 나간 차는 원래 노선으로 돌아옵니다).",
                "Optimized routes in use. Vans take the new routes from their next departure (vans already out finish on the original routes).",
                "ใช้เส้นทางที่ปรับแล้วอยู่ รถจะใช้เส้นทางใหม่ตั้งแต่การออกรถครั้งถัดไป (รถที่ออกไปแล้ววิ่งเส้นทางเดิมจนจบ)",
              )
            : tr(
                "단지 안 동을 도는 노선과 빌라 골목을 도는 노선을 나누면, 한 차가 단지 순환로와 빌라 골목을 모두 도는 일이 줄어듭니다.",
                "Splitting routes that loop the apartment buildings from routes that run the villa lanes means fewer vans cover both the complex loop and the villa lanes.",
                "การแยกเส้นทางที่วนอาคารอพาร์ตเมนต์ออกจากเส้นทางที่วิ่งซอยบ้านพัก ทำให้มีรถน้อยคันลงที่ต้องวิ่งทั้งถนนรอบโครงการและซอยบ้านพัก",
              )}
        </div>
        <button
          type="button"
          onClick={() => {
            if (e.applied) {
              e.apply(false);
              sim.approvals.log(
                MANAGER_LABEL,
                tr("되돌림", "Reverted", "ย้อนกลับแล้ว"),
                tr(
                  "누리마을 배송 노선 → 원래 노선",
                  "Nuri Village delivery routes → original routes",
                  "เส้นทางจัดส่งหมู่บ้านนูรี → เส้นทางเดิม",
                ),
              );
              useUi
                .getState()
                .notify(
                  tr(
                    "누리마을 배송 노선을 원래대로 되돌렸습니다",
                    "Nuri Village delivery routes reverted to the original",
                    "ย้อนเส้นทางจัดส่งหมู่บ้านนูรีกลับเป็นแบบเดิมแล้ว",
                  ),
                );
              return;
            }
            let r = sim.approvals.list.find((e) => e.kind === "zones" && e.state === "pending");
            if (r) return setApprovalHighlight(r.id);
            setApprovalHighlight(
              sim.approvals.propose({
                kind: "zones",
                target: "TW",
                impact: "high",
                title: tr(
                  "누리마을 배송 노선 최적화",
                  "Nuri Village delivery route optimization",
                  "ปรับเส้นทางจัดส่งหมู่บ้านนูรีให้เหมาะสม",
                ),
                why: tr(
                  "단지 안 동을 도는 노선과 빌라 골목을 도는 노선을 나누면 한 차가 두 곳을 모두 도는 일이 줄어듭니다.",
                  "Splitting routes that loop the apartment buildings from routes that run the villa lanes means fewer vans have to cover both.",
                  "การแยกเส้นทางที่วนอาคารอพาร์ตเมนต์ออกจากเส้นทางที่วิ่งซอยบ้านพัก ทำให้มีรถน้อยคันลงที่ต้องวิ่งทั้งสองแบบ",
                ),
                cur: {
                  title: tr(
                    `지금 노선 합계 ${fmtNum(t.base)} m`,
                    `Current routes total ${fmtNum(t.base)} m`,
                    `เส้นทางปัจจุบันรวม ${fmtNum(t.base)} ม.`,
                  ),
                  lines: Object.entries(ZONE_PLANS).map(([e, t]: any) => `${e}: ${t.join(" · ")}`),
                },
                next: {
                  title: tr(
                    `최적 노선 합계 ${fmtNum(t.total)} m`,
                    `Optimized routes total ${fmtNum(t.total)} m`,
                    `เส้นทางที่ปรับแล้วรวม ${fmtNum(t.total)} ม.`,
                  ),
                  lines: Object.entries(t.plan).map(([e, t]: any) => `${e}: ${t.join(" · ")}`),
                },
                effect: [
                  tr(
                    `노선 합계 ${Math.round(n * 100)}% 짧음(정차 횟수 같음)`,
                    `Routes ${Math.round(n * 100)}% shorter in total (same number of stops)`,
                    `เส้นทางสั้นลงรวม ${Math.round(n * 100)}% (จำนวนจุดส่งเท่าเดิม)`,
                  ),
                  tr(
                    `1톤 탑차 배출 약 ${Math.round(((t.base - t.total) / 1e3) * 0.24 * 1e3)} g 줄어듦(한 바퀴씩 기준)`,
                    `About ${Math.round(((t.base - t.total) / 1e3) * 0.24 * 1e3)} g less 1-ton van emissions (one loop each)`,
                    `การปล่อยของรถ 1 ตันลดลงราว ${Math.round(((t.base - t.total) / 1e3) * 0.24 * 1e3)} ก. (คันละหนึ่งรอบ)`,
                  ),
                  tr(
                    "다음에 출발하는 배송차부터 적용",
                    "Applies from the next van to depart",
                    "มีผลตั้งแต่รถคันถัดไปที่ออก",
                  ),
                ],
                apply: () => {
                  e.apply(true);
                  return tr(
                    "최적 노선 적용(다음 출발부터)",
                    "Optimized routes applied (from next departure)",
                    "ใช้เส้นทางที่ปรับแล้ว (ตั้งแต่การออกรถครั้งถัดไป)",
                  );
                },
              }).id,
            );
          }}
          className={`h-8 shrink-0 rounded-lg px-3 text-[12px] font-semibold ${e.applied ? "bg-line-2 text-ink-2" : "bg-brand text-white"}`}
        >
          {e.applied
            ? tr("원래 노선으로", "Revert to original", "ย้อนกลับเป็นแบบเดิม")
            : tr("최적 노선 적용", "Apply optimized routes", "ใช้เส้นทางที่ปรับแล้ว")}
        </button>
      </div>
      <div className="flex gap-2">
        <ZonePlanCard
          plan={ZONE_PLANS}
          title={tr("지금 노선", "Current routes", "เส้นทางปัจจุบัน")}
          total={t.base}
        />
        <ZonePlanCard
          plan={t.plan}
          title={tr("최적 노선", "Optimized routes", "เส้นทางที่ปรับแล้ว")}
          total={t.total}
        />
      </div>
      <p className="text-[10.5px] leading-snug text-faint">
        {tr(
          "거리는 시뮬레이션 도로 경로 길이(m)입니다. 정차 순서는 일방통행 길이 정하므로 노선마다 맡을 동만 바꿉니다. 탐색: 동 옮기기·맞바꾸기 담금질(시드 고정), 제약은 노선당 정차 2~5곳·같은 동 한 번·노선별 상자 수 평균의 55~145%.",
          "Distances are simulated road path lengths (m). One-way streets fix the stop order, so only the buildings each route covers change. Search: simulated annealing with move and swap (fixed seed); constraints are 2–5 stops per route, each building once, and 55–145% of the average box count per route.",
          "ระยะทางคือความยาวเส้นทางถนนที่จำลอง (ม.) ถนนทางเดียวกำหนดลำดับจุดส่งไว้แล้ว จึงเปลี่ยนเฉพาะอาคารที่แต่ละเส้นทางรับผิดชอบ การค้นหา: ซิมูเลเต็ดแอนนีลลิงด้วยการย้ายและสลับ (seed คงที่) ข้อจำกัดคือ 2–5 จุดส่งต่อเส้นทาง แต่ละอาคารหนึ่งครั้ง และ 55–145% ของจำนวนกล่องเฉลี่ยต่อเส้นทาง",
        )}
      </p>
    </div>
  );
}
