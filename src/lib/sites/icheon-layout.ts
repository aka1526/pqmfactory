import { makeLeg, pt } from "@/lib/geometry/path";
export const IC_YARD_DRIVE = {
  speed: 5,
  kmh: 18,
  r: 6,
};
export const IC_YARD_REVERSE = {
  reverse: true,
  speed: 1.9,
  kmh: 5,
};
export const IC_ROAD_DRIVE = {
  speed: 9,
  kmh: 30,
  r: 5,
};
export const IC_FAST_DRIVE = {
  speed: 10,
  kmh: 35,
  r: 8,
};
export const IC_LAYOUT = {
  site: {
    x0: 360,
    x1: 530,
    z0: -80,
    z1: 34,
  },
  building: {
    x0: 385,
    x1: 520,
    z0: -70,
    z1: -15,
    h: 13,
  },
  glassX1: 455,
  bays: [430, 456, 482],
  bayZ: 10,
  lines: [417, 443, 469],
  wallZ: -15,
  wrapZ: -8.6,
  pickZ: -1.4,
  rollerY: 0.45,
  corridorZ: 3.4,
  reeferDocks: [492, 507],
  reeferZ: -10.15,
  yard: {
    z: 20,
    wb: 18.5,
    eb: 21.5,
    x0: 362,
    x1: 526,
  },
  entry: {
    x: 372,
    nb: 373.5,
    sb: 370.5,
  },
  charger: {
    x: 400,
    z: -14.3,
    spotZ: -11.6,
  },
  park: [pt(397, -4.5), pt(401, -4.5), pt(405, -4.5)],
  amr: {
    x0: 393,
    x1: 447,
    z0: -63,
    z1: -36,
    step: 3,
  },
  stations: [400, 412, 424, 436],
  stationZ: -28,
};
export function icBayInbound(e) {
  let t = IC_LAYOUT.bays[e];
  return [
    makeLeg(
      [
        pt(IC_LAYOUT.entry.nb, 36.6),
        pt(IC_LAYOUT.entry.nb, IC_LAYOUT.yard.eb),
        pt(t, IC_LAYOUT.yard.eb),
        pt(t, IC_LAYOUT.bayZ),
      ],
      {
        ...IC_YARD_DRIVE,
        tag: "inbound",
      },
    ),
  ];
}
export function icBayExit(e) {
  let t = IC_LAYOUT.bays[e];
  return [
    makeLeg([pt(t, IC_LAYOUT.bayZ), pt(t, IC_LAYOUT.yard.wb), pt(t + 6, IC_LAYOUT.yard.wb)], {
      ...IC_YARD_REVERSE,
      r: 5,
      tag: "reverse",
    }),
    makeLeg(
      [pt(t + 6, IC_LAYOUT.yard.wb), pt(IC_LAYOUT.entry.sb, IC_LAYOUT.yard.wb), pt(IC_LAYOUT.entry.sb, 38)],
      {
        ...IC_YARD_DRIVE,
        tag: "exit-site",
      },
    ),
  ];
}
export function icReeferInbound(e) {
  let t = IC_LAYOUT.reeferDocks[e];
  return [
    makeLeg(
      [
        pt(IC_LAYOUT.entry.nb, 36.6),
        pt(IC_LAYOUT.entry.nb, IC_LAYOUT.yard.eb),
        pt(t + 13, IC_LAYOUT.yard.eb),
      ],
      {
        ...IC_YARD_DRIVE,
        tag: "inbound",
      },
    ),
    makeLeg([pt(t + 13, IC_LAYOUT.yard.eb), pt(t, IC_LAYOUT.yard.eb), pt(t, IC_LAYOUT.reeferZ)], {
      ...IC_YARD_REVERSE,
      r: 7,
      tag: "docking",
    }),
  ];
}
export function icReeferExit(e) {
  let t = IC_LAYOUT.reeferDocks[e];
  return [
    makeLeg(
      [
        pt(t, IC_LAYOUT.reeferZ),
        pt(t, IC_LAYOUT.yard.wb),
        pt(IC_LAYOUT.entry.sb, IC_LAYOUT.yard.wb),
        pt(IC_LAYOUT.entry.sb, 38),
      ],
      {
        ...IC_YARD_DRIVE,
        tag: "exit-site",
      },
    ),
  ];
}
