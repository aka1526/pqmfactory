import { useMemo } from "react";
import { InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import { tr } from "@/lib/i18n";
import {
  GJ_BELT,
  GJ_BUILDING,
  GJ_CHUTE_XS,
  GJ_DOCK_XS,
  GJ_SORT_XS,
  GJ_STORAGE,
} from "@/lib/sites/gonjiam-layout";
import {
  beltTex,
  containerTex,
  corrugatedTex,
  labelTex,
  roofLogoTex,
  roofTex,
  shutterTex,
  signTex,
  solarTex,
  stripeTex,
  windowTex,
} from "@/three/canvas-textures";
import { markLamp, markWindows } from "@/three/env-shader";
import {
  Box,
  Cyl,
  RBox,
  Slab,
  UNIT_BOX,
  UNIT_PLANE,
  coneGeo,
  cylGeo,
  getMapMat,
  getMat,
} from "@/three/materials";
import { PAL } from "@/three/palette";
import {
  AtlasQuad,
  DecalPlane,
  TOWN_END_NUMS,
  aptWindowMat,
  corrugatedMat,
  signCell,
  tiledTex,
} from "@/three/town-atlas";
import { boxUvGeo } from "@/three/uv-helpers";
export function GjHubBuilding({ refs: e }: any) {
  let { x0: t, x1: n, z0: r, z1: i, h: a }: any = GJ_BUILDING;
  let o = i - r;
  let s = (r + i) / 2;
  let c = -28 - t;
  let l = (t + -28) / 2;
  let u = n - -28;
  let d = (-28 + n) / 2;
  let f = useMemo(() => {
    let e = corrugatedTex("#F1F3F9", "#D9DFEB");
    let t = new MeshStandardMaterial({
      map: tiledTex(e, c / 6, 1),
      roughness: 0.8,
    });
    let n = new MeshStandardMaterial({
      map: tiledTex(e, o / 6, 1),
      roughness: 0.8,
    });
    let r = getMat("#E0E5F0");
    let i = new MeshStandardMaterial({
      map: tiledTex(e, u / 6, 1),
      roughness: 0.8,
    });
    return {
      box: [n, n, r, r, t, t],
      side: n,
      hallFront: i,
    };
  }, [c, u, o]);
  let p = useMemo(
    () =>
      new MeshStandardMaterial({
        map: tiledTex(roofTex(PAL.roof), c / 10, 1),
        roughness: 0.65,
      }),
    [c],
  );
  let m = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#CFE0FF",
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
        roughness: 0.35,
      }),
    [],
  );
  let h = useMemo(
    () =>
      new MeshStandardMaterial({
        map: shutterTex("#DCE2EE"),
        roughness: 0.6,
      }),
    [],
  );
  let ee = useMemo(
    () =>
      markWindows(
        new MeshStandardMaterial({
          map: tiledTex(windowTex("office"), 6, 0.3),
          roughness: 0.4,
          metalness: 0.05,
        }),
        "office",
      ),
    [],
  );
  let g = i + 0.01;
  let _ = getMat(PAL.brandDeep);
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        position={[l, a / 2, s]}
        scale={[c, a, o]}
        material={f.box}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={UNIT_BOX}
        position={[(t - 0.3 + -28) / 2, a + 0.2, s]}
        scale={[c + 0.3, 0.4, o + 0.6]}
        material={[_, _, p, p, _, _]}
        castShadow
        receiveShadow
      />
      <Box s={[c + 0.1, 0.9, o + 0.2]} p={[(t - 0.1 + -28) / 2, a - 0.45, s]} c={PAL.brand} />
      <Box s={[c + 0.08, 0.8, o + 0.16]} p={[(t - 0.08 + -28) / 2, 0.4, s]} c="#C8D0E2" />
      <mesh
        geometry={UNIT_BOX}
        position={[d, a / 2, r + 0.2]}
        scale={[u, a, 0.4]}
        material={f.hallFront}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={UNIT_BOX}
        position={[d, a / 2, i - 0.2]}
        scale={[u, a, 0.4]}
        material={f.hallFront}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={UNIT_BOX}
        position={[n - 0.2, a / 2, s]}
        scale={[0.4, a, o]}
        material={f.side}
        castShadow
        receiveShadow
      />
      {[
        [d + 0.2, r + 0.15, u - 0.3, 0.6],
        [d + 0.2, i - 0.15, u - 0.3, 0.6],
      ].map(([e, t, n, r]: any, i) => (
        <group key={i}>
          <Box s={[n, 0.9, r]} p={[e, a - 0.45, t]} c={PAL.brand} />
          <Box s={[n, 0.8, r - 0.1]} p={[e, 0.4, t]} c="#C8D0E2" />
          <Box s={[n, 0.4, r + 0.3]} p={[e, a + 0.2, t]} c={PAL.brandDeep} />
        </group>
      ))}
      <Box s={[0.6, 0.9, o + 0.2]} p={[n - 0.15, a - 0.45, s]} c={PAL.brand} />
      <Box s={[0.5, 0.8, o + 0.16]} p={[n - 0.15, 0.4, s]} c="#C8D0E2" />
      <Box s={[0.9, 0.4, o + 0.6]} p={[n + 0, a + 0.2, s]} c={PAL.brandDeep} />
      {Array.from(
        {
          length: Math.floor(u / 7),
        },
        (e, t) => -28 + 7 * (t + 1),
      )
        .filter((e) => e < n - 1)
        .map((e) => (
          <Box s={[0.16, 0.3, o]} p={[e, a + 0.12, s]} c="#E9EDF5" cast={false} key={e} />
        ))}
      <Box s={[u, 0.14, 0.14]} p={[d, a + 0.18, s]} c="#E9EDF5" cast={false} />
      <mesh geometry={UNIT_PLANE} scale={[u, 1, o]} position={[d, a + 0.32, s]} material={m} />
      {[-33, -26, -19].map((e) => (
        <Box
          s={[u - 4, 0.08, 0.22]}
          p={[d, a - 1.2, e]}
          m={getMat("#FFFFFF", {
            emissive: "#FFF7E0",
            emissiveIntensity: 0.6,
          })}
          cast={false}
          key={e}
        />
      ))}
      <Box s={[c + 0.7, 0.55, 0.3]} p={[l, a + 0.55, i + 0.2]} c={PAL.brand} />
      <Box s={[c + 0.7, 0.55, 0.3]} p={[l, a + 0.55, r - 0.2]} c={PAL.brand} />
      <Box s={[0.3, 0.55, o + 0.7]} p={[t - 0.2, a + 0.55, s]} c={PAL.brand} />
      <Box s={[0.3, 0.55, o + 0.7]} p={[n + 0.2, a + 0.55, s]} c={PAL.brand} />
      {[
        [t, r],
        [n, r],
        [t, i],
        [n, i],
        [-28, r],
        [-28, i],
      ].map(([e, t]: any, n) => (
        <Box s={[0.9, a + 0.3, 0.9]} p={[e, (a + 0.3) / 2, t]} c={PAL.brandDeep} key={n} />
      ))}
      {[-54, -32].map((e) => (
        <Box s={[1.4, 0.16, o - 6]} p={[e, a + 0.46, s]} c="#D9E3FF" cast={false} key={e} />
      ))}
      {[
        [-47, -14.5],
        [-39, -14.5],
        [-52, -39.5],
        [-44, -39.5],
        [-36, -39.5],
      ].map(([e, t]: any, n) => (
        <group position={[e, a + 0.4, t]} key={n}>
          <RBox s={[2.6, 1.1, 1.8]} rad={0.1} p={[0, 0.55, 0]} c="#F3F5FA" />
          <mesh
            geometry={cylGeo(0.55, 0.55, 0.06, 20)}
            position={[-0.6, 1.12, 0]}
            material={getMat("#5A6274")}
          />
          <mesh
            geometry={cylGeo(0.55, 0.55, 0.06, 20)}
            position={[0.65, 1.12, 0]}
            material={getMat("#5A6274")}
          />
        </group>
      ))}
      <mesh
        geometry={UNIT_PLANE}
        scale={[13, 1, 13]}
        position={[-43, a + 0.42, s]}
        material={getMapMat("#ffffff", 1, roofLogoTex())}
      />
      <SolarArray
        y={a + 0.4}
        panels={[-50.2, -45.2, -40.2, -35.2].flatMap((e) => [
          [e, -17.6, 4.6, 2.6],
          [e, -36.2, 4.6, 2.6],
        ])}
      />
      <DecalPlane
        tex={signTex(
          tr("누리로지스", "Nuri Logistics", "นูรี โลจิสติกส์"),
          tr("곤지암 메가허브 · GJ-01", "Gonjiam Mega Hub · GJ-01", "เมกะฮับกนจีอัม · GJ-01"),
        )}
        w={17}
        h={4.25}
        p={[-24, 8.1, g + 0.05]}
      />
      <mesh geometry={UNIT_BOX} position={[-1, 8.6, g]} scale={[24, 1.6, 0.08]} material={ee} />
      {GJ_SORT_XS.map((t, n) => (
        <group position={[t, 0, g]} key={t}>
          <Box s={[4.1, 4.75, 0.24]} p={[0, 2.37, 0.02]} c={PAL.brand} />
          <Box s={[3.6, 4.3, 0.06]} p={[0, 2.15, 0.16]} c="#1A1F2B" cast={false} />
          <group
            position={[0, 4.3, 0.2]}
            userData={{
              dynamic: true,
            }}
            ref={(t) => {
              e && (e.inDoors[n] = t);
            }}
          >
            <mesh geometry={UNIT_BOX} position={[0, -2.15, 0]} scale={[3.6, 4.3, 0.06]} material={h} />
          </group>
          <Box s={[3.7, 0.3, 0.4]} p={[0, 4.45, 0.3]} c="#DCE2EE" />
          <DecalPlane
            tex={labelTex(tr(`입고 ${n + 1}`, `Inbound ${n + 1}`, `ขาเข้า ${n + 1}`))}
            w={1.9}
            h={0.72}
            p={[0, 5.3, 0.16]}
          />
          {[2.3, -2.3].map((e) => (
            <group key={e}>
              <Cyl rt={0.13} h={1.1} p={[e, 0.55, 0.55]} c={PAL.yellow} />
              <Cyl rt={0.135} h={0.14} p={[e, 0.8, 0.55]} c="#2E3442" cast={false} />
            </group>
          ))}
        </group>
      ))}
      <Box s={[32, 0.3, 3.4]} p={[-6, 6.3, i + 1.7]} c="#F4F6FB" />
      <Box s={[32, 0.42, 0.16]} p={[-6, 6.3, i + 3.4]} c={PAL.brand} />
      {GJ_DOCK_XS.map((t, n) => (
        <group position={[t, 0, g]} key={t}>
          <Box s={[3.9, 3.9, 0.5]} p={[0, 2.95, 0.25]} c="#2A2F3B" />
          <Box s={[3, 3.2, 0.06]} p={[0, 2.8, 0.52]} c="#11151F" cast={false} />
          <group
            position={[0, 4.4, 0.56]}
            userData={{
              dynamic: true,
            }}
            ref={(t) => {
              e && (e.docks[n] = t);
            }}
          >
            <mesh geometry={UNIT_BOX} position={[0, -1.6, 0]} scale={[3, 3.2, 0.05]} material={h} />
          </group>
          <Box s={[3.7, 1.2, 0.4]} p={[0, 0.6, 0.2]} c="#C4CBDA" />
          <Box s={[3.7, 0.08, 0.06]} p={[0, 1.22, 0.42]} c={PAL.yellow} cast={false} />
          {[1.25, -1.25].map((e) => (
            <Box s={[0.32, 0.5, 0.3]} p={[e, 1, 0.5]} c="#1F232C" key={e} />
          ))}
          <DecalPlane
            tex={labelTex(tr(`출고 ${n + 1}`, `Outbound ${n + 1}`, `ขาออก ${n + 1}`), "#1E3BB3")}
            w={1.9}
            h={0.72}
            p={[0, 5.35, 0.55]}
          />
          <Box
            s={[0.3, 0.2, 0.3]}
            p={[2.1, 4.5, 0.3]}
            m={markLamp(
              getMat("#FFF6D8", {
                emissive: "#FFE7A0",
                emissiveIntensity: 0.6,
              }),
            )}
          />
        </group>
      ))}
      <Box s={[0.2, 1.8, 2]} p={[n + 0.05, 1.45, GJ_BELT.z]} c="#151A25" cast={false} />
      <Box s={[0.3, 0.3, 2.6]} p={[n + 0.12, 2.5, GJ_BELT.z]} c={PAL.brand} />
      {[-56, -45.5, -36.5, -28, -19, 8, 12].map((e) => (
        <Cyl rt={0.1} h={a} p={[e, a / 2, i + 0.15]} c={PAL.brandDeep} cast={false} key={e} />
      ))}
    </group>
  );
}
export function GjStorageHall() {
  let { x0: e, x1: t, z0: n, z1: r }: any = GJ_STORAGE;
  let i = 7.2;
  let a = (e + t) / 2;
  let o = (n + r) / 2;
  let s = GJ_BELT;
  let c = s.x1 - s.x0;
  let l = useMemo(
    () =>
      new MeshStandardMaterial({
        map: beltTex(),
        roughness: 0.7,
      }),
    [],
  );
  let u = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#C7D6FF",
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
        side: 2,
        roughness: 0.2,
      }),
    [],
  );
  return (
    <group>
      {[e, (e + a) / 2, a, (a + t) / 2, t].flatMap((e) =>
        [n + 0.4, r].map((t) => <Box s={[0.38, i, 0.38]} p={[e, i / 2, t]} c="#E3E8F2" key={`${e}${t}`} />),
      )}
      <Box s={[t - e + 0.6, 0.55, 0.4]} p={[a, i, r]} c={PAL.brand} />
      <Box s={[t - e + 0.6, 0.55, 0.4]} p={[a, i, n + 0.4]} c="#E3E8F2" />
      {[e, (e + a) / 2, a, (a + t) / 2, t].map((e) => (
        <Box s={[0.3, 0.45, r - n]} p={[e, i, o]} c="#E3E8F2" key={e} />
      ))}
      {Array.from(
        {
          length: 9,
        },
        (e, t) => n + 1 + t * 3.4,
      ).map((n) => (
        <Box s={[t - e, 0.1, 0.1]} p={[a, 7.45, n]} c="#F4F6FB" cast={false} key={n} />
      ))}
      <mesh geometry={UNIT_PLANE} scale={[t - e + 0.4, 1, r - n]} position={[a, 7.5, o]} material={u} />
      <DecalPlane
        tex={labelTex(
          tr("배송 분류장 · SUB-A", "Delivery Sorting · SUB-A", "คัดแยกจัดส่ง · SUB-A"),
          "#2F55E6",
          "#FFFFFF",
          640,
          96,
        )}
        w={9}
        h={1.35}
        p={[a, 7.15, r + 0.22]}
      />
      <Box s={[c, 0.28, 1.34]} p={[s.x0 + c / 2, s.y - 0.2, s.z]} c="#C3CAD8" />
      <mesh
        geometry={UNIT_BOX}
        position={[s.x0 + c / 2, s.y, s.z]}
        scale={[c, 0.08, 1.02]}
        material={[l, l, l, l, l, l]}
        receiveShadow
        userData={{
          belt: true,
        }}
      />
      {[0.6, -0.6].map((e) => (
        <Box s={[c, 0.2, 0.07]} p={[s.x0 + c / 2, s.y + 0.12, s.z + e]} c="#97A1B5" key={e} />
      ))}
      {Array.from(
        {
          length: Math.floor(c / 2.6) + 1,
        },
        (e, t) => s.x0 + 0.6 + t * 2.6,
      ).map((e) => (
        <group key={e}>
          <Box s={[0.1, s.y - 0.3, 0.1]} p={[e, (s.y - 0.3) / 2, s.z + 0.55]} c="#8C96AA" />
          <Box s={[0.1, s.y - 0.3, 0.1]} p={[e, (s.y - 0.3) / 2, s.z - 0.55]} c="#8C96AA" />
        </group>
      ))}
      {GJ_CHUTE_XS.flatMap((e) => [
        <group position={[e, 0, 0]} key={`n${e}`}>
          <Box s={[1.1, 0.05, 1.55]} p={[0, s.y - 0.1, s.z - 1.3]} r={[0.12, 0, 0]} c="#B7C0D1" />
          <Box s={[0.05, 0.2, 1.5]} p={[0.55, s.y, s.z - 1.3]} r={[0.12, 0, 0]} c="#97A1B5" />
          <Box s={[0.05, 0.2, 1.5]} p={[-0.55, s.y, s.z - 1.3]} r={[0.12, 0, 0]} c="#97A1B5" />
        </group>,
        <group position={[e, 0, 0]} key={`s${e}`}>
          <Box s={[1.1, 0.05, 1.55]} p={[0, s.y - 0.1, s.z + 1.3]} r={[-0.12, 0, 0]} c="#B7C0D1" />
          <Box s={[0.05, 0.2, 1.5]} p={[0.55, s.y, s.z + 1.3]} r={[-0.12, 0, 0]} c="#97A1B5" />
          <Box s={[0.05, 0.2, 1.5]} p={[-0.55, s.y, s.z + 1.3]} r={[-0.12, 0, 0]} c="#97A1B5" />
        </group>,
      ])}
      <group position={[s.x0 + 3.2, 0, s.z]}>
        <Box s={[0.25, 2.6, 0.25]} p={[0, 1.3, 0.85]} c="#F4F6FB" />
        <Box s={[0.25, 2.6, 0.25]} p={[0, 1.3, -0.85]} c="#F4F6FB" />
        <RBox s={[0.9, 0.6, 2]} rad={0.1} p={[0, 2.7, 0]} c="#F4F6FB" />
        <Box
          s={[0.92, 0.12, 2.02]}
          p={[0, 2.55, 0]}
          m={getMat("#5B7CFF", {
            emissive: "#3E63FF",
            emissiveIntensity: 1.2,
          })}
          cast={false}
        />
      </group>
      <Box s={[1.2, 0.6, 1.6]} p={[s.x1 + 0.4, s.y - 0.1, s.z]} c="#97A1B5" />
    </group>
  );
}
export function OfficeBlock({ p: e, w: t = 16, d: n = 10, floors: r = 3 }: any) {
  let i = r * 3.6;
  let a = useMemo(() => {
    let e = windowTex("office");
    let i = markWindows(
      new MeshStandardMaterial({
        map: tiledTex(e, t / 6, r / 2.2),
        roughness: 0.4,
        metalness: 0.05,
      }),
      "office",
    );
    let a = markWindows(
      new MeshStandardMaterial({
        map: tiledTex(e, n / 6, r / 2.2),
        roughness: 0.4,
        metalness: 0.05,
      }),
      "office",
    );
    return [a, a, getMat("#EEF1F7"), getMat("#EEF1F7"), i, i];
  }, [t, n, r]);
  return (
    <group position={[e[0], 0, e[1]]}>
      <mesh
        geometry={UNIT_BOX}
        position={[0, i / 2, 0]}
        scale={[t, i, n]}
        material={a}
        castShadow
        receiveShadow
      />
      <Box s={[t + 0.4, 0.5, n + 0.4]} p={[0, i + 0.25, 0]} c={PAL.brand} />
      <Box s={[t + 0.3, 0.4, n + 0.3]} p={[0, 0.2, 0]} c="#C8D0E2" />
      <Box s={[5, 0.25, 2.6]} p={[0, 3.4, n / 2 + 1.3]} c="#F4F6FB" />
      <Box s={[0.18, 3.4, 0.18]} p={[2.3, 1.7, n / 2 + 2.4]} c="#C9D0DE" />
      <Box s={[0.18, 3.4, 0.18]} p={[-2.3, 1.7, n / 2 + 2.4]} c="#C9D0DE" />
      <RBox s={[3.2, 1.1, 2.4]} rad={0.1} p={[-3, i + 1, -1]} c="#F3F5FA" />
      <DecalPlane
        tex={labelTex(tr("누리로지스", "Nuri Logistics", "นูรี โลจิสติกส์"), "#FFFFFF", "#2F55E6", 400, 110)}
        w={5.2}
        h={1.4}
        p={[2.5, i + 1.3, n / 2 - 0.4]}
      />
    </group>
  );
}
export function SiteSign({ name: e, color: t }: any) {
  let n = useMemo(() => {
    let n = new MeshStandardMaterial({
      map: containerTex(e, t),
      roughness: 0.6,
    });
    let r = getMat(t, {
      rough: 0.6,
    });
    return [r, r, r, r, n, n];
  }, [e, t]);
  return (
    <mesh
      geometry={UNIT_BOX}
      position={[0, 1.3, 0]}
      scale={[2.44, 2.6, 6.06]}
      rotation={[0, 0, 0]}
      material={n}
      castShadow
      receiveShadow
    />
  );
}
export function Silo({ p: e, h: t, label: n, rot: r = 0 }: any) {
  let i = boxUvGeo([null, null, null, null, [2.2, t / 26], [2.2, t / 26]]);
  let a = useMemo(
    () => [
      getMat("#EEF1F7"),
      getMat("#EEF1F7"),
      getMat("#E3E7F0"),
      getMat("#EEF1F7"),
      aptWindowMat(),
      aptWindowMat(),
    ],
    [],
  );
  return (
    <group position={[e[0], 0, e[1]]} rotation={[0, r, 0]}>
      <mesh geometry={i} position={[0, t / 2, 0]} scale={[30, t, 11]} material={a} castShadow receiveShadow />
      <Box s={[8, 3.4, 6]} p={[-7, t + 1.7, 0]} c="#F1F3F8" />
      <Box s={[30.4, 0.6, 11.4]} p={[0, t + 0.3, 0]} c="#C9D3EA" />
      <Box s={[30.6, 1.2, 0.2]} p={[0, t - 0.6, 5.55]} c={PAL.brand} />
      <Box s={[2.4, t - 2, 0.12]} p={[9, t / 2, 5.56]} c="#DCE2EE" cast={false} />
      {TOWN_END_NUMS.includes(Number(n)) && (
        <AtlasQuad cell={`lbl-${n}`} w={3.2} h={1.2} p={[11, t - 3, 5.58]} />
      )}
    </group>
  );
}
export function Warehouse({
  p: e,
  w: t,
  d: n,
  h: r,
  roof: i = "#B9C6E6",
  rot: a = 0,
  sign: o,
  stripe: s,
  chimney: c,
  silos: l = 0,
  vents: u = 0,
  docks: d = 0,
}: any) {
  let f = boxUvGeo([[n / 6, 1], [n / 6, 1], null, null, [t / 6, 1], [t / 6, 1]]);
  let p = useMemo(
    () => [corrugatedMat(), corrugatedMat(), getMat(i), getMat(i), corrugatedMat(), corrugatedMat()],
    [i],
  );
  return (
    <group position={[e[0], 0, e[1]]} rotation={[0, a, 0]}>
      <mesh geometry={f} position={[0, r / 2, 0]} scale={[t, r, n]} material={p} castShadow receiveShadow />
      <Box s={[t + 0.3, 0.4, n + 0.3]} p={[0, r + 0.2, 0]} c={i} />
      {s && <Box s={[t + 0.06, 0.9, n + 0.06]} p={[0, r - 1.2, 0]} c={s} cast={false} />}
      {o && (
        <AtlasQuad
          cell={signCell(o)}
          w={Math.min(12, t * 0.4)}
          h={Math.min(3, t * 0.1)}
          p={[-t * 0.22, r - 2.8, n / 2 + 0.06]}
          lit
        />
      )}
      {Array.from(
        {
          length: u,
        },
        (e, n) => (
          <RBox
            s={[2, 1, 2]}
            rad={0.1}
            p={[-t / 2 + 5 + n * ((t - 10) / Math.max(1, u - 1)), r + 0.8, 0]}
            c="#F1F3F8"
            key={`v${n}`}
          />
        ),
      )}
      {c && <Cyl rt={0.7} rb={0.9} h={r * 1.6} p={[t / 2 - 3, r * 0.8, -n / 2 + 3]} c="#C9CFDA" />}
      {c && <Cyl rt={0.72} h={1.2} p={[t / 2 - 3, r * 1.5, -n / 2 + 3]} c="#E2453C" />}
      {Array.from(
        {
          length: l,
        },
        (e, i) => (
          <group position={[-t / 2 - 3.5, 0, -n / 2 + 4 + i * 6]} key={`s${i}`}>
            <Cyl rt={2.5} h={r * 1.5} p={[0, r * 0.75, 0]} c="#E9ECF4" />
            <mesh
              geometry={coneGeo(2.5, 1.6, 16)}
              position={[0, r * 1.5 + 0.8, 0]}
              material={getMat("#C9CFDA")}
              castShadow
            />
          </group>
        ),
      )}
      {Array.from(
        {
          length: d,
        },
        (e, r) => (
          <group position={[t / 2 - 5 - r * 5, 0, n / 2 + 0.05]} key={`d${r}`}>
            <Box s={[3.4, 3.6, 0.1]} p={[0, 1.8, 0]} c="#3B4252" cast={false} />
            <Box s={[3.8, 0.3, 1.4]} p={[0, 3.9, 0.6]} c="#DCE2EE" />
          </group>
        ),
      )}
    </group>
  );
}
export function LampPost({ p: e, rot: t = 0 }: any) {
  return (
    <group position={[e[0], 0, e[1]]} rotation={[0, t, 0]}>
      <Cyl rt={0.08} rb={0.12} h={7} p={[0, 3.5, 0]} c="#9AA4B8" />
      <Box s={[0.12, 0.12, 1.6]} p={[0, 6.9, 0.75]} c="#9AA4B8" />
      <Box
        s={[0.36, 0.14, 0.7]}
        p={[0, 6.82, 1.5]}
        m={markLamp(
          getMat("#FFF8E6", {
            emissive: "#FFE9B8",
            emissiveIntensity: 0.45,
          }),
        )}
      />
    </group>
  );
}
export function GateBarrier({ gate: e, label: t, inRef: n, outRef: r }: any) {
  let i = useMemo(
    () =>
      new MeshStandardMaterial({
        map: stripeTex(),
        roughness: 0.5,
      }),
    [],
  );
  let a = e.side === "N" ? 1 : -1;
  let o = e.gateZ;
  let s = e.x + a * 3.7;
  let c = e.x - a * 3.7;
  return (
    <group>
      <group position={[e.x + a * 6.6, 0, o + a * 0.5]}>
        <RBox s={[3.4, 2.8, 3]} rad={0.1} p={[0, 1.4, 0]} c="#F6F8FC" />
        <Box s={[3.42, 0.9, 3.02]} p={[0, 1.85, 0]} c={PAL.glass} cast={false} />
        <Box s={[4.4, 0.25, 4]} p={[0, 2.95, 0]} c={PAL.brand} />
      </group>
      {[
        {
          px: s,
          dir: -a,
          ref: n,
        },
        {
          px: c,
          dir: a,
          ref: r,
        },
      ].map(({ px: e, dir: t, ref: n }: any) => (
        <group position={[e, 0, o]} key={e}>
          <Box s={[0.45, 1.1, 0.45]} p={[0, 0.55, 0]} c={PAL.yellow} />
          <Box s={[0.47, 0.18, 0.47]} p={[0, 0.85, 0]} c="#2E3442" cast={false} />
          <group
            position={[0, 1, 0]}
            userData={{
              dynamic: true,
            }}
            ref={n}
          >
            <mesh
              geometry={UNIT_BOX}
              position={[t * 1.75, 0, 0]}
              scale={[3.5, 0.14, 0.1]}
              material={i}
              castShadow
            />
          </group>
        </group>
      ))}
      <Box s={[7, 0.12, 0.5]} p={[e.x, 0.06, o + a * 3]} c={PAL.yellow} />
      <Box s={[0.25, 2.6, 0.25]} p={[e.x - a * 5.4, 1.3, o + a * 1.2]} c="#AEB6C6" />
      <group position={[e.x - a * 5.4, 2.9, o + a * 1.2]} rotation={[0, e.side === "N" ? 0 : Math.PI, 0]}>
        <DecalPlane tex={labelTex(t, "#1E3BB3", "#FFFFFF", 640, 110)} w={4.6} h={0.8} p={[0, 0, 0.14]} />
        <Box s={[4.7, 0.9, 0.2]} p={[0, 0, 0]} c="#1E3BB3" />
      </group>
    </group>
  );
}
export function SolarArray({ panels: e, y: t, tilt: n = 0.25 }: any) {
  let r = useMemo(
    () =>
      new MeshStandardMaterial({
        map: solarTex(),
        roughness: 0.25,
        metalness: 0.3,
      }),
    [],
  );
  return (
    <group>
      {e.map(([e, i, a, o]: any, s) => (
        <group position={[e, t, i]} key={s}>
          <mesh
            geometry={UNIT_BOX}
            position={[0, 0.45, 0]}
            rotation={[-n, 0, 0]}
            scale={[a, 0.1, o]}
            material={r}
            castShadow
          />
          <Box
            s={[a - 0.4, 0.45 + Math.sin(n) * o * 0.42, 0.08]}
            p={[0, (0.45 + Math.sin(n) * o * 0.42) / 2, o * 0.42]}
            c="#8A94A8"
            cast={false}
          />
        </group>
      ))}
    </group>
  );
}
export let hazardMatRef: any = null;
export function hazardMat() {
  hazardMatRef ??= new MeshStandardMaterial({
    map: stripeTex("#F2C233", "#262A33"),
    roughness: 0.9,
  });
  return hazardMatRef;
}
export let greenMatRef: any = null;
export function greenMat() {
  greenMatRef ??= new MeshStandardMaterial({
    color: "#3FAE6A",
    roughness: 0.9,
  });
  return greenMatRef;
}
export const asphaltMat = () => {
  let e = getMat(PAL.road, {
    rough: 0.95,
  });
  e.userData.snow = 0.35;
  return e;
};
export const whiteMat = () =>
  getMat("#FFFFFF", {
    rough: 0.9,
  });
export const yellowMat = () =>
  getMat(PAL.yellow, {
    rough: 0.9,
  });
export function DashedLine({
  from: e,
  to: t,
  z: n,
  x: r,
  len: i = 3,
  gap: a = 3,
  w: o = 0.18,
  color: s = "white",
}: any) {
  let c = useMemo(() => {
    let c = Math.max(1, Math.floor((t - e) / (i + a)));
    let l = new InstancedMesh(UNIT_PLANE, s === "white" ? whiteMat() : yellowMat(), c);
    let u = new Object3D();
    for (let t = 0; t < c; t++) {
      let s = e + t * (i + a) + i / 2;
      n === undefined
        ? (u.position.set(r, 0.03, s), u.scale.set(o, 1, i))
        : (u.position.set(s, 0.03, n), u.scale.set(i, 1, o));
      u.updateMatrix();
      l.setMatrixAt(t, u.matrix);
    }
    l.receiveShadow = true;
    return l;
  }, [e, t, n, r, i, a, o, s]);
  return <primitive object={c} />;
}
export function LaneBox({
  x0: e,
  x1: t,
  z0: n,
  z1: r,
  w: i = 0.16,
  color: a = PAL.yellow,
  dashed: o = false,
}: any) {
  if (o) {
    let o = a === PAL.yellow ? "yellow" : "white";
    return (
      <group>
        <DashedLine from={e} to={t} z={n} len={1.2} gap={0.8} w={i} color={o} />
        <DashedLine from={e} to={t} z={r} len={1.2} gap={0.8} w={i} color={o} />
        <DashedLine from={n} to={r} x={e} len={1.2} gap={0.8} w={i} color={o} />
        <DashedLine from={n} to={r} x={t} len={1.2} gap={0.8} w={i} color={o} />
      </group>
    );
  }
  let s = getMat(a, {
    rough: 0.9,
  });
  return (
    <group>
      <Slab s={[t - e, i]} p={[(e + t) / 2, n]} m={s} y={0.03} />
      <Slab s={[t - e, i]} p={[(e + t) / 2, r]} m={s} y={0.03} />
      <Slab s={[i, r - n]} p={[e, (n + r) / 2]} m={s} y={0.03} />
      <Slab s={[i, r - n]} p={[t, (n + r) / 2]} m={s} y={0.03} />
    </group>
  );
}
