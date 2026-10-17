import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, InstancedMesh, Mesh, MeshStandardMaterial, Object3D } from "three";
import { PORT_BLOCK_SLOTS, PORT_LAYOUT, SHIP_SLOTS } from "@/lib/sim/port";
import { sim } from "@/lib/sim/world";
import { BS_LAYOUT } from "@/lib/sites/busan-layout";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { TW_LAYOUT } from "@/lib/sites/town-layout";
import { AgvCarrier, ArmgCrane, TerminalTractor } from "@/scene/busan/structures";
import { StreetLamp, StsCrane } from "@/scene/structures/structures";
import { selectProps } from "@/scene/vehicles/fleet";
import { Baked } from "@/scene/vehicles/models";
import { containerSideWhiteTex } from "@/three/canvas-textures";
import { UNIT_BOX, getMat } from "@/three/materials";
import { everyNth } from "@/three/uv-helpers";
export const containerMat = () =>
  new MeshStandardMaterial({
    map: containerSideWhiteTex(),
    roughness: 0.6,
  });
export function PortContainers() {
  let { ship: e, yard: t }: any = useMemo(() => {
    let e = new InstancedMesh(UNIT_BOX, containerMat(), PORT_LAYOUT.bays.length * SHIP_SLOTS);
    let t = new InstancedMesh(
      UNIT_BOX,
      containerMat(),
      PORT_LAYOUT.blocks.length * PORT_LAYOUT.blockBays.length * PORT_BLOCK_SLOTS,
    );
    e.castShadow = t.castShadow = true;
    e.receiveShadow = t.receiveShadow = true;
    return {
      ship: e,
      yard: t,
    };
  }, []);
  let r = useRef(0);
  let i = useMemo(() => new Object3D(), []);
  let a = useMemo(() => new Color(), []);
  useFrame(() => {
    let n = sim.port;
    if (n.version === r.current) return;
    r.current = n.version;
    let o = 0;
    n.ship.forEach((t, n) =>
      t.forEach((t, r) => {
        let s = r % PORT_LAYOUT.rowsZ.length;
        let c = Math.floor(r / PORT_LAYOUT.rowsZ.length);
        i.position.set(PORT_LAYOUT.bays[n], PORT_LAYOUT.deckY + 1.3 + c * 2.6, PORT_LAYOUT.rowsZ[s]);
        i.scale.set(12.1, 2.6, 2.44);
        i.updateMatrix();
        e.setMatrixAt(o, i.matrix);
        e.setColorAt(o++, a.set(t.color));
      }),
    );
    e.count = o;
    o = 0;
    n.blocks.forEach((e, n) =>
      e.forEach((e, r) =>
        e.forEach((e, s) => {
          let c = s % PORT_LAYOUT.blockRows.length;
          let l = Math.floor(s / PORT_LAYOUT.blockRows.length);
          i.position.set(
            PORT_LAYOUT.blocks[n] + PORT_LAYOUT.blockRows[c],
            1.3 + l * 2.6,
            PORT_LAYOUT.blockBays[r],
          );
          i.scale.set(2.44, 2.6, 12.1);
          i.updateMatrix();
          t.setMatrixAt(o, i.matrix);
          t.setColorAt(o++, a.set(e.color));
        }),
      ),
    );
    t.count = o;
    for (let n of [e, t]) {
      n.instanceMatrix.needsUpdate = true;
      everyNth(n);
      n.instanceColor && (n.instanceColor.needsUpdate = true);
    }
  });
  let o = useRef(null);
  useFrame(() => {
    o.current && (o.current.position.z = sim.port.berth.offset);
  });
  return (
    <group>
      <group ref={o}>
        <primitive
          object={e}
          {...selectProps({
            kind: "site",
            id: "BS",
          })}
        />
      </group>
      <primitive
        object={t}
        {...selectProps({
          kind: "site",
          id: "BS",
        })}
      />
    </group>
  );
}
export function useContainerMesh(e) {
  return useMemo(() => {
    let t = new Mesh(UNIT_BOX, containerMat());
    t.scale.set(...(e as [number, number, number]));
    t.castShadow = true;
    return t;
  }, [e[0], e[1], e[2]]);
}
export function StsCraneRig({ i: e }: any) {
  let t = useRef(null);
  let r = useRef({
    trolley: null,
    spreader: null,
    cable: null,
    box: null,
  });
  let i = useContainerMesh([12.1, 2.6, 2.44]);
  let a = PORT_LAYOUT.handZ + 1;
  useFrame(() => {
    let n = sim.port.sts[e];
    let o = r.current;
    t.current && (t.current.position.x = n.x);
    o.trolley && (o.trolley.position.z = n.trolleyZ - a);
    o.spreader && (o.spreader.position.y = n.spreaderY - 36.6);
    o.cable && (o.cable.scale.y = Math.max(0.1, 36.6 - n.spreaderY));
    o.box && i.parent !== o.box && o.box.add(i);
    i.visible = !!n.box;
    n.box && i.material.color.set(n.box.color);
  });
  return (
    <group
      ref={t}
      position={[PORT_LAYOUT.cranes[e], 0, a]}
      {...selectProps({
        kind: "crane",
        id: `sts-${e}`,
      })}
    >
      <Baked>
        <StsCrane
          trolleyRef={(e) => {
            r.current.trolley = e;
          }}
          spreaderRef={(e) => {
            r.current.spreader = e;
          }}
          cableRef={(e) => {
            r.current.cable = e;
          }}
          boxRef={(e) => {
            r.current.box = e;
          }}
        />
      </Baked>
    </group>
  );
}
export function Agv({ i: e }: any) {
  let t = useRef(null);
  let r = useContainerMesh([2.44, 2.6, 12.1]);
  useFrame(() => {
    let n = sim.port.agvs[e];
    let i = t.current;
    i &&
      (i.position.set(n.x, 0, n.z),
      (i.rotation.y = n.heading),
      (r.visible = !!n.box),
      n.box && r.material.color.set(n.box.color));
  });
  return (
    <group
      ref={t}
      {...selectProps({
        kind: "crane",
        id: `agv-${e}`,
      })}
    >
      <Baked>
        <AgvCarrier />
      </Baked>
      <group position={[0, 2.38, 0]}>
        <primitive object={r} />
      </group>
    </group>
  );
}
export function ArmgCraneRig({ k: e }: any) {
  let t = useRef(null);
  let r = useRef({
    trolley: null,
    spreader: null,
    cable: null,
    box: null,
  });
  let i = useContainerMesh([2.44, 2.6, 12.1]);
  useFrame(() => {
    let n = sim.port.armgs[e];
    let a = r.current;
    t.current && (t.current.position.z = n.z);
    a.trolley && (a.trolley.position.x = n.trolley);
    a.spreader && (a.spreader.position.y = n.spreaderY - 20.9);
    a.cable && (a.cable.scale.y = Math.max(0.1, 20.9 - n.spreaderY));
    a.box && i.parent !== a.box && a.box.add(i);
    i.visible = !!n.box;
    n.box && i.material.color.set(n.box.color);
  });
  return (
    <group
      ref={t}
      position={[PORT_LAYOUT.blocks[e >> 1], 0, 200]}
      {...selectProps({
        kind: "crane",
        id: `armg-${e}`,
      })}
    >
      <Baked>
        <ArmgCrane
          trolleyRef={(e) => {
            r.current.trolley = e;
          }}
          spreaderRef={(e) => {
            r.current.spreader = e;
          }}
          cableRef={(e) => {
            r.current.cable = e;
          }}
          boxRef={(e) => {
            r.current.box = e;
          }}
        />
      </Baked>
    </group>
  );
}
export function XrayBeam() {
  let e = useRef(null);
  useFrame(({ clock: t }: any) => {
    let n = sim.vehicles.some((e) => e.kind === "trailer" && e.phase === "inspecting");
    let r = e.current;
    r && ((r.visible = n), n && (r.position.z = Math.sin(t.elapsedTime * 1.4) * 6));
  });
  return (
    <group position={[BS_LAYOUT.xrayX, 0, BS_LAYOUT.exitLane]} rotation={[0, Math.PI / 2, 0]}>
      <group ref={e} visible={false}>
        <mesh position={[0, 3.6, 0]}>
          <boxGeometry args={[7.6, 6.6, 0.15]} />
          <meshBasicMaterial color="#FF5A4E" transparent opacity={0.45} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
export function PortTractors() {
  let e = useRef([]);
  useFrame(({ clock: t }: any) => {
    e.current.forEach((e, n) => {
      if (!e) return;
      let r = t.elapsedTime * 0.5 + n * 2;
      e.position.y = Math.sin(r * 2) * 0.15 - 0.3;
      e.rotation.z = Math.sin(r * 1.7) * 0.03;
      e.position.x = (n ? 352 : 160) + Math.sin(r * 0.3) * 3;
    });
  });
  return (
    <group>
      {[0, 1].map((t) => (
        <group
          ref={(n) => {
            e.current[t] = n;
          }}
          position={[t ? 352 : 160, 0, t ? 330 : 312]}
          rotation={[0, t ? -0.5 : 0.6, 0]}
          key={t}
        >
          <Baked>
            <TerminalTractor color={t ? "#2F55E6" : "#C44A4A"} />
          </Baked>
        </group>
      ))}
    </group>
  );
}
export function PortAnimations() {
  return (
    <group>
      <PortContainers />
      {PORT_LAYOUT.cranes.map((e, t) => (
        <StsCraneRig i={t} key={t} />
      ))}
      {sim.port.agvs.map((e, t) => (
        <Agv i={t} key={t} />
      ))}
      {sim.port.armgs.map((e, t) => (
        <ArmgCraneRig k={t} key={t} />
      ))}
      <XrayBeam />
      <PortTractors />
    </group>
  );
}
export function RailWagonBoxes() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      UNIT_BOX,
      getMat("#ffffff", {
        rough: 0.6,
      }),
      24,
    );
    let t = new Color();
    for (let n = 0; n < 24; n++)
      e.setColorAt(n, t.set(["#5FAFAA", "#E59B6B", "#6585E8", "#A3ACBE", "#D47A74", "#76B08A"][(n * 5) % 6]));
    let n = new Object3D();
    for (let t = 0; t < 24; t++) {
      let r = t % 12;
      let i = Math.floor(t / 12);
      n.position.set(83, 1.3 + i * 2.6, -19 + r * 2.6);
      n.scale.set(12.1, 2.6, 2.44);
      n.updateMatrix();
      e.setMatrixAt(t, n.matrix);
    }
    e.castShadow = true;
    e.receiveShadow = true;
    return e;
  }, []);
  useFrame(() => {
    e.count = sim.cy.count;
  });
  return <primitive object={e} />;
}
export function RailAnimations() {
  return <RailWagonBoxes />;
}
export function TownPiles() {
  let e = useRef([]);
  useFrame(({ clock: t }: any) => {
    let n = t.elapsedTime % 20;
    let r = n < 9 ? 2 : +(n < 11);
    e.current.forEach((e, t) => {
      if (!e) return;
      let n = t % 2 == 0 ? r : r === 2 ? 0 : r === 0 ? 2 : 1;
      e.children.forEach((e, t) => {
        let r = e.material;
        r.emissiveIntensity = t === n ? 1.6 : 0.08;
      });
    });
  });
  return (
    <group>
      {[
        {
          p: [TW_LAYOUT.road.x - 6, 0, HIGHWAY.z0 - 2],
          r: Math.PI / 2,
        },
        {
          p: [TW_LAYOUT.road.x + 6, 0, HIGHWAY.z1 + 2],
          r: -Math.PI / 2,
        },
      ].map((t, n) => (
        <group position={t.p as any} rotation={[0, t.r, 0]} key={n}>
          <StreetLamp
            arm={5}
            lampRef={(t) => {
              t &&
                !e.current[n] &&
                t.children.forEach((e) => {
                  let t = e;
                  t.material = t.material.clone();
                });
              e.current[n] = t;
            }}
          />
        </group>
      ))}
    </group>
  );
}
