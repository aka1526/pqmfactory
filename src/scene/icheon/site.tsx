import { useMemo } from "react";
import { InstancedMesh, Object3D } from "three";
import { tr } from "@/lib/i18n";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { IC_LAYOUT } from "@/lib/sites/icheon-layout";
import { greenMat } from "@/scene/gonjiam/buildings";
import { ControlCabinet, IcFcBuilding, RollerConveyor, SmallOffice } from "@/scene/structures/structures";
import { Baked } from "@/scene/vehicles/models";
import { Fence } from "@/scene/world/trees";
import { paintTex } from "@/three/canvas-textures";
import { Box, Slab, UNIT_PLANE, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
import { Decal } from "@/three/town-atlas";
export const icAsphaltMat = () => {
  let e = getMat(PAL.road, {
    rough: 0.95,
  });
  e.userData.snow = 0.35;
  return e;
};
export const icWhiteMat = () =>
  getMat("#FFFFFF", {
    rough: 0.9,
  });
export const icYellowMat = () =>
  getMat(PAL.yellow, {
    rough: 0.9,
  });
export function ParkingLot({ x0: e, x1: t, z0: n, z1: r, center: i }: any) {
  return (
    <group>
      <Slab s={[t - e, r - n]} p={[(e + t) / 2, (n + r) / 2]} m={icAsphaltMat()} y={0.016} />
      {i === "x" && <Slab s={[t - e - 4, 0.14]} p={[(e + t) / 2, (n + r) / 2]} m={icWhiteMat()} y={0.03} />}
      {i === "z" && <Slab s={[0.14, r - n - 4]} p={[(e + t) / 2, (n + r) / 2]} m={icWhiteMat()} y={0.03} />}
    </group>
  );
}
export function ParkingStripes({ x: e, z: t, along: n, n: r = 8, len: i = 3.6 }: any) {
  return (
    <group>
      {Array.from(
        {
          length: r,
        },
        (a, o) => {
          let s = (o - (r - 1) / 2) * 1.4;
          return n === "x" ? (
            <Slab s={[0.7, i]} p={[e + s, t]} m={icWhiteMat()} y={0.034} key={o} />
          ) : (
            <Slab s={[i, 0.7]} p={[e, t + s]} m={icWhiteMat()} y={0.034} key={o} />
          );
        },
      )}
    </group>
  );
}
export function LaneLines({ x0: e, x1: t, z0: n, z1: r, color: i = PAL.yellow, w: a = 0.16 }: any) {
  let o = getMat(i, {
    rough: 0.9,
  });
  return (
    <group>
      <Slab s={[t - e, a]} p={[(e + t) / 2, n]} m={o} y={0.03} />
      <Slab s={[t - e, a]} p={[(e + t) / 2, r]} m={o} y={0.03} />
      <Slab s={[a, r - n]} p={[e, (n + r) / 2]} m={o} y={0.03} />
      <Slab s={[a, r - n]} p={[t, (n + r) / 2]} m={o} y={0.03} />
    </group>
  );
}
export function IcAmrGrid() {
  let e = useMemo(() => {
    let e = Array.from(
      {
        length: Math.round((IC_LAYOUT.amr.x1 - IC_LAYOUT.amr.x0) / IC_LAYOUT.amr.step) + 1,
      },
      (e, t) => IC_LAYOUT.amr.x0 + t * IC_LAYOUT.amr.step + 1.5,
    );
    let t = Array.from(
      {
        length: Math.round((IC_LAYOUT.amr.z1 - IC_LAYOUT.amr.z0) / IC_LAYOUT.amr.step) + 2,
      },
      (e, t) => IC_LAYOUT.amr.z0 - 1.5 + t * IC_LAYOUT.amr.step,
    );
    let n = new InstancedMesh(
      UNIT_PLANE,
      getMat("#2B3142", {
        rough: 0.9,
      }),
      e.length * t.length,
    );
    let r = new Object3D();
    let i = 0;
    for (let a of e)
      for (let e of t) {
        r.position.set(a, 0.065, e);
        r.scale.set(0.32, 1, 0.32);
        r.updateMatrix();
        n.setMatrixAt(i++, r.matrix);
      }
    n.receiveShadow = true;
    return n;
  }, []);
  return <primitive object={e} />;
}
export function IcSite({ refs: e }: any) {
  let t = IC_LAYOUT.site;
  return (
    <group>
      <IcAmrGrid />
      <Baked>
        <Slab
          s={[t.x1 - t.x0, t.z1 - t.z0]}
          p={[(t.x0 + t.x1) / 2, (t.z0 + t.z1) / 2]}
          c={PAL.pad}
          y={0.008}
        />
        <Slab s={[t.x1 - t.x0, 2.4]} p={[(t.x0 + t.x1) / 2, t.z1 + 1.3]} c={PAL.lawn} y={0.012} />
        <ParkingLot
          x0={IC_LAYOUT.entry.x - 3.5}
          x1={IC_LAYOUT.entry.x + 3.5}
          z0={16}
          z1={HIGHWAY.z0}
          center="z"
        />
        <ParkingLot
          x0={IC_LAYOUT.yard.x0}
          x1={IC_LAYOUT.yard.x1}
          z0={IC_LAYOUT.yard.z - 3.5}
          z1={IC_LAYOUT.yard.z + 3.5}
          center="x"
        />
        <Slab s={[136, 31]} p={[452.5, 0.5]} c="#E8ECF4" y={0.012} />
        {IC_LAYOUT.bays.map((e, t) => (
          <group key={e}>
            <LaneLines x0={e - 1.8} x1={e + 1.8} z0={IC_LAYOUT.bayZ - 5.4} z1={IC_LAYOUT.bayZ + 5.6} />
            <Decal
              tex={paintTex(tr(`상차 ${t + 1}`, `Load ${t + 1}`, `ขนขึ้น ${t + 1}`), "#F2C233")}
              w={3.2}
              h={1.6}
              p={[e, IC_LAYOUT.bayZ + 7.4]}
            />
          </group>
        ))}
        {IC_LAYOUT.reeferDocks.map((e) => (
          <group key={e}>
            <Slab s={[0.16, 11]} p={[e - 1.7, -9.5]} m={icYellowMat()} y={0.03} />
            <Slab s={[0.16, 11]} p={[e + 1.7, -9.5]} m={icYellowMat()} y={0.03} />
          </group>
        ))}
        <Slab s={[60, 0.14]} p={[440, IC_LAYOUT.corridorZ - 1.4]} m={icYellowMat()} y={0.03} />
        <Slab s={[60, 0.14]} p={[440, IC_LAYOUT.corridorZ + 1.4]} m={icYellowMat()} y={0.03} />
        <Slab s={[3.4, 4]} p={[IC_LAYOUT.charger.x, -12.6]} c="#D5F0DF" y={0.02} />
        <IcFcBuilding b={IC_LAYOUT.building} glassX1={IC_LAYOUT.glassX1} refs={e} />
        {IC_LAYOUT.lines.map((e) => (
          <RollerConveyor x={e} z0={IC_LAYOUT.wallZ - 1} z1={-0.4} y={IC_LAYOUT.rollerY} key={e} />
        ))}
        {Array.from(
          {
            length: 10,
          },
          (e, t) => IC_LAYOUT.amr.z0 - 1.5 + (t * IC_LAYOUT.amr.step * 4) / 1.33,
        )
          .filter((e) => e < IC_LAYOUT.amr.z1 + 2)
          .map((e) => (
            <Slab
              s={[IC_LAYOUT.amr.x1 - IC_LAYOUT.amr.x0 + 4, 0.08]}
              p={[(IC_LAYOUT.amr.x0 + IC_LAYOUT.amr.x1) / 2, e]}
              c="#C9D2E6"
              y={0.06}
              key={e}
            />
          ))}
        {IC_LAYOUT.stations.map((e) => (
          <group position={[e, 0, IC_LAYOUT.stationZ]} key={e}>
            <ControlCabinet />
          </group>
        ))}
        <Box s={[60, 0.7, 1]} p={[422, 0.5, -24]} c="#C3CAD8" />
        <Box s={[60, 0.06, 0.8]} p={[422, 0.88, -24]} c="#3B4252" />
        <LaneLines
          x0={IC_LAYOUT.amr.x0 - 3.2}
          x1={IC_LAYOUT.amr.x1 + 3.2}
          z0={IC_LAYOUT.amr.z0 - 3.2}
          z1={IC_LAYOUT.stationZ - 1.9}
          color="#E8453C"
          w={0.22}
        />
        <Decal
          tex={paintTex(
            tr("로봇 구역 · 출입 금지", "Robots · No entry", "หุ่นยนต์ · ห้ามเข้า"),
            "#E8453C",
            512,
            96,
          )}
          w={7.2}
          h={1.35}
          p={[IC_LAYOUT.amr.x1 - 1, IC_LAYOUT.stationZ - 3.2]}
        />
        <group position={[400, 0, 28.5]}>
          <SmallOffice w={14} d={6} label="이천 FC 사무동" />
        </group>
        <Slab s={[1.6, 25.3 - 23.6]} p={[390.5, (25.3 + 23.6) / 2]} m={greenMat()} y={0.022} />
        <Slab s={[1.6, 31]} p={[390.5, (16.4 + -14.6) / 2]} m={greenMat()} y={0.022} />
        <ParkingStripes x={390.5} z={IC_LAYOUT.yard.z} along="z" n={5} len={2.4} />
        <Decal
          tex={paintTex(tr("보행로", "Walk", "ทางเดิน"), "#FFFFFF")}
          w={1.4}
          h={0.7}
          p={[390.5, 8]}
          rot={Math.PI / 2}
          opacity={0.9}
        />
        <Fence
          x0={t.x0}
          x1={t.x1}
          z0={t.z0}
          z1={t.z1}
          gaps={[
            {
              side: "S",
              from: IC_LAYOUT.entry.x - 3.6,
              to: IC_LAYOUT.entry.x + 3.6,
            },
          ]}
        />
      </Baked>
    </group>
  );
}
