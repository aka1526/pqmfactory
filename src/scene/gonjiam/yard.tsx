import { tr } from "@/lib/i18n";
import { GJ_ENTRY, GJ_YARD, HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { LaneLines, ParkingLot } from "@/scene/icheon/site";
import { GantrySign, ReachStacker } from "@/scene/structures/structures";
import { Baked } from "@/scene/vehicles/models";
import { canvasTex, paintTex } from "@/three/canvas-textures";
import { Slab } from "@/three/materials";
import { Decal, DecalSpots } from "@/three/town-atlas";
export function GjYard() {
  let e = GJ_YARD;
  return (
    <Baked>
      <Slab s={[e.x1 - e.x0, e.z1 - e.z0]} p={[(e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2]} c="#E3E6EE" y={0.011} />
      <ParkingLot x0={GJ_ENTRY.x + 3.5} x1={e.turnX + 3.5} z0={e.laneZ - 3} z1={e.laneZ + 3} />
      <ParkingLot x0={e.turnX - 3} x1={e.turnX + 3} z0={e.backZ - 3} z1={e.laneZ + 3} />
      <ParkingLot x0={GJ_ENTRY.x + 3.5} x1={e.turnX + 3} z0={e.backZ - 3} z1={e.backZ + 3} />
      <LaneLines x0={e.x0 + 3} x1={e.x1 - 8} z0={-21} z1={10} />
      <Decal
        tex={paintTex(tr("컨테이너 야적장 CY", "Container yard", "ลานตู้คอนเทนเนอร์"), "#F2C233", 512, 96)}
        w={8}
        h={1.5}
        p={[85, 21]}
        opacity={0.85}
      />
      <group position={[93.5, 0, -6]} rotation={[0, Math.PI, 0]}>
        <ReachStacker />
      </group>
    </Baked>
  );
}
export function manholeTex() {
  return canvasTex("manhole", 64, 64, (e) => {
    e.clearRect(0, 0, 64, 64);
    e.fillStyle = "#4A505C";
    e.beginPath();
    e.arc(32, 32, 30, 0, Math.PI * 2);
    e.fill();
    e.strokeStyle = "#6B7282";
    e.lineWidth = 3;
    e.beginPath();
    e.arc(32, 32, 24, 0, Math.PI * 2);
    e.stroke();
    e.lineWidth = 2;
    for (let t = -16; t <= 16; t += 8) {
      e.beginPath();
      e.moveTo(32 + t, 12);
      e.lineTo(32 + t, 52);
      e.stroke();
    }
  });
}
export function GjSigns() {
  return (
    <group>
      <Baked>
        <group position={[-250, 0, HIGHWAY.z - 3.5]}>
          <GantrySign
            text={tr("← 인천 · 서울", "← Incheon · Seoul", "← อินชอน · โซล")}
            sub={tr(
              "IN-05 인천 서브터미널 12 km",
              "IN-05 Incheon Sub-terminal 12 km",
              "IN-05 ซับเทอร์มินัลอินชอน 12 กม.",
            )}
            span={8}
          />
        </group>
        <group position={[250, 0, HIGHWAY.z + 3.5]} rotation={[0, Math.PI, 0]}>
          <GantrySign
            text={tr("이천 · 대전 →", "Icheon·Daejeon →", "อีชอน·แทจอน →")}
            sub={tr(
              "IC-03 이천 FC 8 km · 부산신항",
              "IC-03 Icheon FC 8 km · Busan New Port",
              "IC-03 อีชอน FC 8 กม. · ท่าเรือใหม่ปูซาน",
            )}
            span={8}
          />
        </group>
        <ParkingLot x0={-63.5} x1={-56.5} z0={HIGHWAY.z1} z1={290} center="z" />
        <group position={[-52, 0, 70]} rotation={[0, -Math.PI / 2, 0]}>
          <GantrySign
            text={tr("↓ 광주 시내", "↓ Gwangju city", "↓ ตัวเมืองควังจู")}
            sub={tr("곤지암 배송 1톤 출발", "Gonjiam 1-ton van departures", "จุดออกรถ 1 ตันกนจีอัม")}
            span={0.4}
          />
        </group>
        <Slab s={[2400, 3]} p={[0, HIGHWAY.z1 + 1.5]} c="#E9ECF4" y={0.014} />
      </Baked>
      <DecalSpots
        tex={manholeTex()}
        w={0.95}
        h={0.95}
        opacity={0.95}
        spots={Array.from(
          {
            length: 25,
          },
          (e, t) => [
            [-1080 + t * 90, HIGHWAY.wbIn, 0],
            [-1035 + t * 90, HIGHWAY.ebIn, 0],
          ],
        ).flat()}
      />
      <DecalSpots
        tex={paintTex(tr("누리대로", "Nuri-daero", "นูรี-แดโร"), "#FFFFFF", 384, 96)}
        w={8}
        h={2}
        opacity={0.75}
        spots={[-1e3, -560, -230, 270, 520, 950].flatMap((e) => [
          [e, HIGHWAY.ebOut, 0],
          [e + 40, HIGHWAY.wbOut, Math.PI],
        ])}
      />
    </group>
  );
}
