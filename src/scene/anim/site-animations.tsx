import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  Color,
  DynamicDrawUsage,
  InstancedMesh,
  MathUtils,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  Vector3,
} from "three";
import { tr } from "@/lib/i18n";
import { INTERCHANGES } from "@/lib/network/highway";
import { sim } from "@/lib/sim/world";
import { IC_LAYOUT } from "@/lib/sites/icheon-layout";
import { IN_LAYOUT, inDockApproachPts } from "@/lib/sites/incheon-layout";
import { GateBarrier } from "@/scene/gonjiam/buildings";
import { IcLines } from "@/scene/icheon/lines";
import { IcSite } from "@/scene/icheon/site";
import { BoomConveyor, PalletizerArm } from "@/scene/structures/structures";
import { selectProps } from "@/scene/vehicles/fleet";
import { Baked, Marker, PalletLoad, Worker } from "@/scene/vehicles/models";
import { useUi } from "@/store/ui-store";
import { amrPodTex } from "@/three/canvas-textures";
import { CUT_UNIFORMS } from "@/three/env-shader";
import { Box, UNIT_BOX, getMat, roundedBoxGeo } from "@/three/materials";
import { everyNth } from "@/three/uv-helpers";
export function GateBarriers() {
  let e = useRef({});
  useFrame(() => {
    for (let t of ["GJ", "IN", "IC", "BS", "DJ"]) {
      let n = e.current[t];
      if (!n) continue;
      let r = sim.gates[t];
      let i = INTERCHANGES[t].side;
      n.i && (n.i.rotation.z = (i === "N" ? -1 : 1) * 1.4 * r.inOpen);
      n.o && (n.o.rotation.z = (i === "N" ? 1 : -1) * 1.4 * r.outOpen);
    }
  });
  let t = {
    GJ: tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Hub", "GJ-01 ฮับกนจีอัม"),
    IN: tr("IN-05 인천 서브터미널", "IN-05 Incheon", "IN-05 อินชอน"),
    IC: tr("IC-03 이천 풀필먼트", "IC-03 Icheon FC", "IC-03 อีชอน FC"),
    BS: tr("BS-04 부산신항", "BS-04 Busan New Port", "BS-04 ท่าเรือใหม่ปูซาน"),
    DJ: tr("DJ-07 대전 중부허브", "DJ-07 Daejeon Hub", "DJ-07 ฮับแทจอน"),
  };
  return (
    <group>
      {["GJ", "IN", "IC", "BS", "DJ"].map((n) => (
        <Baked key={n}>
          <GateBarrier
            gate={INTERCHANGES[n]}
            label={t[n]}
            inRef={(t) => {
              e.current[n] = {
                ...(e.current[n] ?? {
                  i: null,
                  o: null,
                }),
                i: t,
              };
            }}
            outRef={(t) => {
              e.current[n] = {
                ...(e.current[n] ?? {
                  i: null,
                  o: null,
                }),
                o: t,
              };
            }}
          />
        </Baked>
      ))}
    </group>
  );
}
export function DockPallets() {
  let e = useRef([]);
  let t = useRef([]);
  let r = useRef([]);
  let i = useRef([]);
  useFrame(() => {
    let n = sim.icLines.flatMap((e) => e.pallets);
    i.current = n;
    for (let i = 0; i < 9; i++) {
      let a = e.current[i];
      if (!a) continue;
      let o = n[i] ? sim.pallets.get(n[i]) : null;
      a.visible = !!o;
      o &&
        (a.position.set(o.x, IC_LAYOUT.rollerY + 0.02, o.z),
        t.current[i] && (t.current[i].visible = !o.wrapped),
        r.current[i] && (r.current[i].visible = !!o.wrapped));
    }
  });
  let a = (e) => ({
    onClick: (t) => {
      let n = i.current[e];
      !n ||
        t.delta > 4 ||
        (t.stopPropagation(),
        useUi.getState().select({
          kind: "pallet",
          id: n,
        }));
    },
  });
  return (
    <group>
      {Array.from(
        {
          length: 9,
        },
        (n, i) => (
          <group
            key={i}
            ref={(t) => {
              e.current[i] = t;
            }}
            {...a(i)}
          >
            <group
              ref={(e) => {
                t.current[i] = e;
              }}
            >
              <PalletLoad look="boxes" height={1.1} />
            </group>
            <group
              ref={(e) => {
                r.current[i] = e;
              }}
              visible={false}
            >
              <PalletLoad look="stretch" height={1.1} />
            </group>
          </group>
        ),
      )}
    </group>
  );
}
export function DockLevelers() {
  let e = useRef([]);
  let t = useRef([]);
  useFrame(({ clock: n }: any, r) => {
    sim.icLines.forEach((i, a) => {
      let o = e.current[a];
      let s = t.current[a];
      o && i.wrapping && (o.rotation.y += r * 3.2);
      s && (s.position.y = i.wrapping ? -1.6 + Math.sin(n.elapsedTime * 1.4) * 0.6 : -1.3);
    });
  });
  return (
    <group>
      {IC_LAYOUT.lines.map((n, r) => (
        <group position={[n, 0, IC_LAYOUT.wrapZ]} key={n}>
          <Baked>
            <PalletizerArm
              armRef={(t) => {
                e.current[r] = t;
              }}
              rollRef={(e) => {
                t.current[r] = e;
              }}
            />
          </Baked>
        </group>
      ))}
    </group>
  );
}
export const POD_COLORS = ["#4D6FFF", "#F2B92B", "#9AA4B8"];
export function IcAmrs() {
  let {
    pods: e,
    robots: t,
    totes: r,
  }: any = useMemo(() => {
    let e = new MeshStandardMaterial({
      map: amrPodTex(),
      roughness: 0.7,
    });
    e.userData.noSnow = true;
    let t = new InstancedMesh(UNIT_BOX, e, sim.pods.length);
    let n = new InstancedMesh(
      roundedBoxGeo(1, 0.32, 1, 0.08, 2),
      getMat("#FF8A1F", {
        rough: 0.5,
      }),
      sim.robots.length,
    );
    let r = new InstancedMesh(
      UNIT_BOX,
      getMat("#3E63FF", {
        rough: 0.6,
      }),
      24,
    );
    let i = new Color();
    sim.pods.forEach((e, n) => t.setColorAt(n, i.set(POD_COLORS[e.color])));
    t.castShadow = n.castShadow = true;
    return {
      pods: t,
      robots: n,
      totes: r,
    };
  }, []);
  let { bars: i, lightOn: a }: any = useMemo(() => {
    let e = new InstancedMesh(
      UNIT_BOX,
      new MeshBasicMaterial({
        color: "#ffffff",
        toneMapped: false,
      }),
      IC_LAYOUT.stations.length * 3,
    );
    let t = new Object3D();
    let n = new Color("#F2B92B");
    IC_LAYOUT.stations.forEach((r, i) => {
      let a = IC_LAYOUT.stationZ - 3;
      [
        [0, 3.12, 0, 2.2, 0.08, 0.12],
        [-1.35, 1.5, 0.08, 0.04, 2.4, 0.04],
        [1.35, 1.5, 0.08, 0.04, 2.4, 0.04],
      ].forEach(([o, s, c, l, u, d]: any, f) => {
        t.position.set(r + o, s, a + c);
        t.scale.set(l, u, d);
        t.updateMatrix();
        e.setMatrixAt(i * 3 + f, t.matrix);
        e.setColorAt(i * 3 + f, n);
      });
    });
    return {
      bars: e,
      lightOn: IC_LAYOUT.stations.map(() => false),
    };
  }, []);
  let o = useMemo(() => new Color("#35D07F"), []);
  let s = useMemo(() => new Color("#F2B92B"), []);
  let c = useMemo(() => new Object3D(), []);
  useFrame(({ clock: n }: any) => {
    sim.pods.forEach((t, n) => {
      c.position.set(t.x, t.carried && (t.x !== t.hx || t.z !== t.hz) ? 1.3 : 1.15, t.z);
      c.rotation.set(0, 0, 0);
      c.scale.set(1, 2, 1);
      c.updateMatrix();
      e.setMatrixAt(n, c.matrix);
    });
    e.instanceMatrix.needsUpdate = true;
    everyNth(e);
    sim.robots.forEach((e, n) => {
      c.position.set(e.x, 0.2, e.z);
      c.rotation.set(0, e.heading, 0);
      c.scale.set(1, 1, 1);
      c.updateMatrix();
      t.setMatrixAt(n, c.matrix);
    });
    t.instanceMatrix.needsUpdate = true;
    everyNth(t);
    IC_LAYOUT.stations.forEach((e, t) => {
      let n = sim.robots.some((e) => e.state === "atStation" && e.station === t);
      if (n !== a[t]) {
        a[t] = n;
        for (let e = 0; e < 3; e++) i.setColorAt(t * 3 + e, n ? o : s);
        i.instanceColor && (i.instanceColor.needsUpdate = true);
      }
    });
    let l = n.elapsedTime;
    for (let e = 0; e < 24; e++) {
      let t = (l * 1.6 + e * 2.5) % 60;
      c.position.set(452 - t, 1.05, -24);
      c.rotation.set(0, 0, 0);
      c.scale.set(0.55, 0.3, 0.42);
      c.updateMatrix();
      r.setMatrixAt(e, c.matrix);
    }
    r.instanceMatrix.needsUpdate = true;
    everyNth(r);
  });
  let l = useMemo(
    () => ({
      onClick: (e) => {
        let t = e.instanceId === undefined ? null : sim.robots[e.instanceId];
        !t ||
          e.delta > 4 ||
          (e.stopPropagation(),
          useUi.getState().select(
            {
              kind: "robot",
              id: t.id,
            },
            "IC",
          ));
      },
      onPointerOver: (e) => {
        let t = e.instanceId === undefined ? null : sim.robots[e.instanceId];
        t &&
          (e.stopPropagation(),
          useUi.getState().hover({
            kind: "robot",
            id: t.id,
          }));
      },
      onPointerOut: () => useUi.getState().hover(null),
    }),
    [],
  );
  return (
    <group>
      <primitive object={e} />
      <primitive object={t} {...l} />
      <primitive object={r} />
      <Baked>
        {IC_LAYOUT.stations.map((e) => (
          <group position={[e, 0, IC_LAYOUT.stationZ - 3]} key={e}>
            <Box s={[0.12, 3, 0.12]} p={[-1.35, 1.5, 0]} c="#3B4252" />
            <Box s={[0.12, 3, 0.12]} p={[1.35, 1.5, 0]} c="#3B4252" />
            <Box s={[2.82, 0.16, 0.16]} p={[0, 3, 0]} c="#3B4252" />
          </group>
        ))}
      </Baked>
      <primitive object={i} />
    </group>
  );
}
export function NetworkPins() {
  let e = useRef([]);
  let t = useThree((e) => e.controls) as any;
  let r = useMemo(() => new Vector3(), []);
  useFrame(() => {
    let { view: n, site: i }: any = useUi.getState();
    let a = 0;
    let o = t?.camera;
    if (o && n !== "network" && i === "IC") {
      o.getWorldPosition(r);
      let e = Math.hypot(r.x - 420, r.y, r.z + 20);
      a = MathUtils.clamp((175 - e) / 60, 0, 0.92);
    }
    let s = CUT_UNIFORMS.IC;
    s.value += (a - s.value) * 0.08;
    Math.abs(a - s.value) < 0.002 && (s.value = a);
    sim.icReefers.forEach((t, n) => {
      let r = e.current[n];
      r && (r.scale.y = 1 - 0.92 * t.open);
    });
  });
  return (
    <group>
      <IcSite
        refs={{
          reefers: e.current,
          docks: [],
        }}
      />

      <DockPallets />
      <DockLevelers />
      <IcAmrs />
      <IcLines />
    </group>
  );
}
export const IN_BOX_COLORS = ["#D7A86E", "#C99A60", "#E2BC88", "#F1F3F8", "#B9CBF2"];
export function InSorterBoxes() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(0.5, 0.34, 0.42, 0.04, 1),
      getMat("#ffffff", {
        rough: 0.8,
      }),
      420,
    );
    e.castShadow = true;
    e.instanceMatrix.setUsage(DynamicDrawUsage);
    for (let t = 0; t < 420; t++) e.setColorAt(t, new Color(IN_BOX_COLORS[t % IN_BOX_COLORS.length]));
    return e;
  }, []);
  let t = useRef(null);
  let r = useMemo(() => new Object3D(), []);
  let i = useMemo(() => new Color(), []);
  useFrame(({ clock: n }: any) => {
    let a = sim.inParcels;
    let o = Math.min(a.length, 420);
    let s: any = null;
    for (let t = 0; t < o; t++) {
      let n = a[t];
      r.position.set(n.x, n.y, n.z);
      r.rotation.set(0, n.spin, 0);
      r.scale.setScalar(n.story ? 1.25 : n.size);
      r.updateMatrix();
      e.setMatrixAt(t, r.matrix);
      e.setColorAt(
        t,
        n.story ? i.set("#FF6B3D") : i.set(IN_BOX_COLORS[Math.floor(n.tint * IN_BOX_COLORS.length)]),
      );
      n.story && (s = n);
    }
    e.count = o;
    e.instanceMatrix.needsUpdate = true;
    everyNth(e);
    e.instanceColor && (e.instanceColor.needsUpdate = true);
    t.current &&
      ((t.current.visible = !!s),
      s && t.current.position.set(s.x, s.y + 1 + Math.sin(n.elapsedTime * 3) * 0.15, s.z));
  });
  return (
    <group>
      <primitive
        object={e}
        {...selectProps({
          kind: "sorter",
          id: "S2",
        })}
      />

      <group ref={t} visible={false}>
        <Marker color="#FF6B3D" scale={0.7} />
      </group>
    </group>
  );
}
export function InDockDoors() {
  let e = useRef([]);
  useFrame(() => {
    sim.inDocks.forEach((t, n) => {
      let r = e.current[n];
      r && (r.scale.z = 0.25 + 0.75 * t.open);
    });
  });
  return (
    <group>
      {IN_LAYOUT.docks.map((t, n) => {
        let r = inDockApproachPts(n)
          .slice(0, 3)
          .map((e) => [e.x, e.z]);
        return (
          <Baked key={n}>
            <BoomConveyor
              pts={r}
              y={IN_LAYOUT.conv.y}
              boomRef={(t) => {
                e.current[n] = t;
              }}
            />
          </Baked>
        );
      })}
    </group>
  );
}
export function InVanSlots() {
  let e = useRef([]);
  useFrame(({ clock: t }: any) => {
    sim.inSlots.forEach((n, r) => {
      let i = e.current[r];
      if (!i) return;
      let a = n.vehicle ? sim.vehicle(n.vehicle) : null;
      i.visible = !!a && a.site === "IN" && (a.phase === "loading" || a.phase === "closing");
      i.rotation.y = (n.side === "N" ? Math.PI : 0) + Math.sin(t.elapsedTime * 1.7 + r) * 0.5;
    });
  });
  return (
    <Baked>
      {sim.inSlots.map((t, n) => (
        <group
          userData={{
            dynamic: true,
          }}
          ref={(t) => {
            e.current[n] = t;
          }}
          position={[t.x + 1.15, 0, t.side === "N" ? IN_LAYOUT.vanNRear + 0.5 : IN_LAYOUT.vanSRear - 0.5]}
          key={t.id}
        >
          <Worker vest="#2F55E6" cap />
        </group>
      ))}
    </Baked>
  );
}
export function InAnimations() {
  return (
    <group>
      <InSorterBoxes />
      <InDockDoors />
      <InVanSlots />
    </group>
  );
}
