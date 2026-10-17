import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  Color,
  CylinderGeometry,
  DynamicDrawUsage,
  InstancedMesh,
  MeshStandardMaterial,
  Object3D,
  RingGeometry,
} from "three";
import { isEn, tr } from "@/lib/i18n";
import {
  CHUTE_END_Z,
  CHUTE_PATHS,
  CHUTE_S_BY_DEST,
  CHUTE_XS,
  CHUTE_Z,
  FEED_Z,
  INDUCT_PATH,
  INDUCT_PT,
  INDUCT_PT2,
  SORTER_DESTS,
  SORTER_DEST_NAMES,
  SORTER_LAYOUT,
  SORTER_PITCH,
  sorterPosAt,
} from "@/lib/sim/hub-sorter";
import { sim } from "@/lib/sim/world";
import { selectProps } from "@/scene/vehicles/fleet";
import { Baked, ParcelCage, Worker } from "@/scene/vehicles/models";
import { labelTex, loadTex } from "@/three/canvas-textures";
import {
  Box,
  Cyl,
  RBox,
  UNIT_BOX,
  UNIT_PLANE,
  cylGeo,
  getMat,
  roundedBoxGeo,
  sphereGeo,
  torusGeo,
} from "@/three/materials";
import { PAL } from "@/three/palette";
import { DecalPlane } from "@/three/town-atlas";
import { everyNth } from "@/three/uv-helpers";
export const HUB_SORTER_RECT = {
  x0: -28,
  x1: 14,
  z0: -44,
  z1: -10,
};
export const SORTER_GRAY = "#C3CAD8";
export const SORTER_GRAY2 = "#97A1B5";
export function sorterFrameMat() {
  return getMat("#3B4252", {
    rough: 0.7,
  });
}
export function SorterRail({ a: e, b: t, y: n, w: r = 0.9 }: any) {
  let i = Math.hypot(t[0] - e[0], t[1] - e[1]);
  let a = Math.atan2(-(t[1] - e[1]), t[0] - e[0]);
  let o = (e[0] + t[0]) / 2;
  let s = (e[1] + t[1]) / 2;
  return (
    <group position={[o, 0, s]} rotation={[0, a, 0]}>
      <Box s={[i + r * 0.2, 0.2, r + 0.2]} p={[0, n - 0.1, 0]} c={SORTER_GRAY} />
      <mesh
        geometry={UNIT_BOX}
        position={[0, n + 0.02, 0]}
        scale={[i + r * 0.2, 0.05, r]}
        material={sorterFrameMat()}
        receiveShadow
      />
      {[0.5, -0.5].map((e) => (
        <Box s={[i + r * 0.2, 0.12, 0.05]} p={[0, n + 0.07, e * (r + 0.1)]} c={SORTER_GRAY2} key={e} />
      ))}
      {Array.from(
        {
          length: Math.max(2, Math.floor(i / 2.5) + 1),
        },
        (e, t) => -i / 2 + (i * t) / Math.max(1, Math.floor(i / 2.5)),
      ).map((e) => (
        <Box s={[0.09, n - 0.2, r]} p={[e, (n - 0.2) / 2, 0]} c="#8C96AA" key={e} />
      ))}
    </group>
  );
}
export function SorterRails({ pts: e, y: t, w: n }: any) {
  return (
    <>
      {e.slice(1).map((r, i) => (
        <SorterRail a={e[i]} b={r} y={t} w={n} key={i} />
      ))}
    </>
  );
}
export function SorterTurn({ x: e, z: t, dir: n }: any) {
  let r = useMemo(() => {
    let e = new RingGeometry(SORTER_LAYOUT.r - 0.65, SORTER_LAYOUT.r + 0.65, 28, 1, -Math.PI / 2, Math.PI);
    e.rotateX(-Math.PI / 2);
    return e;
  }, []);
  let i = useMemo(
    () => new CylinderGeometry(SORTER_LAYOUT.r + 0.68, SORTER_LAYOUT.r + 0.68, 0.32, 28, 1, true, 0, Math.PI),
    [],
  );
  return (
    <group position={[e, 0, t]} rotation={[0, n === 1 ? 0 : Math.PI, 0]}>
      <mesh
        geometry={r}
        position={[0, SORTER_LAYOUT.y + 0.03, 0]}
        material={sorterFrameMat()}
        receiveShadow
      />
      <mesh
        geometry={i}
        position={[0, SORTER_LAYOUT.y - 0.1, 0]}
        material={getMat(SORTER_GRAY, {
          side: 2,
        })}
        castShadow
      />
      {[-60, -20, 20, 60].map((e) => {
        let t = (e * Math.PI) / 180;
        return (
          <Box
            s={[0.12, SORTER_LAYOUT.y - 0.2, 0.12]}
            p={[SORTER_LAYOUT.r * Math.cos(t), (SORTER_LAYOUT.y - 0.2) / 2, -SORTER_LAYOUT.r * Math.sin(t)]}
            c="#8C96AA"
            key={e}
          />
        );
      })}
    </group>
  );
}
export function SorterLabel({ text: e, sub: t, p: n, bg: r = "#1E3BB3", w: i = 2.4 }: any) {
  let a = t ? `${e} · ${t}` : e;
  let o = Math.max(260, a.length * (isEn ? 28 : 46) + 70);
  let s = labelTex(a, r, "#FFFFFF", o, 96);
  let c = (i * 96) / o;
  let l = 10.6 - n[1];
  return (
    <group position={n}>
      {[-1, 1].map((e) => (
        <Box
          s={[0.04, l, 0.04]}
          p={[e * (i / 2 - 0.15), c / 2 + l / 2, 0]}
          c="#B4BDCD"
          cast={false}
          key={e}
        />
      ))}
      <DecalPlane tex={s} w={i} h={c} p={[0, 0, 0.02]} />
      <DecalPlane tex={s} w={i} h={c} p={[0, 0, -0.02]} r={[0, Math.PI, 0]} />
    </group>
  );
}
export function HubSorter() {
  let { cx: e, cz: t, half: n, r, y: i }: any = SORTER_LAYOUT;
  let a = useMemo(
    () =>
      getMat("#E6EAF2", {
        rough: 0.9,
      }),
    [],
  );
  return (
    <group>
      <mesh
        geometry={UNIT_PLANE}
        position={[
          (HUB_SORTER_RECT.x0 + HUB_SORTER_RECT.x1) / 2,
          0.05,
          (HUB_SORTER_RECT.z0 + HUB_SORTER_RECT.z1) / 2,
        ]}
        scale={[
          HUB_SORTER_RECT.x1 - HUB_SORTER_RECT.x0 - 0.8,
          1,
          HUB_SORTER_RECT.z1 - HUB_SORTER_RECT.z0 - 0.8,
        ]}
        material={a}
        receiveShadow
      />
      <Box
        s={[HUB_SORTER_RECT.x1 - HUB_SORTER_RECT.x0 - 2, 0.02, 0.14]}
        p={[(HUB_SORTER_RECT.x0 + HUB_SORTER_RECT.x1) / 2, 0.07, -14]}
        c={PAL.yellow}
        cast={false}
      />
      <Box
        s={[HUB_SORTER_RECT.x1 - HUB_SORTER_RECT.x0 - 2, 0.02, 0.14]}
        p={[(HUB_SORTER_RECT.x0 + HUB_SORTER_RECT.x1) / 2, 0.07, -41.5]}
        c={PAL.yellow}
        cast={false}
      />
      <Box s={[0.14, 0.02, 26]} p={[-26, 0.07, -27.5]} c={PAL.yellow} cast={false} />
      {[-1, 1].map((a) => (
        <group key={a}>
          <Box s={[2 * n, 0.3, 1.36]} p={[e, i - 0.13, t + a * r]} c={SORTER_GRAY} />
          <mesh
            geometry={UNIT_BOX}
            position={[e, i + 0.03, t + a * r]}
            scale={[2 * n, 0.05, 1.18]}
            material={sorterFrameMat()}
            receiveShadow
          />
          {[0.68, -0.68].map((o) => (
            <Box s={[2 * n, 0.16, 0.05]} p={[e, i + 0.1, t + a * r + o]} c={SORTER_GRAY2} key={o} />
          ))}
          {Array.from(
            {
              length: 9,
            },
            (t, r) => e - n + 1 + r * ((2 * n - 2) / 8),
          ).map((e) => (
            <Box s={[0.12, i - 0.2, 1.1]} p={[e, (i - 0.2) / 2, t + a * r]} c="#8C96AA" key={e} />
          ))}
        </group>
      ))}
      <SorterTurn x={e + n} z={t} dir={1} />
      <SorterTurn x={e - n} z={t} dir={-1} />
      <group position={[e - n - r - 2.2, 0, t]}>
        <RBox s={[0.8, 1.9, 2.4]} rad={0.05} p={[0, 0.95, 0]} c="#E9EDF5" />
        <Box
          s={[0.03, 0.5, 0.9]}
          p={[0.41, 1.4, 0.3]}
          m={getMat("#1B2A4A", {
            emissive: "#2C5BFF",
            emissiveIntensity: 0.6,
          })}
          cast={false}
        />
        <Cyl rt={0.06} h={0.04} p={[0.42, 1, -0.6]} r={[0, 0, Math.PI / 2]} c="#E8453C" />
      </group>
      <SorterRails
        pts={[
          [SORTER_LAYOUT.feedX0 - 0.6, SORTER_LAYOUT.feedZ],
          [CHUTE_XS[CHUTE_XS.length - 1] + 0.5, SORTER_LAYOUT.feedZ],
        ]}
        y={i}
      />
      {CHUTE_XS.map((e) => (
        <group key={e}>
          <SorterRail a={[e, SORTER_LAYOUT.feedZ + 0.5]} b={[e, t - r - 0.7]} y={i} w={0.8} />
          <Box s={[1.2, 0.18, 1]} p={[e + 1.05, 0.09, SORTER_LAYOUT.spurZ - 0.6]} c="#F2B92B" />
          <group position={[e + 1.05, 0.18, SORTER_LAYOUT.spurZ - 0.6]} rotation={[0, -Math.PI / 2, 0]}>
            <Worker vest="#2F55E6" />
          </group>
          <DecalPlane
            tex={labelTex(
              tr(
                `투입 ${CHUTE_XS.indexOf(e) + 1}`,
                `Induct ${CHUTE_XS.indexOf(e) + 1}`,
                `ป้อนเข้า ${CHUTE_XS.indexOf(e) + 1}`,
              ),
              "#2F55E6",
              "#FFFFFF",
              200,
              80,
            )}
            w={0.9}
            h={0.36}
            p={[e + 1.05, 0.08, SORTER_LAYOUT.spurZ - 1.5]}
            r={[-Math.PI / 2, 0, 0]}
          />
        </group>
      ))}
      <Box
        s={[1.2, 1.6, 0.4]}
        p={[SORTER_LAYOUT.feedX0 - 0.1, 0.8, SORTER_LAYOUT.feedZ]}
        c="#11151F"
        cast={false}
      />
      <SorterRails pts={CHUTE_PATHS[CHUTE_PATHS.length - 1]} y={i} w={0.8} />
      <group position={[-3, 0, t - r]}>
        {[0.95, -0.95].map((e) => (
          <Box s={[0.28, 2.7, 0.28]} p={[0, 1.35, e]} c="#F4F6FB" key={e} />
        ))}
        <RBox s={[1.2, 0.7, 2.2]} rad={0.1} p={[0, 2.8, 0]} c="#F4F6FB" />
        <Box
          s={[1.22, 0.14, 2.22]}
          p={[0, 2.5, 0]}
          m={getMat("#5B7CFF", {
            emissive: "#3E63FF",
            emissiveIntensity: 1.2,
          })}
          cast={false}
        />
        <Box
          s={[1, 0.5, 0.06]}
          p={[0, 1.55, 0.88]}
          m={getMat("#1B2A4A", {
            emissive: "#4C7DFF",
            emissiveIntensity: 0.4,
          })}
          cast={false}
        />
        <Box
          s={[1, 0.5, 0.06]}
          p={[0, 1.55, -0.88]}
          m={getMat("#1B2A4A", {
            emissive: "#4C7DFF",
            emissiveIntensity: 0.4,
          })}
          cast={false}
        />
      </group>
      <SorterLabel
        text={tr("ITS 6면 스캐너", "ITS 6-Side Scanner", "สแกนเนอร์ ITS 6 ด้าน")}
        p={[-3, 4, t - r]}
        w={2.8}
      />
      {SORTER_DESTS.map((e) => {
        let n = CHUTE_S_BY_DEST[e];
        let a = t + r + 0.68;
        let o = CHUTE_Z - a + 0.3;
        let s = Math.atan2(0.4, o);
        return (
          <group key={e}>
            <group position={[n, i - 0.2, a + o / 2]} rotation={[s, 0, 0]}>
              <Box s={[1.2, 0.05, o]} c="#B7C0D1" />
              <Box s={[0.05, 0.3, o]} p={[0.6, 0.12, 0]} c={SORTER_GRAY2} />
              <Box s={[0.05, 0.3, o]} p={[-0.6, 0.12, 0]} c={SORTER_GRAY2} />
            </group>
            {e !== "GJ" && (
              <group position={[n, 0, CHUTE_END_Z]} rotation={[0, Math.PI, 0]}>
                <ParcelCage fill={0} color={e === "IN" ? "#2F55E6" : "#5B6478"} />
              </group>
            )}
            <SorterLabel
              text={e}
              sub={SORTER_DEST_NAMES[e]}
              p={[n, 3.4, t + r + 1.6]}
              bg={e === "GJ" ? "#13A39A" : "#1E3BB3"}
              w={e === "GJ" ? 3 : 2.2}
            />
          </group>
        );
      })}
      {[CHUTE_S_BY_DEST.IN + 1.1, CHUTE_S_BY_DEST.BS + 1.1, CHUTE_S_BY_DEST.WJ + 1.1].map((e, t) => (
        <group
          position={[e, 0, CHUTE_END_Z + 0.4]}
          rotation={[0, t % 2 ? Math.PI * 0.85 : -Math.PI * 0.8, 0]}
          key={e}
        >
          <Worker vest={t === 1 ? "#13A39A" : "#FF8A1F"} />
        </group>
      ))}
      {[-22, -21, -20].map((e) => (
        <group position={[e, 0, -12.6]} key={e}>
          <ParcelCage fill={0} color="#5B6478" />
        </group>
      ))}
      {[-17.2, -16, -7.2, -6].map((e, t) => (
        <group position={[e, 0, -12.4]} key={e}>
          <ParcelCage fill={0.55 + (t % 2) * 0.35} color={t < 2 ? "#2F55E6" : "#5B6478"} />
        </group>
      ))}
      <SorterRails pts={INDUCT_PATH} y={0.82} w={0.8} />
      <Box s={[0.5, 1.6, 1.4]} p={[HUB_SORTER_RECT.x1 - 0.1, 0.8, -30]} c="#11151F" cast={false} />
      <group
        position={[2, i - 0.18, (t - r - 0.68 + FEED_Z) / 2]}
        rotation={[-Math.atan2(0.4, t - r - 0.68 - FEED_Z), 0, 0]}
      >
        <Box s={[1.3, 0.05, t - r - 0.68 - FEED_Z + 0.3]} c="#F2B92B" />
        <Box s={[0.05, 0.3, t - r - 0.68 - FEED_Z]} p={[0.65, 0.12, 0]} c="#E8453C" />
        <Box s={[0.05, 0.3, t - r - 0.68 - FEED_Z]} p={[-0.65, 0.12, 0]} c="#E8453C" />
      </group>
      <Box s={[2.2, 0.75, 1.3]} p={[2, 0.4, FEED_Z - 0.45]} c="#F4C24A" />
      <group position={[INDUCT_PT.x, 0, INDUCT_PT.z]}>
        <Box s={[2, 0.08, 1.1]} p={[0, 0.94, 0]} c="#E9EDF5" />
        {[
          [0.9, 0.45],
          [-0.9, 0.45],
          [0.9, -0.45],
          [-0.9, -0.45],
        ].map(([e, t]: any, n) => (
          <Box s={[0.06, 0.9, 0.06]} p={[e, 0.45, t]} c="#8C96AA" key={n} />
        ))}
        <Box
          s={[0.7, 0.45, 0.04]}
          p={[0.55, 1.28, -0.3]}
          m={getMat("#1B2A4A", {
            emissive: "#3E63FF",
            emissiveIntensity: 0.5,
          })}
          cast={false}
        />
        <Box s={[0.08, 0.3, 0.08]} p={[0.55, 1.08, -0.34]} c="#5A6274" />
        <Box s={[0.4, 0.03, 0.15]} p={[0.55, 0.99, -0.05]} c="#2E3442" cast={false} />
        <Cyl rt={0.08} h={0.2} p={[-0.7, 1.08, -0.3]} c="#2E3442" />
        <group position={[0, 0, -0.95]}>
          <Worker vest="#E8453C" />
        </group>
      </group>
      <SorterLabel
        text={tr("Jev 리젝트 데스크", "Jev Reject Desk", "โต๊ะตีกลับ Jev")}
        p={[INDUCT_PT.x, 3.6, INDUCT_PT.z - 1.6]}
        bg="#6C3BD1"
        w={3.4}
      />
      <group position={[INDUCT_PT.x + 1.6, 0, INDUCT_PT.z - 0.6]}>
        <Box s={[0.9, 0.06, 0.6]} p={[0, 0.5, 0]} c="#E8453C" />
        <Box s={[0.04, 0.5, 0.6]} p={[-0.45, 0.75, 0]} c="#8C96AA" />
        {[
          [0.35, 0.25],
          [-0.35, 0.25],
          [0.35, -0.25],
          [-0.35, -0.25],
        ].map(([e, t]: any, n) => (
          <Box s={[0.04, 0.45, 0.04]} p={[e, 0.25, t]} c="#8C96AA" key={n} />
        ))}
      </group>
      <group position={[INDUCT_PT2.x, 0, INDUCT_PT2.z]}>
        {[
          [0, -1.9, 5.4, 0.14],
          [0, 1.9, 5.4, 0.14],
        ].map(([e, t, n, r]: any, i) => (
          <Box s={[n, 0.02, r]} p={[e, 0.07, t]} c={PAL.yellow} cast={false} key={i} />
        ))}
        {[-2.7, 2.7].map((e) => (
          <Box s={[0.14, 0.02, 3.8]} p={[e, 0.07, 0]} c={PAL.yellow} cast={false} key={e} />
        ))}
        <group position={[-1.4, 0, -0.6]}>
          {[-0.5, 0.5].map((e) => (
            <mesh
              geometry={torusGeo(0.34, 0.04)}
              position={[e, 0.38, 0]}
              material={getMat("#2E3442")}
              castShadow
              key={e}
            />
          ))}
          <Box s={[1, 0.05, 0.05]} p={[0, 0.62, 0]} r={[0, 0, 0.1]} c="#E8453C" />
          <Box s={[0.05, 0.5, 0.05]} p={[-0.15, 0.55, 0]} r={[0, 0, -0.35]} c="#E8453C" />
        </group>
        <Cyl rt={0.18} h={1.1} p={[0.2, 0.55, -0.9]} r={[0.25, 0, 0]} c="#1F3A68" />
        {[0, 1, 2].map((e) => (
          <mesh
            geometry={torusGeo(0.32, 0.12)}
            rotation={[Math.PI / 2, 0, 0]}
            position={[1.6, 0.12 + e * 0.24, 0.6]}
            material={getMat("#23262E")}
            castShadow
            key={e}
          />
        ))}
        <mesh
          geometry={cylGeo(0.08, 0.08, 3, 10)}
          rotation={[0, 0, Math.PI / 2]}
          position={[-0.6, 0.12, 1.1]}
          material={getMat("#C9A26B")}
          castShadow
        />
        <group position={[2, 0, -1]} rotation={[0, -0.6, 0]}>
          <Worker vest="#FF8A1F" />
        </group>
        <DecalPlane
          tex={labelTex(
            tr("이형물 라인", "Irregulars Line", "ไลน์สินค้ารูปทรงพิเศษ"),
            "#F2B92B",
            "#1A1F2B",
            300,
            80,
          )}
          w={1.8}
          h={0.48}
          p={[0, 0.08, 1.45]}
          r={[-Math.PI / 2, 0, 0]}
        />
      </group>
    </group>
  );
}
export const HUB_BOX_COLORS = ["#D7A86E", "#C99A60", "#E2BC88", "#F1F3F8", "#B9CBF2"];
export const HUB_ORANGE = "#F2A33A";
export const HUB_PURPLE = "#8E6BFF";
export const HUB_BOX_COUNT = 280;
export function noSnowMat(e) {
  let t = e.clone();
  t.userData.noSnow = true;
  return t;
}
export const HUB_STATE_COLORS = {
  idle: "#7E889B",
  jev: "#8E6BFF",
  ok: "#22B07D",
  manual: "#F2A33A",
  irregular: "#F2A33A",
};
export function HubTotes() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(0.98, 0.1, 1.06, 0.03, 1),
      noSnowMat(
        getMat("#ffffff", {
          rough: 0.5,
        }),
      ),
      SORTER_LAYOUT.carriers,
    );
    e.receiveShadow = true;
    e.instanceMatrix.setUsage(DynamicDrawUsage);
    let t = new Color();
    for (let n = 0; n < SORTER_LAYOUT.carriers; n++) e.setColorAt(n, t.set(n % 2 ? "#DCE2EE" : "#5F7BE8"));
    return e;
  }, []);
  let t = useMemo(() => new Object3D(), []);
  useFrame(() => {
    let n = sim.hub.offset;
    for (let r = 0; r < SORTER_LAYOUT.carriers; r++) {
      let i = sorterPosAt(n + r * SORTER_PITCH);
      t.position.set(i.x, SORTER_LAYOUT.y + 0.1, i.z);
      t.rotation.set(0, -i.h, 0);
      t.updateMatrix();
      e.setMatrixAt(r, t.matrix);
    }
    e.instanceMatrix.needsUpdate = true;
    everyNth(e);
  });
  return <primitive object={e} />;
}
export function HubSorterBoxes() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(0.5, 0.34, 0.42, 0.04, 1),
      noSnowMat(
        getMat("#ffffff", {
          rough: 0.8,
        }),
      ),
      HUB_BOX_COUNT,
    );
    e.castShadow = true;
    e.instanceMatrix.setUsage(DynamicDrawUsage);
    for (let t = 0; t < HUB_BOX_COUNT; t++)
      e.setColorAt(t, new Color(HUB_BOX_COLORS[t % HUB_BOX_COLORS.length]));
    return e;
  }, []);
  let t = useMemo(() => new Object3D(), []);
  let r = useMemo(() => new Color(), []);
  useFrame(() => {
    let n = sim.hub.parcels;
    let i = Math.min(n.length, HUB_BOX_COUNT);
    for (let a = 0; a < i; a++) {
      let i = n[a];
      t.position.set(i.x, i.y, i.z);
      t.rotation.set(0, i.spin, 0);
      t.scale.setScalar(i.size);
      t.updateMatrix();
      e.setMatrixAt(a, t.matrix);
      let o = i.reject
        ? i.known
          ? HUB_PURPLE
          : i.scanned
            ? HUB_ORANGE
            : HUB_BOX_COLORS[Math.floor(i.tint * HUB_BOX_COLORS.length)]
        : HUB_BOX_COLORS[Math.floor(i.tint * HUB_BOX_COLORS.length)];
      e.setColorAt(a, r.set(o));
    }
    e.count = i;
    e.instanceMatrix.needsUpdate = true;
    everyNth(e);
    e.instanceColor && (e.instanceColor.needsUpdate = true);
  });
  return <primitive object={e} />;
}
export function HubParcels() {
  let e = useRef([]);
  let t = useMemo(() => {
    let e = new MeshStandardMaterial({
      map: loadTex("parcel"),
      roughness: 0.8,
    });
    e.userData.noSnow = true;
    return [e, e, noSnowMat(getMat("#D9AE76")), e, e, e];
  }, []);
  useFrame(() => {
    sim.hub.cages.forEach((t, n) => {
      let r = e.current[n];
      if (!r) return;
      let i = t.swap > 0 ? 0 : t.count / 24;
      r.visible = i > 0.02;
      r.scale.y = Math.max(0.01, 1.7 * i);
      r.position.y = 0.2 + (1.7 * i) / 2;
    });
  });
  return (
    <>
      {sim.hub.cages.map((n, r) => (
        <mesh
          ref={(t) => {
            e.current[r] = t;
          }}
          geometry={UNIT_BOX}
          position={[CHUTE_S_BY_DEST[n.dest], 0.5, CHUTE_END_Z]}
          scale={[0.74, 1, 0.64]}
          material={t}
          castShadow
          key={n.dest}
        />
      ))}
    </>
  );
}
export function HubJevScanner() {
  let e = useRef(null);
  let t = useMemo(
    () =>
      Object.fromEntries(
        Object.entries(HUB_STATE_COLORS).map(([e, t]: any) => [
          e,
          getMat(t, {
            emissive: t,
            emissiveIntensity: 1.4,
          }),
        ]),
      ),
    [],
  );
  useFrame(({ clock: n }: any) => {
    let r = e.current;
    if (!r) return;
    let i = sim.hub.desk.mode;
    r.material = t[i];
    r.scale.setScalar(i === "jev" ? 1 + 0.25 * Math.sin(n.elapsedTime * 8) : 1);
  });
  return (
    <mesh
      ref={e}
      geometry={sphereGeo(0.12)}
      position={[INDUCT_PT.x - 0.7, 1.32, INDUCT_PT.z - 0.3]}
      material={t.idle}
    />
  );
}
export function HubSorterGroup() {
  let e = useMemo(
    () =>
      selectProps({
        kind: "sorter",
        id: "X1",
      }),
    [],
  );
  return (
    <group {...e}>
      <Baked noSnow>
        <HubSorter />
      </Baked>
      <HubTotes />
      <HubSorterBoxes />
      <HubParcels />
      <HubJevScanner />
    </group>
  );
}
