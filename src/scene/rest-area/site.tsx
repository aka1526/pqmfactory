import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MeshStandardMaterial } from "three";
import { Html } from "@/three/html";
import { isEn, tr } from "@/lib/i18n";
import { REST_AREAS, restSlipPts } from "@/lib/sim/rest-areas";
import { sim } from "@/lib/sim/world";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { Baked, CarModel, Worker } from "@/scene/vehicles/models";
import { useUi } from "@/store/ui-store";
import { canvasTex, labelTex, paintTex } from "@/three/canvas-textures";
import { markLamp } from "@/three/env-shader";
import { Box, Cyl, Slab, UNIT_PLANE, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
import { Decal, DecalPlane } from "@/three/town-atlas";
export const restAsphaltMat = () => {
  let e = getMat(PAL.road, {
    rough: 0.95,
  });
  e.userData.snow = 0.35;
  return e;
};
export const restGravelMat = () => {
  let e = getMat("#E9E2D6", {
    rough: 0.9,
  });
  e.userData.snow = 0.5;
  return e;
};
export function Strip({ a: e, b: t, w: n, m: r, y: i = 0.017 }: any) {
  let a = t[0] - e[0];
  let o = t[1] - e[1];
  return (
    <mesh
      geometry={UNIT_PLANE}
      scale={[Math.hypot(a, o) + n * 0.5, 1, n]}
      position={[(e[0] + t[0]) / 2, i, (e[1] + t[1]) / 2]}
      rotation={[0, -Math.atan2(o, a), 0]}
      material={r}
      receiveShadow
    />
  );
}
export function fitFontRest(e, t, n, r, i) {
  let a = r;
  for (
    e.font = `${n} ${a}px Pretendard, "Noto Sans Thai Variable", sans-serif`;
    e.measureText(t).width > i && a > 12;
  ) {
    a -= 2;
    e.font = `${n} ${a}px Pretendard, "Noto Sans Thai Variable", sans-serif`;
  }
}
export const restSignTex = (e, t) =>
  canvasTex(`rest-sign-${e}-${t}`, 512, 256, (n, r, i) => {
    n.fillStyle = "#17734A";
    n.fillRect(0, 0, r, i);
    n.strokeStyle = "#FFFFFF";
    n.lineWidth = 8;
    n.strokeRect(10, 10, r - 20, i - 20);
    n.fillStyle = "#FFFFFF";
    n.textAlign = "center";
    n.textBaseline = "middle";
    fitFontRest(n, e, 900, 70, r - 48);
    n.fillText(e, r / 2, 92);
    fitFontRest(n, t, 700, 40, r - 48);
    n.fillText(t, r / 2, 182);
  });
export const restRoofSignTex = () =>
  canvasTex("rest-roof-sign", 640, 128, (e, t, n) => {
    e.fillStyle = "#1F2A44";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#FFFFFF";
    e.textAlign = "center";
    e.textBaseline = "middle";
    let r = tr("누리휴게소", "Nuri Rest Area", "จุดพักรถนูรี");
    let i = tr("푸드코트 · 편의점", "Food · Store", "อาหาร · ร้านค้า");
    fitFontRest(e, r, 900, 76, isEn ? 400 : t);
    e.fillText(r, isEn ? 215 : t / 2 - 70, n / 2 + 4);
    e.fillStyle = "#FFB020";
    fitFontRest(e, i, 800, 40, isEn ? 200 : t);
    e.fillText(i, isEn ? 528 : t / 2 + 200, n / 2 + 4);
  });
export function RestSign({ p: e, face: t, title: n, sub: r }: any) {
  let i = useMemo(() => restSignTex(n, r), [n, r]);
  return (
    <group position={[e[0], 0, e[1]]} rotation={[0, t, 0]}>
      <Box s={[0.3, 6.6, 0.3]} p={[-2.2, 3.3, -0.2]} c="#9AA4B8" />
      <Box s={[0.3, 6.6, 0.3]} p={[2.2, 3.3, -0.2]} c="#9AA4B8" />
      <Box s={[6.2, 3.2, 0.14]} p={[0, 5.6, -0.05]} c="#17734A" />
      <DecalPlane tex={i} w={6} h={3} p={[0, 5.6, 0.03]} />
    </group>
  );
}
export function RestArea({ a: e }: any) {
  let t = e.dir;
  let n = e.slipZ > HIGHWAY.z ? 1 : -1;
  let r = n > 0 ? HIGHWAY.z1 : HIGHWAY.z0;
  let i = e.bays.map((e) => e.x);
  let a = [e.outX, e.inX + t * 22, ...i];
  let o = Math.min(...a) - 3.5;
  let s = Math.max(...a) + 3.5;
  let c = Math.min(e.aisleZ, e.outZ) - 3.5;
  let l = Math.max(e.aisleZ, e.outZ) + 3.5;
  let u = useMemo(restAsphaltMat, []);
  let d = useMemo(restGravelMat, []);
  let f = useMemo(
    () =>
      getMat("#FFFFFF", {
        rough: 0.9,
      }),
    [],
  );
  let p = useMemo(
    () =>
      getMat(PAL.yellow, {
        rough: 0.9,
      }),
    [],
  );
  let m = useMemo(() => paintTex(tr("화물", "Truck", "รถบรรทุก"), "#FFFFFF"), []);
  let h = useMemo(restRoofSignTex, []);
  let ee = useMemo(
    () =>
      markLamp(
        new MeshStandardMaterial({
          map: h,
          emissive: "#FFFFFF",
          emissiveMap: h,
          emissiveIntensity: 0.4,
        }),
      ),
    [h],
  );
  let g = e.door.z + n * 8;
  let _ = e.door.x;
  let te = e.id === "N" ? s - 20 : o + 22;
  let ne = e.id === "N" ? _ - 42 : _ + 40;
  let re = Math.abs(e.bays[1].x - e.bays[0].x) / 2;
  let ie = [...new Set(i.flatMap((e) => [e - re, e + re]))];
  let ae = n > 0 ? c : l;
  return (
    <group>
      <Baked>
        <Slab s={[s - o, l - c]} p={[(o + s) / 2, (c + l) / 2]} m={u} y={0.016} />
        <Strip a={[e.inX - t * 30, r + n * 1.6]} b={[e.inX, e.slipZ]} w={5.5} m={u} />
        <Strip a={[e.inX, e.slipZ]} b={[e.inX + t * 14, e.slipZ]} w={6.5} m={u} />
        <Strip a={[e.inX + t * 14, e.slipZ]} b={[e.inX + t * 22, e.aisleZ]} w={6.5} m={u} />
        <Strip a={[e.outX, e.outZ]} b={[e.outX, r - n * 0.5]} w={7} m={u} />
        <Strip a={[e.outX, r + n * 1.6]} b={[e.outX + t * 26, r + n * 1.6]} w={3.6} m={u} />
        <Slab
          s={[Math.abs(e.inX - e.outX), Math.abs(r - ae)]}
          p={[(e.inX + e.outX) / 2, (r + ae) / 2]}
          c={PAL.lawn}
          y={0.012}
        />
        {ie.map((t) => (
          <Slab s={[0.18, 20]} p={[t, e.bays[0].stopZ - n * 4]} m={f} y={0.03} key={t} />
        ))}
        <Slab s={[s - o - 10, 0.16]} p={[(o + s) / 2, e.aisleZ + n * 3.2]} m={p} y={0.03} />
        <Slab s={[s - o - 10, 0.16]} p={[(o + s) / 2, e.outZ - n * 3.2]} m={p} y={0.03} />
        <Slab s={[s - o, 6]} p={[(o + s) / 2, e.outZ + n * 6.5]} m={d} y={0.018} />
        <Slab s={[64, 20]} p={[_, g + n * 1]} m={d} y={0.017} />
        <Box s={[46, 6, 14]} p={[_, 3, g + n * 2]} c="#F2EEE6" />
        <Box s={[47, 0.7, 15]} p={[_, 6.3, g + n * 2]} c="#2B3654" />
        <Box s={[38, 3.6, 0.08]} p={[_, 2.1, g + n * 2 - n * 7.02]} c="#7FA3E8" cast={false} />
        <Box s={[44, 0.35, 4]} p={[_, 4.6, g + n * 2 - n * 8.5]} c="#E1DAD0" />
        {[-20, -10, 0, 10, 20].map((e) => (
          <Cyl rt={0.16} h={4.5} p={[_ + e, 2.25, g + n * 2 - n * 10.2]} c="#B9B2A6" key={e} />
        ))}
        <Box s={[0.3, 2.2, 0.3]} p={[_ - 8, 7.6, g + n * 2]} c="#7A8296" />
        <Box s={[0.3, 2.2, 0.3]} p={[_ + 8, 7.6, g + n * 2]} c="#7A8296" />
        <Box s={[14, 4.2, 10]} p={[ne, 2.1, g + n * 2]} c="#E8ECF3" />
        <Box s={[14.6, 0.5, 10.6]} p={[ne, 4.45, g + n * 2]} c="#5A6B8C" />
        <DecalPlane
          tex={labelTex(tr("화장실", "Restroom", "ห้องน้ำ"), "#5A6B8C", "#FFFFFF", 256, 96)}
          w={3}
          h={1.1}
          p={[ne, 3.2, g + n * 2 - n * 5.03]}
          r={[0, n > 0 ? Math.PI : 0, 0]}
        />
        {[-14, -4, 6, 16].map((t) => (
          <group position={[_ + t, 0, e.outZ + n * 6.5]} key={t}>
            <Box s={[2.2, 0.45, 0.7]} p={[0, 0.45, 0]} c={PAL.wood} />
            <Cyl rt={0.06} h={2.6} p={[0, 1.3, 0]} c="#C9CED8" />
            <mesh position={[0, 2.6, 0]} material={getMat(t % 20 == 6 ? "#FF8A3D" : "#2F55E6")} castShadow>
              <coneGeometry args={[1.5, 0.6, 12]} />
            </mesh>
          </group>
        ))}
        <Slab s={[34, 16]} p={[te, g + n * 1]} m={u} y={0.016} />
        {[-2.5, 3.5].flatMap((e) =>
          Array.from(
            {
              length: 11,
            },
            (t, r) => (
              <Slab s={[0.12, 5]} p={[te - 15 + r * 3, g + n * (1 + e)]} m={f} y={0.03} key={`${e}-${r}`} />
            ),
          ),
        )}
        <Slab s={[8, 14]} p={[e.id === "N" ? o + 6 : s - 6, g + n * 2]} c={PAL.lawn} y={0.014} />
      </Baked>
      {e.bays.map((e, t) => (
        <Decal tex={m} w={3.2} h={1.6} p={[e.x, e.stopZ - n * 11]} rot={n > 0 ? Math.PI : 0} key={t} />
      ))}
      <mesh
        position={[_, 8.7, g + n * 2]}
        rotation={[0, n > 0 ? Math.PI : 0, 0]}
        material={ee}
        userData={{
          noMerge: true,
        }}
      >
        <planeGeometry args={[18, 3.6]} />
      </mesh>
      <mesh
        position={[_, 8.7, g + n * 2 + n * 0.02]}
        rotation={[0, n > 0 ? 0 : Math.PI, 0]}
        material={ee}
        userData={{
          noMerge: true,
        }}
      >
        <planeGeometry args={[18, 3.6]} />
      </mesh>
      {[0, 2, 3, 6, 8, 9].map((e, t) => (
        <group
          position={[te - 13.5 + e * 3, 0, g + n * (t % 2 ? 4.5 : -1.5)]}
          rotation={[0, t % 2 ? 0 : Math.PI, 0]}
          key={e}
        >
          <Baked>
            <CarModel
              color={["#F4F6FA", "#22262F", "#9AA4B8", "#E45B4B", "#2F55E6", "#F4F6FA"][t]}
              kind={t % 3 == 0 ? "suv" : "sedan"}
            />
          </Baked>
        </group>
      ))}
      {restSlipPts(e).map(([e, n]: any, r) => (
        <RestSign
          p={[e, n]}
          face={t > 0 ? -Math.PI / 2 : Math.PI / 2}
          title={
            r
              ? tr("누리휴게소 ↗", "Nuri Rest Area ↗", "จุดพักรถนูรี ↗")
              : tr("누리휴게소", "Nuri Rest Area", "จุดพักรถนูรี")
          }
          sub={
            r
              ? tr("입구 · 화물차 전용 칸", "Entrance · Truck bays", "ทางเข้า · ช่องจอดรถบรรทุก")
              : tr("500m · 화물차 휴게", "500m · Truck rest stop", "500 ม. · จุดพักรถบรรทุก")
          }
          key={r}
        />
      ))}
    </group>
  );
}
export function RestAreaCars({ a: e }: any) {
  let t = useRef([]);
  let r = e.slipZ > HIGHWAY.z ? 1 : -1;
  let i = e.outZ + r * 6.5;
  useFrame(() => {
    e.bays.forEach((n, a) => {
      let o = t.current[a];
      if (!o) return;
      let s = n.vehicle ? sim.vehicle(n.vehicle) : null;
      let c = s?.rest;
      if (!s || !c || !c.parked || c.area !== e.id) {
        o.visible = false;
        return;
      }
      let l = n.x + (r > 0 ? 1.6 : -1.6);
      let u = [
        [l, n.stopZ],
        [l, i],
        [e.door.x, i],
        [e.door.x, e.door.z],
      ];
      let d = u.slice(1).map((e, t) => Math.hypot(e[0] - u[t][0], e[1] - u[t][1]));
      let f = d.reduce((e, t) => e + t, 0);
      let p = Math.min(f / 2.2, Math.max(2, (c.dur - 6) / 2));
      let m: any;
      let h = false;
      if (c.t < p) m = c.t / p;
      else if (c.t > c.dur - p) {
        m = (c.dur - c.t) / p;
        h = true;
      } else {
        o.visible = false;
        return;
      }
      let ee = Math.max(0, Math.min(1, m)) * f;
      let g = 0;
      for (; g < d.length - 1 && ee > d[g];) ee -= d[g++];
      let [_, te]: any = u[g];
      let [ne, re]: any = u[g + 1];
      let ie = d[g] ? Math.min(1, ee / d[g]) : 0;
      o.visible = true;
      o.position.set(_ + (ne - _) * ie, 0, te + (re - te) * ie);
      let ae = Math.atan2(ne - _, re - te);
      o.rotation.y = h ? ae + Math.PI : ae;
    });
  });
  return (
    <Baked>
      {e.bays.map((e, n) => (
        <group
          userData={{
            dynamic: true,
          }}
          visible={false}
          ref={(e) => {
            t.current[n] = e;
          }}
          key={n}
        >
          <Worker vest={["#3B4458", "#5B6478", "#2F55E6", "#7A5CFF"][n % 4]} helmet="#2E3442" cap />
        </group>
      ))}
    </Baked>
  );
}
export function RestTags() {
  useUi((e) => e.tick);
  let e: any = [];
  for (let t of sim.vehicles) {
    let n = t.rest;
    if (!n || !n.parked || !t.visible) continue;
    let r = Math.max(1, Math.round(((n.dur - n.t) * 12) / 60));
    e.push({
      id: t.id,
      x: t.x,
      z: t.z,
      text: n.area
        ? tr(`☕ 휴게 · ${r}분 남음`, `☕ Rest · ${r} min left`, `☕ พัก · เหลือ ${r} นาที`)
        : tr("기사 교대", "Driver swap", "สลับคนขับ"),
    });
  }
  return (
    <group>
      {e.map((e) => (
        <group position={[e.x, 6.2, e.z]} key={e.id}>
          <Html
            center
            zIndexRange={[14, 0]}
            style={{
              pointerEvents: "none",
            }}
          >
            <div className="rest-tag">{e.text}</div>
          </Html>
        </group>
      ))}
    </group>
  );
}
export function RestAreas() {
  return (
    <group>
      {REST_AREAS.map((e) => (
        <group key={e.id}>
          <RestArea a={e} />
          <RestAreaCars a={sim.restAreas.find((t) => t.id === e.id) ?? e} />
        </group>
      ))}
      <RestTags />
    </group>
  );
}
export const djAsphaltMat = () => {
  let e = getMat(PAL.road, {
    rough: 0.95,
  });
  e.userData.snow = 0.35;
  return e;
};
