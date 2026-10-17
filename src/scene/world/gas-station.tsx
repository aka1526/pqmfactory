import { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { tr } from "@/lib/i18n";
import { Baked, CarModel, Worker } from "@/scene/vehicles/models";
import { canvasTex, labelTex } from "@/three/canvas-textures";
import { markLamp } from "@/three/env-shader";
import { Box, RBox, Slab, getMat } from "@/three/materials";
import { DecalPlane } from "@/three/town-atlas";
export function GasStation({ p: e }: any) {
  let t = useMemo(
    () =>
      canvasTex("gas-price", 256, 512, (e, t, n) => {
        e.fillStyle = "#1A1F2B";
        e.fillRect(0, 0, t, n);
        e.fillStyle = "#2F55E6";
        e.fillRect(0, 0, t, 120);
        e.fillStyle = "#FFFFFF";
        e.textAlign = "center";
        e.font = "900 54px Pretendard, 'Noto Sans Thai Variable', sans-serif";
        e.fillText(tr("누리오일", "Nuri Oil", "นูรีออยล์"), t / 2, 80);
        [
          [tr("휘발유", "Gasoline", "เบนซิน"), "1,689"],
          [tr("경유", "Diesel", "ดีเซล"), "1,548"],
          [tr("고급", "Premium", "พรีเมียม"), "1,912"],
        ].forEach(([n, r]: any, i) => {
          e.font = "700 34px Pretendard, 'Noto Sans Thai Variable', sans-serif";
          e.fillStyle = "#B7BEDA";
          e.fillText(n, t / 2, 180 + i * 120);
          e.font = "800 56px Pretendard, 'Noto Sans Thai Variable', sans-serif";
          e.fillStyle = i === 1 ? "#35D07F" : "#FFB020";
          e.fillText(r, t / 2, 236 + i * 120);
        });
      }),
    [],
  );
  let n = useMemo(
    () =>
      markLamp(
        new MeshStandardMaterial({
          map: t,
          emissive: "#FFFFFF",
          emissiveMap: t,
          emissiveIntensity: 0.35,
        }),
      ),
    [t],
  );
  return (
    <group position={[e[0], 0, e[1]]}>
      <Baked>
        <Slab s={[30, 22]} p={[0, 0]} c="#D9DEE8" y={0.02} />
        <Box s={[20, 0.9, 12]} p={[0, 5.6, 0]} c="#F4F6FB" />
        <Box s={[20.1, 0.5, 12.1]} p={[0, 5.4, 0]} c="#2F55E6" />
        <Box
          s={[19, 0.05, 11]}
          p={[0, 5.12, 0]}
          m={markLamp(
            getMat("#FFFFFF", {
              emissive: "#FFF6E0",
              emissiveIntensity: 0.25,
            }),
          )}
          cast={false}
        />
        {[
          [-7, -3.5],
          [7, -3.5],
          [-7, 3.5],
          [7, 3.5],
        ].map(([e, t]: any, n) => (
          <Box s={[0.45, 5.2, 0.45]} p={[e, 2.6, t]} c="#C9CED8" key={n} />
        ))}
        {[-4, 4].map((e) => (
          <group position={[e, 0, 0]} key={e}>
            <Box s={[1.4, 0.25, 7]} p={[0, 0.12, 0]} c="#B4BDCD" />
            {[-2, 2].map((e) => (
              <group position={[0, 0.25, e]} key={e}>
                <RBox s={[0.8, 1.7, 0.6]} rad={0.08} p={[0, 0.85, 0]} c="#F4F6FB" />
                <Box s={[0.82, 0.3, 0.62]} p={[0, 1.55, 0]} c="#2F55E6" />
                <Box s={[0.4, 0.3, 0.03]} p={[0, 1.15, 0.31]} c="#1A1F2B" cast={false} />
              </group>
            ))}
          </group>
        ))}
        <Box s={[10, 3.6, 6]} p={[0, 1.8, -10]} c="#F4F6FB" />
        <Box s={[10.1, 0.6, 6.1]} p={[0, 3.3, -10]} c="#2F55E6" />
        <Box s={[6, 2, 0.06]} p={[-1.5, 1.4, -6.97]} c="#7FA3E8" cast={false} />
        <DecalPlane
          tex={labelTex(
            tr("누리오일 · 셀프", "Nuri Oil · Self", "นูรีออยล์ · เติมเอง"),
            "#2F55E6",
            "#FFFFFF",
            420,
            96,
          )}
          w={4.2}
          h={0.96}
          p={[0, 5.5, 6.08]}
        />
        <Box s={[4, 3.4, 7]} p={[11, 1.7, -8]} c="#E3E7F0" />
        <Box s={[3.2, 2.8, 0.05]} p={[11, 1.4, -4.48]} c="#1A1F2B" cast={false} />
        <Box s={[0.5, 7, 0.5]} p={[13, 3.5, 9]} c="#9AA4B8" />
      </Baked>
      <mesh
        position={[13, 7.5, 9.3]}
        material={n}
        userData={{
          noMerge: true,
        }}
      >
        <planeGeometry args={[1.6, 3.2]} />
      </mesh>
      <group position={[-2.4, 0, -2]} rotation={[0, Math.PI, 0]}>
        <Baked>
          <CarModel color="#E45B4B" />
        </Baked>
      </group>
      <group position={[5.6, 0, 2]}>
        <Baked>
          <CarModel color="#F4F6FA" kind="suv" />
        </Baked>
      </group>
      <group position={[-3.2, 0, -0.2]} rotation={[0, -Math.PI / 2, 0]}>
        <Baked>
          <Worker vest="#5B6478" helmet="#2E3442" cap />
        </Baked>
      </group>
    </group>
  );
}
