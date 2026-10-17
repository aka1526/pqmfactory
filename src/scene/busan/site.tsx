import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import { tr } from "@/lib/i18n";
import { PORT_LAYOUT, SHIPS } from "@/lib/sim/port";
import { RAIL_LAYOUT } from "@/lib/sim/rail";
import { sim } from "@/lib/sim/world";
import { BS_LAYOUT } from "@/lib/sites/busan-layout";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { RailTrack } from "@/scene/busan/rail-structures";
import { Ship } from "@/scene/busan/ship";
import { ControlTower, PortGate, QuayWall, Sea, XrayScanner } from "@/scene/busan/structures";
import { LaneLines, ParkingLot, icYellowMat } from "@/scene/icheon/site";
import { LightMast, ReachStacker, SmallOffice } from "@/scene/structures/structures";
import { Baked, ContainerBox, TractorModel, TrailerModel } from "@/scene/vehicles/models";
import { LampPools } from "@/scene/world/highway-props";
import { Fence } from "@/scene/world/trees";
import { useUi } from "@/store/ui-store";
import { paintTex } from "@/three/canvas-textures";
import { Box, Slab } from "@/three/materials";
import { Decal } from "@/three/town-atlas";
export const OFFSHORE_SHIPS = [
  {
    x: 300,
    z: 520,
    rot: 0.25,
    len: 150,
    colors: ["#1F9C9A", "#E07A35", "#2F55E6", "#8A94A8"],
  },
  {
    x: 520,
    z: 610,
    rot: -0.15,
    len: 136,
    colors: ["#E07A35", "#D9C7B0", "#5D79E8", "#C9472B"],
  },
];
export function BerthShip() {
  useUi((e) => e.tick);
  let e = useRef(null);
  let t = sim.port.berth.vessel;
  useFrame(() => {
    e.current && (e.current.position.z = BS_LAYOUT.ship.z + sim.port.berth.offset);
  });
  let r = SHIPS[t];
  return (
    <group ref={e} position={[(BS_LAYOUT.ship.x0 + BS_LAYOUT.ship.x1) / 2, 0, BS_LAYOUT.ship.z]}>
      <Baked flat key={t}>
        <Ship
          len={BS_LAYOUT.ship.x1 - BS_LAYOUT.ship.x0}
          deckY={PORT_LAYOUT.deckY}
          bays={PORT_LAYOUT.bays.map((e) => e - (BS_LAYOUT.ship.x0 + BS_LAYOUT.ship.x1) / 2)}
          name={r.name}
          hull={r.hull}
        />
      </Baked>
    </group>
  );
}
export function OffshoreShips() {
  useUi((e) => e.tick);
  let e = sim.port.berth.vessel;
  let t = [SHIPS[(e + 1) % SHIPS.length], SHIPS[(e + 2) % SHIPS.length]];
  return (
    <Baked flat key={e}>
      {OFFSHORE_SHIPS.map((e, n) => (
        <group position={[e.x, 0, e.z]} rotation={[0, e.rot, 0]} key={n}>
          <Ship len={e.len} deckY={PORT_LAYOUT.deckY} name={t[n].name} hull={t[n].hull} />
          {Array.from(
            {
              length: Math.floor(e.len / 14) - 2,
            },
            (t, n) => (
              <group position={[-e.len / 2 + 22 + n * 13, PORT_LAYOUT.deckY + 0.4, 0]} key={n}>
                {[0, 1, 2].map((t) => (
                  <Box
                    s={[12, 2.6, 24]}
                    p={[0, 1.3 + t * 2.6, 0]}
                    c={e.colors[(n + t) % e.colors.length]}
                    key={t}
                  />
                ))}
              </group>
            ),
          )}
        </group>
      ))}
    </Baked>
  );
}
export function BsSite() {
  let e = BS_LAYOUT.site;
  let t = PORT_LAYOUT;
  return (
    <group>
      <Baked>
        <Slab
          s={[e.x1 - e.x0, e.z1 - e.z0]}
          p={[(e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2]}
          c="#E3E6EE"
          y={0.008}
        />
        <ParkingLot
          x0={BS_LAYOUT.entry.x - 3.5}
          x1={BS_LAYOUT.entry.x + 3.5}
          z0={HIGHWAY.z1}
          z1={BS_LAYOUT.truckLane + 3.5}
          center="z"
        />
        <ParkingLot
          x0={BS_LAYOUT.entry.x - 3.5}
          x1={BS_LAYOUT.loopX + 3.5}
          z0={BS_LAYOUT.truckLane - 3.5}
          z1={BS_LAYOUT.truckLane + 3.5}
          center="x"
        />
        <ParkingLot
          x0={BS_LAYOUT.entry.x - 3.5}
          x1={BS_LAYOUT.loopX + 3.5}
          z0={BS_LAYOUT.exitLane - 3.5}
          z1={BS_LAYOUT.exitLane + 3.5}
          center="x"
        />
        <ParkingLot
          x0={BS_LAYOUT.loopX - 3.5}
          x1={BS_LAYOUT.loopX + 3.5}
          z0={BS_LAYOUT.exitLane - 3.5}
          z1={BS_LAYOUT.truckLane + 3.5}
        />
        <Slab s={[200, 46]} p={[255, 277]} c="#DCE3F3" y={0.011} />
        <Slab s={[190, 0.25]} p={[255, t.laneIn]} c="#9DB0E8" y={0.03} />
        <Slab s={[190, 0.25]} p={[255, t.laneOut]} c="#9DB0E8" y={0.03} />
        <Decal
          tex={paintTex(tr("AGV 전용 · 무인 구역", "AGV-only zone", "โซนเฉพาะ AGV"), "#5B7CFF", 512, 96)}
          w={14}
          h={2.6}
          p={[160, 266]}
          rot={Math.PI}
          opacity={0.8}
        />
        <Box
          s={[e.x1 - e.x0 + 60, 1.2, 6]}
          p={[(e.x0 + e.x1) / 2 + 30, 0, BS_LAYOUT.quayZ + 3]}
          c="#C9CFDC"
        />
        <Slab
          s={[e.x1 - e.x0 + 60, 0.4]}
          p={[(e.x0 + e.x1) / 2 + 30, BS_LAYOUT.quayZ + 5.6]}
          m={icYellowMat()}
          y={0.62}
        />
        <Slab s={[220, 0.3]} p={[255, 286]} c="#8C96AA" y={0.03} />
        <Slab s={[220, 0.3]} p={[255, 300]} c="#8C96AA" y={0.03} />
        {t.blocks.map((e, n) => (
          <group key={e}>
            <LaneLines
              x0={e - 7}
              x1={e + 7}
              z0={t.blockBays[0] - 7}
              z1={t.blockBays[t.blockBays.length - 1] + 7}
              color="#FFFFFF"
              w={0.18}
            />
            <Slab s={[0.35, 172]} p={[e - 9, 180]} c="#8C96AA" y={0.03} />
            <Slab s={[0.35, 172]} p={[e + 9, 180]} c="#8C96AA" y={0.03} />
            {n === 3 && <Slab s={[14, 132]} p={[e, 184]} c="#FBE3D6" y={0.02} />}
            <Decal
              tex={paintTex(
                [
                  tr("A 냉동", "A Reefer", "A ห้องเย็น"),
                  tr("B 일반", "B General", "B ทั่วไป"),
                  tr("C 일반", "C General", "C ทั่วไป"),
                  tr("D 위험물", "D Hazmat", "D วัตถุอันตราย"),
                ][n],
                n === 3 ? "#E2463C" : n === 0 ? "#13A39A" : "#5B6B90",
                384,
                96,
              )}
              w={7}
              h={1.75}
              p={[e, 108]}
              rot={Math.PI}
              opacity={0.9}
            />
          </group>
        ))}
        <group position={[t.blocks[0] - 8.2, 0, 184]}>
          <QuayWall length={130} />
        </group>
        {[176, 192, 208].map((e) => (
          <group position={[t.blocks[3] + 8.4, 0, e]} rotation={[0, -Math.PI / 2, 0]} key={e}>
            <Box s={[1.6, 1.6, 0.08]} p={[0, 2.2, 0]} r={[0, 0, Math.PI / 4]} c="#E2463C" />
            <Box s={[0.1, 2.2, 0.1]} p={[0, 1.1, 0]} c="#9AA4B8" />
          </group>
        ))}
        <group position={[BS_LAYOUT.xrayX, 0, BS_LAYOUT.exitLane]} rotation={[0, Math.PI / 2, 0]}>
          <XrayScanner />
        </group>
        <group position={[BS_LAYOUT.entry.x, 0, 72]}>
          <PortGate width={10} />
        </group>
        <group position={[146, 0, 82]}>
          <SmallOffice w={16} d={8} floors={3} label="부산신항 운영동" />
        </group>
        <BsYardStacks />
        <group position={[140, 0, 268]}>
          <ControlTower />
        </group>
        {[
          [140, 140],
          [140, 220],
          [362, 140],
          [362, 230],
          [190, 288],
          [320, 288],
        ].map(([e, t]: any, n) => (
          <group position={[e, 0, t]} key={n}>
            <LightMast />
          </group>
        ))}
        <group position={[338, 0, 118]} rotation={[0, -0.4, 0]}>
          <ReachStacker />
        </group>
        <Fence
          x0={e.x0}
          x1={e.x1}
          z0={e.z0}
          z1={BS_LAYOUT.quayZ - 1}
          gaps={[
            {
              side: "N",
              from: BS_LAYOUT.entry.x - 3.6,
              to: BS_LAYOUT.entry.x + 3.6,
            },
          ]}
          open={["S"]}
        />
      </Baked>
      <BerthShip />
      <OffshoreShips />
      <LampPools
        spots={[
          [140, 140, 50],
          [140, 220, 50],
          [362, 140, 50],
          [362, 230, 50],
          [190, 280, 50],
          [320, 280, 50],
        ]}
      />
      <Sea x0={100} x1={1300} z0={BS_LAYOUT.quayZ + 4} z1={1400} />
    </group>
  );
}
export function BsYardStacks() {
  let e = [0, 1, 2, 4, 5, 7, 8];
  let t = [
    ["#1F9C9A", "HANMAR"],
    ["#E07A35", "SEOHAE"],
    ["#2F55E6", "NURI"],
  ];
  let n = ["hangil", "donghae", "baro"];
  return (
    <group>
      <ParkingLot x0={70} x1={78} z0={HIGHWAY.z1} z1={76} center="z" />
      <Slab s={[48, 50]} p={[90, 97]} c="#D2D7E2" y={0.012} />
      {Array.from(
        {
          length: 10,
        },
        (e, t) => (
          <Slab s={[0.18, 20]} p={[69.6 + t * 4.8, 94]} c="#FFFFFF" y={0.024} key={t} />
        ),
      )}
      <Slab s={[43.2, 0.18]} p={[91.2, 84]} c="#FFFFFF" y={0.024} />
      <Decal
        tex={paintTex(tr("트럭 대기장 · 순번 호출", "Truck queue", "คิวรถบรรทุก"), "#5B6B90", 512, 96)}
        w={14}
        h={2.6}
        p={[82, 79]}
        rot={Math.PI}
        opacity={0.85}
      />
      {e.map((e, r) => {
        let i = 72 + e * 4.8;
        let [a, o]: any = t[r % t.length];
        return (
          <group key={e}>
            <group position={[i, 0, 87]} rotation={[0, Math.PI, 0]}>
              <TrailerModel carrier={n[r % n.length]} />
            </group>
            <group position={[i, 0, 94.3]} rotation={[0, Math.PI, 0]}>
              <TractorModel />
              <group position={[0, 1.28, 0]}>
                <ContainerBox color={a} name={o} />
              </group>
            </group>
          </group>
        );
      })}
      <group position={[109, 0, 73]} rotation={[0, Math.PI, 0]}>
        <SmallOffice w={8} d={4.5} floors={1} label="트럭 대기장" />
      </group>
      <group position={[326, 0, 71.5]}>
        <SmallOffice w={18} d={7} floors={2} label="세관 검사동" />
      </group>
      <Decal
        tex={paintTex(
          tr("검색 차로 · 세관 X-ray", "Customs X-ray lane", "เลนเอกซเรย์ศุลกากร"),
          "#E2463C",
          640,
          96,
        )}
        w={13}
        h={2}
        p={[322, BS_LAYOUT.exitLane]}
        rot={Math.PI}
        opacity={0.85}
      />
      <LaneLines
        x0={BS_LAYOUT.xrayX - 9}
        x1={BS_LAYOUT.xrayX + 9}
        z0={BS_LAYOUT.exitLane - 3}
        z1={BS_LAYOUT.exitLane + 3}
        color="#F2C233"
        w={0.3}
      />
    </group>
  );
}
export function RailYard() {
  return (
    <Baked>
      <RailTrack x0={RAIL_LAYOUT.x0 - 6} x1={1300} z={RAIL_LAYOUT.z} />
      <Slab
        s={[RAIL_LAYOUT.x1 - RAIL_LAYOUT.x0 + 20, RAIL_LAYOUT.rmgZ1 - RAIL_LAYOUT.rmgZ0 + 10]}
        p={[(RAIL_LAYOUT.x0 + RAIL_LAYOUT.x1) / 2, (RAIL_LAYOUT.rmgZ0 + RAIL_LAYOUT.rmgZ1) / 2]}
        c="#DCE0E8"
        y={0.012}
      />
      {[RAIL_LAYOUT.rmgZ0, RAIL_LAYOUT.rmgZ1].map((e) => (
        <Slab
          s={[RAIL_LAYOUT.x1 - RAIL_LAYOUT.x0 + 10, 0.35]}
          p={[(RAIL_LAYOUT.x0 + RAIL_LAYOUT.x1) / 2, e]}
          c="#8C96AA"
          y={0.03}
          key={e}
        />
      ))}
      <Slab
        s={[RAIL_LAYOUT.x1 - RAIL_LAYOUT.x0, 0.2]}
        p={[(RAIL_LAYOUT.x0 + RAIL_LAYOUT.x1) / 2, 281]}
        c="#FFFFFF"
        y={0.03}
      />
      <Slab
        s={[RAIL_LAYOUT.x1 - RAIL_LAYOUT.x0, 0.2]}
        p={[(RAIL_LAYOUT.x0 + RAIL_LAYOUT.x1) / 2, 286.5]}
        c="#FFFFFF"
        y={0.03}
      />
      <Decal
        tex={paintTex(
          tr("철송장 · 트랙터 차로", "Rail · Tractor lane", "ราง · เลนหัวลาก"),
          "#5B6B90",
          512,
          96,
        )}
        w={13}
        h={2.4}
        p={[RAIL_LAYOUT.x1 - 20, 283.8]}
        rot={Math.PI}
        opacity={0.8}
      />
      <group position={[RAIL_LAYOUT.x0 + 20, 0, 255]}>
        <SmallOffice w={14} d={7} floors={2} label="부산신항 철송장" />
      </group>
      {[
        [RAIL_LAYOUT.x0 + 60, 262],
        [RAIL_LAYOUT.x1 - 30, 262],
      ].map(([e, t]: any) => (
        <group position={[e, 0, t]} key={e}>
          <LightMast h={22} />
        </group>
      ))}
    </Baked>
  );
}
