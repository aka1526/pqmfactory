import { useEffect, useMemo } from "react";
import { Matrix4, MeshStandardMaterial, Quaternion, RepeatWrapping, Vector3 } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { tr } from "@/lib/i18n";
import { buildAtlas, corrugatedTex, drawFitText, fitFontAtlas, windowTex } from "@/three/canvas-textures";
import { markLamp, markWindows } from "@/three/env-shader";
import { UNIT_PLANE, getMapMat } from "@/three/materials";
import { cloneTex, planeUvGeo } from "@/three/uv-helpers";
export const TOWN_END_NUMS = Array.from(
  {
    length: 12,
  },
  (e, t) => 101 + t,
);
export const SIGNS = {
  "카페 온담": ["#8A5A3B", "#FFFFFF", "Cafe Ondam"],
  "편의점 누리25": ["#1FA35B", "#FFFFFF", "Nuri25 Store"],
  "누리 세탁": ["#2F55E6", "#FFFFFF", "Nuri Laundry"],
  다솜하우스: ["#5B6B90", "#FFFFFF", "Dasom House"],
  해밀빌: ["#5B6B90", "#FFFFFF", "Haemil Ville"],
  누리캐슬: ["#5B6B90", "#FFFFFF", "Nuri Castle"],
  초록빌라: ["#5B6B90", "#FFFFFF", "Chorok Villa"],
  "누리마을 입구": ["#1E3BB3", "#FFFFFF", "Nuri Village Entrance"],
  "기사 휴게실": ["#FFFFFF", "#2F55E6", "Driver Lounge"],
  "대전 중부허브": ["#FFFFFF", "#2F55E6", "Daejeon Central Hub"],
  "인천 서브터미널": ["#FFFFFF", "#2F55E6", "Incheon Sub-terminal"],
  "이천 FC 사무동": ["#FFFFFF", "#2F55E6", "Icheon FC Office"],
  관리사무소: ["#FFFFFF", "#2F55E6", "Management Office"],
  "부산신항 운영동": ["#FFFFFF", "#2F55E6", "Busan New Port\nOperations"],
  "세관 검사동": ["#FFFFFF", "#1E3BB3", "Customs Inspection"],
  "부산신항 철송장": ["#FFFFFF", "#2F55E6", "Busan New Port Rail Terminal"],
  "누리 에너지 저장소": ["#FFFFFF", "#E2463C", "Nuri Energy Storage"],
  누리터널: ["#1E7A4C", "#FFFFFF", "Nuri Tunnel"],
  "누리 톨게이트": ["#1E3BB3", "#FFFFFF", "Nuri Toll Plaza"],
  "트럭 대기장": ["#FFFFFF", "#2F55E6", "Truck Waiting Area"],
  누리치킨: ["#E2453C", "#FFFFFF", "Nuri Chicken"],
  "카페 하루": ["#6B4A36", "#FFF4E2", "Cafe Haru"],
  온누리약국: ["#13A39A", "#FFFFFF", "Onnuri Pharmacy"],
  "분식 꼬마김밥": ["#F2A33A", "#3A2A12", "Kkoma Gimbap"],
  "엄마손 반찬": ["#7FA35B", "#FFFFFF", "Mom's Side Dishes"],
  누리마트: ["#2F55E6", "#FFFFFF", "Nuri Mart"],
  "행복 부동산": ["#5B6B90", "#FFFFFF", "Happy Realty"],
  "누리 꽃집": ["#D96C9A", "#FFFFFF", "Nuri Florist"],
  "동네 정육점": ["#B8423A", "#FFFFFF", "Local Butcher"],
  "누리 수학학원": ["#4D6FFF", "#FFFFFF", "Nuri Math Academy"],
  "하늘 영어": ["#13A39A", "#FFFFFF", "Haneul English"],
  "바른 치과": ["#F4F6FB", "#2F55E6", "Bareun Dental"],
  "튼튼 소아과": ["#F4F6FB", "#E2453C", "Teunteun Pediatrics"],
  "태권도 누리관": ["#1E3BB3", "#FFD27A", "Nuri Taekwondo"],
  "피아노 교습소": ["#F4F6FB", "#5B6B90", "Piano Lessons"],
  "한빛 물산": ["#2F55E6", "#FFFFFF", "Hanbit Trading"],
  "대성 정밀": ["#3B4252", "#FFFFFF", "Daesung Precision"],
  "누리 식품": ["#3E8E5A", "#FFFFFF", "Nuri Foods"],
  "동해 냉동": ["#13A39A", "#FFFFFF", "Donghae Cold Storage"],
  "서해 포장": ["#D9531E", "#FFFFFF", "Seohae Packaging"],
  "미래 부품": ["#7A5CFF", "#FFFFFF", "Mirae Parts"],
  "하나 제지": ["#5B6B90", "#FFFFFF", "Hana Paper"],
  "새벽 물류": ["#1E3BB3", "#FFFFFF", "Saebyeok Logistics"],
  "누리 우편센터": ["#D9531E", "#FFFFFF", "Nuri Post Office"],
  "택배 접수·보관": ["#1FA35B", "#FFFFFF", "Parcel Drop-off & Pickup"],
  "택배 보관실": ["#2F55E6", "#FFFFFF", "Parcel Room"],
  분리수거장: ["#3E8E5A", "#FFFFFF", "Recycling Area"],
  누리초등학교: ["#1E3BB3", "#FFFFFF", "Nuri Elementary School"],
  "공사 중 · 안전 제일": ["#F2B92B", "#22262F", "Work Zone · Safety First"],
  "누리 리버뷰 신축 공사": ["#22262F", "#FFFFFF", "Nuri Riverview Construction"],
  "기사 주차장": ["#2F55E6", "#FFFFFF", "Driver Parking"],
  "반품 수거": ["#E2453C", "#FFFFFF", "Return Pickup"],
  "전기차 충전": ["#13A39A", "#FFFFFF", "EV Charging"],
};
export function atlasCells() {
  let e: any = [];
  for (let t of TOWN_END_NUMS) {
    e.push({
      id: `end-${t}`,
      w: 128,
      h: 256,
      draw: (e, n, r) => {
        e.fillStyle = "#F2F4F9";
        e.fillRect(0, 0, n, r);
        e.fillStyle = "#C9D3EA";
        e.fillRect(0, 0, n, 20);
        e.fillStyle = "#E3E7F0";
        for (let t = 40; t < r; t += 18) e.fillRect(0, t, n, 3);
        e.fillStyle = "#5B6B90";
        e.textAlign = "center";
        e.textBaseline = "alphabetic";
        fitFontAtlas(e, String(t), n / 2, 84, n - 16, 800, 48);
        fitFontAtlas(e, tr("누리마을", "Nuri Village", "หมู่บ้านนูรี"), n / 2, 112, n - 20, 700, 20);
      },
    });
    e.push({
      id: `lbl-${t}`,
      w: 192,
      h: 72,
      draw: (e, n, r) => {
        e.fillStyle = "#2F55E6";
        e.fillRect(0, 0, n, r);
        e.fillStyle = "#FFFFFF";
        e.textAlign = "center";
        e.textBaseline = "middle";
        fitFontAtlas(e, tr(`${t}동`, `Bldg ${t}`, `อาคาร ${t}`), n / 2, r / 2 + 2, n - 20, 800, 44);
      },
    });
  }
  for (let [t, [n, r, i]] of Object.entries(SIGNS))
    e.push({
      id: `sign-${t}`,
      w: 384,
      h: 96,
      draw: (e, a, o) => {
        e.fillStyle = n;
        e.fillRect(0, 0, a, o);
        e.fillStyle = "rgba(255,255,255,0.12)";
        e.fillRect(0, 0, a, 6);
        e.fillStyle = r;
        e.textAlign = "center";
        e.textBaseline = "middle";
        drawFitText(e, tr(t, i), a / 2, o / 2 + 3, a - 30, 800, 50, o);
      },
    });
  e.push({
    id: "road-school",
    w: 256,
    h: 128,
    draw: (e, t, n) => {
      e.fillStyle = "#C8483F";
      e.fillRect(0, 0, t, n);
      e.fillStyle = "#FFFFFF";
      e.textAlign = "center";
      e.textBaseline = "middle";
      fitFontAtlas(e, tr("어린이", "SCHOOL", "โรงเรียน"), t / 2, n * 0.32, t - 20, 800, 46);
      fitFontAtlas(e, tr("보호구역", "ZONE", "เขต"), t / 2, n * 0.72, t - 20, 800, 46);
    },
  });
  e.push({
    id: "parcel-top",
    w: 64,
    h: 64,
    draw: (e, t, n) => {
      e.fillStyle = "#D7A86E";
      e.fillRect(0, 0, t, n);
      e.fillStyle = "#C08F55";
      e.fillRect(t / 2 - 6, 0, 12, n);
      e.fillStyle = "#FFFFFF";
      e.fillRect(8, 10, 22, 16);
      e.fillStyle = "#3B4461";
      for (let t = 13; t < 24; t += 4) e.fillRect(10, t, 16, 1);
    },
  });
  return e;
}
export let atlasRef: any = null;
export function townAtlas() {
  atlasRef ??= buildAtlas(atlasCells(), 2048);
  return atlasRef;
}
export const atlasUv = (e) => townAtlas().uv(e);
export let atlasMatRef: any = null;
export let atlasLitMatRef: any = null;
export function atlasMat() {
  atlasMatRef ??= new MeshStandardMaterial({
    map: townAtlas().tex,
    roughness: 0.7,
  });
  return atlasMatRef;
}
export function atlasLitMat() {
  atlasLitMatRef ??= markLamp(
    new MeshStandardMaterial({
      map: townAtlas().tex,
      emissiveMap: townAtlas().tex,
      emissive: "#ffffff",
      emissiveIntensity: 0.3,
      roughness: 0.5,
    }),
  );
  return atlasLitMatRef;
}
export function AtlasQuad({ cell: e, w: t, h: n, p: r, r: i, lit: a = false, ...o }: any) {
  return (
    <mesh
      geometry={planeUvGeo(atlasUv(e))}
      position={r}
      rotation={i}
      scale={[t, n, 1]}
      material={a ? atlasLitMat() : atlasMat()}
      {...o}
    />
  );
}
export const signCell = (e) => {
  if (!SIGNS[e]) throw Error(`townAtlas: SIGNS에 없는 간판 "${e}"`);
  return `sign-${e}`;
};
export let officeMatRef: any = null;
export let aptMatRef: any = null;
export let corrMatRef: any = null;
export function officeWindowMat() {
  officeMatRef ??= markWindows(
    new MeshStandardMaterial({
      map: cloneTex(windowTex("office")),
      roughness: 0.25,
    }),
    "office",
  );
  return officeMatRef;
}
export function aptWindowMat() {
  aptMatRef ??= markWindows(
    new MeshStandardMaterial({
      map: cloneTex(windowTex("apt")),
      roughness: 0.8,
    }),
  );
  return aptMatRef;
}
export function corrugatedMat() {
  corrMatRef ??= new MeshStandardMaterial({
    map: cloneTex(corrugatedTex("#EDF0F6", "#D8DEEA")),
    roughness: 0.8,
  });
  return corrMatRef;
}
export function tiledTex(e, t, n) {
  let r = e.clone();
  r.wrapS = r.wrapT = RepeatWrapping;
  r.repeat.set(t, n);
  r.needsUpdate = true;
  return r;
}
export function DecalPlane({ tex: e, w: t, h: n, p: r, r: i, opacity: a }: any) {
  let o = useMemo(
    () =>
      new MeshStandardMaterial({
        map: e,
        transparent: true,
        opacity: a ?? 1,
        roughness: 0.6,
      }),
    [e, a],
  );
  return (
    <mesh position={r} rotation={i} material={o}>
      <planeGeometry args={[t, n]} />
    </mesh>
  );
}
export function Decal({ tex: e, w: t, h: n, p: r, rot: i = 0, opacity: a = 0.9 }: any) {
  return (
    <mesh
      geometry={UNIT_PLANE}
      scale={[t, 1, n]}
      position={[r[0], 0.035, r[1]]}
      rotation={[0, i, 0]}
      material={getMapMat("#ffffff", a, e)}
    />
  );
}
export function DecalSpots({ tex: e, w: t, h: n, spots: r, opacity: i = 0.9 }: any) {
  let a = JSON.stringify(r);
  let o = useMemo(() => {
    let e = new Matrix4();
    let i = new Quaternion();
    let a = new Vector3(0, 1, 0);
    let o = r.map(([r, o, s = 0]: any) =>
      UNIT_PLANE.clone().applyMatrix4(
        e.compose(new Vector3(r, 0.035, o), i.setFromAxisAngle(a, s), new Vector3(t, 1, n)),
      ),
    );
    let s = mergeGeometries(o, false);
    o.forEach((e) => e.dispose());
    return s;
  }, [a, t, n]);
  useEffect(() => () => o.dispose(), [o]);
  return <mesh geometry={o} material={getMapMat("#ffffff", i, e)} />;
}
