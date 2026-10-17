import { makeLeg, pt } from "@/lib/geometry/path";
import { INTERCHANGES } from "@/lib/network/highway";
import { TRUCK_DIMS } from "@/lib/sites/gonjiam-layout";
export const DJ_YARD_DRIVE = {
  speed: 5,
  kmh: 18,
  r: 6,
};
export const DJ_YARD_REVERSE = {
  reverse: true,
  speed: 1.9,
  kmh: 5,
};
export const DJ_LAYOUT = {
  site: {
    x0: 584,
    x1: 718,
    z0: -78,
    z1: 34,
  },
  yard: [707.5, 712.5],
  yardZ: 5,
  building: {
    x0: 596,
    x1: 684,
    z0: -64,
    z1: -32,
    h: 12,
  },
  docks: [618, 641, 664],
  landIn: -14,
  landOut: -8,
};
export const DJ_DOCK_STOP_Z = DJ_LAYOUT.building.z1 + TRUCK_DIMS.len / 2 + 0.25;
export function djDockInbound(e) {
  let t = INTERCHANGES.DJ;
  let n = DJ_LAYOUT.docks[e];
  return [
    makeLeg([pt(t.inX, t.stopZ), pt(t.inX, DJ_LAYOUT.landIn), pt(n - 13, DJ_LAYOUT.landIn)], {
      ...DJ_YARD_DRIVE,
      tag: "inbound",
    }),
    makeLeg([pt(n - 13, DJ_LAYOUT.landIn), pt(n, DJ_LAYOUT.landIn), pt(n, DJ_DOCK_STOP_Z)], {
      ...DJ_YARD_REVERSE,
      r: 7,
      tag: "docking",
    }),
  ];
}
export function djDockExit(e) {
  let t = INTERCHANGES.DJ;
  let n = DJ_LAYOUT.docks[e];
  return [
    makeLeg(
      [pt(n, DJ_DOCK_STOP_Z), pt(n, DJ_LAYOUT.landOut), pt(t.outX, DJ_LAYOUT.landOut), pt(t.outX, t.exitZ)],
      {
        ...DJ_YARD_DRIVE,
        r: 6,
        tag: "exit-site",
      },
    ),
  ];
}
export function djYardInbound(e) {
  let t = INTERCHANGES.DJ;
  let n = DJ_LAYOUT.yard[e];
  return [
    makeLeg([pt(t.inX, t.stopZ), pt(t.inX, 27), pt(n, 19), pt(n, DJ_LAYOUT.yardZ)], {
      ...DJ_YARD_DRIVE,
      r: 5,
      tag: "inbound",
    }),
  ];
}
export function djYardToDock(e, t) {
  let n = DJ_LAYOUT.yard[e];
  let r = DJ_LAYOUT.docks[t];
  return [
    makeLeg(
      [
        pt(n, DJ_LAYOUT.yardZ),
        pt(n, DJ_LAYOUT.landIn + 5),
        pt(n - 6, DJ_LAYOUT.landIn),
        pt(r - 13, DJ_LAYOUT.landIn),
      ],
      {
        ...DJ_YARD_DRIVE,
        r: 5,
        tag: "inbound",
      },
    ),
    makeLeg([pt(r - 13, DJ_LAYOUT.landIn), pt(r, DJ_LAYOUT.landIn), pt(r, DJ_DOCK_STOP_Z)], {
      ...DJ_YARD_REVERSE,
      r: 7,
      tag: "docking",
    }),
  ];
}
