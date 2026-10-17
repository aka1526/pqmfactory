import { BoxGeometry, PlaneGeometry, RepeatWrapping } from "three";
import { cachedGeo } from "@/three/materials";
export const frameCounters = new WeakMap();
export function everyNth(e, t = 30) {
  let n = (frameCounters.get(e) ?? 0) + 1;
  frameCounters.set(e, n);
  n % t === 0 && (e.boundingSphere = null);
}
export function boxUvGeo(e) {
  return cachedGeo(`buv${JSON.stringify(e)}`, () => {
    let t = new BoxGeometry(1, 1, 1);
    let n = t.attributes.uv;
    for (let t = 0; t < 6; t++) {
      let r = e[t];
      if (r)
        for (let e = 0; e < 4; e++) {
          let i = t * 4 + e;
          let a = n.getX(i);
          let o = n.getY(i);
          r.length === 2
            ? n.setXY(i, a * r[0], o * r[1])
            : n.setXY(i, r[0] + a * (r[2] - r[0]), r[1] + o * (r[3] - r[1]));
        }
    }
    n.needsUpdate = true;
    return t;
  });
}
export function planeUvGeo(e) {
  return cachedGeo(`puv${e.join(",")}`, () => {
    let t = new PlaneGeometry(1, 1);
    let n = t.attributes.uv;
    for (let t = 0; t < n.count; t++)
      n.setXY(t, e[0] + n.getX(t) * (e[2] - e[0]), e[1] + n.getY(t) * (e[3] - e[1]));
    n.needsUpdate = true;
    return t;
  });
}
export const texClones = new Map();
export function cloneTex(e) {
  let t = texClones.get(e.uuid);
  t ||
    ((t = e.clone()),
    (t.wrapS = t.wrapT = RepeatWrapping),
    t.repeat.set(1, 1),
    (t.needsUpdate = true),
    texClones.set(e.uuid, t));
  return t;
}
