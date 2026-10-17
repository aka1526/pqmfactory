import { makeLeg, pt } from "@/lib/geometry/path";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
export function makeInterchange(e) {
  return {
    x: e,
    side: "N",
    inX: e + 1.5,
    outX: e - 1.5,
    gateZ: 34,
    stopZ: 36.6,
    exitZ: 38,
    barrier: true,
  };
}
export const INTERCHANGES = {
  GJ: makeInterchange(62),
  IN: makeInterchange(-392),
  IC: makeInterchange(372),
  BS: {
    x: 180,
    side: "S",
    inX: 178.5,
    outX: 181.5,
    gateZ: 64,
    stopZ: 61.4,
    exitZ: 60,
    barrier: true,
  },
  AP: makeInterchange(-700),
  DJ: makeInterchange(700),
  S: {
    x: -60,
    side: "S",
    inX: -61.5,
    outX: -58.5,
    gateZ: 64,
    stopZ: 270,
    exitZ: 270,
    barrier: false,
  },
};
export const HIGHWAY_EDGE_X = 1150;
export const HIGHWAY_DRIVE = {
  speed: 24,
  kmh: 80,
};
export const RAMP_DRIVE = {
  speed: 8,
  kmh: 30,
  r: 7,
};
export const interchangeX = (e) => (e === "W" ? -1150 : e === "E" ? HIGHWAY_EDGE_X : INTERCHANGES[e].x);
export function highwayRoute(e, t) {
  let n = Math.sign(interchangeX(t) - interchangeX(e)) || 1;
  let r = t === "W" || t === "E" ? null : INTERCHANGES[t];
  let i =
    n < 0 ? (r?.side === "S" ? HIGHWAY.wbIn : HIGHWAY.wbOut) : r?.side === "S" ? HIGHWAY.ebOut : HIGHWAY.ebIn;
  let a: any = [];
  let o: any;
  if (e === "W" || e === "E") o = interchangeX(e);
  else {
    let t = INTERCHANGES[e];
    o = t.outX + n * 16;
    let r =
      e === "S"
        ? {
            ...RAMP_DRIVE,
            speed: 13,
            kmh: 50,
          }
        : RAMP_DRIVE;
    a.push(
      makeLeg([pt(t.outX, t.exitZ), pt(t.outX, i), pt(o, i)], {
        ...r,
        tag: "exit",
      }),
    );
  }
  if (!r) {
    a.push(
      makeLeg([pt(o, i), pt(interchangeX(t), i)], {
        ...HIGHWAY_DRIVE,
        r: 0,
        tag: "highway",
      }),
    );
    return a;
  }
  let s = r.inX - n * 16;
  a.push(
    makeLeg([pt(o, i), pt(s, i)], {
      ...HIGHWAY_DRIVE,
      r: 0,
      tag: "highway",
    }),
  );
  let c =
    t === "S"
      ? {
          ...RAMP_DRIVE,
          speed: 13,
          kmh: 50,
        }
      : RAMP_DRIVE;
  a.push(
    makeLeg([pt(s, i), pt(r.inX, i), pt(r.inX, r.stopZ)], {
      ...c,
      tag: "approach",
    }),
  );
  return a;
}
