import { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { canvasTex } from "@/three/canvas-textures";
import { Box, cylGeo, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
import { cloneTex, planeUvGeo } from "@/three/uv-helpers";
export function railSleeperTex() {
  return canvasTex("rail-sleeper", 64, 64, (e) => {
    e.fillStyle = "#8E897F";
    e.fillRect(0, 0, 64, 64);
    for (let t = 0; t < 140; t++) {
      e.fillStyle = t % 3 == 0 ? "#76716A" : t % 3 == 1 ? "#A39D92" : "#88837A";
      e.fillRect((t * 37) % 64, (t * 53) % 64, 2, 2);
    }
    e.fillStyle = "#5B4B3D";
    e.fillRect(22, 6, 22, 52);
  });
}
export const RAIL_GAUGE_HALF = 0.65;
export const railMat = () =>
  getMat("#9AA3B2", {
    rough: 0.35,
    metal: 0.6,
  });
export function RailTrack({ x0: e, x1: t, z: n }: any) {
  let r = t - e;
  let i = useMemo(() => planeUvGeo([0, 0, r / RAIL_GAUGE_HALF, 1]), [r]);
  let a = useMemo(
    () =>
      new MeshStandardMaterial({
        map: cloneTex(railSleeperTex()),
        roughness: 0.95,
      }),
    [],
  );
  return (
    <group>
      <mesh
        geometry={i}
        material={a}
        rotation={[-Math.PI / 2, 0, 0]}
        position={[(e + t) / 2, 0.03, n]}
        scale={[r, 3.2, 1]}
        receiveShadow
      />
      {[-0.72, 0.72].map((i) => (
        <Box s={[r, 0.16, 0.08]} p={[(e + t) / 2, 0.12, n + i]} m={railMat()} cast={false} key={i} />
      ))}
    </group>
  );
}
export function RailBuffer({ x: e }: any) {
  return (
    <group position={[e, 0.45, 0]}>
      {[-0.72, 0.72].map((e) => (
        <mesh
          geometry={cylGeo(0.45, 0.45, 0.14, 14)}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 0, e]}
          material={getMat("#2E3442")}
          key={e}
        />
      ))}
    </group>
  );
}
export function RailSignal({ x: e }: any) {
  return (
    <group position={[e, 0, 0]}>
      <Box s={[3, 0.5, 2.3]} p={[0, 0.75, 0]} c="#2E3442" />
      <RailBuffer x={-0.95} />
      <RailBuffer x={0.95} />
    </group>
  );
}
export function Locomotive({ color: e = PAL.brandDeep }: any) {
  return (
    <group>
      <Box s={[18.6, 0.5, 2.9]} p={[0, 1.35, 0]} c="#2B303B" />
      <Box s={[15.4, 2.7, 2.8]} p={[0.9, 2.95, 0]} c={e} />
      <Box s={[15.42, 0.26, 2.82]} p={[0.9, 2.2, 0]} c="#F2C233" cast={false} />
      <Box s={[2.9, 2.9, 2.9]} p={[-7.9, 3.05, 0]} c="#F4F6FA" />
      <Box s={[0.06, 0.95, 2.4]} p={[-9.37, 3.75, 0]} c="#22324F" cast={false} />
      {[-1, 1].map((e) => (
        <group key={e}>
          <Box s={[1.6, 0.8, 0.05]} p={[-7.9, 3.75, e * 1.46]} c="#22324F" cast={false} />
          {[-2, 1, 4, 7].map((t) => (
            <Box s={[1.8, 0.7, 0.04]} p={[t, 3.4, e * 1.41]} c="#2A3550" cast={false} key={t} />
          ))}
        </group>
      ))}
      <Box
        s={[0.3, 0.22, 0.04]}
        p={[-9.4, 2, 0.9]}
        m={getMat("#FFF4C8", {
          emissive: "#FFF4C8",
          emissiveIntensity: 0.5,
        })}
        cast={false}
      />
      <Box
        s={[0.3, 0.22, 0.04]}
        p={[-9.4, 2, -0.9]}
        m={getMat("#FFF4C8", {
          emissive: "#FFF4C8",
          emissiveIntensity: 0.5,
        })}
        cast={false}
      />
      {[1.5, 4.5].map((e) => (
        <mesh
          geometry={cylGeo(0.8, 0.8, 0.25, 16)}
          position={[e, 4.4, 0]}
          material={getMat("#3A4152")}
          key={e}
        />
      ))}
      <Box s={[2.4, 0.4, 1.6]} p={[-3, 4.45, 0]} c="#3A4152" />
      <RailSignal x={-5.6} />
      <RailSignal x={5.6} />
    </group>
  );
}
export function RailWagon() {
  return (
    <group>
      <Box s={[14.8, 0.32, 2.5]} p={[0, 1.08, 0]} c="#3A4152" />
      <Box s={[14.8, 0.18, 0.16]} p={[0, 1, 1.2]} c="#2B303B" cast={false} />
      <Box s={[14.8, 0.18, 0.16]} p={[0, 1, -1.2]} c="#2B303B" cast={false} />
      {[-6.6, 6.6].map((e) => (
        <Box s={[0.3, 0.2, 2.5]} p={[e, 1.3, 0]} c="#F2C233" cast={false} key={e} />
      ))}
      <RailSignal x={-5.4} />
      <RailSignal x={5.4} />
    </group>
  );
}
export function RmgCrane({ span: e, h: t = 16 }: any) {
  let n = e / 2;
  return (
    <group>
      {[-n, n].map((e) => (
        <group key={e}>
          {[-4, 4].map((n) => (
            <Box s={[0.9, t, 0.9]} p={[n, t / 2, e]} c={PAL.brand} key={n} />
          ))}
          <Box s={[10, 0.9, 1.3]} p={[0, 0.75, e]} c={PAL.brandDeep} />
          <Box s={[9, 0.8, 0.8]} p={[0, t * 0.55, e]} c={PAL.brand} />
          {[-4.2, -3, 3, 4.2].map((t) => (
            <mesh
              geometry={cylGeo(0.35, 0.35, 0.4, 12)}
              rotation={[Math.PI / 2, 0, 0]}
              position={[t, 0.35, e]}
              material={getMat("#2E3442")}
              key={t}
            />
          ))}
        </group>
      ))}
      {[-2.4, 2.4].map((n) => (
        <Box s={[1, 1.7, e + 6]} p={[n, t + 0.6, 0]} c="#EEF1F6" key={n} />
      ))}
      {[-n, n].map((e) => (
        <Box s={[9.4, 1.2, 1.2]} p={[0, t + 0.4, e]} c="#EEF1F6" key={e} />
      ))}
      <Box s={[2, 2, 2.2]} p={[3.8, t - 1.6, -n + 3]} c="#F4F6FA" />
      <Box s={[0.04, 0.9, 1.8]} p={[4.82, t - 1.4, -n + 3]} c="#22324F" cast={false} />
    </group>
  );
}
export function RailLightMast({ h: e = 16 }: any) {
  return (
    <group>
      <Box s={[5.6, 1.6, 4]} p={[0, e + 1.9, 0]} c="#F2C233" />
      <Box s={[5, 0.4, 3.4]} p={[0, e + 0.9, 0]} c="#3A4152" />
    </group>
  );
}
export function RailStopSign() {
  return (
    <group>
      <Box s={[12.2, 0.35, 2.3]} p={[0, 0.18, 0]} c="#F2C233" />
      <Box s={[2.6, 0.5, 1.6]} p={[0, 0.55, 0]} c="#3A4152" />
    </group>
  );
}
