import { tr } from "@/lib/i18n";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { IN_LAYOUT, IN_VAN_SLOTS } from "@/lib/sites/incheon-layout";
import { greenMat, hazardMat } from "@/scene/gonjiam/buildings";
import { ParkingLot, ParkingStripes, icWhiteMat, icYellowMat } from "@/scene/icheon/site";
import { SmallOffice, SorterLine, StorageHall } from "@/scene/structures/structures";
import { Baked } from "@/scene/vehicles/models";
import { Fence } from "@/scene/world/trees";
import { paintTex } from "@/three/canvas-textures";
import { Slab } from "@/three/materials";
import { PAL } from "@/three/palette";
import { Decal } from "@/three/town-atlas";
export function InSite() {
  let e = IN_LAYOUT.site;
  let t = IN_LAYOUT.conv;
  return (
    <Baked>
      <Slab s={[e.x1 - e.x0, e.z1 - e.z0]} p={[(e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2]} c={PAL.pad} y={0.008} />
      <Slab s={[e.x1 - e.x0, 2.4]} p={[(e.x0 + e.x1) / 2, e.z1 + 1.3]} c={PAL.lawn} y={0.012} />
      <ParkingLot
        x0={IN_LAYOUT.entry.x - 3.5}
        x1={IN_LAYOUT.entry.x + 3.5}
        z0={-48}
        z1={HIGHWAY.z0}
        center="z"
      />
      <ParkingLot x0={-514} x1={IN_LAYOUT.entry.x - 3.5} z0={-40} z1={-35} />
      <ParkingLot x0={-514} x1={IN_LAYOUT.entry.x - 3.5} z0={-17} z1={-12} />
      <Slab s={[25, 22]} p={[-407, -26]} c="#E8ECF4" y={0.013} />
      {IN_LAYOUT.docks.map((e, t) => (
        <group key={e}>
          <Slab s={[12, 0.16]} p={[-412, e - 1.7]} m={icYellowMat()} y={0.03} />
          <Slab s={[12, 0.16]} p={[-412, e + 1.7]} m={icYellowMat()} y={0.03} />
          <Decal
            tex={paintTex(tr(`간선 ${t + 1}`, `Bay ${t + 1}`, `ช่อง ${t + 1}`), "#FFFFFF")}
            w={3}
            h={1.5}
            p={[-403, e]}
            rot={Math.PI / 2}
            opacity={0.85}
          />
          <Slab s={[0.5, 3.4]} p={[IN_LAYOUT.dockRearX + 0.45, e]} m={hazardMat()} y={0.034} />
        </group>
      ))}
      {IN_VAN_SLOTS.map((e, t) => {
        let n = e.side === "N" ? IN_LAYOUT.vanNRear - 5.4 : IN_LAYOUT.vanSRear;
        let r = e.side === "N" ? IN_LAYOUT.vanNRear : IN_LAYOUT.vanSRear + 5.4;
        return (
          <group key={t}>
            <Slab s={[0.14, 5.4]} p={[e.x - 2.9, (n + r) / 2]} m={icWhiteMat()} y={0.03} />
            <Slab s={[0.14, 5.4]} p={[e.x + 2.9, (n + r) / 2]} m={icWhiteMat()} y={0.03} />
          </group>
        );
      })}
      <StorageHall
        x0={IN_LAYOUT.canopy.x0}
        x1={IN_LAYOUT.canopy.x1}
        z0={IN_LAYOUT.canopy.z0}
        z1={IN_LAYOUT.canopy.z1}
        label={tr("인천 서브터미널 · IN-05", "Incheon Sub-terminal · IN-05", "ซับเทอร์มินัลอินชอน · IN-05")}
      />
      <SorterLine
        x0={t.x0}
        x1={t.x1}
        z={t.z}
        y={t.y}
        chutes={IN_LAYOUT.vanXs}
        sorterX0={IN_LAYOUT.sorterX0}
        sorterX1={IN_LAYOUT.sorterX1}
        scannerX={IN_LAYOUT.scannerX}
      />
      <group position={[-470, 0, 14]}>
        <SmallOffice w={16} d={7} label="인천 서브터미널" />
      </group>
      <group position={[-505, 0, 14]}>
        <SmallOffice w={10} d={7} floors={1} label="기사 휴게실" />
      </group>
      <Slab s={[1.6, 22.6]} p={[-509.5, (10.6 + -12) / 2]} m={greenMat()} y={0.022} />
      <Slab s={[1.6, 7.5]} p={[-509.5, -41.5 / 2]} m={greenMat()} y={0.022} />
      <ParkingStripes x={-509.5} z={-14.5} along="z" n={4} len={2.4} />
      <Decal
        tex={paintTex(tr("보행로", "Walk", "ทางเดิน"), "#FFFFFF")}
        w={1.4}
        h={0.7}
        p={[-509.5, 4]}
        rot={Math.PI / 2}
        opacity={0.9}
      />
      <Fence
        x0={e.x0}
        x1={e.x1}
        z0={e.z0}
        z1={e.z1}
        gaps={[
          {
            side: "S",
            from: IN_LAYOUT.entry.x - 3.6,
            to: IN_LAYOUT.entry.x + 3.6,
          },
        ]}
      />
    </Baked>
  );
}
