import {
  ArrowDownToLineIcon,
  BotIcon,
  BoxIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  DoorOpenIcon,
  HandIcon,
  HouseIcon,
  LayersIcon,
  MapPinIcon,
  PauseIcon,
  PlaneIcon,
  PlayIcon,
  ScanLineIcon,
  ShipIcon,
  SplitIcon,
  TrainFrontIcon,
  TruckIcon,
  WarehouseIcon,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Html } from "@/three/html";
import { SITES } from "@/lib/data/sites";
import { siteFlow } from "@/lib/flow/site-flows";
import { tr } from "@/lib/i18n";
import { useUi } from "@/store/ui-store";
export const FLOW_ICONS = {
  gate: <DoorOpenIcon size={14} />,
  dock: <WarehouseIcon size={14} />,
  scan: <ScanLineIcon size={14} />,
  down: <ArrowDownToLineIcon size={14} />,
  rack: <LayersIcon size={14} />,
  robot: <BotIcon size={14} />,
  hand: <HandIcon size={14} />,
  box: <BoxIcon size={14} />,
  sort: <SplitIcon size={14} />,
  truck: <TruckIcon size={14} />,
  ship: <ShipIcon size={14} />,
  train: <TrainFrontIcon size={14} />,
  plane: <PlaneIcon size={14} />,
  home: <HouseIcon size={14} />,
  site: <MapPinIcon size={14} />,
};
export const FLOW_STEP_MS = 7e3;
export function focusFlowStep(e, t) {
  let n = useUi.getState();
  if ((n.setFlowStep(e.key), t.view === "network")) {
    let t = e.key.slice(4);
    n.setSite(t);
    return;
  }
  let r = e.focus();
  r.sel ? n.select(r.sel, t.site) : r.zone && n.goZone(r.zone.x, r.zone.z, r.zone.d, t.site);
}
export function FlowStrip() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.site);
  let t = useUi((e) => e.view);
  let n = useUi((e) => e.tour);
  let r = useUi((e) => e.flowStep);
  let i = useUi((e) => e.center);
  let [a, o]: any = useState(true);
  let [s, c]: any = useState({
    view: t,
    site: e,
  });
  let l =
    n === null
      ? {
          view: t,
          site: e,
        }
      : s;
  let u = siteFlow(l.site, l.view);
  let d = useRef(0);
  let [, f]: any = useState(0);
  if (
    (useEffect(() => {
      if (n === null) return;
      d.current = performance.now();
      let e = window.setTimeout(() => {
        let e = useUi.getState();
        if (e.tour === null) return;
        let t = siteFlow(s.site, s.view);
        let r = (n + 1) % t.length;
        focusFlowStep(t[r], s);
        e.setTour(r);
      }, FLOW_STEP_MS);
      let t = window.setInterval(() => f((e) => e + 1), 200);
      return () => {
        window.clearTimeout(e);
        window.clearInterval(t);
      };
    }, [n, s]),
    useEffect(() => {
      let n = useUi.getState();
      n.tour === null
        ? n.setFlowStep(null)
        : s.view === "site" && (t !== "site" || e !== s.site) && n.setTour(null);
    }, [e, t, s]),
    useEffect(() => {
      i && useUi.getState().tour !== null && useUi.getState().setTour(null);
    }, [i]),
    i)
  )
    return null;
  let p = () => {
    let n = {
      view: t,
      site: e,
    };
    c(n);
    d.current = performance.now();
    focusFlowStep(siteFlow(n.site, n.view)[0], n);
    useUi.getState().setTour(0);
  };
  let m = () => useUi.getState().setTour(null);
  let h = n === null ? u.findIndex((e) => e.key === r) : n;
  let ee = n === null ? 0 : Math.min(1, (performance.now() - d.current) / FLOW_STEP_MS);
  let g =
    l.view === "network"
      ? tr("네트워크 흐름", "Network flow", "การไหลของเครือข่าย")
      : tr(
          `${SITES[l.site].name} 현장 흐름`,
          `${SITES[l.site].name} · Site flow`,
          `${SITES[l.site].name} · การไหลในไซต์`,
        );
  return (
    <section
      className="panel pointer-events-auto absolute left-4 top-[148px] z-20 w-[236px] overflow-hidden"
      aria-label={tr("현장 흐름", "Site flow", "การไหลในไซต์")}
    >
      <div className="flex items-center gap-2 px-3 pb-2 pt-2.5">
        <span className="min-w-0 flex-1 truncate text-[12.5px] font-semibold text-ink">{g}</span>
        <button
          type="button"
          onClick={n === null ? p : m}
          className={`flex h-6 items-center gap-1 rounded-md px-2 text-[11px] font-semibold transition-colors ${n === null ? "bg-brand-soft text-brand hover:bg-brand hover:text-white" : "bg-brand text-white"}`}
          aria-pressed={n !== null}
        >
          {n === null ? <PlayIcon size={11} /> : <PauseIcon size={11} />}
          {n === null ? tr("투어 재생", "Play tour", "เล่นทัวร์") : tr("투어 멈춤", "Stop tour", "หยุดทัวร์")}
        </button>
        <button
          type="button"
          aria-label={a ? tr("접기", "Collapse", "ย่อ") : tr("펼치기", "Expand", "ขยาย")}
          title={a ? tr("접기", "Collapse", "ย่อ") : tr("펼치기", "Expand", "ขยาย")}
          onClick={() => o(!a)}
          className="grid h-6 w-6 place-items-center rounded-md text-muted hover:bg-line-2 hover:text-ink"
        >
          {a ? <ChevronUpIcon size={14} /> : <ChevronDownIcon size={14} />}
        </button>
      </div>
      {n !== null && (
        <div className="mx-3 mb-1.5 h-[3px] overflow-hidden rounded-full bg-line-2">
          <div
            className="h-full rounded-full bg-brand"
            style={{
              width: `${ee * 100}%`,
            }}
          />
        </div>
      )}
      {a && (
        <ol
          className="scroll-thin overflow-y-auto px-2 pb-1"
          style={{
            maxHeight: "min(440px, calc(100vh - 420px - var(--tl, 0px)))",
          }}
        >
          {u.map((e, t) => {
            let r = t === h;
            let i = t === u.length - 1;
            return (
              <li className="relative" key={e.key}>
                {!i && (
                  <span
                    className={`absolute left-[19px] top-[30px] bottom-[-4px] w-[2px] rounded-full ${r ? "bg-brand/40" : "bg-line"}`}
                    aria-hidden
                  />
                )}
                <button
                  type="button"
                  onClick={() => {
                    n !== null && m();
                    focusFlowStep(e, l);
                  }}
                  className={`flex w-full items-start gap-2.5 rounded-lg px-1.5 py-1.5 text-left transition-colors ${r ? "bg-brand-soft" : "hover:bg-line-2"}`}
                >
                  <span
                    className={`relative grid h-[26px] w-[26px] shrink-0 place-items-center rounded-full ${r ? "bg-brand text-white" : "bg-line-2 text-ink-2"}`}
                  >
                    {FLOW_ICONS[e.icon]}
                  </span>
                  <span className="min-w-0 flex-1 leading-tight">
                    <span className="flex items-baseline gap-1.5">
                      <span className={`truncate text-[12px] font-semibold ${r ? "text-brand" : "text-ink"}`}>
                        {e.label}
                      </span>
                      <span className="num ml-auto shrink-0 text-[11.5px] font-bold text-ink">{e.count}</span>
                    </span>
                    <span className="mt-0.5 block truncate text-[10.5px] text-muted">{e.status}</span>
                    {r && <span className="mt-1 block text-[10.5px] leading-snug text-ink-2">{e.desc}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      <div className="border-t border-line px-3 py-1.5 text-[10px] text-faint">
        {tr(
          "가상 데이터 · 실제 공정 단계를 본뜬 시뮬레이션",
          "Simulated data · modeled on real process steps",
          "ข้อมูลจำลอง · อ้างอิงขั้นตอนการทำงานจริง",
        )}
      </div>
    </section>
  );
}
export const FLOW_CAM_OFFSETS = {
  "gj-sort": [-22, -30],
  "ic-pick": [418, -28],
  "in-sort": [-500, -34],
  "bs-sts": [255, 300],
  "bs-agv": [255, 278],
  "dj-qc": [612, -40],
  "dj-put": [628, -54],
  "dj-pick": [664, -54],
};
export const FLOW_CAM_NUDGE = {
  "in-load": [0, 12],
  "in-chute": [10, 0],
};
export const FLOW_CAM_DIST = {
  "gj-store": 15,
  "gj-sort": 15,
  "ic-amr": 17,
  "ic-pick": 16,
  "ic-pack": 15,
  "dj-store": 16,
  "dj-put": 15,
  "dj-pick": 15,
  "dj-qc": 14,
  "bs-sts": 32,
  "bs-rail": 20,
  "ap-stand": 20,
  "ap-land": 24,
  "ap-screen": 16,
  "tw-door": 14,
};
export const FLOW_WIDE_STEPS = new Set(["bs-yard", "ap-takeoff"]);
export function FlowStepChips() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.view);
  let t = useUi((e) => e.site);
  let n = useUi((e) => e.labels);
  let r = useUi((e) => e.lens);
  if (!n || r === "vehicles" || e !== "site") return null;
  let i = siteFlow(t, "site").filter((e) => !FLOW_WIDE_STEPS.has(e.key));
  return (
    <group>
      {i.map((e) => {
        let n = (e.focus() as any).zone;
        let r = FLOW_CAM_OFFSETS[e.key] ?? (n ? [n.x, n.z] : null);
        if (!r) return null;
        let [i, a]: any = FLOW_CAM_NUDGE[e.key] ?? [0, 0];
        return (
          <group position={[r[0] + i, FLOW_CAM_DIST[e.key] ?? 9, r[1] + a]} key={e.key}>
            <Html center zIndexRange={[13, 0]}>
              <button
                type="button"
                className="v-chip tone-blue fac-chip"
                title={e.desc}
                onClick={() =>
                  focusFlowStep(e, {
                    view: "site",
                    site: t,
                  })
                }
              >
                <i />
                <b>{e.label}</b>
                <span className="num">{e.count}</span>
                <em>{e.status}</em>
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
