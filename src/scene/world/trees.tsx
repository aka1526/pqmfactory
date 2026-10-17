import { useEffect, useMemo } from "react";
import { Color, DynamicDrawUsage, InstancedMesh, MeshStandardMaterial, Object3D, PlaneGeometry } from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { seededRandom } from "@/lib/random";
import { BLOSSOM_COLORS, lowPolyTreeGeo, treeGeos } from "@/scene/world/terrain-data";
import { useEnv } from "@/store/env-store";
import { meshTex } from "@/three/canvas-textures";
import { UNIT_BOX, cylGeo, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
import { cloneTex } from "@/three/uv-helpers";
export function Trees({ spots: e, shadows: t = true, seed: n = 7, lowPoly: r = false }: any) {
  let i = useEnv((e) => e.env.season);
  let {
    leaves: a,
    trunks: o,
    branches: s,
  }: any = useMemo(() => {
    let n = new InstancedMesh(
      lowPolyTreeGeo(+!r),
      getMat("#ffffff", {
        rough: 0.85,
      }),
      e.length,
    );
    let i = new InstancedMesh(cylGeo(0.16, 0.22, 1, 8), getMat(PAL.trunk), e.length);
    let a = new InstancedMesh(treeGeos(), getMat("#8A6A52"), e.length);
    let o = new Object3D();
    e.forEach(([e, t, n]: any, r) => {
      o.position.set(e, 1 * n, t);
      o.scale.set(n, 2 * n, n);
      o.rotation.set(0, 0, 0);
      o.updateMatrix();
      i.setMatrixAt(r, o.matrix);
    });
    n.castShadow = i.castShadow = a.castShadow = t;
    n.receiveShadow = true;
    n.instanceMatrix.setUsage(DynamicDrawUsage);
    return {
      leaves: n,
      trunks: i,
      branches: a,
    };
  }, [e, t, r]);
  useEffect(() => {
    let t = new Object3D();
    let r = new Color();
    let o = seededRandom(n);
    let c = BLOSSOM_COLORS[i];
    let l = 0;
    e.forEach(([e, n, u, d]: any, f) => {
      let p = o();
      let m = d ? c.street : c.other;
      let h = i !== "winter" || (!d && p < 0.3);
      if ((t.rotation.set(0, p * 6.28, 0), h)) {
        t.position.set(e, 2.55 * u, n);
        t.scale.set(1.2 * u, 1.45 * u, 1.2 * u);
      } else {
        t.position.set(e, 2.55 * u, n);
        t.scale.setScalar(1e-4);
        let r = new Object3D();
        r.position.set(e, 0, n);
        r.rotation.set(0, p * 6.28, 0);
        r.scale.setScalar(u);
        r.updateMatrix();
        s.setMatrixAt(l++, r.matrix);
      }
      t.updateMatrix();
      a.setMatrixAt(f, t.matrix);
      a.setColorAt(f, r.set(m[Math.floor(p * m.length) % m.length]));
    });
    s.count = l;
    s.visible = l > 0;
    s.instanceMatrix.needsUpdate = true;
    a.instanceMatrix.needsUpdate = true;
    a.instanceColor && (a.instanceColor.needsUpdate = true);
  }, [i, e, a, s, n]);
  return (
    <group>
      <primitive object={a} />
      <primitive object={o} />
      <primitive object={s} />
    </group>
  );
}
export let fenceMatRef: any = null;
export function fenceMat() {
  fenceMatRef ??= new MeshStandardMaterial({
    map: cloneTex(meshTex("#A7B1C4", 12)),
    transparent: true,
    alphaTest: 0.35,
    side: 2,
    roughness: 0.6,
  });
  return fenceMatRef;
}
export function Fence({ x0: e, x1: t, z0: n, z1: r, gaps: i = [], open: a = [] }: any) {
  let o = 1.9;
  let s = useMemo(() => {
    let o: any = [];
    let s = (n, r) => {
      if (a.includes(n)) return;
      let s = i.filter((e) => e.side === n).sort((e, t) => e.from - t.from);
      let c = e;
      for (let e of s) {
        o.push({
          x0: c,
          z0: r,
          x1: e.from,
          z1: r,
        });
        c = e.to;
      }
      o.push({
        x0: c,
        z0: r,
        x1: t,
        z1: r,
      });
    };
    s("S", r);
    s("N", n);
    a.includes("W") ||
      o.push({
        x0: e,
        z0: n,
        x1: e,
        z1: r,
      });
    a.includes("E") ||
      o.push({
        x0: t,
        z0: n,
        x1: t,
        z1: r,
      });
    return o.filter((e) => Math.hypot(e.x1 - e.x0, e.z1 - e.z0) > 0.5);
  }, [e, t, n, r, i, a]);
  let c = useMemo(() => {
    let e: any = [];
    for (let t of s) {
      let n = Math.hypot(t.x1 - t.x0, t.z1 - t.z0);
      let r = Math.max(1, Math.round(n / 3));
      for (let n = 0; n <= r; n++) e.push([t.x0 + ((t.x1 - t.x0) * n) / r, t.z0 + ((t.z1 - t.z0) * n) / r]);
    }
    let t = new InstancedMesh(UNIT_BOX, getMat("#9AA4B8"), e.length);
    let n = new Object3D();
    e.forEach(([e, r]: any, i) => {
      n.position.set(e, o / 2, r);
      n.scale.set(0.09, o, 0.09);
      n.updateMatrix();
      t.setMatrixAt(i, n.matrix);
    });
    t.castShadow = true;
    return t;
  }, [s]);
  let l = useMemo(() => {
    let e = s.map((e) => {
      let t = Math.hypot(e.x1 - e.x0, e.z1 - e.z0);
      let n = new PlaneGeometry(t, o);
      let r = n.attributes.uv;
      for (let e = 0; e < r.count; e++) r.setX(e, r.getX(e) * (t / 2.2));
      n.rotateY(e.z0 === e.z1 ? 0 : Math.PI / 2);
      n.translate((e.x0 + e.x1) / 2, o / 2, (e.z0 + e.z1) / 2);
      return n;
    });
    let t = mergeGeometries(e, false);
    e.forEach((e) => e.dispose());
    return t;
  }, [s]);
  return (
    <group>
      <primitive object={c} />
      <mesh
        geometry={l}
        material={fenceMat()}
        castShadow
        userData={{
          noMerge: true,
        }}
      />
      {s.map((e, t) => (
        <mesh
          geometry={UNIT_BOX}
          position={[(e.x0 + e.x1) / 2, o, (e.z0 + e.z1) / 2]}
          rotation={[0, e.z0 === e.z1 ? 0 : Math.PI / 2, 0]}
          scale={[Math.hypot(e.x1 - e.x0, e.z1 - e.z0), 0.06, 0.06]}
          material={getMat("#9AA4B8")}
          key={t}
        />
      ))}
    </group>
  );
}
