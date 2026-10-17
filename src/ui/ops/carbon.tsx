import { PlaneIcon, ShipIcon, SunIcon, TruckIcon } from "lucide-react";
import { plural, tr } from "@/lib/i18n";
import { fmtClock, fmtNum } from "@/lib/labels/status";
import { EF_ROAD, EF_SEA, FUEL_RATES, LEG_KM, VEHICLE_NAMES, carbonBaseline } from "@/lib/sim/carbon";
import { GRID_EF, SOLAR_SITES } from "@/lib/sim/solar";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { StatTile } from "@/ui/primitives";
export const fmtWeight = (e) =>
  e >= 1e3 ? `${(e / 1e3).toFixed(1)} t` : e >= 1 ? `${e.toFixed(+(e < 10))} kg` : `${Math.round(e * 1e3)} g`;
export const MODE_ICONS = {
  road: <TruckIcon size={12} />,
  sea: <ShipIcon size={12} />,
  air: <PlaneIcon size={12} />,
};
export function StackedBar({ title: e, parts: t, color: n, max: r }: any) {
  let i = t.reduce((e, [, t]: any) => e + t, 0);
  return (
    <div className="rounded-xl border border-line bg-white p-2.5">
      <div className="flex items-baseline justify-between text-[12px]">
        <span className="font-semibold text-ink">{e}</span>
        <span
          className="num font-bold"
          style={{
            color: n,
          }}
        >
          {fmtWeight(i)}
        </span>
      </div>
      <div
        className="mt-1.5 flex h-2.5 overflow-hidden rounded-full bg-line-2"
        style={{
          width: `${Math.max(4, (i / r) * 100)}%`,
        }}
      >
        {t.map(([e, t]: any, r) => (
          <div
            title={`${e} ${fmtWeight(t)}`}
            style={{
              width: `${(t / i) * 100}%`,
              background: n,
              opacity: 1 - r * 0.18,
            }}
            key={e}
          />
        ))}
      </div>
      <div className="mt-1.5 space-y-0.5">
        {t.map(([e, t]: any) => (
          <div className="flex justify-between text-[10.5px] text-muted" key={e}>
            <span className="truncate">{e}</span>
            <span className="num shrink-0 text-ink-2">{fmtWeight(t)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
export const WEATHER_SHORT = {
  clear: tr("맑음", "Clear", "แจ่มใส"),
  rain: tr("비", "Rain", "ฝน"),
  snow: tr("눈", "Snow", "หิมะ"),
};
export function SolarCard() {
  let e = sim.solar;
  let t = e.kw;
  let n = Math.max(1, ...e.byHour);
  let r = Math.floor(e.hour);
  let i = 75 * FUEL_RATES.box[1];
  let a = Object.keys(SOLAR_SITES).length;
  return (
    <div className="rounded-xl border border-line bg-white p-3">
      <div className="flex items-center gap-2 text-[12px]">
        <span className="grid h-6 w-6 place-items-center rounded-lg bg-warn-soft text-warn">
          <SunIcon size={14} />
        </span>
        <span className="font-semibold text-ink">{tr("지붕 태양광", "Rooftop solar", "โซลาร์บนหลังคา")}</span>
        <span className="text-muted">
          {tr(`${a}개 거점`, `${a} ${plural(a, "site")}`, `${a} พัสดุ`)}
          {" · "}
          {fmtNum(Object.values(SOLAR_SITES).reduce((e, t) => e + t.kwp, 0))}
          {" kWp · "}
          {WEATHER_SHORT[e.weather]}
        </span>
        <span className="ml-auto text-[11px] text-muted">
          {tr(
            `전력망 ${GRID_EF} kg/kWh 기준`,
            `Grid at ${GRID_EF} kg/kWh`,
            `ไฟฟ้าจากกริดที่ ${GRID_EF} กก./kWh`,
          )}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-[1fr_1fr_1fr_1.4fr] gap-3">
        <div>
          <div className="text-[10.5px] text-muted">{tr("지금 출력", "Output now", "กำลังผลิตตอนนี้")}</div>
          <div className="num text-[17px] font-bold text-ink">
            {fmtNum(e.totalKw)} <span className="text-[11px] font-semibold text-muted">kW</span>
          </div>
        </div>
        <div>
          <div className="text-[10.5px] text-muted">
            {tr("오늘 발전", "Generated today", "ผลิตได้วันนี้")}
          </div>
          <div className="num text-[17px] font-bold text-ink">
            {fmtNum(e.totalKwh)} <span className="text-[11px] font-semibold text-muted">kWh</span>
          </div>
        </div>
        <div>
          <div className="text-[10.5px] text-muted">
            {tr("오늘 상쇄(추정)", "Offset today (est.)", "ชดเชยวันนี้ (ประมาณ)")}
          </div>
          <div className="num text-[17px] font-bold text-ok">{fmtWeight(e.offsetKg)}</div>
          <div className="text-[10px] text-faint">
            {tr(
              `11톤 간선 약 ${fmtNum(e.offsetKg / i)}회 운행분`,
              `≈ ${fmtNum(e.offsetKg / i)} 11-ton linehaul ${plural(Math.round(e.offsetKg / i), "trip")}`,
              `≈ สายหลัก 11 ตัน ${fmtNum(e.offsetKg / i)} เที่ยว`,
            )}
          </div>
        </div>
        <div
          className="flex h-[52px] items-end gap-[2px]"
          aria-label={tr("시간대별 발전량", "Generation by hour", "การผลิตรายชั่วโมง")}
        >
          {e.byHour.map((e, t) => (
            <div
              title={tr(`${t}시 ${fmtNum(e)} kWh`, `${t}:00 ${fmtNum(e)} kWh`, `${t}:00 ${fmtNum(e)} kWh`)}
              className={`flex-1 rounded-t-sm ${t === r ? "bg-warn" : "bg-warn/45"}`}
              style={{
                height: `${Math.max(2, (e / n) * 100)}%`,
              }}
              key={t}
            />
          ))}
        </div>
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        {Object.entries(SOLAR_SITES).map(([n, r]: any) => (
          <div className="rounded-lg bg-line-2 px-2 py-1.5 text-[10.5px]" key={n}>
            <div className="truncate font-semibold text-ink-2">{r.name}</div>
            <div className="num text-muted">
              {fmtNum(r.kwp)}
              {" kWp · "}
              {tr(`지금 ${fmtNum(t[n])} kW`, `now ${fmtNum(t[n])} kW`, `ตอนนี้ ${fmtNum(t[n])} kW`)}
            </div>
            <div className="num text-ink">
              {tr(
                `오늘 ${fmtNum(e.kwh[n] ?? 0)} kWh`,
                `Today ${fmtNum(e.kwh[n] ?? 0)} kWh`,
                `วันนี้ ${fmtNum(e.kwh[n] ?? 0)} kWh`,
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
export function CarbonTab() {
  useUi((e) => e.tick);
  let e = sim.carbon;
  let t = e.totals.road + e.totals.sea + e.totals.air;
  let n = carbonBaseline();
  let r = (e) => e.reduce((e, [, t]: any) => e + t, 0);
  let i = Math.max(r(n.land), r(n.sea), r(n.air));
  let a = Math.max(r(n.airLA), r(n.seaLA));
  let o = Object.values<any>(e.byKind).reduce((e, t) => e + t.trips, 0);
  let s = fmtNum(e.log.filter((e) => e.mode === "sea").length);
  let c = (() => {
    let e = sim.gateLog.stats.BS.out * 2;
    let t = sim.rail.stats.teuIn;
    return e + t ? Math.round((t / (e + t)) * 100) : 0;
  })();
  let l = sim.rail.stats.trains + 6;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr(
            "오늘 운행 배출(추정)",
            "Trip emissions today (est.)",
            "การปล่อยจากเที่ยววิ่งวันนี้ (ประมาณ)",
          )}
          value={fmtWeight(t)}
          sub={tr("CO₂e · 예시 계수", "CO₂e · sample factors", "CO₂e · ค่าสัมประสิทธิ์ตัวอย่าง")}
        />
        <StatTile
          label={tr("육로 트럭", "Road trucks", "รถบรรทุกทางถนน")}
          value={fmtWeight(e.totals.road)}
          sub={tr(`${o}회 운행`, `${o} ${plural(o, "trip")}`, `${o} พัสดุ`)}
        />
        <StatTile
          label={tr("해상 컨테이너", "Sea containers", "ตู้ทางทะเล")}
          value={fmtWeight(e.totals.sea)}
          sub={tr(
            `수입 ${s}건+ · 상하이→부산`,
            `${s}+ imports · Shanghai→Busan`,
            `นำเข้า ${s}+ · เซี่ยงไฮ้→ปูซาน`,
          )}
        />
        <StatTile
          label={tr("항공 화물기", "Air freighters", "เครื่องบินขนส่ง")}
          value={fmtWeight(e.totals.air)}
          sub={tr("인천 → LA · 프랑크푸르트", "Incheon → LA · Frankfurt", "อินชอน → LA · แฟรงก์เฟิร์ต")}
          tone={e.totals.air > e.totals.road ? "warn" : undefined}
        />
      </div>
      <SolarCard />
      {t > 0 && (
        <div>
          <div className="flex h-3 overflow-hidden rounded-full">
            <div
              className="bg-[#7A5CFF]"
              style={{
                width: `${(e.totals.road / t) * 100}%`,
              }}
              title={tr("육로", "Road", "ทางถนน")}
            />
            <div
              className="bg-[#2563EB]"
              style={{
                width: `${(e.totals.sea / t) * 100}%`,
              }}
              title={tr("해상", "Sea", "ทางทะเล")}
            />
            <div
              className="bg-[#E8453C]"
              style={{
                width: `${(e.totals.air / t) * 100}%`,
              }}
              title={tr("항공", "Air", "ทางอากาศ")}
            />
          </div>
          <div className="mt-1 flex gap-3 text-[10.5px] text-muted">
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#7A5CFF]" />
              {tr("육로", "Road", "ทางถนน")} {Math.round((e.totals.road / t) * 100)}%
            </span>
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#2563EB]" />
              {tr("해상", "Sea", "ทางทะเล")} {Math.round((e.totals.sea / t) * 100)}%
            </span>
            <span>
              <span className="mr-1 inline-block h-2 w-2 rounded-sm bg-[#E8453C]" />
              {tr("항공", "Air", "ทางอากาศ")} {Math.round((e.totals.air / t) * 100)}%
            </span>
            <span className="ml-auto">
              {tr(
                "화물기 한 편이 트럭 수백 회 운행만큼 배출합니다",
                "One freighter flight emits as much as hundreds of truck trips",
                "เที่ยวบินขนส่งหนึ่งเที่ยวปล่อยเท่ากับรถบรรทุกหลายร้อยเที่ยว",
              )}
            </span>
          </div>
        </div>
      )}
      <div>
        <div className="mb-1.5 text-[11.5px] font-semibold text-ink">
          {tr(
            "상자 한 개(2kg)의 여정별 배출",
            "Emissions per box (2 kg) by journey",
            "การปล่อยต่อกล่อง (2 กก.) ตามเส้นทาง",
          )}
        </div>
        <div className="grid grid-cols-3 gap-2">
          <StackedBar
            title={tr(
              "육로 택배 (이천 → 누리마을)",
              "Road parcel (Icheon → Nuri Village)",
              "พัสดุทางถนน (อีชอน → หมู่บ้านนูรี)",
            )}
            parts={n.land}
            color="#7A5CFF"
            max={i}
          />
          <StackedBar
            title={tr(
              "해상 수입 (상하이 → 누리마을)",
              "Sea import (Shanghai → Nuri Village)",
              "นำเข้าทางทะเล (เซี่ยงไฮ้ → หมู่บ้านนูรี)",
            )}
            parts={n.sea}
            color="#2563EB"
            max={i}
          />
          <StackedBar
            title={tr(
              "항공 수출 (곤지암 → 도쿄)",
              "Air export (Gonjiam → Tokyo)",
              "ส่งออกทางอากาศ (กนจีอัม → โตเกียว)",
            )}
            parts={n.air}
            color="#E8453C"
            max={i}
          />
        </div>
      </div>
      <div>
        <div className="mb-1.5 text-[11.5px] font-semibold text-ink">
          {tr(
            "같은 상자를 미국 LA로 보낸다면",
            "If the same box goes to Los Angeles",
            "ถ้ากล่องเดียวกันไปลอสแอนเจลิส",
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <StackedBar
            title={tr("항공 (빠름 · 2~3일)", "Air (fast · 2–3 days)", "ทางอากาศ (เร็ว · 2–3 วัน)")}
            parts={n.airLA}
            color="#E8453C"
            max={a}
          />
          <StackedBar
            title={tr("해상 (느림 · 2~3주)", "Sea (slow · 2–3 weeks)", "ทางทะเล (ช้า · 2–3 สัปดาห์)")}
            parts={n.seaLA}
            color="#2563EB"
            max={a}
          />
        </div>
        <div className="mt-1 text-[11px] text-ink-2">
          {tr("항공이 해상보다 약 ", "Air emits about ", "ทางอากาศปล่อยราว ")}
          <span className="font-bold text-bad">
            {tr(
              `${Math.round(r(n.airLA) / r(n.seaLA))}배`,
              `${Math.round(r(n.airLA) / r(n.seaLA))}×`,
              `${Math.round(r(n.airLA) / r(n.seaLA))} เท่า`,
            )}
          </span>
          {tr(
            " 더 배출합니다. 급하지 않은 역직구 상자는 해상 특송으로 돌리면 배출을 크게 줄일 수 있습니다.",
            " as much as sea. Moving non-urgent cross-border export boxes to sea express cuts emissions sharply.",
            "ของทางทะเล การย้ายกล่องส่งออกข้ามแดนที่ไม่เร่งด่วนไปใช้ทางเรือด่วนช่วยลดการปล่อยได้มาก",
          )}
        </div>
      </div>
      <div>
        <div className="mb-1.5 text-[11.5px] font-semibold text-ink">
          {tr(
            "부산신항 → 곤지암 내륙 운송: 도로 직송 vs 철송",
            "Busan New Port → Gonjiam inland: direct road vs rail",
            "ท่าเรือใหม่ปูซาน → กนจีอัมในแผ่นดิน: ถนนตรงเทียบกับราง",
          )}
        </div>
        <div className="grid grid-cols-2 gap-2">
          <StackedBar
            title={tr("트레일러 직송", "Direct trailer", "เทรลเลอร์วิ่งตรง")}
            parts={n.inlandRoad}
            color="#7A5CFF"
            max={Math.max(r(n.inlandRoad), r(n.inlandRail))}
          />
          <StackedBar
            title={tr("철송 + 짧은 트레일러", "Rail + short trailer leg", "ราง + เทรลเลอร์ช่วงสั้น")}
            parts={n.inlandRail}
            color="#16A34A"
            max={Math.max(r(n.inlandRoad), r(n.inlandRail))}
          />
        </div>
        <div className="mt-1 text-[11px] text-ink-2">
          {tr("철송이 트레일러 직송보다 약 ", "Rail emits about ", "รางปล่อยน้อยกว่าเทรลเลอร์วิ่งตรงราว ")}
          <span className="font-bold text-ok">
            {Math.round((1 - r(n.inlandRail) / r(n.inlandRoad)) * 100)}%
          </span>
          {tr(
            ` 적게 배출합니다(예시 계수). 화면을 연 뒤 부산신항 반출 중 철도 몫 ${c}%(철송장 셔틀 ${l}회).`,
            ` less than a direct trailer (sample factors). Since this page opened, rail carried ${c}% of Busan New Port gate-outs (${l} rail terminal ${plural(l, "shuttle")}).`,
            ` (ค่าสัมประสิทธิ์ตัวอย่าง) ตั้งแต่เปิดหน้านี้ รางขน ${c}% ของตู้ที่ออกประตูท่าเรือใหม่ปูซาน (ชัตเทิลสถานีราง ${l} เที่ยว)`,
          )}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <div className="mb-1 text-[11.5px] font-semibold text-ink">
            {tr("최근 운행", "Recent trips", "เที่ยววิ่งล่าสุด")}
          </div>
          <div className="space-y-0.5">
            {e.log.slice(0, 9).map((e, t) => (
              <div className="flex items-center gap-1.5 text-[10.5px]" key={`${e.time}-${t}`}>
                <span className="num text-faint">{fmtClock(e.time)}</span>
                <span className="text-muted">{MODE_ICONS[e.mode]}</span>
                <span className="min-w-0 flex-1 truncate text-ink-2">{e.label}</span>
                <span className="num shrink-0 font-semibold text-ink">{fmtWeight(e.kg)}</span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <div className="mb-1 text-[11.5px] font-semibold text-ink">
            {tr("예시 배출 계수", "Sample emission factors", "ค่าสัมประสิทธิ์การปล่อยตัวอย่าง")}
          </div>
          <table className="w-full text-[10.5px]">
            <tbody className="divide-y divide-line-2">
              {Object.entries(FUEL_RATES).map(([e, [t, n]]: any) => (
                <tr key={e}>
                  <td className="py-0.5 text-muted">{VEHICLE_NAMES[e]}</td>
                  <td className="num text-right text-ink-2">
                    {tr(
                      `빈 차 ${t} · 짐 ${n} kg/km`,
                      `Empty ${t} · loaded ${n} kg/km`,
                      `เปล่า ${t} · บรรทุก ${n} กก./กม.`,
                    )}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-0.5 text-muted">{tr("컨테이너선", "Container ship", "เรือคอนเทนเนอร์")}</td>
                <td className="num text-right text-ink-2">
                  {EF_ROAD * 1e3}
                  {" g/t·km"}
                </td>
              </tr>
              <tr>
                <td className="py-0.5 text-muted">{tr("화물기", "Freighter", "เครื่องบินขนส่ง")}</td>
                <td className="num text-right text-ink-2">
                  {EF_SEA * 1e3}
                  {" g/t·km"}
                </td>
              </tr>
              <tr>
                <td className="py-0.5 text-muted">
                  {tr("거점 거리(예시)", "Site distance (sample)", "ระยะทางระหว่างไซต์ (ตัวอย่าง)")}
                </td>
                <td className="num text-right text-ink-2">
                  {tr(
                    `이천↔곤지암 ${LEG_KM["IC>GJ"]}km · 곤지암↔인천 ${LEG_KM["GJ>IN"]}km`,
                    `Icheon↔Gonjiam ${LEG_KM["IC>GJ"]} km · Gonjiam↔Incheon ${LEG_KM["GJ>IN"]} km`,
                    `อีชอน↔กนจีอัม ${LEG_KM["IC>GJ"]} กม. · กนจีอัม↔อินชอน ${LEG_KM["GJ>IN"]} กม.`,
                  )}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <p className="text-[10.5px] leading-snug text-faint">
        {tr(
          "모든 값은 비교를 위한 추정입니다. 지도는 거점 사이를 줄여 놓아 부산신항 트레일러가 실제(편도 380km)보다 훨씬 자주 오가므로, 오늘 합계의 트레일러 몫은 실제보다 큽니다. 트럭은 경유 연비로 만든 km당 예시 값, 배·비행기는 GLEC 프레임워크 기본값 범위를 참고한 t·km 예시 값입니다. 상자 한 개 몫은 트럭 운행 배출을 실은 상자 수로 나누고, 해상은 컨테이너 적재율을 고려해 1.4배로 잡았습니다. 실제 산정(ISO 14083)에는 차량별 연료 사용량과 적재율 자료가 필요합니다.",
          "All values are estimates for comparison. The map shortens distances between sites, so Busan New Port trailers run far more often than in reality (380 km one way), and their share of today's total is larger than real. Trucks use sample per-km values from diesel fuel economy; ships and planes use sample t·km values within GLEC Framework default ranges. A box's share is the trip emissions divided by the boxes on board; sea is set 1.4× higher to allow for container fill rates. Real accounting (ISO 14083) needs per-vehicle fuel use and load factor data.",
          "ค่าทั้งหมดเป็นค่าประมาณเพื่อการเปรียบเทียบ แผนที่ย่อระยะทางระหว่างไซต์ เทรลเลอร์ท่าเรือใหม่ปูซานจึงวิ่งบ่อยกว่าความเป็นจริงมาก (380 กม. ต่อเที่ยว) และสัดส่วนในยอดรวมวันนี้จึงสูงกว่าจริง รถบรรทุกใช้ค่าต่อกิโลเมตรตัวอย่างจากอัตราสิ้นเปลืองดีเซล เรือและเครื่องบินใช้ค่า t·km ตัวอย่างในช่วงค่าเริ่มต้นของ GLEC Framework ส่วนแบ่งของกล่องคือการปล่อยของเที่ยวหารด้วยจำนวนกล่องบนพาหนะ ทางทะเลตั้งสูงขึ้น 1.4 เท่าเผื่ออัตราการบรรจุตู้ การคำนวณจริง (ISO 14083) ต้องใช้ข้อมูลการใช้เชื้อเพลิงและอัตราบรรทุกรายคัน",
        )}
      </p>
    </div>
  );
}
