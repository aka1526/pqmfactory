import { ChevronRightIcon } from "lucide-react";
import { SITES } from "@/lib/data/sites";
import { plural, tr } from "@/lib/i18n";
import { isIdleLabel, listPeople, listRobots } from "@/lib/labels/people";
import {
  dockInfo,
  forkliftDetail,
  forkliftStatus,
  promiseLabel,
  siteCode,
  vehicleEta,
  vehicleService,
  vehicleSlotLabel,
  vehicleStatus,
} from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { Badge, Bar, Dot } from "@/ui/primitives";
export function OpsItem({
  title: e,
  sub: t,
  tone: n,
  text: r,
  chip: i,
  value: a,
  right: o,
  onClick: s,
  active: c,
}: any) {
  return (
    <button
      type="button"
      onClick={s}
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-[7px] text-left text-[12px] ${c ? "bg-brand-soft" : "hover:bg-line-2"}`}
    >
      <span className="w-[62px] shrink-0 leading-tight">
        <span className="block font-semibold text-ink">{e}</span>
        <span className="block truncate text-[10.5px] text-faint">{t}</span>
      </span>
      <Dot tone={n} />
      <span className="min-w-0 flex-1 truncate text-ink-2">{r}</span>
      <Badge tone={n} className="min-w-[64px] max-w-[132px] shrink-0 justify-center">
        <span className="min-w-0 truncate">{i}</span>
      </Badge>
      <span className="w-[52px] shrink-0">
        {a !== undefined && <Bar value={a} tone={n === "amber" ? "amber" : "green"} />}
        <span className="num block text-right text-[10.5px] text-muted">{o}</span>
      </span>
      <ChevronRightIcon size={13} className="shrink-0 text-faint" />
    </button>
  );
}
export function OpsPanel() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.opsTab);
  let t = useUi((e) => e.site);
  let n = useUi((e) => e.view);
  let r = useUi((e) => e.selected);
  let i = useUi.getState().select;
  let a =
    t === "GJ"
      ? [...sim.bays, ...sim.docks, ...sim.slots]
      : t === "IC"
        ? [...sim.icBays, ...sim.icReefers]
        : t === "IN" || t === "TW"
          ? [...sim.inDocks, ...sim.inSlots]
          : t === "AP"
            ? sim.apDocks
            : t === "DJ"
              ? sim.djDocks
              : [];
  let o = a.filter((e) => e.vehicle && sim.vehicle(e.vehicle)?.site === t).length;
  let s = sim.forklifts.filter((e) => (t === "GJ" || t === "IC" ? e.site === t : false));
  let c = t === "DJ" ? sim.djwh.equip : [];
  let l =
    s.filter((e) => e.status !== "idle" && e.status !== "parking").length +
    c.filter((e) => !isIdleLabel(e.task)).length;
  let u = listRobots(t, n === "network").filter((e) => e.sel.kind !== "equip");
  let d = listPeople(t, n === "network");
  let f = (e) =>
    /하차|입고|unloading|inbound/i.test(e) && !/상차|(^|[^n])loading/i.test(e)
      ? "in"
      : /대전|항공|daejeon|\bair\b/i.test(e)
        ? "both"
        : "out";
  let p = sim.vehicles.filter(
    (e) =>
      e.visible &&
      (n === "network" || e.site === t || e.dest === t || (t === "TW" && e.home === "IN" && e.site === "TW")),
  );
  let m = {
    unloading: 0,
    loading: 0,
    delivering: 1,
    craning: 1,
    closing: 2,
    docking: 3,
    inbound: 4,
    gate: 5,
    enroute: 6,
    highway: 7,
    departing: 8,
    returning: 8,
    waiting: 9,
    yard: 9,
  };
  let h = (e) => {
    let t = sim.promises.status(e);
    return t?.state === "late" ? 0 : t?.state === "risk" ? 1 : 2;
  };
  p.sort((e, t) => h(e) - h(t) || (m[e.phase] ?? 9) - (m[t.phase] ?? 9) || e.id.localeCompare(t.id));
  let ee = [
    {
      key: "docks",
      label: tr("도크", "Docks", "ด็อก"),
      count: `${o}/${a.length}`,
    },
    {
      key: "vehicles",
      label: tr("트럭", "Trucks", "รถบรรทุก"),
      count: String(p.length),
    },
    {
      key: "forklifts",
      label: t === "DJ" ? tr("장비", "Equipment", "อุปกรณ์") : tr("지게차", "Forklifts", "โฟล์คลิฟต์"),
      count: `${l}/${s.length + c.length}`,
    },
    {
      key: "robots",
      label: tr("로봇", "Robots", "หุ่นยนต์"),
      count: String(u.length),
    },
    {
      key: "people",
      label: tr("사람", "People", "คน"),
      count: String(d.length),
    },
  ];
  let g = (e, t) => r?.kind === e && r.id === t;
  let _ = (e) => <div className="px-2 py-6 text-center text-[12px] text-muted">{e}</div>;
  return (
    <section
      className="panel pointer-events-auto absolute right-4 z-20 w-[412px] p-2"
      style={{
        bottom: "calc(1rem + var(--tl, 0px))",
      }}
      aria-label={tr("운영 현황", "Operations status", "สถานะการปฏิบัติงาน")}
    >
      <div className="flex items-center justify-between px-1 pb-1.5">
        <div className="flex gap-1 rounded-lg bg-line-2 p-0.5" role="tablist">
          {ee.map((t) => (
            <button
              type="button"
              role="tab"
              aria-selected={e === t.key}
              onClick={() => useUi.getState().setTab(t.key)}
              className={`whitespace-nowrap rounded-md px-1.5 py-1 text-[11.5px] font-semibold ${e === t.key ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
              key={t.key}
            >
              {t.label} <span className="num font-medium text-muted">{t.count}</span>
            </button>
          ))}
        </div>
        <span className="truncate pl-1 text-[10.5px] text-muted">
          {n === "network" ? tr("전국", "National", "ทั่วประเทศ") : SITES[t].code}
        </span>
      </div>
      <div className="scroll-thin h-[178px] overflow-y-auto">
        {e === "docks" &&
          (a.length
            ? a.map((e, t) => {
                let n = dockInfo(e.id);
                let r = n.vehicle;
                let o = r && r.site === n.site;
                let s = f(n.type);
                let c = t > 0 ? f(dockInfo(a[t - 1].id).type) : "";
                return (
                  <div key={e.id}>
                    {s !== c && (
                      <div className="px-2 pb-0.5 pt-1.5 text-[10.5px] font-bold text-faint">
                        {s === "in"
                          ? tr("입고 · 하차", "Inbound · unloading", "ขาเข้า · ขนลง")
                          : s === "out"
                            ? tr("출고 · 상차", "Outbound · loading", "ขาออก · ขนขึ้น")
                            : tr("입출고", "Inbound/outbound", "ขาเข้า/ขาออก")}
                      </div>
                    )}
                    <OpsItem
                      title={e.id}
                      sub={n.type
                        .replace(/^(윙바디|Wing-body) /, "")
                        .replace(/ (도크|dock)$/, "")
                        .replace(/^[a-z]/, (e) => e.toUpperCase())}
                      tone={n.tone}
                      text={
                        r
                          ? `${r.id} · ${vehicleService(r)}`
                          : tr("배정 차량 없음", "No vehicle assigned", "ยังไม่กำหนดรถ")
                      }
                      chip={n.status}
                      value={o && r.cargoTotal ? r.cargoDone / r.cargoTotal : undefined}
                      right={o ? `${Math.floor(r.cargoDone)}/${r.cargoTotal}` : ""}
                      onClick={() =>
                        i(
                          {
                            kind: "dock",
                            id: e.id,
                          },
                          n.site,
                        )
                      }
                      active={g("dock", e.id)}
                      key={e.id}
                    />
                  </div>
                );
              })
            : _(
                tr(
                  "이 거점은 도크 대신 안벽 크레인을 씁니다",
                  "This site uses quay cranes instead of docks",
                  "ไซต์นี้ใช้เครนหน้าท่าแทนด็อก",
                ),
              ))}
        {e === "docks" &&
          t === "DJ" &&
          sim.djYard.map((e) => {
            let t = e.vehicle ? sim.vehicle(e.vehicle) : null;
            return (
              <OpsItem
                title={e.id}
                sub={tr("야드 대기", "Yard wait", "รอในลาน")}
                tone={t ? "amber" : "gray"}
                text={
                  t
                    ? tr(`${t.id} · 도크 배정 대기`, `${t.id} · awaiting dock`, `${t.id} · รอด็อก`)
                    : tr("비어 있음", "Empty", "ว่างเปล่า")
                }
                chip={t ? tr("대기 중", "Waiting", "กำลังรอ") : tr("비어 있음", "Empty", "ว่างเปล่า")}
                right=""
                onClick={() =>
                  t &&
                  i(
                    {
                      kind: "vehicle",
                      id: t.id,
                    },
                    "DJ",
                  )
                }
                active={false}
                key={e.id}
              />
            );
          })}
        {e === "forklifts" &&
          (s.length
            ? s.map((e) => {
                let t = forkliftStatus(e);
                return (
                  <OpsItem
                    title={e.id}
                    sub={SITES[e.site].code}
                    tone={t.tone}
                    text={forkliftDetail(e)}
                    chip={t.label}
                    value={e.battery / 100}
                    right={`${Math.round(e.battery)}%`}
                    onClick={() =>
                      i(
                        {
                          kind: "forklift",
                          id: e.id,
                        },
                        e.site,
                      )
                    }
                    active={g("forklift", e.id)}
                    key={e.id}
                  />
                );
              })
            : null)}
        {e === "forklifts" &&
          c.map((e) => (
            <OpsItem
              title={e.id}
              sub={
                e.kind === "reach"
                  ? tr("리치트럭", "Reach truck", "รีชทรัค")
                  : tr("지게차", "Forklift", "โฟล์คลิฟต์")
              }
              tone={isIdleLabel(e.task) ? "gray" : "green"}
              text={e.task}
              chip={
                isIdleLabel(e.task)
                  ? tr("대기", "Idle", "ว่าง")
                  : e.kind === "reach"
                    ? /^(반출|retriev)/i.test(e.task)
                      ? tr("반출", "Retrieve", "เบิกออก")
                      : tr("적치", "Put-away", "จัดเก็บ")
                    : tr("운반", "Moving", "กำลังเคลื่อนที่")
              }
              value={e.battery / 100}
              right={`${Math.round(e.battery)}%`}
              onClick={() =>
                i(
                  {
                    kind: "equip",
                    id: e.id,
                  },
                  "DJ",
                )
              }
              active={g("equip", e.id)}
              key={e.id}
            />
          ))}
        {e === "forklifts" &&
          !s.length &&
          !c.length &&
          _(tr("이 거점에는 지게차가 없습니다", "No forklifts at this site", "ไซต์นี้ไม่มีโฟล์คลิฟต์"))}
        {e === "robots" &&
          (u.length
            ? u.map((e) => (
                <OpsItem
                  title={e.title}
                  sub={e.sub}
                  tone={e.tone}
                  text={e.status}
                  chip={
                    e.tone === "gray" ? tr("대기", "Idle", "ว่าง") : tr("작업 중", "Working", "กำลังทำงาน")
                  }
                  value={e.battery === null ? undefined : e.battery / 100}
                  right={e.battery === null ? "" : `${Math.round(e.battery)}%`}
                  onClick={() => i(e.sel, e.site ?? undefined)}
                  active={g(e.sel.kind, e.sel.id)}
                  key={e.id}
                />
              ))
            : _(tr("이 거점에는 로봇이 없습니다", "No robots at this site", "ไซต์นี้ไม่มีหุ่นยนต์")))}
        {e === "people" &&
          (d.length
            ? d.map((e) => (
                <OpsItem
                  title={e.name}
                  sub={e.role}
                  tone={e.tone}
                  text={e.doing}
                  chip={
                    e.shift === "-"
                      ? tr("주민", "Resident", "ผู้พักอาศัย")
                      : e.tone === "gray"
                        ? tr("대기", "Idle", "ว่าง")
                        : tr("근무 중", "On duty", "ปฏิบัติงานอยู่")
                  }
                  right={e.rate === "-" ? (e.shift === "-" ? "" : e.shift.slice(0, 5)) : e.rate}
                  onClick={() => i(e.sel, e.site ?? undefined)}
                  active={g("mover", e.id)}
                  key={e.id}
                />
              ))
            : _(
                tr(
                  "지금 이 거점에 사람이 없습니다",
                  "Nobody at this site right now",
                  "ตอนนี้ไม่มีคนที่ไซต์นี้",
                ),
              ))}
        {e === "vehicles" &&
          (p.length
            ? p.map((e) => {
                let t = vehicleStatus(e);
                let n = vehicleEta(e);
                let r = promiseLabel(e);
                let a = r && (r.tone === "amber" || r.tone === "red") && !/도착|arrived/i.test(r.label);
                let o = e.phase === "unloading" || e.phase === "loading";
                let s =
                  e.phase === "highway"
                    ? `${siteCode(e.site)} → ${siteCode(e.dest)}`
                    : e.site === "TW"
                      ? (e.stops[e.stopIdx]?.label ?? tr("복귀", "Returning", "กำลังกลับ"))
                      : `${siteCode(e.site)} · ${vehicleSlotLabel(e)}`;
                return (
                  <OpsItem
                    title={e.id}
                    sub={vehicleService(e)}
                    tone={a ? r.tone : t.tone}
                    text={s}
                    chip={a ? tr(`${t.label} · ${r.label}`, r.label) : t.label}
                    value={
                      o
                        ? e.cargoDone / e.cargoTotal
                        : e.site === "TW"
                          ? e.delivered / Math.max(1, e.stops.length)
                          : undefined
                    }
                    right={
                      o
                        ? `${Math.floor(e.cargoDone)}/${e.cargoTotal}`
                        : e.site === "TW"
                          ? tr(
                              `${e.delivered}/${e.stops.length}곳`,
                              `${e.delivered}/${e.stops.length} ${plural(e.stops.length, "stop")}`,
                              `${e.delivered}/${e.stops.length} จุด`,
                            )
                          : n
                            ? tr(`${n.min}분`, `${n.min} min`, `${n.min} นาที`)
                            : ""
                    }
                    onClick={() =>
                      i(
                        {
                          kind: "vehicle",
                          id: e.id,
                        },
                        e.site,
                      )
                    }
                    active={g("vehicle", e.id)}
                    key={e.id}
                  />
                );
              })
            : _(
                tr(
                  "지금 이 거점에 차량이 없습니다",
                  "No vehicles at this site right now",
                  "ตอนนี้ไม่มีรถที่ไซต์นี้",
                ),
              ))}
      </div>
    </section>
  );
}
