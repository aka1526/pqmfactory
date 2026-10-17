import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, DynamicDrawUsage, InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import { RAIL_LAYOUT, wagonX } from "@/lib/sim/rail";
import { sim } from "@/lib/sim/world";
import { Locomotive, RailLightMast, RailStopSign, RailWagon, RmgCrane } from "@/scene/busan/rail-structures";
import { selectProps } from "@/scene/vehicles/fleet";
import { Baked } from "@/scene/vehicles/models";
import { UNIT_BOX } from "@/three/materials";
import { corrugatedMat } from "@/three/town-atlas";
export const RAIL_MESH_COUNT = RAIL_LAYOUT.wagons + RAIL_LAYOUT.wagons * 2 * 3 + 1;
export const RAIL_WAGON_BOXES = 16;
export const RMG_Z = (RAIL_LAYOUT.rmgZ0 + RAIL_LAYOUT.rmgZ1) / 2;
export const RAIL_OFFMAP_X = 1150;
export function RailTrain() {
  let e = useRef(null);
  let t = useRef(null);
  let r = useRef(null);
  let i = useRef(null);
  let a = useRef(null);
  let o = useMemo(
    () =>
      selectProps({
        kind: "site",
        id: "BS",
      }),
    [],
  );
  let s = useMemo(() => {
    let e = new InstancedMesh(UNIT_BOX, corrugatedMat(), RAIL_MESH_COUNT);
    e.castShadow = true;
    e.receiveShadow = true;
    e.frustumCulled = false;
    e.instanceMatrix.setUsage(DynamicDrawUsage);
    for (let t = 0; t < RAIL_MESH_COUNT; t++) e.setColorAt(t, new Color("#ffffff"));
    return e;
  }, []);
  let c = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#2E3442",
        roughness: 0.6,
      }),
    [],
  );
  let l = useMemo(() => new Object3D(), []);
  let u = useMemo(() => new Color(), []);
  useFrame(() => {
    let n = sim.rail;
    if (
      (e.current && ((e.current.position.x = n.x), (e.current.visible = n.x < RAIL_OFFMAP_X)),
      t.current && (t.current.position.x = n.rmg.x),
      r.current && (r.current.position.z = n.rmg.tz - RMG_Z),
      i.current && i.current.position.set(0, n.rmg.hy, n.rmg.tz - RMG_Z),
      a.current)
    ) {
      let e = 16.8;
      let t = n.rmg.hy + 0.8;
      a.current.scale.y = Math.max(0.1, e - t);
      a.current.position.set(0, (e + t) / 2, n.rmg.tz - RMG_Z);
    }
    let o = 0;
    let c = (e, t, n, r) => {
      l.position.set(e, t, n);
      l.scale.set(12.2, 2.6, 2.44);
      l.updateMatrix();
      s.setMatrixAt(o, l.matrix);
      s.setColorAt(o, u.set(r));
      o++;
    };
    n.x < RAIL_OFFMAP_X &&
      n.wagons.forEach((e, t) => {
        e && c(wagonX(n.x, t), RAIL_LAYOUT.deck + 1.3, RAIL_LAYOUT.z, e);
      });
    n.stack.forEach((e, t) =>
      e.forEach((e, n) =>
        e.forEach((e, r) => {
          o < RAIL_MESH_COUNT - 1 && c(wagonX(RAIL_LAYOUT.stopX, n), r * 2.6 + 1.3, RAIL_LAYOUT.stackZ[t], e);
        }),
      ),
    );
    n.rmg.box && c(n.rmg.x, n.rmg.hy - 1.35, n.rmg.tz, n.rmg.box);
    s.count = o;
    s.instanceMatrix.needsUpdate = true;
    s.instanceColor && (s.instanceColor.needsUpdate = true);
  });
  let d = RAIL_LAYOUT.locoLen;
  return (
    <group {...o}>
      <primitive object={s} />
      <group ref={e} position={[RAIL_LAYOUT.stopX, 0, RAIL_LAYOUT.z]}>
        <Baked>
          <group position={[d / 2, 0, 0]}>
            <Locomotive />
          </group>
          {Array.from(
            {
              length: RAIL_LAYOUT.wagons,
            },
            (e, t) => (
              <group position={[d + RAIL_LAYOUT.wagonLen * (t + 0.5), 0, 0]} key={t}>
                <RailWagon />
              </group>
            ),
          )}
          <group
            position={[d * 1.5 + RAIL_LAYOUT.wagonLen * RAIL_LAYOUT.wagons, 0, 0]}
            rotation={[0, Math.PI, 0]}
          >
            <Locomotive />
          </group>
        </Baked>
      </group>
      <group ref={t} position={[wagonX(RAIL_LAYOUT.stopX, 0), 0, RMG_Z]}>
        <Baked>
          <RmgCrane span={RAIL_LAYOUT.rmgZ1 - RAIL_LAYOUT.rmgZ0} h={RAIL_WAGON_BOXES} />
        </Baked>
        <group ref={r}>
          <Baked>
            <RailLightMast h={RAIL_WAGON_BOXES} />
          </Baked>
        </group>
        <group ref={i}>
          <Baked>
            <RailStopSign />
          </Baked>
        </group>
        <mesh ref={a} geometry={UNIT_BOX} scale={[0.12, 1, 1.6]} material={c} />
      </group>
    </group>
  );
}
