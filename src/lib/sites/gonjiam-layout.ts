import { makeLeg, pt } from "@/lib/geometry/path";
export const GJ_SITE = {
  x0: -62,
  x1: 102,
  z0: -48,
  z1: 34,
};
export const GJ_YARD = {
  x0: 70,
  x1: 100,
  z0: -36,
  z1: 26,
  laneZ: 14,
  backZ: -26,
  turnX: 96,
  dropX: 86,
};
export const GJ_BUILDING = {
  x0: -58,
  x1: 14,
  z0: -44,
  z1: -10,
  h: 11,
};
export const GJ_SORT_XS = [-50, -41, -32];
export const GJ_DOCK_XS = [-16, -6, 4, 11.5];
export const GJ_BAY_XS = [-54, -42, -30];
export const GJ_INDUCT_XS = [-26.5, -22.5];
export const GJ_BELT_Z = -9.3;
export const GJ_BELT_Z2 = -6.6;
export const GJ_INDUCT_PTS = [pt(-27.2, -2.6), pt(-24.6, -2.6), pt(-22, -2.6)];
export const GJ_BELT_SPEED = 0.8;
export const GJ_SORT_Z = -12.5;
export const GJ_SORT_Z2 = -2.2;
export const GJ_STORAGE = {
  x0: 18,
  x1: 54,
  z0: -44,
  z1: -16,
};
export const GJ_BELT = {
  x0: 14,
  x1: 53,
  z: -30,
  y: 1.05,
  width: 1.1,
};
export const GJ_CHUTE_XS = [22, 27, 32, 37, 42, 47];
export const GJ_CHUTES = [
  ...GJ_CHUTE_XS.map((e) => ({
    x: e,
    side: "N",
  })),
  ...GJ_CHUTE_XS.map((e) => ({
    x: e,
    side: "S",
  })),
];
export const GJ_CHUTE_Z_N = -34.45;
export const GJ_CHUTE_Z_S = -25.55;
export const GJ_LANE = {
  z: 22,
  wb: 20.5,
  eb: 23.5,
  x0: -62,
  x1: 66,
};
export const GJ_ENTRY = {
  x: 62,
  nb: 63.5,
  sb: 60.5,
  z0: -44,
  z1: 40,
};
export const GJ_LANE_N = {
  z: -40.5,
  wb: -41.5,
  eb: -39.5,
};
export const GJ_LANE_S = {
  z: -19,
  wb: -20,
  eb: -18,
};
export const HIGHWAY = {
  z: 48,
  z0: 41,
  z1: 55,
  wbOut: 42.75,
  wbIn: 46.25,
  ebIn: 49.75,
  ebOut: 53.25,
};
export const GJ_GATE_Z = 36.6;
export const VAN_DIMS = {
  len: 10.2,
  width: 2.5,
  bodyZ: -1.25,
  bodyLen: 7.4,
  bedY: 1.3,
  bodyH: 2.55,
};
export const TRUCK_DIMS = {
  len: 11,
  width: 2.5,
};
export const VAN_BOX_SLOTS = [0.62, -0.62].flatMap((e) =>
  [2.7, 0.9, -0.9, -2.7].map((t) => ({
    lx: e,
    lz: VAN_DIMS.bodyZ + t,
  })),
);
export const GJ_DOCK_STOP_Z = GJ_BUILDING.z1 + TRUCK_DIMS.len / 2 + 0.25;
export const YARD_DRIVE = {
  speed: 5,
  kmh: 18,
  r: 6,
};
export const YARD_REVERSE = {
  reverse: true,
  speed: 1.9,
  kmh: 5,
};
export function gjExitRoute(e) {
  return [
    makeLeg([...e, pt(GJ_ENTRY.sb, GJ_LANE.eb), pt(GJ_ENTRY.sb, 38)], {
      ...YARD_DRIVE,
      r: 6,
      tag: "exit-site",
    }),
  ];
}
export function gjBayInbound(e) {
  let t = GJ_BAY_XS[e];
  return [
    makeLeg([pt(GJ_ENTRY.nb, GJ_GATE_Z), pt(GJ_ENTRY.nb, GJ_LANE.wb), pt(t, GJ_LANE.wb), pt(t, 9)], {
      ...YARD_DRIVE,
      tag: "inbound",
    }),
  ];
}
export function gjBayExit(e) {
  let t = GJ_BAY_XS[e];
  return [
    makeLeg([pt(t, 9), pt(t, GJ_LANE.eb), pt(t - 6, GJ_LANE.eb)], {
      ...YARD_REVERSE,
      r: 5,
      tag: "reverse",
    }),
    ...gjExitRoute([pt(t - 6, GJ_LANE.eb)]),
  ];
}
export function gjDockInbound(e) {
  let t = GJ_DOCK_XS[e];
  return [
    makeLeg([pt(GJ_ENTRY.nb, GJ_GATE_Z), pt(GJ_ENTRY.nb, GJ_LANE.wb), pt(t - 13, GJ_LANE.wb)], {
      ...YARD_DRIVE,
      tag: "inbound",
    }),
    makeLeg([pt(t - 13, GJ_LANE.wb), pt(t, GJ_LANE.wb), pt(t, GJ_DOCK_STOP_Z)], {
      ...YARD_REVERSE,
      r: 7,
      tag: "docking",
    }),
  ];
}
export function gjDockExit(e) {
  let t = GJ_DOCK_XS[e];
  return gjExitRoute([pt(t, GJ_DOCK_STOP_Z), pt(t, GJ_LANE.eb)]);
}
export function gjChuteInbound(e) {
  let t = GJ_CHUTES[e];
  let n = t.side === "N" ? GJ_LANE_N.wb : GJ_LANE_S.wb;
  let r = t.side === "N" ? GJ_CHUTE_Z_N : GJ_CHUTE_Z_S;
  return [
    makeLeg([pt(GJ_ENTRY.nb, GJ_GATE_Z), pt(GJ_ENTRY.nb, n), pt(t.x - 7, n)], {
      ...YARD_DRIVE,
      tag: "inbound",
    }),
    makeLeg([pt(t.x - 7, n), pt(t.x, n), pt(t.x, r)], {
      ...YARD_REVERSE,
      r: 3.5,
      tag: "docking",
    }),
  ];
}
export function gjChuteExit(e) {
  let t = GJ_CHUTES[e];
  let n = t.side === "N" ? GJ_CHUTE_Z_N : GJ_CHUTE_Z_S;
  let r = t.side === "N" ? GJ_LANE_N.eb : GJ_LANE_S.eb;
  return gjExitRoute([pt(t.x, n), pt(t.x, r), pt(GJ_ENTRY.sb, r)]);
}
export function offsetPolar(e, t, n, r, i) {
  let a = Math.cos(n);
  let o = Math.sin(n);
  return {
    x: e + r * a + i * o,
    z: t - r * o + i * a,
  };
}
export function gjYardInbound() {
  return [
    makeLeg([pt(GJ_ENTRY.nb, GJ_GATE_Z), pt(GJ_ENTRY.nb, GJ_YARD.laneZ), pt(GJ_YARD.dropX, GJ_YARD.laneZ)], {
      ...YARD_DRIVE,
      r: 8,
      tag: "inbound",
    }),
  ];
}
export function gjYardExit() {
  return [
    makeLeg(
      [
        pt(GJ_YARD.dropX, GJ_YARD.laneZ),
        pt(GJ_YARD.turnX, GJ_YARD.laneZ),
        pt(GJ_YARD.turnX, GJ_YARD.backZ),
        pt(GJ_ENTRY.sb, GJ_YARD.backZ),
        pt(GJ_ENTRY.sb, 38),
      ],
      {
        ...YARD_DRIVE,
        r: 8,
        tag: "exit-site",
      },
    ),
  ];
}
