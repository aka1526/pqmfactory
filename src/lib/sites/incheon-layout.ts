import { makeLeg, pt } from "@/lib/geometry/path";
import { IC_YARD_DRIVE, IC_YARD_REVERSE } from "@/lib/sites/icheon-layout";
export const IN_LAYOUT = {
  site: {
    x0: -532,
    x1: -372,
    z0: -74,
    z1: 34,
  },
  canopy: {
    x0: -522,
    x1: -420,
    z0: -44,
    z1: -8,
  },
  conv: {
    x0: -514,
    x1: -425.5,
    z: -26,
    y: 1.05,
  },
  docks: [-31, -21],
  dockRearX: -418,
  boxX: -412.25,
  vanXs: [-503, -497, -491, -485, -479, -473],
  vanNZ: -30.6,
  vanSZ: -21.4,
  vanNRear: -28.15,
  vanSRear: -23.85,
  laneN: {
    wb: -38.5,
    eb: -36.5,
  },
  laneS: {
    wb: -15.5,
    eb: -13.5,
  },
  entry: {
    x: -392,
    nb: -390.5,
    sb: -393.5,
  },
  scannerX: -437,
  sorterX0: -510,
  sorterX1: -466,
};
export const IN_VAN_SLOTS = [
  ...IN_LAYOUT.vanXs.map((e) => ({
    x: e,
    side: "N",
  })),
  ...IN_LAYOUT.vanXs.map((e) => ({
    x: e,
    side: "S",
  })),
];
export function inDockApproachPts(e) {
  let t = IN_LAYOUT.docks[e];
  return [
    pt(-413.5, t),
    pt(-421, t),
    pt(IN_LAYOUT.conv.x1, IN_LAYOUT.conv.z),
    pt(IN_LAYOUT.conv.x0, IN_LAYOUT.conv.z),
  ];
}
export function inDockInbound(e) {
  let t = IN_LAYOUT.docks[e];
  return [
    makeLeg([pt(IN_LAYOUT.entry.nb, 36.6), pt(IN_LAYOUT.entry.nb, t - 12)], {
      ...IC_YARD_DRIVE,
      tag: "inbound",
    }),
    makeLeg([pt(IN_LAYOUT.entry.nb, t - 12), pt(IN_LAYOUT.entry.nb, t), pt(IN_LAYOUT.boxX, t)], {
      ...IC_YARD_REVERSE,
      r: 7,
      tag: "docking",
    }),
  ];
}
export function inDockExit(e) {
  let t = IN_LAYOUT.docks[e];
  return [
    makeLeg([pt(IN_LAYOUT.boxX, t), pt(IN_LAYOUT.entry.sb, t), pt(IN_LAYOUT.entry.sb, 38)], {
      ...IC_YARD_DRIVE,
      tag: "exit-site",
    }),
  ];
}
export function inVanInbound(e) {
  let t = IN_VAN_SLOTS[e];
  let n = t.side === "N" ? IN_LAYOUT.laneN.wb : IN_LAYOUT.laneS.wb;
  let r = t.side === "N" ? IN_LAYOUT.vanNZ : IN_LAYOUT.vanSZ;
  return [
    makeLeg([pt(IN_LAYOUT.entry.nb, 36.6), pt(IN_LAYOUT.entry.nb, n), pt(t.x - 7, n)], {
      ...IC_YARD_DRIVE,
      tag: "inbound",
    }),
    makeLeg([pt(t.x - 7, n), pt(t.x, n), pt(t.x, r)], {
      ...IC_YARD_REVERSE,
      r: 3.5,
      tag: "docking",
    }),
  ];
}
export function inVanExit(e) {
  let t = IN_VAN_SLOTS[e];
  let n = t.side === "N" ? IN_LAYOUT.vanNZ : IN_LAYOUT.vanSZ;
  let r = t.side === "N" ? IN_LAYOUT.laneN.eb : IN_LAYOUT.laneS.eb;
  return [
    makeLeg([pt(t.x, n), pt(t.x, r), pt(IN_LAYOUT.entry.sb, r), pt(IN_LAYOUT.entry.sb, 38)], {
      ...IC_YARD_DRIVE,
      r: 4,
      tag: "exit-site",
    }),
  ];
}
