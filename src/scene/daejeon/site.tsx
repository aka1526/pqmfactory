import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  MathUtils,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { tr } from "@/lib/i18n";
import { INTERCHANGES } from "@/lib/network/highway";
import { DJ_LANES, DJ_RACKS, rackBayZ, rackLevelY, rackSideX, rackX } from "@/lib/sim/daejeon-warehouse";
import { sim } from "@/lib/sim/world";
import { DJ_LAYOUT } from "@/lib/sites/daejeon-layout";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { djAsphaltMat } from "@/scene/rest-area/site";
import { SmallOffice } from "@/scene/structures/structures";
import { selectProps } from "@/scene/vehicles/fleet";
import { Baked, CarModel, ForkliftModel, ParcelCage } from "@/scene/vehicles/models";
import { Fence } from "@/scene/world/trees";
import { useUi } from "@/store/ui-store";
import { labelTex, paintTex, solarTex } from "@/three/canvas-textures";
import { CUT_UNIFORMS, markCut } from "@/three/env-shader";
import { Box, Slab, UNIT_BOX, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
import { Decal, DecalPlane } from "@/three/town-atlas";
import { everyNth } from "@/three/uv-helpers";
export const DJ_BUILDING = DJ_LAYOUT.building;
export const DJ_CX = (DJ_BUILDING.x0 + DJ_BUILDING.x1) / 2;
export const DJ_CZ = (DJ_BUILDING.z0 + DJ_BUILDING.z1) / 2;
export const DJ_W = DJ_BUILDING.x1 - DJ_BUILDING.x0;
export const DJ_D = DJ_BUILDING.z1 - DJ_BUILDING.z0;
export const DJ_BAY_W = 5.6;
export const DJ_SKYLIGHTS = Array.from(
  {
    length: 3,
  },
  (e, t) =>
    Array.from(
      {
        length: 6,
      },
      (e, n) => [DJ_BUILDING.x0 + 8 + n * 14.5, DJ_BUILDING.z0 + 6 + t * 10, 12, 7],
    ),
).flat();
export function DjSite() {
  let e = DJ_LAYOUT.site;
  let t = INTERCHANGES.DJ;
  let n = useMemo(djAsphaltMat, []);
  let r = useMemo(
    () =>
      getMat("#FFFFFF", {
        rough: 0.9,
      }),
    [],
  );
  let i = useMemo(
    () =>
      getMat(PAL.yellow, {
        rough: 0.9,
      }),
    [],
  );
  let a = useMemo(
    () =>
      getMat("#7CCB93", {
        rough: 0.9,
      }),
    [],
  );
  let o = useMemo(
    () =>
      getMat("#EEF1F7", {
        rough: 0.85,
      }),
    [],
  );
  let s = 0.4;
  return (
    <group>
      <Baked>
        <Slab
          s={[e.x1 - e.x0, e.z1 - e.z0]}
          p={[(e.x0 + e.x1) / 2, (e.z0 + e.z1) / 2]}
          c={PAL.pad}
          y={0.008}
        />

        <Slab s={[e.x1 - e.x0, 2.4]} p={[(e.x0 + e.x1) / 2, e.z1 + 1.3]} c={PAL.lawn} y={0.012} />
        <Slab
          s={[8, HIGHWAY.z0 - DJ_LAYOUT.landIn + 3]}
          p={[t.x, (HIGHWAY.z0 + DJ_LAYOUT.landIn - 3) / 2]}
          m={n}
          y={0.016}
        />

        <Slab
          s={[0.14, HIGHWAY.z0 - DJ_LAYOUT.landOut - 4]}
          p={[t.x, (HIGHWAY.z0 + DJ_LAYOUT.landOut) / 2]}
          m={r}
          y={0.03}
        />

        <Slab s={[13, 46]} p={[710.5, 7]} m={n} y={0.015} />
        {DJ_LAYOUT.yard.map((e, t) => (
          <group key={e}>
            <Slab s={[0.14, 12]} p={[e - 1.8, DJ_LAYOUT.yardZ + 0.5]} m={r} y={0.03} />
            <Slab s={[0.14, 12]} p={[e + 1.8, DJ_LAYOUT.yardZ + 0.5]} m={r} y={0.03} />
            <Decal
              tex={paintTex(`Y${t + 1}`, "#FFFFFF")}
              w={2.4}
              h={1.2}
              p={[e, DJ_LAYOUT.yardZ - 7.2]}
              opacity={0.9}
            />
          </group>
        ))}
        <Decal
          tex={paintTex(tr("야드 대기", "Queue", "คิว"), "#F2C233")}
          w={6}
          h={1.6}
          p={[710, 14.5]}
          opacity={0.9}
        />

        <Slab
          s={[t.x + 4 - (DJ_BUILDING.x0 - 4), 13]}
          p={[(t.x + 4 + DJ_BUILDING.x0 - 4) / 2, (DJ_LAYOUT.landIn + DJ_LAYOUT.landOut) / 2]}
          m={n}
          y={0.016}
        />

        <Slab
          s={[t.x - DJ_BUILDING.x0 - 6, 0.14]}
          p={[(t.x + DJ_BUILDING.x0) / 2, (DJ_LAYOUT.landIn + DJ_LAYOUT.landOut) / 2]}
          m={r}
          y={0.03}
        />

        <Slab
          s={[DJ_W, DJ_BUILDING.z1 - DJ_LAYOUT.landIn + 5]}
          p={[DJ_CX, (DJ_BUILDING.z1 + DJ_LAYOUT.landIn - 5) / 2]}
          c="#E8ECF4"
          y={0.013}
        />

        {DJ_LAYOUT.docks.map((e, t) => (
          <group key={e}>
            <Slab s={[0.16, 12]} p={[e - 1.7, DJ_BUILDING.z1 + 6]} m={i} y={0.03} />
            <Slab s={[0.16, 12]} p={[e + 1.7, DJ_BUILDING.z1 + 6]} m={i} y={0.03} />
            <Decal
              tex={paintTex(`D${t + 1}`, "#FFFFFF")}
              w={3.6}
              h={1.8}
              p={[e, DJ_BUILDING.z1 + 13]}
              opacity={0.9}
            />

            {Array.from(
              {
                length: 6,
              },
              (t, n) => (
                <Slab
                  s={[0.5, 0.9]}
                  p={[e - 1.5 + n * 0.6, DJ_BUILDING.z1 + 0.5]}
                  m={n % 2 ? getMat("#22262F") : i}
                  y={0.032}
                  key={n}
                />
              ),
            )}
          </group>
        ))}
        <Box s={[DJ_W, DJ_BUILDING.h, s]} p={[DJ_CX, DJ_BUILDING.h / 2, DJ_BUILDING.z0]} m={o} />
        <Box s={[s, DJ_BUILDING.h, DJ_D]} p={[DJ_BUILDING.x0, DJ_BUILDING.h / 2, DJ_CZ]} m={o} />
        <Box s={[s, DJ_BUILDING.h, DJ_D]} p={[DJ_BUILDING.x1, DJ_BUILDING.h / 2, DJ_CZ]} m={o} />
        {[
          [DJ_BUILDING.x0, DJ_LAYOUT.docks[0] - 2],
          [DJ_LAYOUT.docks[0] + 2, DJ_LAYOUT.docks[1] - 2],
          [DJ_LAYOUT.docks[1] + 2, DJ_LAYOUT.docks[2] - 2],
          [DJ_LAYOUT.docks[2] + 2, DJ_BUILDING.x1],
        ].map(([e, t]: any) => (
          <Box s={[t - e, DJ_BAY_W, s]} p={[(e + t) / 2, DJ_BAY_W / 2, DJ_BUILDING.z1]} m={o} key={e} />
        ))}
        {DJ_LAYOUT.docks.map((e) => (
          <Box s={[4, 1.1999999999999993, s]} p={[e, 5, DJ_BUILDING.z1]} m={o} key={e} />
        ))}
        <Box s={[DJ_W - 10, 0.35, 6]} p={[DJ_CX, 5.4, DJ_BUILDING.z1 + 3]} c="#DDE3EE" />
        {DJ_LAYOUT.docks.map((e) => (
          <group key={e}>
            <Box s={[4.2, 0.35, 0.6]} p={[e, 4.6, DJ_BUILDING.z1 + 0.35]} c="#22262F" />
            <Box s={[0.35, 4.2, 0.6]} p={[e - 2, 2.4, DJ_BUILDING.z1 + 0.35]} c="#22262F" />
            <Box s={[0.35, 4.2, 0.6]} p={[e + 2, 2.4, DJ_BUILDING.z1 + 0.35]} c="#22262F" />
            <Box s={[0.35, 1, 0.4]} p={[e - 1.6, 1.2, DJ_BUILDING.z1 + 0.45]} c="#2A2E39" />
            <Box s={[0.35, 1, 0.4]} p={[e + 1.6, 1.2, DJ_BUILDING.z1 + 0.45]} c="#2A2E39" />
            <Box s={[3, 0.18, 1.2]} p={[e, 1.2, DJ_BUILDING.z1 + 0.6]} c="#9AA4B8" />
          </group>
        ))}
        <Slab s={[DJ_W - 0.8, DJ_D - 0.8]} p={[DJ_CX, DJ_CZ]} c="#E9EDF4" y={0.02} />
        <Slab s={[DJ_W - 2, 0.9]} p={[DJ_CX, DJ_LANES.qcZ]} m={a} y={0.028} />
        <Slab s={[DJ_W - 4, 0.12]} p={[DJ_CX, DJ_LANES.flZ - 1.2]} m={i} y={0.03} />
        <Slab s={[DJ_W - 4, 0.12]} p={[DJ_CX, DJ_LANES.flZ + 1.2]} m={i} y={0.03} />
        <Slab s={[DJ_W - 4, 0.12]} p={[DJ_CX, DJ_RACKS.frontZ + 0.2]} m={i} y={0.03} />
        {DJ_LAYOUT.docks.flatMap((e) =>
          [e - 0.85, e + 0.85].flatMap((t) =>
            DJ_LANES.laneZ.map((n) => (
              <group key={`${t}-${n}`}>
                <Slab s={[1.3, 0.06]} p={[t, n - 0.62]} m={t < e ? i : r} y={0.03} />
                <Slab s={[1.3, 0.06]} p={[t, n + 0.62]} m={t < e ? i : r} y={0.03} />
                <Slab s={[0.06, 1.24]} p={[t - 0.65, n]} m={t < e ? i : r} y={0.03} />
                <Slab s={[0.06, 1.24]} p={[t + 0.65, n]} m={t < e ? i : r} y={0.03} />
              </group>
            )),
          ),
        )}
        {DJ_LAYOUT.docks.map((e) => (
          <group key={e}>
            <Decal
              tex={paintTex(tr("입고", "IN", "เข้า"), "#E0A100")}
              w={1.6}
              h={0.8}
              p={[e - 0.85, DJ_LANES.laneZ[0] - 1.25]}
              opacity={0.9}
            />

            <Decal
              tex={paintTex(tr("출고", "OUT", "ออก"), "#5A6B8C")}
              w={1.6}
              h={0.8}
              p={[e + 0.85, DJ_LANES.laneZ[0] - 1.25]}
              opacity={0.9}
            />
          </group>
        ))}
        {Array.from(
          {
            length: DJ_RACKS.aisles,
          },
          (e, t) => (
            <group key={t}>
              <Slab s={[1.3, 1.1]} p={[rackX(t) - 1.25, DJ_LANES.pdZ]} c="#F7E7B2" y={0.025} />
              <Slab s={[1.3, 1.1]} p={[rackX(t) + 1.25, DJ_LANES.pdZ]} c="#DCE3F0" y={0.025} />
              <Decal
                tex={paintTex(`A${String(t + 1).padStart(2, "0")}`, "#3A4152")}
                w={1.8}
                h={0.9}
                p={[rackX(t), DJ_RACKS.frontZ - 1.2]}
                opacity={0.8}
              />
            </group>
          ),
        )}
        <Slab s={[10, 22]} p={[691, -48]} c="#E3E8F2" y={0.014} />
        {Array.from(
          {
            length: 2,
          },
          (e, t) =>
            Array.from(
              {
                length: 9,
              },
              (e, n) => (
                <group
                  position={[689 + t * 2.4, 0, -57 + n * 2.1]}
                  rotation={[0, Math.PI / 2, 0]}
                  key={`${n}-${t}`}
                >
                  <ParcelCage fill={n % 3 == 0 ? 0.4 : 0.85} color={t ? "#E0A100" : PAL.brand} />
                </group>
              ),
            ),
        )}
        <group position={[612, 0, 16]}>
          <SmallOffice w={18} d={8} label="대전 중부허브" />
        </group>
        <Slab s={[34, 10]} p={[650, 16]} m={n} y={0.016} />
        {Array.from(
          {
            length: 12,
          },
          (e, t) => (
            <Slab s={[0.12, 5]} p={[634 + t * 3, 18.5]} m={r} y={0.03} key={t} />
          ),
        )}
        <Fence
          x0={e.x0}
          x1={e.x1}
          z0={e.z0}
          z1={e.z1}
          gaps={[
            {
              side: "S",
              from: t.x - 4.2,
              to: t.x + 4.2,
            },
          ]}
        />
      </Baked>
      {[0, 2, 3, 5, 7, 9].map((e, t) => (
        <group position={[635.5 + e * 3, 0, 18.5]} rotation={[0, t % 2 ? 0 : Math.PI, 0]} key={e}>
          <Baked>
            <CarModel
              color={["#F4F6FA", "#2D3445", "#B8C2D6", "#E45B4B", "#5D79E8", "#F4F6FA"][t]}
              kind={t % 3 ? "sedan" : "suv"}
            />
          </Baked>
        </group>
      ))}
      <DjRacks />
      <DjWarehouseShell />
      <DjRoof />
    </group>
  );
}
export function DjRacks() {
  let { uprights: e, beams: t }: any = useMemo(() => {
    let e: any = [];
    for (let t = 0; t < DJ_RACKS.aisles; t++)
      for (let n = 0; n < 2; n++)
        e.push({
          x: rackSideX(t, n),
        });
    let t = e.length * (DJ_RACKS.bays + 1) * 2;
    let n = e.length * DJ_RACKS.bays * DJ_RACKS.levels * 2;
    let r = new InstancedMesh(
      UNIT_BOX,
      getMat("#2F55E6", {
        rough: 0.5,
      }),
      t,
    );
    let i = new InstancedMesh(
      UNIT_BOX,
      getMat("#F08A24", {
        rough: 0.5,
      }),
      n,
    );
    let a = new Object3D();
    let o = rackLevelY(DJ_RACKS.levels - 1) + 1.9;
    let s = 0;
    let c = 0;
    for (let t of e) {
      for (let e = 0; e <= DJ_RACKS.bays; e++) {
        let n = DJ_RACKS.bayZ0 + DJ_RACKS.bayPitch / 2 - DJ_RACKS.bayPitch * e;
        for (let e of [-0.55, 0.55]) {
          a.position.set(t.x + e, o / 2, n);
          a.scale.set(0.09, o, 0.09);
          a.updateMatrix();
          r.setMatrixAt(s++, a.matrix);
        }
      }
      for (let e = 0; e < DJ_RACKS.bays; e++)
        for (let n = 0; n < DJ_RACKS.levels; n++)
          for (let r of [-0.55, 0.55]) {
            a.position.set(t.x + r, rackLevelY(n) - 0.06, rackBayZ(e));
            a.scale.set(0.08, 0.12, DJ_RACKS.bayPitch - 0.1);
            a.updateMatrix();
            i.setMatrixAt(c++, a.matrix);
          }
    }
    r.castShadow = i.castShadow = true;
    r.receiveShadow = i.receiveShadow = true;
    return {
      uprights: r,
      beams: i,
    };
  }, []);
  return (
    <group>
      <primitive object={e} />
      <primitive object={t} />
    </group>
  );
}
export function DjRoof() {
  let e = useThree((e) => e.controls) as any;
  let t = useRef(null);
  let r = useMemo(
    () =>
      markCut(
        new MeshStandardMaterial({
          color: "#EEF1F7",
          roughness: 0.85,
        }),
        "DJW",
      ),
    [],
  );
  let i = useMemo(() => new Vector3(), []);
  useFrame(() => {
    let n = useUi.getState().view;
    let r = e?.camera;
    let a = 0;
    if (r && n !== "network") {
      r.getWorldPosition(i);
      let e = Math.hypot(i.x - DJ_CX, i.y, i.z - DJ_CZ);
      a = MathUtils.clamp((150 - e) / 50, 0, 0.95);
    }
    let o = CUT_UNIFORMS.DJW;
    o.value += (a - o.value) * 0.08;
    Math.abs(a - o.value) < 0.002 && (o.value = a);
    t.current && (t.current.visible = o.value < 0.35);
  });
  let o = DJ_BUILDING.h - DJ_BAY_W;
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        position={[DJ_CX, DJ_BAY_W + o / 2, DJ_BUILDING.z1]}
        scale={[DJ_W, o, 0.4]}
        material={r}
        receiveShadow
      />

      <group ref={t}>
        <Box
          s={[DJ_W + 0.1, 1.1, 0.12]}
          p={[DJ_CX, DJ_BUILDING.h - 1.2, DJ_BUILDING.z1 + 0.25]}
          c={PAL.brand}
        />

        <DecalPlane
          tex={labelTex(
            tr("누리로지스 대전 중부허브 · DJ-07", "Daejeon Central Hub · DJ-07", "ฮับกลางแทจอน · DJ-07"),
            "#2F55E6",
            "#FFFFFF",
            900,
            96,
          )}
          w={22}
          h={2.35}
          p={[DJ_CX, DJ_BUILDING.h - 2.6, DJ_BUILDING.z1 + 0.32]}
        />
      </group>
    </group>
  );
}
export function DjWarehouseShell() {
  let e = useThree((e) => e.controls) as any;
  let t = useRef(null);
  let {
    roof: r,
    panel: i,
    edge: o,
  }: any = useMemo(
    () => ({
      roof: markCut(
        new MeshStandardMaterial({
          color: "#C4CDE0",
          roughness: 0.8,
        }),
        "DJ",
      ),
      panel: markCut(
        new MeshStandardMaterial({
          map: solarTex(),
          roughness: 0.25,
          metalness: 0.3,
        }),
        "DJ",
      ),
      edge: markCut(
        new MeshStandardMaterial({
          color: "#9AA4B8",
          roughness: 0.6,
        }),
        "DJ",
      ),
    }),
    [],
  );
  let s = useMemo(() => new Vector3(), []);
  useFrame(() => {
    let n = useUi.getState().view;
    let r = e?.camera;
    let i = 0;
    if (r && n !== "network") {
      r.getWorldPosition(s);
      let e = Math.hypot(s.x - DJ_CX, s.y, s.z - DJ_CZ);
      i = MathUtils.clamp((420 - e) / 160, 0, 1);
    }
    let a = CUT_UNIFORMS.DJ;
    a.value += (i - a.value) * 0.08;
    Math.abs(i - a.value) < 0.002 && (a.value = i);
    t.current && (t.current.visible = a.value < 0.995);
  });
  return (
    <group ref={t}>
      <Baked>
        <mesh
          geometry={UNIT_BOX}
          position={[DJ_CX, DJ_BUILDING.h + 0.15, DJ_CZ]}
          scale={[DJ_W + 0.6, 0.3, DJ_D + 0.6]}
          material={r}
          receiveShadow
        />

        {DJ_SKYLIGHTS.map(([e, t, n, r]: any, a) => (
          <mesh
            geometry={UNIT_BOX}
            position={[e + n / 2, DJ_BUILDING.h + 0.75, t + r / 2]}
            rotation={[-0.22, 0, 0]}
            scale={[n, 0.1, r]}
            material={i}
            key={a}
          />
        ))}
        {[
          [DJ_CX, DJ_BUILDING.z0],
          [DJ_CX, DJ_BUILDING.z1],
        ].map(([e, t]: any, n) => (
          <mesh
            geometry={UNIT_BOX}
            position={[e, DJ_BUILDING.h + 0.5, t]}
            scale={[DJ_W + 0.6, 0.8, 0.3]}
            material={o}
            key={n}
          />
        ))}
        {[
          [DJ_BUILDING.x0, DJ_CZ],
          [DJ_BUILDING.x1, DJ_CZ],
        ].map(([e, t]: any, n) => (
          <mesh
            geometry={UNIT_BOX}
            position={[e, DJ_BUILDING.h + 0.5, t]}
            scale={[0.3, 0.8, DJ_D + 0.6]}
            material={o}
            key={`s${n}`}
          />
        ))}
      </Baked>
    </group>
  );
}
export const DJ_PALLET_COLORS = ["#D9A86C", "#5D79E8", "#EEF1F7", "#6CC08B"];
export function DjPallets() {
  let e = 1100;
  let { base: t, load: r }: any = useMemo(() => {
    let t = new InstancedMesh(
      UNIT_BOX,
      getMat("#B88A58", {
        rough: 0.85,
      }),
      e,
    );
    let n = new InstancedMesh(
      UNIT_BOX,
      getMat("#ffffff", {
        rough: 0.7,
      }),
      e,
    );
    t.castShadow = n.castShadow = true;
    n.receiveShadow = true;
    t.instanceMatrix.setUsage(DynamicDrawUsage);
    n.instanceMatrix.setUsage(DynamicDrawUsage);
    let r = new Color();
    for (let t = 0; t < e; t++) n.setColorAt(t, r.set(DJ_PALLET_COLORS[t % 4]));
    return {
      base: t,
      load: n,
    };
  }, []);
  let i = useMemo(() => new Object3D(), []);
  let a = useMemo(() => [...DJ_PALLET_COLORS, "#E8705F", "#F2D27A"].map((e) => new Color(e)), []);
  let o = useMemo(() => new Uint8Array(e).fill(255), []);
  let s = useRef(0);
  let c = useRef([]);
  let l = useRef([]);
  let u = useRef([]);
  let d = useRef([]);
  let f = useRef([]);
  let p = sim.djwh.equip.filter((e) => e.kind === "reach");
  let m = sim.djwh.equip.filter((e) => e.kind === "fl");
  useFrame(() => {
    let n = useUi.getState();
    if ((n.view !== "site" || n.site !== "DJ") && s.current++ % 30 != 0) return;
    let h = 0;
    let ee = false;
    for (let n of sim.djwh.pallets.values()) {
      if (h >= e) break;
      i.rotation.set(0, 0, 0);
      i.position.set(n.x, n.y + 0.08, n.z);
      i.scale.set(1.1, 0.15, 1.2);
      i.updateMatrix();
      t.setMatrixAt(h, i.matrix);
      i.position.set(n.x, n.y + 0.7, n.z);
      i.scale.set(1, 1.05, 1.1);
      i.updateMatrix();
      r.setMatrixAt(h, i.matrix);
      let s =
        n.state === "lane-in" && n.qc === "hold" ? 4 : n.state === "lane-in" && n.qc !== "ok" ? 5 : n.color;
      o[h] !== s && ((o[h] = s), r.setColorAt(h, a[s]), (ee = true));
      h++;
    }
    t.count = r.count = h;
    t.instanceMatrix.needsUpdate = r.instanceMatrix.needsUpdate = true;
    ee && r.instanceColor && (r.instanceColor.needsUpdate = true);
    everyNth(t);
    everyNth(r);
    p.forEach((e, t) => {
      let n = c.current[t];
      if (!n) return;
      n.position.set(e.x, 0, e.z);
      n.rotation.y = e.heading;
      let r = l.current[t];
      r && (r.position.y = Math.max(0, e.fork - 1.2) * 0.9);
      let i = u.current[t];
      i && i.position.set(0, e.fork, 0.35 + e.reach * 1.1);
    });
    m.forEach((e, t) => {
      let n = d.current[t];
      if (!n) return;
      n.position.set(e.x, 0, e.z);
      n.rotation.y = e.heading;
      let r = f.current[t];
      r && (r.position.y = e.fork);
    });
  });
  return (
    <group>
      <primitive object={t} />
      <primitive object={r} />
      {p.map((e, t) => (
        <group
          key={e.id}
          ref={(e) => {
            c.current[t] = e;
          }}
          {...selectProps({ kind: "equip", id: e.id })}
        >
          <Baked>
            <ReachTruckModel
              mastRef={(e) => {
                l.current[t] = e;
              }}
              carriageRef={(e) => {
                u.current[t] = e;
              }}
            />
          </Baked>
        </group>
      ))}
      {m.map((e, t) => (
        <group
          key={e.id}
          ref={(e) => {
            d.current[t] = e;
          }}
          {...selectProps({ kind: "equip", id: e.id })}
        >
          <Baked>
            <ForkliftModel
              carriageRef={(e) => {
                f.current[t] = e;
              }}
            />
          </Baked>
        </group>
      ))}
    </group>
  );
}
export function ReachTruckModel({ mastRef: e, carriageRef: t }: any) {
  let n = getMat("#F4F6FA", {
    rough: 0.5,
  });
  let r = getMat("#22262F", {
    rough: 0.6,
  });
  return (
    <group>
      <mesh geometry={UNIT_BOX} position={[0, 0.7, -0.75]} scale={[1.15, 1.2, 1.3]} material={n} castShadow />
      <mesh geometry={UNIT_BOX} position={[0, 1.55, -0.9]} scale={[1.1, 0.5, 0.9]} material={r} castShadow />
      <mesh
        geometry={UNIT_BOX}
        position={[0, 2.25, -0.75]}
        scale={[1.15, 0.08, 1.3]}
        material={r}
        castShadow
      />

      {[0.5, -0.5].map((e) => (
        <mesh geometry={UNIT_BOX} position={[e, 1.6, -0.15]} scale={[0.06, 1.3, 0.06]} material={r} key={e} />
      ))}
      {[0.45, -0.45].map((e) => (
        <mesh
          geometry={UNIT_BOX}
          position={[e, 0.18, 0.55]}
          scale={[0.16, 0.22, 1.5]}
          material={n}
          castShadow
          key={`o${e}`}
        />
      ))}
      <mesh
        geometry={UNIT_BOX}
        position={[0, 0.06, -1.42]}
        scale={[0.95, 0.12, 0.08]}
        material={getMat("#E2453C")}
      />

      {[0.38, -0.38].map((e) => (
        <mesh
          geometry={UNIT_BOX}
          position={[e, 1.6, 0.2]}
          scale={[0.1, 3.2, 0.12]}
          material={r}
          castShadow
          key={`m${e}`}
        />
      ))}
      <group
        ref={e}
        userData={{
          dynamic: true,
        }}
      >
        {[0.3, -0.3].map((e) => (
          <mesh
            geometry={UNIT_BOX}
            position={[e, 1.9, 0.28]}
            scale={[0.08, 3.4, 0.1]}
            material={getMat("#3A4152")}
            castShadow
            key={`i${e}`}
          />
        ))}
        <mesh
          geometry={UNIT_BOX}
          position={[0, 3.6, 0.28]}
          scale={[0.7, 0.1, 0.1]}
          material={getMat("#3A4152")}
        />
      </group>
      <group
        ref={t}
        userData={{
          dynamic: true,
        }}
      >
        <mesh
          geometry={UNIT_BOX}
          position={[0, 0.35, -0.02]}
          scale={[0.9, 0.7, 0.06]}
          material={getMat("#4A5162")}
          castShadow
        />

        {[0.28, -0.28].map((e) => (
          <mesh
            geometry={UNIT_BOX}
            position={[e, 0.02, 0.6]}
            scale={[0.12, 0.05, 1.15]}
            material={getMat("#4A5162")}
            castShadow
            key={`f${e}`}
          />
        ))}
      </group>
    </group>
  );
}
