import { tr } from "@/lib/i18n";
import {
  GJ_BAY_XS,
  GJ_BUILDING,
  GJ_CHUTES,
  GJ_DOCK_XS,
  GJ_ENTRY,
  GJ_GATE_Z,
  GJ_LANE,
  GJ_LANE_N,
  GJ_LANE_S,
  GJ_SITE,
  GJ_SORT_XS,
  GJ_STORAGE,
  HIGHWAY,
} from "@/lib/sites/gonjiam-layout";
import { DashedLine, LaneBox, asphaltMat, hazardMat, whiteMat, yellowMat } from "@/scene/gonjiam/buildings";
import { paintTex } from "@/three/canvas-textures";
import { Box, Slab, UNIT_PLANE, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
import { Decal } from "@/three/town-atlas";
export function GjRoads() {
  let e = GJ_SITE;
  let t = HIGHWAY;
  let n = GJ_ENTRY;
  let r = GJ_LANE;
  return (
    <group>
      <mesh
        geometry={UNIT_PLANE}
        scale={[4400, 1, 4400]}
        position={[0, 0, 0]}
        material={getMat(PAL.ground, {
          rough: 1,
        })}
        receiveShadow
      />
      <Slab s={[e.x1 - e.x0, e.z1 - e.z0]} p={[(e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2]} c={PAL.pad} y={0.008} />
      <Slab s={[76, 28.5]} p={[-24, 4.25]} c="#E8ECF4" y={0.012} />
      <Slab s={[e.x1 - e.x0, 2.4]} p={[(e.x0 + e.x1) / 2, e.z1 + 1.3]} c={PAL.lawn} y={0.012} />
      <Slab s={[6, e.z1 - e.z0 + 6]} p={[e.x0 - 3.5, (e.z0 + e.z1) / 2]} c={PAL.lawn} y={0.012} />
      <Slab s={[e.x1 - e.x0 + 12, 5]} p={[(e.x0 + e.x1) / 2, e.z0 - 3]} c={PAL.lawn} y={0.012} />
      <Slab s={[18, 3.2]} p={[44, 15.6]} c={PAL.lawn} y={0.014} />
      <Slab s={[2400, t.z1 - t.z0]} p={[0, t.z]} m={asphaltMat()} y={0.015} />
      <Slab s={[2400, 0.14]} p={[0, t.z - 0.17]} m={yellowMat()} y={0.03} />
      <Slab s={[2400, 0.14]} p={[0, t.z + 0.17]} m={yellowMat()} y={0.03} />
      <DashedLine from={-1200} to={1200} z={(t.wbOut + t.wbIn) / 2} len={3} gap={5} />
      <DashedLine from={-1200} to={1200} z={(t.ebOut + t.ebIn) / 2} len={3} gap={5} />
      <Slab s={[2400, 0.16]} p={[0, t.z0 + 0.35]} m={whiteMat()} y={0.03} />
      <Slab s={[2400, 0.16]} p={[0, t.z1 - 0.35]} m={whiteMat()} y={0.03} />
      {Array.from(
        {
          length: 8,
        },
        (e, n) => (
          <Slab s={[0.7, 3.6]} p={[42 + n * 1.4 - 4.9, t.z0 + 2.2]} m={whiteMat()} y={0.032} key={n} />
        ),
      )}
      {Array.from(
        {
          length: 8,
        },
        (e, n) => (
          <Slab s={[0.7, 3.6]} p={[42 + n * 1.4 - 4.9, t.z1 - 2.2]} m={whiteMat()} y={0.032} key={`b${n}`} />
        ),
      )}
      <Box s={[1200, 0.14, 3.4]} p={[n.x - 3.5 - 600, 0.07, t.z0 - 1.7]} c="#E9ECF4" cast={false} />
      <Box s={[1200, 0.14, 3.4]} p={[n.x + 3.5 + 600, 0.07, t.z0 - 1.7]} c="#E9ECF4" cast={false} />
      <Box s={[2400, 0.14, 3.4]} p={[0, 0.07, t.z1 + 1.7]} c="#E9ECF4" cast={false} />
      <Slab s={[7, t.z0 - n.z0]} p={[n.x, (t.z0 + n.z0) / 2]} m={asphaltMat()} y={0.016} />
      <DashedLine from={n.z0 + 2} to={t.z0 - 1} x={n.x} len={2} gap={2} />
      <Slab s={[r.x1 - r.x0, 7]} p={[(r.x0 + r.x1) / 2, r.z]} m={asphaltMat()} y={0.016} />
      <DashedLine from={r.x0 + 1} to={r.x1 - 4} z={r.z} len={2} gap={2} />
      <Slab
        s={[n.x - 3.5 - GJ_STORAGE.x0 + 0.1, 5]}
        p={[(n.x - 3.5 + GJ_STORAGE.x0) / 2, GJ_LANE_N.z]}
        m={asphaltMat()}
        y={0.016}
      />
      <Slab
        s={[n.x - 3.5 - GJ_STORAGE.x0 + 0.1, 5]}
        p={[(n.x - 3.5 + GJ_STORAGE.x0) / 2, GJ_LANE_S.z]}
        m={asphaltMat()}
        y={0.016}
      />
      <Slab s={[7, 0.5]} p={[n.x, GJ_GATE_Z + 0.2]} m={whiteMat()} y={0.034} />
      {GJ_BAY_XS.map((e, t) => (
        <group key={e}>
          <LaneBox x0={e - 1.8} x1={e + 1.8} z0={9 - 5.4} z1={14.6} />
          <Decal
            tex={paintTex(tr(`하차 ${t + 1}`, `Bay ${t + 1}`, `ช่อง ${t + 1}`), "#F2C233")}
            w={3.2}
            h={1.6}
            p={[e, 16.2]}
          />
        </group>
      ))}
      <DashedLine from={-58} to={-28} z={-0.7} len={1.4} gap={1} w={0.14} color="yellow" />
      <DashedLine from={-58} to={-28} z={2.4} len={1.4} gap={1} w={0.14} color="yellow" />
      <Decal
        tex={paintTex(tr("지게차 통로", "Forklift lane", "เลนโฟล์คลิฟต์"), "#F2C233", 384, 96)}
        w={4.6}
        h={1.15}
        p={[-36.5, 0.85]}
        opacity={0.75}
      />
      {GJ_DOCK_XS.map((e, t) => (
        <group key={e}>
          <Slab s={[0.16, 12]} p={[e - 1.7, GJ_BUILDING.z1 + 6]} m={yellowMat()} y={0.03} />
          <Slab s={[0.16, 12]} p={[e + 1.7, GJ_BUILDING.z1 + 6]} m={yellowMat()} y={0.03} />
          <Decal
            tex={paintTex(tr(`출고 ${t + 1}`, `Out ${t + 1}`, `ออก ${t + 1}`), "#FFFFFF")}
            w={3}
            h={1.5}
            p={[e, GJ_BUILDING.z1 + 13.6]}
            opacity={0.85}
          />
        </group>
      ))}
      {GJ_DOCK_XS.map((e) => (
        <Slab s={[3.4, 0.5]} p={[e, GJ_BUILDING.z1 + 0.75]} m={hazardMat()} y={0.034} key={`h${e}`} />
      ))}
      {GJ_SORT_XS.map((e) => (
        <Slab s={[3.6, 0.5]} p={[e, GJ_BUILDING.z1 + 0.75]} m={hazardMat()} y={0.034} key={`h${e}`} />
      ))}
      <Decal
        tex={paintTex(tr("입고", "IN", "เข้า"), "#FFFFFF")}
        w={2.2}
        h={1.1}
        p={[-41, -7.6]}
        opacity={0.8}
      />
      <Decal
        tex={paintTex(tr("출고", "OUT", "ออก"), "#FFFFFF")}
        w={2.2}
        h={1.1}
        p={[-1, -7.6]}
        opacity={0.8}
      />
      <Slab s={[7.4, 5]} p={[-24.5, -7.4]} c="#D5F0DF" y={0.02} />
      <LaneBox x0={-28.2} x1={-20.8} z0={-9.9} z1={-4.9} color="#35B56A" w={0.12} />
      <Decal
        tex={paintTex(tr("충전 구역", "Charging", "กำลังชาร์จ"), "#2FA862", 320, 96)}
        w={3.6}
        h={1.08}
        p={[-24.5, -4.2]}
      />
      {GJ_CHUTES.map((e, t) => {
        let n = e.side === "N" ? -37.6 : -28;
        let r = e.side === "N" ? -32 : -22.4;
        return (
          <group key={t}>
            <Slab s={[0.14, 5.6]} p={[e.x - 2.5, (n + r) / 2]} m={whiteMat()} y={0.03} />
            <Slab s={[0.14, 5.6]} p={[e.x + 2.5, (n + r) / 2]} m={whiteMat()} y={0.03} />
            <Decal
              tex={paintTex(`${e.side === "N" ? "A" : "B"}-${(t % 6) + 1}`, "#FFFFFF")}
              w={2}
              h={1}
              p={[e.x, e.side === "N" ? n - 0.8 : r + 0.8]}
              opacity={0.85}
            />
          </group>
        );
      })}
      <LaneBox x0={-54} x1={-21.5} z0={26.8} z1={32.6} dashed />
      <Decal
        tex={paintTex(tr("입고 적치장", "Staging area", "พื้นที่พักสินค้า"), "#F2C233", 384, 96)}
        w={4.6}
        h={1.15}
        p={[-37.5, 33.4]}
        opacity={0.85}
      />
      <LaneBox x0={-17} x1={12} z0={26.8} z1={32.6} dashed />
      <Decal
        tex={paintTex(tr("롤테이너 보관", "Roll cages", "โรลเคจ"), "#F2C233", 384, 96)}
        w={4.6}
        h={1.15}
        p={[-2.5, 33.4]}
        opacity={0.85}
      />
    </group>
  );
}
