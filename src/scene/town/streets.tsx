import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { seededRandom } from "@/lib/random";
import { RECYCLE_POS } from "@/lib/sim/town-piles";
import { TW_LAYOUT } from "@/lib/sites/town-layout";
import { hazardMat } from "@/scene/gonjiam/buildings";
import { BikeRack } from "@/scene/structures/structures";
import {
  CURB,
  Church,
  Crosswalk,
  FireHydrant,
  Park,
  ParkedBike,
  Planter,
  PostBox,
  SIDEWALK,
  TOWN_CAR_COLORS,
  TW_CHURCH_PT,
  TW_PARK_PT,
  TownParkedCars,
  TownShops,
  Villa,
} from "@/scene/town/buildings";
import { Baked, CarModel, ParcelCage } from "@/scene/vehicles/models";
import { useUi } from "@/store/ui-store";
import { Box, Cyl, Slab, UNIT_BOX, cylGeo, getMat } from "@/three/materials";
import { AtlasQuad, signCell } from "@/three/town-atlas";
export function TownStreets() {
  let e = TW_LAYOUT.road;
  let t = (e, t, n, r, i) => (
    <group key={`${n}${e}`}>
      <Box s={[r - n, 0.15, t - e]} p={[(n + r) / 2, 0.075, (e + t) / 2]} c={SIDEWALK} cast={false} />
      <Box s={[0.18, 0.18, t - e]} p={[i, 0.09, (e + t) / 2]} c={CURB} cast={false} />
    </group>
  );
  return (
    <group>
      {t(61, 146, -398.9, -395.7, -395.8)}
      {t(154, 262, -398.9, -395.7, -395.8)}
      {t(61, 262, -388.3, -385.1, -388.2)}
      <Crosswalk x={e.x} z={82} along="x" n={5} len={3} />
      <Crosswalk x={-404} z={TW_LAYOUT.apt.roadZ} along="z" n={4} len={2.6} />
      <Crosswalk x={e.x} z={226} along="x" n={5} len={3} />
      {[120, 196].map((t) => (
        <mesh
          geometry={UNIT_BOX}
          position={[e.x, 0.05, t]}
          scale={[7, 0.1, 0.7]}
          material={hazardMat()}
          key={t}
        />
      ))}
      {[90, 112, 134, 172, 194, 216, 238].map((t) => (
        <mesh
          geometry={cylGeo(0.38, 0.38, 0.02, 16)}
          position={[e.x - 1.4, 0.03, t]}
          material={getMat("#5B6274", {
            rough: 0.8,
          })}
          key={t}
        />
      ))}
      {[-430, -466, -502, -538].map((e) => (
        <mesh
          geometry={cylGeo(0.38, 0.38, 0.02, 16)}
          position={[e, 0.03, TW_LAYOUT.apt.roadZ + 1.2]}
          material={getMat("#5B6274", {
            rough: 0.8,
          })}
          key={e}
        />
      ))}
      {[100, 140, 180, 220, 250].map((t) => (
        <Box s={[0.35, 0.03, 0.9]} p={[e.x - 3.3, 0.03, t]} c="#3B4252" cast={false} key={t} />
      ))}
      {[
        [-397.2, 96],
        [-397.2, 190],
        [-386.6, 130],
        [-386.6, 236],
        [-430, 66.8],
        [-520, 66.8],
      ].map(([e, t]: any, n) => (
        <group position={[e, 0.15, t]} key={n}>
          <FireHydrant />
        </group>
      ))}
      <group position={[-413.5, 0, 58.6]}>
        <PostBox />
      </group>
      {[-427, -428.1, -429.2].map((e, t) => (
        <group position={[e, 0, 58.2]} rotation={[0, Math.PI / 2, 0]} key={e}>
          <BikeRack color={["#5D79E8", "#E2453C", "#3E8E5A"][t]} />
        </group>
      ))}
      <group position={[-378.6, 0, TW_LAYOUT.store.z + 5.4]}>
        <Box s={[0.08, 1.3, 0.08]} p={[0, 0.65, 0]} c="#7E889B" />
        <AtlasQuad
          cell={signCell("택배 접수·보관")}
          w={1.8}
          h={0.45}
          p={[0, 1.2, 0]}
          r={[0, -Math.PI / 2, 0]}
          lit
        />
      </group>
    </group>
  );
}
export function TownRecycle() {
  return (
    <group>
      {Object.entries(RECYCLE_POS).map(([e, [t, n]]: any) => (
        <group position={[t, 0, n]} rotation={[0, n > 150 ? Math.PI : 0, 0]} key={e}>
          <Park />
        </group>
      ))}
      {[
        [-462, 183],
        [-478, 183],
        [-500, 118],
        [-430, 118],
      ].map(([e, t]: any, n) => (
        <group position={[e, 0, t]} rotation={[0, n < 2 ? 0 : Math.PI, 0]} key={n}>
          <Planter />
        </group>
      ))}
    </group>
  );
}
export function TownGates() {
  return (
    <group>
      <group position={[TW_CHURCH_PT.x, 0, TW_CHURCH_PT.z]}>
        <Church />
      </group>
      <Slab s={[5, 24]} p={[-403.5, 238]} c="#C7CDD9" y={0.016} />
      <group position={[-403.5, 0, 236]}>
        <ParkedBike color="#F2C233" stripe="#22262F" />
      </group>
      <Slab s={[7, 34]} p={[TW_LAYOUT.road.x, 240]} c="#C8483F" y={0.02} />
      <AtlasQuad
        cell="road-school"
        w={5}
        h={2.5}
        p={[TW_LAYOUT.road.x, 0.04, 246]}
        r={[-Math.PI / 2, 0, Math.PI]}
      />
      <group position={[-397.2, 0.15, 222]}>
        <Cyl rt={0.06} h={2.6} p={[0, 1.3, 0]} c="#9AA4B8" />
        <mesh
          geometry={cylGeo(0.38, 0.38, 0.05, 20)}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 2.5, 0]}
          material={getMat("#E2453C")}
        />
        <mesh
          geometry={cylGeo(0.3, 0.3, 0.06, 20)}
          rotation={[Math.PI / 2, 0, 0]}
          position={[0, 2.5, 0]}
          material={getMat("#FFFFFF")}
        />
      </group>
    </group>
  );
}
export function TownStreetCars() {
  let e = useMemo(() => {
    let e = seededRandom(31);
    return Array.from(
      {
        length: 12,
      },
      (t, n) => ({
        x: -453 + n * 2.6,
        c: TOWN_CAR_COLORS[Math.floor(e() * TOWN_CAR_COLORS.length)],
        on: e() < 0.75,
        k: e() < 0.3 ? "suv" : "sedan",
      }),
    );
  }, []);
  return (
    <group>
      <Slab s={[32, 8]} p={[-438, 25]} c="#C7CDD9" y={0.015} />
      {e.map((e) => (
        <Slab s={[0.1, 5]} p={[e.x - 1.3, 25]} c="#FFFFFF" y={0.03} key={e.x} />
      ))}
      {e
        .filter((e) => e.on)
        .map((e) => (
          <group position={[e.x, 0, 25]} rotation={[0, Math.PI / 2, 0]} key={e.x}>
            <CarModel color={e.c} kind={e.k} />
          </group>
        ))}
      <AtlasQuad cell={signCell("기사 주차장")} w={3} h={0.75} p={[-455.5, 1.6, 29.2]} />
      <Box s={[0.1, 1.2, 0.1]} p={[-455.5, 0.6, 29.2]} c="#7E889B" />
      {[0, 1, 2, 3].map((e) => (
        <group position={[-424 + e * 2.6, 0, 21.2]} key={e}>
          <Box s={[0.5, 1.5, 0.35]} p={[0, 0.75, 0]} c="#F4F6FB" />
          <Box s={[0.36, 0.3, 0.02]} p={[0, 1.15, 0.19]} c="#13A39A" cast={false} />
        </group>
      ))}
      <AtlasQuad cell={signCell("전기차 충전")} w={2.6} h={0.65} p={[-420.1, 1.9, 21.2]} />
      {Array.from(
        {
          length: 8,
        },
        (e, t) => (
          <group position={[-519 + (t % 4) * 1.6, 0, -56 + Math.floor(t / 4) * 2.2]} key={t}>
            <ParcelCage fill={0.25 + ((t * 3) % 7) / 10} />
          </group>
        ),
      )}
      <group position={[-428, 0, -48]}>
        <ParcelCage fill={0.55} color="#E2453C" />
      </group>
      <group position={[-426.4, 0, -48]}>
        <ParcelCage fill={0.3} color="#E2453C" />
      </group>
      <AtlasQuad cell={signCell("반품 수거")} w={2.2} h={0.55} p={[-427.2, 2.3, -47.2]} />
    </group>
  );
}
export function TownDroneHub() {
  let e = useRef(null);
  useFrame((t, n) => {
    e.current && (e.current.rotation.y += n * 0.06);
  });
  return (
    <group ref={e} position={[TW_PARK_PT.x + 9, 34, TW_PARK_PT.z - 10]}>
      <Baked>
        <Box s={[1.4, 1.6, 1.4]} p={[0, 0.8, 0]} c="#F2B92B" />
        <Box s={[0.8, 0.8, 26]} p={[0, 1.4, 12]} c="#F2B92B" />
        <Box s={[0.8, 0.8, 8]} p={[0, 1.4, -4.5]} c="#F2B92B" />
        <Box s={[1.6, 1.4, 2]} p={[0, 1, -8]} c="#8A94A8" />
        <Box s={[0.15, 4, 0.15]} p={[0, 3.2, 0]} c="#F2B92B" />
        <Box s={[0.6, 0.4, 0.8]} p={[0, 0.8, 16]} c="#3B4252" />
        <Box s={[0.03, 12, 0.03]} p={[0, -5.4, 16]} c="#3B4252" cast={false} />
        <Box s={[1.2, 0.6, 1.2]} p={[0, -11.6, 16]} c="#8A94A8" />
        <mesh
          geometry={cylGeo(0.15, 0.15, 0.1, 8)}
          position={[0, 5.3, 0]}
          material={getMat("#E2453C", {
            emissive: "#E2453C",
            emissiveIntensity: 1,
          })}
        />
      </Baked>
    </group>
  );
}
export function TownSite() {
  let e = useUi((e) => e.view);
  return (
    <group>
      <Baked flat>
        <TownParkedCars />
        <TownShops />
        <TownStreets />
        <TownRecycle />
        <TownGates />
        <TownStreetCars />
        <group position={[TW_PARK_PT.x, 0, TW_PARK_PT.z]}>
          <Villa />
        </group>
      </Baked>
      {e !== "network" && <TownDroneHub />}
    </group>
  );
}
