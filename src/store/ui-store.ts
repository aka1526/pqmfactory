import { create } from "zustand";
import { useFactory } from "@/factory/store";
import { tr } from "@/lib/i18n";
import { sim } from "@/lib/sim/world";
export const useUi = create<any>((e, t) => ({
  tick: 0,
  site: "GJ",
  view: "site",
  speed: 1,
  selected: null,
  hovered: null,
  follow: false,
  tracked: "TR-2205",
  trackMode: "story",
  opsTab: "vehicles",
  cam: null,
  toast: null,
  env: {
    season: "auto",
    time: "auto",
    weather: "auto",
  },
  setEnv: (n) =>
    e({
      env: {
        ...t().env,
        ...n,
      },
    }),
  jevOpen: false,
  setJevOpen: (t) =>
    e({
      jevOpen: t,
    }),
  select: (n, r) => {
    // picking a machine from search: open its card and fly the camera to it on the factory
    // plot; ERP machines that are not on the layout yet just fly to the factory overview
    if (n?.kind === "machine") {
      void import("@/scene/factory/factory-site").then((m) => {
        const item = useFactory.getState().items.find((x) => x.id === n.id);
        item ? m.showMachineInWorld(item) : m.flyToFactory();
      });
      return;
    }
    let i: any = {
      selected: n,
      follow:
        !!n &&
        (n.kind === "vehicle" ||
          n.kind === "forklift" ||
          n.kind === "story" ||
          n.kind === "aircraft" ||
          n.kind === "mover" ||
          n.kind === "robot" ||
          n.kind === "equip"),
      view: "site",
    };
    n?.kind === "vehicle" && ((i.tracked = n.id), (i.trackMode = "vehicle"));
    n?.kind === "story" &&
      (i.trackMode = n.id === "sea" || n.id === "air" || n.id === "ret" ? n.id : "story");
    n?.kind === "site" ? (i.site = n.id) : r && (i.site = r);
    e(i);
    e({
      cam: {
        cmd: "focus",
        n: (t().cam?.n ?? 0) + 1,
      },
    });
  },
  hover: (n) => {
    let r = t().hovered;
    (r?.id !== n?.id || r?.kind !== n?.kind) &&
      (e({
        hovered: n,
      }),
      (document.body.style.cursor = n ? "pointer" : ""));
  },
  setFollow: (t) =>
    e({
      follow: t,
    }),
  setTab: (t) =>
    e({
      opsTab: t,
    }),
  setSite: (n) => {
    e({
      site: n,
      selected: null,
      follow: false,
      view: "site",
    });
    e({
      cam: {
        cmd: "site",
        n: (t().cam?.n ?? 0) + 1,
      },
    });
  },
  showNetwork: () => {
    e({
      selected: null,
      follow: false,
      view: "network",
    });
    e({
      cam: {
        cmd: "network",
        n: (t().cam?.n ?? 0) + 1,
      },
    });
  },
  setSpeed: (t) =>
    e({
      speed: t,
    }),
  followStory: () =>
    t().select({
      kind: "story",
      id: "story",
    }),
  setTrackMode: (t) =>
    e({
      trackMode: t,
    }),
  camera: (n) =>
    e({
      cam: {
        cmd: n,
        n: (t().cam?.n ?? 0) + 1,
      },
    }),
  tour: null,
  flowStep: null,
  setTour: (t) =>
    e({
      tour: t,
    }),
  goZone: (n, r, i, a) =>
    e({
      cam: {
        cmd: "zone",
        n: (t().cam?.n ?? 0) + 1,
        x: n,
        z: r,
        d: i,
      },
      selected: null,
      follow: false,
      view: "site",
      ...(a
        ? {
            site: a,
          }
        : {}),
    }),
  setFlowStep: (t) =>
    e({
      flowStep: t,
    }),
  labels: false,
  lens: "vehicles",
  setLens: (t) =>
    e({
      lens: t,
    }),
  panels: true,
  beaconMode: "kind",
  setBeaconMode: (t) =>
    e({
      beaconMode: t,
    }),
  setLabels: (t) =>
    e({
      labels: t,
    }),
  setPanels: (t) =>
    e({
      panels: t,
    }),
  timeline: false,
  replay: {
    on: false,
    t: 0,
    playing: false,
    rate: 4,
  },
  setTimeline: (t) =>
    e({
      timeline: t,
    }),
  setReplay: (n) =>
    e({
      replay: {
        ...t().replay,
        ...n,
      },
    }),
  // every toast came from the old logistics demo (parcel, sea and air journeys, traffic incidents,
  // the welcome hint), so none of them are shown any more
  notify: (_n) => {},
  bump: () =>
    e({
      tick: t().tick + 1,
    }),
}));
export function startReplay(e, t) {
  let n = sim.history;
  let r = useUi.getState();
  if (!r.replay.on && !n.start()) return;
  let { t0: i, t1: a }: any = n.range();
  let o = Math.max(i, Math.min(a, e));
  n.seek(o);
  r.setReplay({
    on: true,
    t: o,
    playing: t ?? (r.replay.on ? r.replay.playing : false),
  });
}
export function stopReplay() {
  sim.history.stop();
  useUi.getState().setReplay({
    on: false,
    playing: false,
  });
}
export function tickReplay(e) {
  let t = useUi.getState();
  if (!t.replay.on || !t.replay.playing) return;
  let n = t.replay.t + Math.min(e, 0.05) * 12 * t.replay.rate;
  if (n >= sim.history.range().t1) {
    stopReplay();
    t.notify(
      tr(
        "재생이 지금 시각에 닿아 LIVE로 돌아왔습니다",
        "Replay reached the present and returned to LIVE",
        "การเล่นย้อนมาถึงปัจจุบันและกลับสู่ LIVE แล้ว",
      ),
    );
    return;
  }
  sim.history.seek(n);
  t.setReplay({
    t: n,
  });
}
