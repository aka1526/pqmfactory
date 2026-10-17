import { useMemo } from "react";
import { seededRandom } from "@/lib/random";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { TW_LAYOUT } from "@/lib/sites/town-layout";
import { ParkingLot, ParkingStripes, icAsphaltMat, icWhiteMat } from "@/scene/icheon/site";
import {
  AptTower,
  BusStop,
  GuardPost,
  ParcelLocker,
  Playground,
  ShopHouse,
  ShopRow,
  SmallOffice,
} from "@/scene/structures/structures";
import { Baked, CarModel } from "@/scene/vehicles/models";
import { Slab, cylGeo } from "@/three/materials";
export function TownRoads() {
  let e = TW_LAYOUT.road;
  let t = useMemo(() => {
    let e = seededRandom(5);
    let t = ["#F4F6FA", "#2D3445", "#B8C2D6", "#5D79E8", "#E45B4B", "#F4F6FA"];
    let n: any = [];
    for (let r of [-430, -452, -467, -490, -508, -530]) {
      n.push({
        x: r,
        z: 141.5,
        rot: 0,
        c: t[Math.floor(e() * t.length)],
        k: e() < 0.4 ? "suv" : "sedan",
      });
      e() < 0.7 &&
        n.push({
          x: r + 4,
          z: 158.5,
          rot: Math.PI,
          c: t[Math.floor(e() * t.length)],
          k: e() < 0.4 ? "suv" : "sedan",
        });
    }
    return n;
  }, []);
  return (
    <Baked>
      <ParkingLot x0={e.x - 3.5} x1={e.x + 3.5} z0={HIGHWAY.z1} z1={e.z1} center="z" />
      <Slab s={[20, 18]} p={[e.x, 258]} m={icAsphaltMat()} y={0.017} />
      <ParkingLot
        x0={TW_LAYOUT.apt.x1 + 4}
        x1={e.x - 3.5}
        z0={TW_LAYOUT.apt.roadZ - 3}
        z1={TW_LAYOUT.apt.roadZ + 3}
        center="x"
      />
      <mesh
        geometry={cylGeo(9, 9, 0.02, 32)}
        position={[-546, 0.018, TW_LAYOUT.apt.roadZ]}
        material={icAsphaltMat()}
        receiveShadow
      />
      <ParkingStripes x={e.x} z={HIGHWAY.z1 + 4} along="x" n={5} len={3} />
      {[e.x - 10, e.x + 10].map((e) => (
        <group key={e}>
          {Array.from(
            {
              length: 9,
            },
            (t, n) => (
              <Slab s={[3, 0.7]} p={[e, HIGHWAY.z0 + 1.2 + n * 1.5]} m={icWhiteMat()} y={0.034} key={n} />
            ),
          )}
        </group>
      ))}
      <Slab s={[0.4, 7]} p={[e.x - 3, HIGHWAY.z1 + 1]} m={icWhiteMat()} y={0.034} />
      <Slab s={[158, 142]} p={[-481, 152]} c="#E9EEE6" y={0.01} />
      <Slab s={[150, 3]} p={[-478, 140.5]} c="#DDE3EF" y={0.014} />
      <Slab s={[150, 3]} p={[-478, 159.5]} c="#DDE3EF" y={0.014} />
      {TW_LAYOUT.northRow.map((e, t) => (
        <group position={[e, 0, TW_LAYOUT.northZ]} key={`n${e}`}>
          <AptTower h={24 + t * 3} label={`${101 + t}동`} />
        </group>
      ))}
      {TW_LAYOUT.southRow.map((e, t) => (
        <group position={[e, 0, TW_LAYOUT.southZ]} rotation={[0, Math.PI, 0]} key={`s${e}`}>
          <AptTower h={27 - t * 2} label={`${104 + t}동`} />
        </group>
      ))}
      {TW_LAYOUT.northRow.flatMap((e) => [
        <group position={[e + 7, 0, TW_LAYOUT.northZ + 9]} scale={0.7} key={`ng${e}`}>
          <GuardPost />
        </group>,
        <group
          position={[e - 7, 0, TW_LAYOUT.northZ + 6.2]}
          rotation={[0, Math.PI, 0]}
          scale={0.7}
          key={`nl${e}`}
        >
          <ParcelLocker />
        </group>,
      ])}
      {TW_LAYOUT.southRow.flatMap((e) => [
        <group position={[e + 7, 0, TW_LAYOUT.southZ - 9]} scale={0.7} key={`sg${e}`}>
          <GuardPost />
        </group>,
        <group position={[e - 7, 0, TW_LAYOUT.southZ - 6.2]} scale={0.7} key={`sl${e}`}>
          <ParcelLocker />
        </group>,
      ])}
      {TW_LAYOUT.northRow.map((e, t) => (
        <group position={[e, 0, 204]} rotation={[0, Math.PI, 0]} key={`b${e}`}>
          <AptTower h={22 + t * 2} label={`${107 + t}동`} />
        </group>
      ))}
      {TW_LAYOUT.northRow.map((e, t) => (
        <group position={[e, 0, 100]} key={`f${e}`}>
          <AptTower h={20 + t * 2} label={`${110 + t}동`} />
        </group>
      ))}
      <group position={[TW_LAYOUT.guard.x - 2, 0, TW_LAYOUT.guard.z - 1]}>
        <GuardPost />
      </group>
      <group position={[TW_LAYOUT.locker.x, 0, TW_LAYOUT.locker.z]}>
        <ParcelLocker />
      </group>
      <group position={[TW_LAYOUT.locker.x - 1, 0, TW_LAYOUT.locker.z + 6]} rotation={[0, Math.PI, 0]}>
        <SmallOffice w={10} d={6} floors={1} label="관리사무소" />
      </group>
      <group position={[-470, 0, 187]}>
        <Playground />
      </group>
      {t.map((e, t) => (
        <group position={[e.x, 0, e.z]} rotation={[0, e.rot + Math.PI / 2, 0]} key={t}>
          <CarModel color={e.c} kind={e.k} />
        </group>
      ))}
      {TW_LAYOUT.villas.map((e, t) => (
        <group position={[TW_LAYOUT.villaX, 0, e]} key={e}>
          <ShopHouse
            name={["다솜하우스", "해밀빌", "누리캐슬", "초록빌라"][t]}
            color={["#EDE6DC", "#E6E9F2", "#F0E7DA", "#E4EDE6"][t]}
          />
          <group position={[1, 0, 2]} rotation={[0, Math.PI / 2, 0]}>
            <CarModel color={["#5D79E8", "#F4F6FA", "#2D3445", "#B8C2D6"][t]} />
          </group>
        </group>
      ))}
      <group position={[-372, 0, TW_LAYOUT.store.z]}>
        <ShopRow />
      </group>
      <group position={[-420, 0, HIGHWAY.z1 + 2.2]}>
        <BusStop name="누리마을 입구" />
      </group>
    </Baked>
  );
}
