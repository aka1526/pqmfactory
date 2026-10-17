import { makeLeg, pt } from "@/lib/geometry/path";
import { tr } from "@/lib/i18n";
import { HIGHWAY_DRIVE } from "@/lib/network/highway";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
export const REST_DRIVE = {
  speed: 8,
  kmh: 30,
  r: 7,
};
export const REST_SLOW = {
  speed: 5,
  kmh: 18,
  r: 6,
};
export const restSlots = (e, t) =>
  e.map((e) => ({
    x: e,
    stopZ: t,
    vehicle: null,
  }));
export const rangeArr = (e, t, n) => {
  let r: any = [];
  for (let i = e; n > 0 ? i <= t : i >= t; i += n) r.push(i);
  return r;
};
export const REST_AREAS = [
  {
    id: "N",
    name: tr("누리휴게소(인천 방향)", "Nuri Rest Area (Incheon-bound)", "จุดพักรถนูรี (ขาไปอินชอน)"),
    dir: -1,
    inX: -84,
    outX: -238,
    laneZ: HIGHWAY.wbOut,
    slipZ: 35,
    aisleZ: 29,
    outZ: 2,
    x0: -246,
    x1: -78,
    z0: -24,
    z1: 39,
    bays: restSlots(rangeArr(-118, -222, -8), 10),
    door: {
      x: -168,
      z: -5,
    },
  },
  {
    id: "S",
    name: tr(
      "누리휴게소(곤지암·이천 방향)",
      "Nuri Rest Area (Gonjiam/Icheon-bound)",
      "จุดพักรถนูรี (ขาไปกนจีอัม/อีชอน)",
    ),
    dir: 1,
    inX: -254,
    outX: -110,
    laneZ: HIGHWAY.ebOut,
    slipZ: 61,
    aisleZ: 67,
    outZ: 94,
    x0: -262,
    x1: -102,
    z0: 57,
    z1: 120,
    bays: restSlots(rangeArr(-218, -138, 8), 86),
    door: {
      x: -168,
      z: 101,
    },
  },
];
export function restAreaAhead(e, t, n) {
  let r = Math.sign(n - t);
  if (r !== e.dir) return false;
  let i = (e) => (e - t) * r;
  return i(e.inX) > 24 && i(e.outX) < i(n) - 30;
}
export function restEntryRoute(e, t, n, r) {
  let i = e.dir;
  let a = e.inX - i * 18;
  return [
    makeLeg([pt(n, r), pt(a, r)], {
      ...HIGHWAY_DRIVE,
      r: 0,
      tag: "highway",
    }),
    makeLeg([pt(a, r), pt(e.inX - i * 6, e.laneZ), pt(e.inX, e.slipZ)], {
      ...REST_DRIVE,
      tag: "approach",
    }),
    makeLeg(
      [
        pt(e.inX, e.slipZ),
        pt(e.inX + i * 14, e.slipZ),
        pt(e.inX + i * 22, e.aisleZ),
        pt(t.x, e.aisleZ),
        pt(t.x, t.stopZ),
      ],
      {
        ...REST_SLOW,
        tag: "rest",
      },
    ),
  ];
}
export function restExitRoute(e, t, n, r) {
  let i = e.dir;
  let a = e.outX + i * 16;
  let o = [
    makeLeg([pt(t.x, t.stopZ), pt(t.x, e.outZ), pt(e.outX, e.outZ), pt(e.outX, e.slipZ)], {
      ...REST_SLOW,
      tag: "rest",
    }),
    makeLeg([pt(e.outX, e.slipZ), pt(e.outX, r), pt(a, r)], {
      ...REST_DRIVE,
      tag: "exit",
    }),
  ];
  (n - a) * i > 1 &&
    o.push(
      makeLeg([pt(a, r), pt(n, r)], {
        ...HIGHWAY_DRIVE,
        r: 0,
        tag: "highway",
      }),
    );
  return o;
}
export function restSlipPts(e) {
  let t = e.slipZ > HIGHWAY.z ? 1 : -1;
  let n = (t > 0 ? HIGHWAY.z1 : HIGHWAY.z0) + t * 4.5;
  return [
    [e.inX - e.dir * 60, n],
    [e.inX - e.dir * 10, n],
  ];
}
export function findRestArea(e, t) {
  for (let n of REST_AREAS)
    if (
      (n.slipZ > HIGHWAY.z ? "S" : "N") === t &&
      (Math.abs(e - (n.inX - n.dir * 14)) < 20 ||
        Math.abs(e - n.outX) < 10 ||
        restSlipPts(n).some(([t]: any) => Math.abs(e - t) < 5))
    )
      return true;
  return false;
}
