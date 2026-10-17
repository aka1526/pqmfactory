import { makeLeg, pt } from "@/lib/geometry/path";
import { tr } from "@/lib/i18n";
import { IC_ROAD_DRIVE } from "@/lib/sites/icheon-layout";
export const TW_LAYOUT = {
  road: {
    x: -392,
    sb: -393.5,
    nb: -390.5,
    z0: 56,
    z1: 262,
  },
  apt: {
    roadZ: 150,
    wb: 148.5,
    eb: 151.5,
    x0: -404,
    x1: -552,
  },
  northRow: [-440, -480, -520],
  northZ: 132,
  southRow: [-440, -480, -520],
  southZ: 168,
  locker: {
    x: -414,
    z: 158.5,
  },
  guard: {
    x: -402,
    z: 142.5,
  },
  villas: [110, 145, 180, 215],
  villaX: -376,
  store: {
    x: -374,
    z: 76,
  },
};
export const twNorthBlockPts = (e) => ({
  guard: pt(e + 7, TW_LAYOUT.northZ + 10.6),
  locker: pt(e - 7, TW_LAYOUT.northZ + 6.9),
});
export const twSouthBlockPts = (e) => ({
  guard: pt(e + 7, TW_LAYOUT.southZ - 10.6),
  locker: pt(e - 7, TW_LAYOUT.southZ - 6.9),
});
export const aptLabel = (e) =>
  tr(`누리마을 아파트 ${e}동`, `Nuri Village Apt Bldg ${e}`, `อพาร์ตเมนต์หมู่บ้านนูรี อาคาร ${e}`);
export const TW_STOPS = {
  A101: {
    id: "A101",
    label: aptLabel(101),
    van: pt(-440, TW_LAYOUT.apt.wb),
    door: pt(-440, TW_LAYOUT.northZ + 6.3),
    boxes: 22,
    ...twNorthBlockPts(-440),
  },
  A102: {
    id: "A102",
    label: aptLabel(102),
    van: pt(-480, TW_LAYOUT.apt.wb),
    door: pt(-480, TW_LAYOUT.northZ + 6.3),
    boxes: 18,
    ...twNorthBlockPts(-480),
  },
  A103: {
    id: "A103",
    label: aptLabel(103),
    van: pt(-520, TW_LAYOUT.apt.wb),
    door: pt(-520, TW_LAYOUT.northZ + 6.3),
    boxes: 20,
    ...twNorthBlockPts(-520),
  },
  A106: {
    id: "A106",
    label: aptLabel(106),
    van: pt(-520, TW_LAYOUT.apt.eb),
    door: pt(-520, TW_LAYOUT.southZ - 6.3),
    boxes: 16,
    ...twSouthBlockPts(-520),
  },
  A105: {
    id: "A105",
    label: aptLabel(105),
    van: pt(-480, TW_LAYOUT.apt.eb),
    door: pt(-480, TW_LAYOUT.southZ - 6.3),
    boxes: 18,
    ...twSouthBlockPts(-480),
  },
  A104: {
    id: "A104",
    label: aptLabel(104),
    van: pt(-440, TW_LAYOUT.apt.eb),
    door: pt(-440, TW_LAYOUT.southZ - 6.3),
    boxes: 20,
    ...twSouthBlockPts(-440),
  },
  LOCK: {
    id: "LOCK",
    label: tr("관리동 무인택배함", "Parcel locker (management bldg)", "ตู้รับพัสดุ (อาคารนิติบุคคล)"),
    van: pt(TW_LAYOUT.locker.x, TW_LAYOUT.apt.eb),
    door: pt(TW_LAYOUT.locker.x, TW_LAYOUT.locker.z - 1.4),
    boxes: 12,
    locker: pt(TW_LAYOUT.locker.x, TW_LAYOUT.locker.z - 1.4),
  },
  V215: {
    id: "V215",
    label: tr("초록빌라", "Chorok Villa", "โชรกวิลล่า"),
    van: pt(TW_LAYOUT.road.nb, 215),
    door: pt(TW_LAYOUT.villaX - 5.4, 215),
    boxes: 10,
  },
  V180: {
    id: "V180",
    label: tr("누리캐슬", "Nuri Castle", "นูรีแคสเซิล"),
    van: pt(TW_LAYOUT.road.nb, 180),
    door: pt(TW_LAYOUT.villaX - 5.4, 180),
    boxes: 12,
  },
  V145: {
    id: "V145",
    label: tr("해밀빌", "Haemil Ville", "แฮมิลวิลล์"),
    van: pt(TW_LAYOUT.road.nb, 145),
    door: pt(TW_LAYOUT.villaX - 5.4, 145),
    boxes: 10,
  },
  V110: {
    id: "V110",
    label: tr("다솜하우스", "Dasom House", "ดาซมเฮาส์"),
    van: pt(TW_LAYOUT.road.nb, 110),
    door: pt(TW_LAYOUT.villaX - 5.4, 110),
    boxes: 12,
  },
  STORE: {
    id: "STORE",
    label: tr("편의점 누리25", "Nuri25 convenience store", "ร้านสะดวกซื้อนูรี25"),
    van: pt(TW_LAYOUT.road.nb, TW_LAYOUT.store.z),
    door: pt(TW_LAYOUT.store.x - 4.2, TW_LAYOUT.store.z),
    boxes: 14,
  },
};
export const TW_ROW_NORTH = ["A101", "A102", "A103"];
export const TW_ROW_SOUTH = ["A106", "A105", "A104", "LOCK"];
export const TW_ROW_VILLA = ["V215", "V180", "V145", "V110", "STORE"];
export const TW_ZONE_PLANS = {
  apt: ["A101", "A103", "A104", "LOCK", "STORE"],
  mix: ["A102", "A106", "A105", "V180", "V110"],
  villa: ["V215", "V145", "STORE"],
  west: ["A101", "A102", "LOCK", "V215", "V110"],
};
export function buildTownRoute(e) {
  let t = new Set(e);
  let n = e.some((e) => e.startsWith("A") || e === "LOCK");
  let r: any = [];
  let i = [pt(TW_LAYOUT.road.sb, 38)];
  let a = (e?) => {
    r.push({
      legs: [
        makeLeg(i, {
          ...IC_ROAD_DRIVE,
          tag: "town",
        }),
      ],
      stop: e,
    });
    i = [i[i.length - 1]];
  };
  let o = (...e: any[]) => i.push(...e);
  if (n) {
    o(pt(TW_LAYOUT.road.sb, TW_LAYOUT.apt.wb), pt(TW_LAYOUT.apt.x0, TW_LAYOUT.apt.wb));
    for (let e of TW_ROW_NORTH) t.has(e) && (o(TW_STOPS[e].van), a(TW_STOPS[e]));
    o(
      pt(-532, TW_LAYOUT.apt.wb),
      pt(-544, 143.5),
      pt(-552, 150),
      pt(-544, 156.5),
      pt(-532, TW_LAYOUT.apt.eb),
    );
    for (let e of TW_ROW_SOUTH) t.has(e) && (o(TW_STOPS[e].van), a(TW_STOPS[e]));
    o(pt(TW_LAYOUT.apt.x0, TW_LAYOUT.apt.eb), pt(TW_LAYOUT.road.sb, TW_LAYOUT.apt.eb));
  }
  let s = TW_ROW_VILLA.filter((e) => t.has(e));
  s.some((e) => e.startsWith("V"))
    ? o(
        pt(TW_LAYOUT.road.sb, 250),
        pt(-398, 258),
        pt(TW_LAYOUT.road.x, 264),
        pt(-386, 258),
        pt(TW_LAYOUT.road.nb, 250),
      )
    : o(
        pt(TW_LAYOUT.road.sb, TW_LAYOUT.apt.eb + 8),
        pt(-398, 168),
        pt(TW_LAYOUT.road.x, 174),
        pt(-386, 168),
        pt(TW_LAYOUT.road.nb, TW_LAYOUT.apt.eb + 8),
      );
  for (let e of s) {
    o(TW_STOPS[e].van);
    a(TW_STOPS[e]);
  }
  o(pt(TW_LAYOUT.road.nb, 36.6));
  a();
  return r;
}
