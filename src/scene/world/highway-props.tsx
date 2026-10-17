import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { InstancedMesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, Vector3 } from "three";
import { INTERCHANGES } from "@/lib/network/highway";
import { findRestArea } from "@/lib/sim/rest-areas";
import { sim } from "@/lib/sim/world";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { TW_LAYOUT } from "@/lib/sites/town-layout";
import { StreetLamp } from "@/scene/structures/structures";
import { Baked } from "@/scene/vehicles/models";
import { AD_KEYS, adTex } from "@/three/canvas-art";
import { canvasTex } from "@/three/canvas-textures";
import { ENV_LIGHT, markLamp } from "@/three/env-shader";
import { Box, Cyl, Slab, UNIT_BOX, UNIT_PLANE, cylGeo, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
export const INTERCHANGE_XS = [
  INTERCHANGES.GJ.x,
  INTERCHANGES.IN.x,
  INTERCHANGES.IC.x,
  INTERCHANGES.BS.x,
  INTERCHANGES.S.x,
  INTERCHANGES.AP.x,
  INTERCHANGES.DJ.x,
];
export const nearInterchange = (e, t = 12) => INTERCHANGE_XS.some((n) => Math.abs(e - n) < t);
export function lampSpots(e: any = []) {
  let t: any = [];
  for (let e = -1100; e <= 1100; e += 36) {
    !nearInterchange(e, 6) && !findRestArea(e, "N") && t.push([e, HIGHWAY.z0 - 2.6, 0]);
    !nearInterchange(e + 18, 6) && !findRestArea(e + 18, "S") && t.push([e + 18, HIGHWAY.z1 + 2.6, Math.PI]);
  }
  for (let e = 70; e < 260; e += 30) {
    t.push([TW_LAYOUT.road.x - 5.2, e, Math.PI / 2]);
    t.push([TW_LAYOUT.road.x + 5.2, e + 15, -Math.PI / 2]);
  }
  for (let e = -420; e > -552; e -= 30) t.push([e, TW_LAYOUT.apt.roadZ - 4.6, 0]);
  for (let e = 72; e < 290; e += 32) t.push([INTERCHANGES.S.x - 5.2, e, Math.PI / 2]);
  return [...t, ...e];
}
export const LAMP_SPOTS = lampSpots();
export const lampPoolTex = canvasTex("lamp-pool", 128, 128, (e, t, n) => {
  let r = e.createRadialGradient(t / 2, n / 2, 0, t / 2, n / 2, t / 2);
  r.addColorStop(0, "rgba(255,214,150,0.95)");
  r.addColorStop(0.45, "rgba(255,200,130,0.45)");
  r.addColorStop(1, "rgba(255,190,120,0)");
  e.fillStyle = r;
  e.fillRect(0, 0, t, n);
});
export function HighwayLamps({ spots: e }: any) {
  let {
    meshes: t,
    pools: r,
    poolMat: i,
  }: any = useMemo(() => {
    let t = e.length;
    let n = new InstancedMesh(cylGeo(0.09, 0.13, 8, 8), getMat("#9AA4B8"), t);
    let r = new InstancedMesh(UNIT_BOX, getMat("#9AA4B8"), t);
    let i = new InstancedMesh(
      UNIT_BOX,
      markLamp(
        getMat("#FFF8E6", {
          emissive: "#FFE9B8",
          emissiveIntensity: 0.45,
        }),
      ),
      t,
    );
    let a = new MeshBasicMaterial({
      map: lampPoolTex,
      color: "#FFD9A0",
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: 2,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    let o = new InstancedMesh(UNIT_PLANE, a, t);
    let s = new Object3D();
    let c = new Vector3();
    e.forEach(([e, t, a]: any, l) => {
      let u = (e) => c.set(Math.sin(a) * e, 0, Math.cos(a) * e);
      s.rotation.set(0, a, 0);
      s.position.set(e, 4, t);
      s.scale.set(1, 1, 1);
      s.updateMatrix();
      n.setMatrixAt(l, s.matrix);
      u(0.9);
      s.position.set(e + c.x, 7.9, t + c.z);
      s.scale.set(0.12, 0.12, 1.8);
      s.updateMatrix();
      r.setMatrixAt(l, s.matrix);
      u(1.75);
      s.position.set(e + c.x, 7.82, t + c.z);
      s.scale.set(0.38, 0.14, 0.75);
      s.updateMatrix();
      i.setMatrixAt(l, s.matrix);
      u(2.6);
      s.rotation.set(0, 0, 0);
      s.position.set(e + c.x, 0.07, t + c.z);
      s.scale.set(11, 1, 11);
      s.updateMatrix();
      o.setMatrixAt(l, s.matrix);
    });
    n.castShadow = true;
    o.renderOrder = 2;
    return {
      meshes: [n, r, i],
      pools: o,
      poolMat: a,
    };
  }, [e]);
  useFrame(() => {
    i.opacity = Math.max(0, ENV_LIGHT.night - 0.25) * 0.75;
    r.visible = i.opacity > 0.01;
  });
  return (
    <group>
      {t.map((e, t) => (
        <primitive object={e} key={t} />
      ))}
      <primitive object={r} />
    </group>
  );
}
export function LampPools({ spots: e, color: t = "#FFE2B0" }: any) {
  let { mesh: r, m: i }: any = useMemo(() => {
    let n = new MeshBasicMaterial({
      map: lampPoolTex,
      color: t,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: 2,
      toneMapped: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
    });
    let r = new InstancedMesh(UNIT_PLANE, n, e.length);
    let i = new Object3D();
    e.forEach(([e, t, n]: any, a) => {
      i.position.set(e, 0.08, t);
      i.scale.set(n, 1, n);
      i.updateMatrix();
      r.setMatrixAt(a, i.matrix);
    });
    r.renderOrder = 2;
    return {
      mesh: r,
      m: n,
    };
  }, [e, t]);
  useFrame(() => {
    i.opacity = Math.max(0, ENV_LIGHT.night - 0.25) * 0.6;
    r.visible = i.opacity > 0.01;
  });
  return <primitive object={r} />;
}
export function adMat(e) {
  let t = adTex(e);
  return markLamp(
    new MeshStandardMaterial({
      map: t,
      emissive: "#FFFFFF",
      emissiveMap: t,
      emissiveIntensity: 0.3,
      roughness: 0.55,
    }),
  );
}
export function Billboard({ ads: e, p: t, rot: r = 0 }: any) {
  let i = useMemo(() => adMat(e[0]), [e]);
  let a = useMemo(() => adMat(e[1 % e.length]), [e]);
  let o = useRef(0);
  let s = useRef(0);
  useFrame((t, n) => {
    if (e.length < 3 || ((s.current += n), s.current < 8)) return;
    s.current = 0;
    o.current = (o.current + 1) % e.length;
    let r = adTex(e[o.current]);
    i.map = i.emissiveMap = r;
    let c = adTex(e[(o.current + 2) % e.length]);
    a.map = a.emissiveMap = c;
  });
  return (
    <group position={[t[0], 0, t[1]]} rotation={[0, r, 0]}>
      <Baked>
        <Cyl rt={0.42} rb={0.55} h={11} p={[0, 11 / 2, 0]} c="#8C96AA" />
        <Box s={[1.6, 0.5, 1.6]} p={[0, 0.25, 0]} c="#B4BDCD" />
        <Box s={[12.5, 5.5, 0.55]} p={[0, 13.5, 0]} c="#2E3442" />
        <Box s={[12, 0.1, 1.1]} p={[0, 10.85, 0.6]} c="#9AA4B8" />
        <Box s={[12, 0.06, 0.06]} p={[0, 11.7, 1.15]} c="#9AA4B8" />
        {[-4.5, -1.5, 1.5, 4.5].map((e) => (
          <group key={e}>
            <Box s={[0.08, 0.08, 1.4]} p={[e, 10.8, 0.9]} c="#5A6274" />
            <Box
              s={[0.5, 0.18, 0.3]}
              p={[e, 10.75, 1.6]}
              r={[0.5, 0, 0]}
              m={markLamp(
                getMat("#FFF6D8", {
                  emissive: "#FFE7A0",
                  emissiveIntensity: 0.4,
                }),
              )}
            />
          </group>
        ))}
      </Baked>
      <mesh
        position={[0, 13.5, 0.29]}
        material={i}
        userData={{
          noMerge: true,
        }}
      >
        <planeGeometry args={[12, 5]} />
      </mesh>
      <mesh
        position={[0, 13.5, -0.29]}
        rotation={[0, Math.PI, 0]}
        material={a}
        userData={{
          noMerge: true,
        }}
      >
        <planeGeometry args={[12, 5]} />
      </mesh>
    </group>
  );
}
export function Billboards() {
  return (
    <group>
      <Billboard ads={["dawn", "app"]} p={[-330, 28]} />
      <Billboard ads={["air", "travel"]} p={[96, 70]} rot={Math.PI} />
      <Billboard ads={AD_KEYS} p={[300, 28]} />
      <Billboard ads={["milk", "tv"]} p={[-560, 28]} />
      <Billboard ads={["sale", "dawn", "tv", "app"]} p={[560, 70]} rot={Math.PI} />
      <Billboard ads={["travel", "air"]} p={[-880, 70]} rot={Math.PI} />
    </group>
  );
}
export function InterchangeSigns() {
  let e = useRef([]);
  let t = useRef({});
  useFrame(({ clock: n }: any, r) => {
    for (let e of ["GJ", "IN", "IC", "BS", "AP", "DJ", "S"]) {
      let i = (t.current[e] ??= {
        s: 2,
        t: 0,
      });
      let a = e === "S" ? null : sim.gates[e];
      let o = a ? a.inOpen > 0.25 || a.outOpen > 0.25 : n.elapsedTime % 24 > 18;
      i.t += r;
      o && i.s === 2
        ? ((i.s = 1), (i.t = 0))
        : i.s === 1 && i.t > 1.6
          ? ((i.s = 0), (i.t = 0))
          : i.s === 0 && !o && i.t > 3 && ((i.s = 2), (i.t = 0));
    }
    for (let n of e.current) {
      let e = t.current[n.g ?? "S"]?.s ?? 2;
      n.o.children.forEach((t, n) => {
        let r = t.material;
        r.emissiveIntensity = n === e ? 1.8 : 0.06;
      });
    }
  });
  let r: any = [];
  for (let [e, t] of [
    ["GJ", INTERCHANGES.GJ],
    ["IN", INTERCHANGES.IN],
    ["IC", INTERCHANGES.IC],
    ["BS", INTERCHANGES.BS],
    ["AP", INTERCHANGES.AP],
    ["DJ", INTERCHANGES.DJ],
    [null as any, INTERCHANGES.S],
  ]) {
    r.push({
      g: e,
      x: t.x - 10,
      north: true,
    });
    r.push({
      g: e,
      x: t.x + 10,
      north: false,
    });
  }
  return (
    <group>
      {r.map((t, n) => (
        <group
          position={[t.x, 0, t.north ? HIGHWAY.z0 - 1.6 : HIGHWAY.z1 + 1.6]}
          rotation={[0, t.north ? 0 : Math.PI, 0]}
          key={n}
        >
          <StreetLamp
            arm={6}
            lampRef={(n) => {
              n &&
                (e.current.some((e) => e.o === n) ||
                  (n.children.forEach((e) => {
                    let t = e;
                    t.material = t.material.clone();
                  }),
                  e.current.push({
                    g: t.g,
                    side: +!t.north,
                    o: n,
                  })));
            }}
          />
        </group>
      ))}
    </group>
  );
}
export function HighwayBarriers() {
  let e = useMemo(() => {
    let e: any = [];
    let t = [...INTERCHANGE_XS].sort((e, t) => e - t);
    let n = -1180;
    for (let r of t) {
      e.push([n, r - 22]);
      n = r + 22;
    }
    e.push([n, 1180]);
    return e.filter(([e, t]: any) => t - e > 4);
  }, []);
  let t = useMemo(() => {
    let e: any = [];
    for (let t = 66; t < 290; t += 28) e.push([INTERCHANGES.S.x + 5.6, t]);
    for (let t = 66; t < 262; t += 28) e.push([TW_LAYOUT.road.x + 7.4, t + 6]);
    return e;
  }, []);
  return (
    <group>
      <Baked>
        {e.map(([e, t]: any) => (
          <group key={e}>
            <Box s={[t - e, 0.75, 0.45]} p={[(e + t) / 2, 0.375, HIGHWAY.z]} c="#C9CED8" />
            <Box s={[t - e, 0.08, 0.47]} p={[(e + t) / 2, 0.62, HIGHWAY.z]} c={PAL.yellow} cast={false} />
          </group>
        ))}
        {[INTERCHANGES.GJ.x + 15, INTERCHANGES.IN.x - 15, INTERCHANGES.S.x + 14].flatMap((e) =>
          Array.from(
            {
              length: 7,
            },
            (t, n) => (
              <Slab s={[3.2, 0.6]} p={[e, HIGHWAY.z0 + 1 + n * 2]} c="#FFFFFF" y={0.035} key={`${e}-${n}`} />
            ),
          ),
        )}
        {t.map(([e, t]: any) => (
          <group position={[e, 0, t]} key={`${e}-${t}`}>
            <Cyl rt={0.14} rb={0.2} h={10} p={[0, 5, 0]} c="#B7B1A6" />
            <Box s={[1.8, 0.12, 0.12]} p={[0, 9.2, 0]} c="#6B6F78" />
            <Cyl rt={0.18} h={0.6} p={[0.5, 8.5, 0]} c="#7A7F88" />
          </group>
        ))}
        {t.slice(0, -1).map(([e, n]: any, r) => {
          let [i, a]: any = t[r + 1];
          return Math.abs(i - e) > 1
            ? null
            : [-0.7, 0.7].map((t) => (
                <Box
                  s={[0.03, 0.03, a - n]}
                  p={[e + t, 9.1, (n + a) / 2]}
                  c="#2E3442"
                  cast={false}
                  key={`${r}${t}`}
                />
              ));
        })}
      </Baked>
    </group>
  );
}
