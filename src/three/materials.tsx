import {
  BoxGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SphereGeometry,
  TorusGeometry,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
export const matCache = new Map();
export function getMat(e, t: any = {}) {
  let n = `${e}|${t.rough ?? ""}|${t.metal ?? ""}|${t.emissive ?? ""}|${t.emissiveIntensity ?? ""}|${t.opacity ?? ""}|${t.map?.uuid ?? ""}|${t.side ?? ""}|${t.alphaTest ?? ""}|${t.flat ?? ""}`;
  let r = matCache.get(n);
  r ||
    ((r = new MeshStandardMaterial({
      color: e,
      roughness: t.rough ?? 0.78,
      metalness: t.metal ?? 0,
      ...(t.emissive
        ? {
            emissive: new Color(t.emissive),
          }
        : {}),
      emissiveIntensity: t.emissiveIntensity ?? 1,
      transparent: t.opacity !== undefined,
      opacity: t.opacity ?? 1,
      depthWrite: t.opacity === undefined || t.opacity > 0.6,
      map: t.map ?? null,
      side: t.side ?? 0,
      alphaTest: t.alphaTest ?? 0,
      flatShading: t.flat ?? false,
    })),
    matCache.set(n, r));
  return r;
}
export const getMapMat = (() => {
  let e = new Map();
  return (t, n?, r?) => {
    let i = `${t}|${n ?? ""}|${r?.uuid ?? ""}`;
    let a = e.get(i);
    a ||
      ((a = new MeshBasicMaterial({
        color: t,
        map: r ?? null,
        transparent: n !== undefined || !!r,
        opacity: n ?? 1,
        depthWrite: false,
        toneMapped: false,
      })),
      e.set(i, a));
    return a;
  };
})();
export const UNIT_BOX = new BoxGeometry(1, 1, 1);
export const UNIT_PLANE = new PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
export const geoCache = new Map();
export function cachedGeo(e, t) {
  let n = geoCache.get(e);
  n || ((n = t()), geoCache.set(e, n));
  return n;
}
export const roundedBoxGeo = (e, t, n, r = 0.08, i = 3) =>
  cachedGeo(
    `rb${e}|${t}|${n}|${r}|${i}`,
    () => new RoundedBoxGeometry(e, t, n, i, Math.min(r, e / 2, t / 2, n / 2)),
  );
export const cylGeo = (e, t, n, r = 20) =>
  cachedGeo(`cy${e}|${t}|${n}|${r}`, () => new CylinderGeometry(e, t, n, r));
export const sphereGeo = (e, t = 20, n = 14) =>
  cachedGeo(`sp${e}|${t}|${n}`, () => new SphereGeometry(e, t, n));
export const coneGeo = (e, t, n = 20) => cachedGeo(`co${e}|${t}|${n}`, () => new ConeGeometry(e, t, n));
export const torusGeo = (e, t, n = Math.PI * 2) =>
  cachedGeo(`to${e}|${t}|${n}`, () => new TorusGeometry(e, t, 8, 24, n));
export function Box({
  s: e = [1, 1, 1],
  p: t,
  r: n,
  c: r = "#ffffff",
  m: i,
  cast: a = true,
  receive: o = true,
  ...s
}: any) {
  return (
    <mesh
      geometry={UNIT_BOX}
      scale={e}
      position={t}
      rotation={n}
      material={i ?? getMat(r)}
      castShadow={a}
      receiveShadow={o}
      {...s}
    />
  );
}
export function RBox({
  s: e,
  rad: t = 0.08,
  p: n,
  r,
  c: i = "#ffffff",
  m: a,
  cast: o = true,
  receive: s = true,
  ...c
}: any) {
  return (
    <mesh
      geometry={roundedBoxGeo(e[0], e[1], e[2], t)}
      position={n}
      rotation={r}
      material={a ?? getMat(i)}
      castShadow={o}
      receiveShadow={s}
      {...c}
    />
  );
}
export function Cyl({
  rt: e,
  rb: t,
  h: n,
  seg: r,
  p: i,
  r: a,
  c: o = "#ffffff",
  m: s,
  cast: c = true,
  ...l
}: any) {
  return (
    <mesh
      geometry={cylGeo(e, t ?? e, n, r)}
      position={i}
      rotation={a}
      material={s ?? getMat(o)}
      castShadow={c}
      receiveShadow
      {...l}
    />
  );
}
export function Slab({ s: e, p: t, c: n = "#ffffff", m: r, y: i = 0.02, ...a }: any) {
  return (
    <mesh
      geometry={UNIT_PLANE}
      scale={[e[0], 1, e[1]]}
      position={[t[0], i, t[1]]}
      material={r ?? getMat(n)}
      receiveShadow
      {...a}
    />
  );
}
