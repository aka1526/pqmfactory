import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { tr } from "@/lib/i18n";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { SmallOffice } from "@/scene/structures/structures";
import { Baked, CarModel } from "@/scene/vehicles/models";
import { paintTex } from "@/three/canvas-textures";
import { Box, Cyl, Slab, cylGeo, getMat } from "@/three/materials";
import { AtlasQuad, DecalSpots, signCell } from "@/three/town-atlas";
export const BRIDGE = {
  x: 1e3,
  w: 12,
  h: 8,
  n0: -330,
  n1: -150,
  s0: 140,
  s1: 210,
};
export function bridgeHeightAt(e) {
  let t = BRIDGE;
  return e <= t.n0 || e >= t.s1
    ? 0
    : e < t.n1
      ? ((e - t.n0) / (t.n1 - t.n0)) * t.h
      : e > t.s0
        ? ((t.s1 - e) / (t.s1 - t.s0)) * t.h
        : t.h;
}
export function BridgeRamp({ z0: e, z1: t, y0: n, y1: r }: any) {
  let i = BRIDGE;
  let a = Math.hypot(t - e, r - n);
  let o = -Math.atan2(r - n, t - e);
  return (
    <group position={[i.x, (n + r) / 2, (e + t) / 2]} rotation={[o, 0, 0]}>
      <Box s={[i.w, 0.9, a + 0.2]} p={[0, -0.45, 0]} c="#C3C9D6" />
      <Box s={[i.w - 1, 0.04, a]} p={[0, 0.02, 0]} c="#5B6274" cast={false} />
      <Box s={[0.16, 0.05, a - 2]} p={[0, 0.05, 0]} c="#F2C233" cast={false} />
      {[-i.w / 2 + 0.25, i.w / 2 - 0.25].map((e) => (
        <Box s={[0.4, 1.1, a]} p={[e, 0.55, 0]} c="#E3E7EF" key={e} />
      ))}
    </group>
  );
}
export function Bridge() {
  let e = BRIDGE;
  let t: any = [];
  for (let n = e.n1 - 150; n <= e.s0 + 50; n += 30)
    (n < HIGHWAY.z0 - 4 || n > HIGHWAY.z1 + 4) && bridgeHeightAt(n) > 2.5 && t.push(n);
  return (
    <group>
      <Baked>
        <BridgeRamp z0={e.n0} z1={e.n1} y0={0} y1={e.h} />
        <BridgeRamp z0={e.n1} z1={e.s0} y0={e.h} y1={e.h} />
        <BridgeRamp z0={e.s0} z1={e.s1} y0={e.h} y1={0} />
        {t.map((t) => {
          let n = bridgeHeightAt(t) - 0.9;
          return (
            <group position={[e.x, 0, t]} key={t}>
              <Box s={[1.8, n, 1.6]} p={[0, n / 2, 0]} c="#B7BECC" />
              <Box s={[e.w - 1, 0.9, 2]} p={[0, n - 0.45, 0]} c="#AEB6C5" />
            </group>
          );
        })}
        <Slab s={[e.w, 120]} p={[e.x, e.n0 - 60]} c="#5B6274" y={0.016} />
        <Slab s={[e.w, 30]} p={[e.x, e.s1 + 15]} c="#5B6274" y={0.016} />
        <Slab s={[110, 9]} p={[e.x + 55 + e.w / 2, e.s1 + 22]} c="#5B6274" y={0.016} />
        <Box s={[e.w + 0.3, 1.4, 0.3]} p={[e.x, e.h + 0.6, HIGHWAY.z0 - 1]} c="#1E7A4C" />
        <Box s={[e.w + 0.3, 1.4, 0.3]} p={[e.x, e.h + 0.6, HIGHWAY.z1 + 1]} c="#1E7A4C" />
      </Baked>
      <OffmapCars />
    </group>
  );
}
export function OffmapCars() {
  let e = useMemo(() => {
    let e = ["#F4F6FA", "#2D3445", "#B8C2D6", "#E45B4B", "#5D79E8", "#8A94A8", "#F4F6FA", "#1F2633"];
    return e.map((t, n) => ({
      color: t,
      dir: n % 2 ? 1 : -1,
      s: (n / e.length) * 1,
      speed: 15 + (n % 3) * 2,
      kind: n % 3 == 0 ? "suv" : "sedan",
    }));
  }, []);
  let t = useRef([]);
  let r = BRIDGE;
  let i = r.n0 - 110;
  let a = r.s1 + 20;
  let o = a - i;
  useFrame((n, s) => {
    e.forEach((e, n) => {
      e.s = (e.s + (Math.min(s, 0.05) * e.speed) / o) % 1;
      let c = t.current[n];
      if (!c) return;
      let l = e.dir > 0 ? i + e.s * o : a - e.s * o;
      let u = r.x + e.dir * 2.6;
      let d = bridgeHeightAt(l);
      let f = bridgeHeightAt(l + e.dir * 2);
      c.position.set(u, d, l);
      c.rotation.set(-Math.atan2(f - d, 2) * e.dir, e.dir > 0 ? 0 : Math.PI, 0);
    });
  });
  return (
    <>
      {e.map((e, n) => (
        <group
          ref={(e) => {
            t.current[n] = e;
          }}
          key={n}
        >
          <Baked>
            <CarModel color={e.color} kind={e.kind} />
          </Baked>
        </group>
      ))}
    </>
  );
}
export function OffmapCity() {
  let e = [
    [1060, 252, 8, 11, "#2F55E6"],
    [1082, 252, 8, 11, "#2F55E6"],
    [1104, 252, 8, 11, "#13A39A"],
    [1060, 274, 7, 10, "#E2463C"],
    [1082, 274, 7, 10, "#F2C233"],
    [1104, 274, 7, 10, "#13A39A"],
  ];
  let t = getMat("#9AA3B2", {
    rough: 0.4,
    metal: 0.5,
  });
  return (
    <Baked>
      <Slab s={[90, 50]} p={[1085, 262]} c="#D6DAE2" y={0.012} />
      {e.map(([e, n, r, i, a]: any, o) => (
        <group position={[e, 0, n]} key={o}>
          <Cyl rt={r + 1.6} h={0.8} p={[0, 0.4, 0]} c="#C9CED8" />
          <Cyl rt={r} h={i} p={[0, i / 2 + 0.8, 0]} c="#F2F4F8" seg={28} />
          <Cyl rt={r + 0.04} h={0.9} p={[0, i * 0.72 + 0.8, 0]} c={a} seg={28} cast={false} />
          <Cyl rt={r * 0.98} rb={r} h={0.9} p={[0, i + 1.25, 0]} c="#E3E7EF" seg={28} />
          <Box s={[0.9, i, 0.3]} p={[r + 0.3, i / 2 + 0.8, 0]} r={[0, 0, 0.12]} m={t} />
        </group>
      ))}
      {[1050, 1066, 1082, 1098, 1114].map((e) => (
        <group position={[e, 0, 263]} key={e}>
          {[-1.2, 1.2].map((e) => (
            <Box s={[0.3, 4, 0.3]} p={[0, 2, e]} m={t} key={e} />
          ))}
          <Box s={[0.3, 0.3, 2.8]} p={[0, 4, 0]} m={t} />
        </group>
      ))}
      {[
        [-0.6, "#B8C2D6"],
        [0, "#F2C233"],
        [0.6, "#B8C2D6"],
      ].map(([e, t]: any) => (
        <mesh
          geometry={cylGeo(0.22, 0.22, 66, 10)}
          rotation={[0, 0, Math.PI / 2]}
          position={[1082, 4.4, 263 + e]}
          material={getMat(t, {
            rough: 0.4,
            metal: 0.4,
          })}
          castShadow
          key={e}
        />
      ))}
      {Array.from(
        {
          length: 8,
        },
        (e, t) => (
          <Cyl
            rt={1.3 - t * 0.06}
            rb={1.36 - t * 0.06}
            h={4}
            p={[1128, 2 + t * 4, 246]}
            c={t % 2 ? "#F4F6FA" : "#E2463C"}
            seg={18}
            key={t}
          />
        ),
      )}
      <group position={[1130, 0, 272]} rotation={[0, -Math.PI / 2, 0]}>
        <SmallOffice w={12} d={6} floors={2} label="누리 에너지 저장소" />
      </group>
    </Baked>
  );
}
export function TollGates() {
  return (
    <group name="toll">
      <TollGate x={-1080} />
      <TollGate x={1080} />
    </group>
  );
}
export function TollGate({ x: e }: any) {
  let t = HIGHWAY;
  let n = [(t.wbOut + t.wbIn) / 2, t.z, (t.ebIn + t.ebOut) / 2];
  let r = getMat("#9DB2E8", {
    rough: 0.2,
    metal: 0.1,
  });
  let i = getMat("#7CF0A0", {
    emissive: "#7CF0A0",
    emissiveIntensity: 0.8,
  });
  let a = paintTex(tr("하이패스", "Hi-pass", "ไฮพาส"), "#2F55E6", 384, 96);
  return (
    <group>
      <Baked>
        {n.map((t) => (
          <group position={[e, 0, t]} key={t}>
            <Box s={[18, 0.25, 0.9]} p={[0, 0.125, 0]} c="#D6DBE5" />
            {[-9, 9].map((e) => (
              <Box s={[0.6, 0.6, 0.9]} p={[e, 0.3, 0]} m={tollMat()} key={e} />
            ))}
            <Box s={[2.6, 2.3, 0.8]} p={[0, 1.4, 0]} c="#F4F6FA" />
            <Box s={[2.62, 0.9, 0.82]} p={[0, 1.9, 0]} m={r} cast={false} />
            <Box s={[2.9, 0.18, 1]} p={[0, 2.62, 0]} c="#1E3BB3" />
            {[-1.6, 1.6].map((e) => (
              <Box s={[0.18, 0.18, 0.18]} p={[e, 1.2, 0]} m={i} cast={false} key={e} />
            ))}
            {[-6, 6].map((e) => (
              <Box s={[0.5, 6.3, 0.5]} p={[e, 3.4, 0]} c="#C9CED8" key={e} />
            ))}
          </group>
        ))}
        {[t.z0 - 1.5, t.z1 + 1.5].map((t) =>
          [-6, 6].map((n) => <Box s={[0.6, 6.3, 0.6]} p={[e + n, 3.15, t]} c="#C9CED8" key={`${t}${n}`} />),
        )}
        <Box s={[16, 0.9, t.z1 - t.z0 + 6]} p={[e, 6.75, t.z]} c="#EEF1F6" />
        {[-1, 1].map((n) => (
          <group key={n}>
            <Box s={[0.35, 1.5, t.z1 - t.z0 + 6.2]} p={[e + n * 8.1, 6.75, t.z]} c="#1E3BB3" />
            <AtlasQuad
              cell={signCell("누리 톨게이트")}
              w={7}
              h={1.1}
              p={[e + n * 8.3, 6.75, t.z]}
              r={[0, (n * Math.PI) / 2, 0]}
              lit
            />
            {[t.wbIn, t.ebIn].map((t) => (
              <Box s={[0.1, 0.7, 2.4]} p={[e + n * 8.32, 5.6, t]} c="#2F55E6" cast={false} key={t} />
            ))}
          </group>
        ))}
      </Baked>
      <DecalSpots
        tex={a}
        w={7}
        h={1.6}
        opacity={0.8}
        spots={[
          [e - 34, t.ebIn, 0],
          [e + 34, t.wbIn, Math.PI],
        ]}
      />
    </group>
  );
}
export let tollMatRef: any = null;
export const tollMat = () => (tollMatRef ??= getMat("#F2C233"));
