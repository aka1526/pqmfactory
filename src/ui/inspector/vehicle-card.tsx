import { LoaderCircleIcon, SparklesIcon } from "lucide-react";
import { useState } from "react";
import { CARRIERS, ITEMS } from "@/lib/data/content";
import { SITES } from "@/lib/data/sites";
import { plural, tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import {
  DROP_SHORT,
  cargoDoneCount,
  cargoProgress,
  cargoSummary,
  fmtClock,
  fmtNum,
  isOnSiteRoute,
  promiseLabel,
  siteCode,
  vehicleEta,
  vehicleKindName,
  vehicleService,
  vehicleSlotLabel,
  vehicleStatus,
} from "@/lib/labels/status";
import { LEG_KM } from "@/lib/sim/carbon";
import { DELAY_CAUSES } from "@/lib/sim/promises";
import { REST_AREAS } from "@/lib/sim/rest-areas";
import { sim } from "@/lib/sim/world";
import { TW_STOPS } from "@/lib/sites/town-layout";
import { CarrierLogo, EntityIcon } from "@/ui/icons";
import { InspectorHead, InspectorNote } from "@/ui/inspector/primitives";
import { VEHICLE_TABS } from "@/ui/inspector/site-card";
import { Badge, Bar, Row, SectionTitle } from "@/ui/primitives";
export function VehicleCard({ v: e }: any) {
  let [t, n]: any = useState("overview");
  let r = vehicleStatus(e);
  let i = vehicleEta(e);
  let a = isOnSiteRoute(e);
  let o = e.route && !e.route.done ? e.route.remaining() : 0;
  let s = e.phase === "unloading" || e.phase === "loading" || e.phase === "closing";
  let c = s
    ? e.cargoDone / Math.max(1, e.cargoTotal)
    : e.kind === "van" && e.site === "TW"
      ? e.delivered / Math.max(1, e.stops.length)
      : a && e.route
        ? 1 - Math.min(1, o / 600)
        : 1;
  let l = CARRIERS[e.carrier];
  let u = vehicleSlotLabel(e);
  let d =
    e.phase === "highway"
      ? tr(
          `${siteCode(e.site)} → ${siteCode(e.dest)} 간선도로`,
          `${siteCode(e.site)} → ${siteCode(e.dest)} highway`,
          `ทางด่วน ${siteCode(e.site)} → ${siteCode(e.dest)}`,
        )
      : e.kind === "van" && e.site === "TW"
        ? e.walk.on
          ? tr(
              `${TW_STOPS[e.walk.stop]?.label ?? ""} 문 앞`,
              `${TW_STOPS[e.walk.stop]?.label ?? ""} · doorstep`,
              `${TW_STOPS[e.walk.stop]?.label ?? ""} · หน้าประตู`,
            )
          : tr(
              `다음: ${e.stops[e.stopIdx]?.label ?? "터미널 복귀"}`,
              `Next: ${e.stops[e.stopIdx]?.label ?? "back to terminal"}`,
              `ถัดไป: ${e.stops[e.stopIdx]?.label ?? "กลับเทอร์มินัล"}`,
            )
        : `${siteCode(e.site)} · ${u}`;
  let f = e.kind === "reefer" ? "reefer" : e.kind === "trailer" ? "trailer" : e.kind;
  let p = e.promise ? promiseLabel(e) : null;
  let m = e.kind === "van" && e.home === "IN" && e.stops.length > 0;
  let h = {
    route:
      p && p.tone !== "green" && p.tone !== "gray"
        ? p.tone === "red"
          ? "bg-bad"
          : "bg-warn"
        : m && sim.promises.vanRisks(e).length
          ? "bg-warn"
          : "",
  };
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind={f} color={e.kind === "reefer" ? "#13A39A" : l.color} />}
        kicker={
          <span className="flex items-center gap-1">
            <CarrierLogo carrier={e.carrier} size={12} />
            {vehicleService(e)}
          </span>
        }
        kickerColor={e.kind === "reefer" ? "#0C7A73" : l.color}
        title={e.id}
        sub={`${e.driver} · ${e.plate}`}
        sel={{
          kind: "vehicle",
          id: e.id,
        }}
        followable
      />
      <InspectorNote tone={r.tone} label={r.label} text={d} />
      <Bar value={c} tone={s ? "green" : "blue"} className="mt-2.5" />
      <div className="num mt-1 text-right text-[11px] text-muted">
        {s
          ? cargoProgress(e)
          : a && o > 0
            ? tr(
                `${o > 1e3 ? (o / 1e3).toFixed(1) + " km" : Math.round(o) + " m"} 남음`,
                `${o > 1e3 ? (o / 1e3).toFixed(1) + " km" : Math.round(o) + " m"} left`,
                `เหลือ ${o > 1e3 ? (o / 1e3).toFixed(1) + " km" : Math.round(o) + " m"}`,
              )
            : cargoProgress(e)}
      </div>
      <div
        role="tablist"
        aria-label={tr("차량 정보", "Vehicle info", "ข้อมูลรถ")}
        className="mt-1.5 flex gap-0.5 rounded-lg bg-line-2 p-0.5"
      >
        {VEHICLE_TABS.map(([e, r]: any) => (
          <button
            type="button"
            role="tab"
            aria-selected={t === e}
            onClick={() => n(e)}
            className={`flex flex-1 items-center justify-center gap-1 rounded-md py-1 text-[11.5px] font-semibold ${t === e ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
            key={e}
          >
            {r}
            {h[e] && <span className={`h-1.5 w-1.5 rounded-full ${h[e]}`} />}
          </button>
        ))}
      </div>
      {t === "overview" && (
        <div className="mt-1 divide-y divide-line-2">
          <Row
            label={
              e.kind === "van" ? tr("송장 번호", "Label no.", "เลขฉลาก") : tr("운송장", "Waybill", "ใบตราส่ง")
            }
          >
            <span className="text-brand">#{e.shipment.no}</span>
          </Row>
          <Row label={tr("구간", "Leg", "ช่วงเส้นทาง")}>
            {e.shipment.origin.replace(/^[A-Z]{2}-\d\d /, "")}
            {" → "}
            {e.shipment.dest.replace(/^[A-Z]{2}-\d\d /, "")}
          </Row>
          <Row label={e.kind === "van" ? tr("배송", "Delivery", "จัดส่ง") : tr("화주", "Shipper", "ผู้ส่ง")}>
            {m
              ? tr(
                  `${e.stops.length}곳 · ${e.variant === "villa" ? "빌라·상가" : "아파트 단지"}`,
                  `${e.stops.length} ${plural(e.stops.length, "stop")} · ${e.variant === "villa" ? "villas & shops" : "apartments"}`,
                  `${e.stops.length} จุด · ${e.variant === "villa" ? "บ้านพักและร้านค้า" : "อพาร์ตเมนต์"}`,
                )
              : e.shipment.customer}
          </Row>
          <Row label={s ? tr("작업 완료 예정", "Done by", "เสร็จภายใน") : tr("도착 예정", "ETA", "เวลาถึง")}>
            {i
              ? tr(
                  `${fmtClock(i.clock)} (${i.min}분)`,
                  `${fmtClock(i.clock)} (${i.min} min)`,
                  `${fmtClock(i.clock)} (${i.min} นาที)`,
                )
              : "-"}
          </Row>
          {p && (
            <Row label={tr("도착 약속", "Arrival promise", "สัญญาเวลาถึง")}>
              <Badge tone={p.tone}>{p.label}</Badge>
            </Row>
          )}
          <Row label={tr("속도", "Speed", "ความเร็ว")}>
            {e.kmh}
            {" km/h"}
          </Row>
          <Row label={tr("위치", "Location", "ตำแหน่ง")}>{u}</Row>
          <Row label={tr("차종", "Vehicle type", "ประเภทรถ")}>{vehicleKindName(e)}</Row>
        </div>
      )}
      {t === "route" && (
        <>
          {e.promise && <PromiseRow v={e} />}
          {e.promise &&
            e.promise.arrived === null &&
            (() => {
              let t = LEG_KM[`${e.promise.route.split(":")[1]}`];
              let n = sim.promises.status(e);
              if (!t || !n) return null;
              let r = Math.min(
                1,
                Math.max(0, (sim.clock - e.promise.departed) / Math.max(1, n.eta - e.promise.departed)),
              );
              return (
                <div className="divide-y divide-line-2">
                  <Row label={tr("운행 거리", "Distance", "ระยะทาง")}>
                    {tr(
                      `총 ${t} km 중 약 ${Math.round(t * r)} km`,
                      `~${Math.round(t * r)} of ${t} km`,
                      `~${Math.round(t * r)} จาก ${t} กม.`,
                    )}
                  </Row>
                </div>
              );
            })()}
          {m && <MovedStops v={e} />}
          {e.kind !== "van" && <DriverHours v={e} />}
          {!e.promise && !m && e.kind !== "van" && (
            <p className="mt-2 text-[11px] text-muted">
              {tr(
                "지금은 도착 약속이 없는 운행입니다(구내 작업 중이거나 지도 밖).",
                "No arrival promise on this run (on-site work or off the map).",
                "เที่ยวนี้ไม่มีสัญญาเวลาถึง (งานในไซต์หรืออยู่นอกแผนที่)",
              )}
            </p>
          )}
        </>
      )}
      {t === "load" && (
        <>
          <div className="mt-1 divide-y divide-line-2">
            <Row label={tr("적재", "Load", "บรรทุก")}>{cargoSummary(e)}</Row>
          </div>
          {e.kind !== "van" && <LoadDiagram v={e} />}
          {m && <VanDelivery v={e} />}
        </>
      )}
      {t === "log" && (
        <>
          {sim.carbon.byVehicle[e.id] && (
            <div className="mt-1 divide-y divide-line-2">
              <Row label={tr("오늘 운행", "Today", "วันนี้")}>
                {fmtNum(sim.carbon.byVehicle[e.id].km)}
                {" km · "}
                {tr(
                  `${sim.carbon.byVehicle[e.id].trips}회`,
                  `${sim.carbon.byVehicle[e.id].trips} ${plural(sim.carbon.byVehicle[e.id].trips, "trip")}`,
                  `${sim.carbon.byVehicle[e.id].trips} พัสดุ`,
                )}
                {" · CO₂e "}
                {fmtNum(sim.carbon.byVehicle[e.id].kg)}
                {" kg"}
              </Row>
            </div>
          )}
          {e.log.length > 0 ? (
            <TripLog v={e} />
          ) : (
            <p className="mt-2 text-[11px] text-muted">
              {tr("아직 운행 기록이 없습니다.", "No trip log yet.", "ยังไม่มีบันทึกการเดินทาง")}
            </p>
          )}
          <GateLogRows v={e} />
        </>
      )}
    </>
  );
}
export function MovedStops({ v: e }: any) {
  let t = sim.movedStops.get(e.id);
  return (
    <div className="mt-3">
      <SectionTitle>{tr("정차지 · 안내 시간대", "Stops · Time windows", "จุดส่ง · ช่วงเวลา")}</SectionTitle>
      <ol className="mt-1 space-y-0.5">
        {e.stops.map((n, r) => {
          let i = e.site === "TW";
          let a = i && r < e.stopIdx;
          let o = i && r === e.stopIdx;
          let s = sim.promises.vanWin(e, n.id);
          let c = a ? null : sim.promises.vanEta(e, n.id);
          let l = !!s && c !== null && c > s[1];
          return (
            <li
              className={`flex items-center gap-2 text-[11px] ${o ? "font-semibold text-ink" : a ? "text-faint" : "text-ink-2"}`}
              key={n.id}
            >
              <span className="num w-4 shrink-0 text-right text-faint">{r + 1}</span>
              <span className={`min-w-0 flex-1 truncate ${a ? "line-through" : ""}`}>
                {n.label.replace("누리마을 아파트 ", "").replace("Nuri Village Apt ", "")}
              </span>
              {t?.has(n.id) ? (
                <Badge tone="gray">{tr("이관", "Moved", "ย้ายแล้ว")}</Badge>
              ) : (
                s && (
                  <span className="num text-muted">
                    {fmtClock(s[0])}~{fmtClock(s[1])}
                  </span>
                )
              )}
              {c !== null && !t?.has(n.id) && (
                <span className={`num w-14 text-right ${l ? "text-bad" : "text-ink-2"}`}>
                  {tr("예정", "ETA", "เวลาถึง")} {fmtClock(c)}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
export function GateLogRows({ v: e }: any) {
  let t = sim.gateLog.entries.filter((t) => t.vehicle === e.id && t.t <= sim.clock).slice(0, 5);
  return t.length ? (
    <div className="mt-3">
      <SectionTitle>{tr("정문 출입", "Gate log", "บันทึกประตู")}</SectionTitle>
      <ol className="mt-1 space-y-0.5">
        {t.map((e) => (
          <li className="flex gap-2 text-[11px]" key={e.id}>
            <span className="num w-9 shrink-0 text-faint">{fmtClock(e.t)}</span>
            <span className="text-ink-2">
              {SITES[e.gate].name} {e.dir === "in" ? tr("진입", "entry", "เข้า") : tr("출차", "exit", "ออก")}
              <span className="text-muted">
                {e.dir === "in"
                  ? e.wait && e.wait >= 30
                    ? tr(
                        ` · 대기 ${Math.round(e.wait / 60)}분`,
                        ` · wait ${Math.round(e.wait / 60)} min`,
                        ` · รอ ${Math.round(e.wait / 60)} นาที`,
                      )
                    : ""
                  : e.dwell === undefined
                    ? ""
                    : tr(
                        ` · 체류 ${Math.round(e.dwell / 60)}분`,
                        ` · dwell ${Math.round(e.dwell / 60)} min`,
                        ` · อยู่ในไซต์ ${Math.round(e.dwell / 60)} นาที`,
                      )}
                {e.note ? ` · ${e.note}` : ""}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  ) : null;
}
export function PromiseRow({ v: e }: any) {
  let t = e.promise;
  let n = sim.promises.status(e);
  let r = promiseLabel(e);
  if (!n || !r) return null;
  let i = t.arrived !== null;
  return (
    <div className="mt-3">
      <SectionTitle right={<Badge tone={r.tone}>{r.label}</Badge>}>
        {tr("도착 약속", "Arrival promise", "สัญญาเวลาถึง")}
        {" · "}
        {t.dest}
      </SectionTitle>
      <div className="divide-y divide-line-2">
        <Row label={tr("약속 시간대", "Promise window", "ช่วงเวลาที่สัญญา")}>
          {fmtClock(t.win[0])}
          {" ~ "}
          {fmtClock(t.win[1])}
        </Row>
        <Row label={i ? tr("도착", "Arrived", "ถึงแล้ว") : tr("도착 예정", "ETA", "เวลาถึง")}>
          {fmtClock(n.eta)}{" "}
          <span className="text-muted">
            {tr(
              `(계획 ${fmtClock(t.planned)} · ${n.delta >= 0 ? "+" : ""}${n.delta}분)`,
              `(plan ${fmtClock(t.planned)} · ${n.delta >= 0 ? "+" : ""}${n.delta} min)`,
              `(แผน ${fmtClock(t.planned)} · ${n.delta >= 0 ? "+" : ""}${n.delta} นาที)`,
            )}
          </span>
        </Row>
        {!i && n.causes.length > 0 && (
          <Row label={tr("원인", "Cause", "สาเหตุ")}>
            {n.causes.map((e) => (e === "incident" && n.incident ? n.incident : DELAY_CAUSES[e])).join(" · ")}
          </Row>
        )}
        <Row label={tr("노선 실측 배율", "Route time factor", "ตัวคูณเวลาเส้นทาง")}>
          {(sim.promises.ratio[t.route] ?? 1.6).toFixed(2)}{" "}
          {tr("× 자유 주행", "× free flow", "× ของการจราจรคล่องตัว")}
        </Row>
      </div>
    </div>
  );
}
export function TripLog({ v: e }: any) {
  return (
    <div className="mt-3">
      <SectionTitle>{tr("운행 기록", "Trip log", "บันทึกการเดินทาง")}</SectionTitle>
      <ol className="mt-1 space-y-1">
        {e.log.slice(0, 6).map((e, t) => (
          <li className="flex gap-2 text-[11px]" key={`${e.t}-${t}`}>
            <span className="num w-9 shrink-0 text-faint">{fmtClock(e.t)}</span>
            <span className={/지연|\blate\b|\bdelay/i.test(e.text) ? "text-bad" : "text-ink-2"}>
              {e.text}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}
export const LOAD_COLORS = {
  water: "#6FA8E8",
  boxes: "#D7A86E",
  wrapped: "#C9D2E6",
  mixed: "#B58BD8",
  parcel: "#D7A86E",
  stretch: "#9FC3EA",
};
export const CARGO_LEN = {
  wing: 8.5,
  box: 11,
  reefer: 4.5,
  trailer: 26,
};
export function LoadDiagram({ v: e }: any) {
  let t: any = [];
  let n = 4;
  let r = 0;
  let i = "";
  if (e.kind === "wing") {
    t = e.cargo.map((e) => {
      let t = e ? sim.pallets.get(e) : null;
      return t
        ? ((r += t.kg),
          {
            on: true,
            title: `${ITEMS[t.item].name} · ${t.kg}kg · ${t.id}`,
            color: LOAD_COLORS[t.look] ?? "#D7A86E",
            sub: `${(t.kg / 1e3).toFixed(1)}t`,
          })
        : {
            on: false,
            title: tr("빈 자리", "Empty", "ว่างเปล่า"),
            color: "",
          };
    });
    i = tr("측면 상차 · 파렛트 8칸", "Side loading · 8 pallet slots", "ขนด้านข้าง · 8 ช่องพาเลท");
  } else if (e.kind === "box") {
    let a = cargoDoneCount(e);
    let o = Math.round((Math.max(0, a) / Math.max(1, e.cargoTotal || 1200)) * 16);
    n = 8;
    t = Array.from(
      {
        length: 16,
      },
      (e, t) => ({
        on: t % 8 < Math.ceil(o / 2) && (t < 8 || t % 8 < Math.floor(o / 2)),
        title: tr("롤테이너(약 75박스)", "Roll cage (~75 boxes)", "โรลเคจ (~75 กล่อง)"),
        color: "#D7A86E",
      }),
    );
    r = Math.max(0, a) * 2.1 + o * 38;
    i = tr(
      `롤테이너 16대 · 택배 ${fmtNum(Math.max(0, a))}박스`,
      `16 roll cages · ${fmtNum(Math.max(0, a))} parcels`,
      `โรลเคจ 16 คัน · ${fmtNum(Math.max(0, a))} พัสดุ`,
    );
  } else if (e.kind === "reefer") {
    let a = Math.floor(e.cargoDone);
    let o = Math.max(e.cargoTotal, 1);
    n = Math.ceil(o / 2);
    t = Array.from(
      {
        length: o,
      },
      (e, t) => ({
        on: t % n < Math.ceil(a / 2) && (t < n || t % n < Math.floor(a / 2)),
        title: tr("냉장 롤테이너", "Chilled roll cage", "โรลเคจแช่เย็น"),
        color: "#7FD3CB",
      }),
    );
    r = a * 180;
    i = tr(`냉장 롤테이너 ${a}/${o}`, `Chilled roll cages ${a}/${o}`, `โรลเคจแช่เย็น ${a}/${o}`);
  } else
    e.kind === "trailer" &&
      ((n = 1),
      (t = [
        {
          on: !!e.container,
          title: e.container ?? tr("공차", "Empty", "ว่างเปล่า"),
          color: "#E8453C",
          sub: e.container ?? "",
        },
      ]),
      (r = e.container ? 21800 : 0),
      (i = e.container
        ? tr(`40ft 컨테이너 ${e.container}`, `40ft container ${e.container}`, `ตู้ 40 ฟุต ${e.container}`)
        : tr("샤시만(공차)", "Chassis only (empty)", "แชสซีเปล่า (ไม่มีตู้)")));
  let a = CARGO_LEN[e.kind] ?? 10;
  let o = r / 1e3;
  return (
    <div className="mt-3">
      <SectionTitle right={`${o.toFixed(1)} / ${a} t`}>
        {tr("적재도", "Load plan", "แผนการบรรทุก")}
      </SectionTitle>
      <div className="flex items-stretch gap-1">
        <div className="grid w-6 shrink-0 place-items-center rounded-l-lg rounded-r-sm bg-line text-[9.5px] font-semibold text-muted [writing-mode:vertical-rl]">
          {tr("운전석", "Cab", "หัวเก๋ง")}
        </div>
        <div
          className="grid flex-1 gap-1 rounded-md border border-line p-1"
          style={{
            gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))`,
          }}
        >
          {t.map((e, t) => (
            <div
              title={e.title}
              className={`num grid h-7 place-items-center truncate rounded-[5px] text-[9.5px] font-semibold ${e.on ? "text-ink" : "border border-dashed border-line text-faint"}`}
              style={
                e.on
                  ? {
                      background: e.color,
                    }
                  : undefined
              }
              key={t}
            >
              {e.on ? (e.sub ?? "") : ""}
            </div>
          ))}
        </div>
      </div>
      <Bar value={o / a} tone={o > a ? "red" : o > a * 0.85 ? "amber" : "blue"} className="mt-1.5" />
      <div className="mt-1 text-[10.5px] text-muted">{i}</div>
      <AxleLoads v={e} payload={o} />
    </div>
  );
}
export const AXLE_SPECS = {
  wing: [
    [tr("앞축", "Front", "หน้า"), 1, 3.2, 0.3],
    [tr("뒤축", "Rear", "หลัง"), 1, 3, 0.7],
  ],
  reefer: [
    [tr("앞축", "Front", "หน้า"), 1, 3.4, 0.32],
    [tr("뒤축", "Rear", "หลัง"), 1, 3.3, 0.68],
  ],
  box: [
    [tr("앞축", "Front", "หน้า"), 1, 4.2, 0.25],
    [tr("뒤축", "Rear", "หลัง"), 2, 4.8, 0.75],
  ],
  trailer: [
    [tr("조향축", "Steer", "เพลาบังคับเลี้ยว"), 1, 5, 0.04],
    [tr("구동축", "Drive", "เพลาขับ"), 2, 4.5, 0.43],
    [tr("트레일러축", "Trailer", "เทรลเลอร์"), 2, 4.5, 0.53],
  ],
};
export const AXLE_W = 10;
export const AXLE_H = 40;
export function AxleLoads({ v: e, payload: t }: any) {
  let n = AXLE_SPECS[e.kind];
  if (!n) return null;
  let r = n.map(([e, n, r, i]: any) => ({
    label: e,
    n,
    per: (r + t * i) / n,
  }));
  let i = r.reduce((e, t) => e + t.per * t.n, 0);
  let a = r.some((e) => e.per > AXLE_W) || i > AXLE_H;
  return (
    <div className="mt-2 rounded-lg bg-[#FAFBFE] px-2 py-1.5 ring-1 ring-line">
      <div className="flex items-center justify-between text-[10.5px]">
        <span className="font-semibold text-ink-2">
          {tr("축중(예시)", "Axle load (example)", "น้ำหนักลงเพลา (ตัวอย่าง)")}
        </span>
        <span className={`num ${a ? "font-semibold text-bad" : "text-muted"}`}>
          {tr(
            `총중량 ${i.toFixed(1)} / ${AXLE_H} t${a ? " · 초과" : ""}`,
            `Gross weight ${i.toFixed(1)} / ${AXLE_H} t${a ? " · over" : ""}`,
            `น้ำหนักรวม ${i.toFixed(1)} / ${AXLE_H} ตัน${a ? " · เกิน" : ""}`,
          )}
        </span>
      </div>
      <div className="mt-1 space-y-1">
        {r.map((e) => (
          <div className="flex items-center gap-2 text-[10.5px]" key={e.label}>
            <span className="w-[66px] shrink-0 text-muted">
              {e.label}
              {e.n > 1 ? ` ×${e.n}` : ""}
            </span>
            <div className="relative h-1.5 flex-1 rounded-full bg-line-2">
              <div
                className={`h-full rounded-full ${e.per > AXLE_W ? "bg-bad" : e.per > AXLE_W * 0.85 ? "bg-warn" : "bg-brand"}`}
                style={{
                  width: `${Math.min(100, (e.per / (AXLE_W * 1.2)) * 100)}%`,
                }}
              />
              <span
                className="absolute -top-0.5 h-2.5 w-px bg-ink-2"
                style={{
                  left: `${(1 / 1.2) * 100}%`,
                }}
                title={tr("축 하나 기준 10t", "Limit 10 t per axle", "จำกัด 10 ตันต่อเพลา")}
              />
            </div>
            <span className="num w-12 shrink-0 text-right text-ink-2">
              {e.per.toFixed(1)}
              {" t"}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
export function DriverHours({ v: e }: any) {
  let t = (e) => Math.round((e * 12) / 60);
  let n = (e) =>
    e >= 60
      ? tr(
          `${Math.floor(e / 60)}시간 ${e % 60}분`,
          `${Math.floor(e / 60)} h ${e % 60} min`,
          `${Math.floor(e / 60)} ชม. ${e % 60} นาที`,
        )
      : tr(`${e}분`, `${e} min`, `${e} นาที`);
  let r = t(e.driveT);
  let i = t(Math.max(0, 600 - e.driveT));
  let a = e.rest;
  let o = a?.area ? REST_AREAS.find((e) => e.id === a.area) : null;
  let s = e.driveT > 600;
  return (
    <div className="mt-3">
      <SectionTitle>{tr("운전 시간 · 휴게", "Driving time · Rest", "เวลาขับ · การพัก")}</SectionTitle>
      <Bar
        value={Math.min(1, e.driveT / 600)}
        tone={s ? "red" : e.driveT > 400 ? "amber" : "green"}
        className="mt-1.5"
      />
      <div className="mt-1 divide-y divide-line-2">
        <Row label={tr("연속 운전", "Continuous driving", "ขับต่อเนื่อง")}>
          {n(r)}
          {" / "}
          {tr("2시간", "2 h", "2 ชม.")}
        </Row>
        <Row label={tr("다음 휴게까지", "Next rest in", "พักครั้งถัดไปใน")}>
          {a ? (
            a.area ? (
              a.parked ? (
                tr(
                  `휴게 중 · ${Math.max(1, t(a.dur - a.t))}분 남음`,
                  `Resting · ${Math.max(1, t(a.dur - a.t))} min left`,
                  `กำลังพัก · เหลือ ${Math.max(1, t(a.dur - a.t))} นาที`,
                )
              ) : (
                tr(
                  `${o?.name ?? "휴게소"} 진입 중`,
                  `Entering ${o?.name ?? "rest area"}`,
                  `กำลังเข้า${o?.name ?? "จุดพักรถ"}`,
                )
              )
            ) : a.dur < 75 ? (
              tr("기사 교대 중", "Driver swap", "สลับคนขับ")
            ) : (
              tr("구내 휴게 중", "Resting on site", "พักในไซต์")
            )
          ) : s ? (
            <span className="text-bad">
              {tr(
                "2시간 초과 · 다음 휴게소에서 휴식",
                "Over 2 h · rest at next stop",
                "เกิน 2 ชม. · พักที่จุดถัดไป",
              )}
            </span>
          ) : (
            `${n(i)}`
          )}
        </Row>
        <Row label={tr("오늘 휴게", "Rests today", "จำนวนครั้งที่พักวันนี้")}>
          {tr(
            `${e.rests}회${e.swaps ? ` · 기사 교대 ${e.swaps}회` : ""}`,
            `${e.rests}${e.swaps ? ` · ${e.swaps} driver ${plural(e.swaps, "swap")}` : ""}`,
            `${e.rests}${e.swaps ? ` · สลับคนขับ ${e.swaps} ครั้ง` : ""}`,
          )}
        </Row>
      </div>
    </div>
  );
}
export function DropPlanChips({ plan: e }: any) {
  let t = e.dropConfidence >= 0.6 ? e.drop : "confirm";
  return (
    <span className="flex flex-wrap gap-1">
      <Badge tone={t === "confirm" ? "amber" : t === "reschedule" ? "gray" : "blue"}>{DROP_SHORT[t]}</Badge>
      {e.noBell > 0.5 && (
        <Badge tone="amber">{tr("벨·노크 금지", "No bell/knock", "ห้ามกดกริ่ง/เคาะ")}</Badge>
      )}
      {e.fragile > 0.5 && <Badge tone="red">{tr("취급주의", "Fragile", "ระวังแตก")}</Badge>}
      {e.callFirst > 0.5 && <Badge tone="blue">{tr("연락 요청", "Call first", "โทรก่อน")}</Badge>}
      <span className="num text-[10.5px] text-faint">{e.dropConfidence.toFixed(2)}</span>
    </span>
  );
}
export function VanDelivery({ v: e }: any) {
  return (
    <>
      <SectionTitle
        right={
          <span className="flex items-center gap-1">
            <SparklesIcon size={11} />
            {tr("Jev 해석", "Jev reading", "Jev กำลังอ่าน")}
          </span>
        }
      >
        {tr("배송 메모", "Delivery notes", "โน้ตการจัดส่ง")}
      </SectionTitle>
      <div className="space-y-1.5">
        {e.stops.map((t, n) => {
          let r = e.memos[t.id];
          let i = e.site === "TW" && n === e.stopIdx;
          return (
            <div
              className={`rounded-lg px-2 py-1.5 text-[11.5px] ${i ? "bg-brand-soft" : n < e.stopIdx && e.site === "TW" ? "opacity-55" : ""}`}
              key={t.id}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-ink">{t.label}</span>
                {r?.status === "pending" && (
                  <LoaderCircleIcon size={11} className="animate-spin text-muted" />
                )}
              </div>
              <div className="mt-0.5 text-muted">
                {r?.text
                  ? `“${r.text}”`
                  : tr("메모 없음 · 문 앞", "No note · doorstep", "ไม่มีโน้ต · หน้าประตู")}
              </div>
              {r?.plan && (
                <div className="mt-1">
                  <DropPlanChips plan={r.plan} />
                </div>
              )}
              {r?.status === "error" && !r.plan && (
                <div className="mt-0.5 text-[11px] text-faint">
                  {JEV.on
                    ? tr("Jev 해석 실패", "Jev reading failed", "Jev อ่านไม่สำเร็จ")
                    : tr("Jev 꺼짐", "Jev off", "Jev ปิด")}
                  {tr(" · 기본 규칙(문 앞)", " · default rule (doorstep)", " · กฎเริ่มต้น (หน้าประตู)")}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
