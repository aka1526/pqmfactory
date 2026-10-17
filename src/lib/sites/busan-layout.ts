import { makeLeg, pt } from "@/lib/geometry/path";
import { IC_FAST_DRIVE } from "@/lib/sites/icheon-layout";
export const BS_LAYOUT = {
  site: {
    x0: 120,
    x1: 372,
    z0: 64,
    z1: 302,
  },
  quayZ: 302,
  ship: {
    x0: 172,
    x1: 334,
    z: 318,
  },
  entry: {
    x: 180,
    sb: 178.5,
    nb: 181.5,
  },
  truckLane: 98,
  exitLane: 84,
  loopX: 352,
  xrayX: 300,
};
export function bsInbound(e) {
  return [
    makeLeg(
      [
        pt(BS_LAYOUT.entry.sb, 61.4),
        pt(BS_LAYOUT.entry.sb, BS_LAYOUT.truckLane),
        pt(e + 7.6, BS_LAYOUT.truckLane),
      ],
      {
        ...IC_FAST_DRIVE,
        tag: "inbound",
      },
    ),
  ];
}
export function bsExit(e, t) {
  let n = [
    pt(e + 7.6, BS_LAYOUT.truckLane),
    pt(BS_LAYOUT.loopX, BS_LAYOUT.truckLane),
    pt(BS_LAYOUT.loopX, BS_LAYOUT.exitLane),
    pt(BS_LAYOUT.xrayX, BS_LAYOUT.exitLane),
  ];
  let r = [
    pt(BS_LAYOUT.xrayX, BS_LAYOUT.exitLane),
    pt(BS_LAYOUT.entry.nb, BS_LAYOUT.exitLane),
    pt(BS_LAYOUT.entry.nb, 60),
  ];
  return t
    ? [
        makeLeg(n, {
          ...IC_FAST_DRIVE,
          tag: "exit-site",
        }),
        makeLeg(r, {
          ...IC_FAST_DRIVE,
          tag: "exit-site",
        }),
      ]
    : [
        makeLeg([...n, ...r.slice(1)], {
          ...IC_FAST_DRIVE,
          tag: "exit-site",
        }),
      ];
}
