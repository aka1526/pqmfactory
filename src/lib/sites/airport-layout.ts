import { PolyPath, makeLeg, pt } from "@/lib/geometry/path";
import { INTERCHANGES } from "@/lib/network/highway";
import { TRUCK_DIMS } from "@/lib/sites/gonjiam-layout";
export const AP_LAYOUT = {
  site: {
    x0: -1180,
    x1: -640,
    z0: -330,
    z1: 30,
  },
  runway: {
    x0: -1160,
    x1: -660,
    z: -275,
    w: 42,
  },
  taxiZ: -205,
  links: [-1120, -905, -705],
  apron: {
    x0: -1015,
    x1: -770,
    z0: -180,
    z1: -88,
  },
  stands: [
    {
      x: -955,
      z: -125,
    },
    {
      x: -845,
      z: -125,
    },
  ],
  terminal: {
    x0: -1010,
    x1: -790,
    z0: -84,
    z1: -32,
    h: 13,
  },
  landIn: -14,
  landOut: -8,
  docks: [-990, -965, -940, -915],
  gateX: -700,
  tower: {
    x: -1118,
    z: -128,
  },
  touchdownX: -1110,
};
export const AP_DOCK_STOP_Z = AP_LAYOUT.terminal.z1 + TRUCK_DIMS.len / 2 + 0.25;
export const AP_YARD_DRIVE = {
  speed: 5,
  kmh: 18,
  r: 6,
};
export const AP_YARD_REVERSE = {
  reverse: true,
  speed: 1.9,
  kmh: 5,
};
export function apDockInbound(e) {
  let t = INTERCHANGES.AP;
  let n = AP_LAYOUT.docks[e];
  return [
    makeLeg([pt(t.inX, t.stopZ), pt(t.inX, AP_LAYOUT.landIn), pt(n - 13, AP_LAYOUT.landIn)], {
      ...AP_YARD_DRIVE,
      tag: "inbound",
    }),
    makeLeg([pt(n - 13, AP_LAYOUT.landIn), pt(n, AP_LAYOUT.landIn), pt(n, AP_DOCK_STOP_Z)], {
      ...AP_YARD_REVERSE,
      r: 7,
      tag: "docking",
    }),
  ];
}
export function apDockExit(e) {
  let t = INTERCHANGES.AP;
  let n = AP_LAYOUT.docks[e];
  return [
    makeLeg(
      [pt(n, AP_DOCK_STOP_Z), pt(n, AP_LAYOUT.landOut), pt(t.outX, AP_LAYOUT.landOut), pt(t.outX, t.exitZ)],
      {
        ...AP_YARD_DRIVE,
        r: 6,
        tag: "exit-site",
      },
    ),
  ];
}
export const AP_ULD_OFFSET = {
  x: 3.1,
  y: 4.8,
  z: -14,
};
export const AP_TUG_SPEED = 6.2;
export const TAXI_DRIVE = {
  speed: 9,
  kmh: 32,
  r: 18,
};
export const PUSHBACK_DRIVE = {
  speed: 3.2,
  kmh: 11,
  r: 14,
  reverse: true,
};
export function taxiLoopPath(e) {
  return new PolyPath(
    [pt(e + 10, -150), pt(e + 10, -88), pt(e + 46, -88), pt(e + 46, -150), pt(e + 10, -150)],
    5,
  );
}
