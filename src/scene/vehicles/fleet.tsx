import { useFrame, useThree } from "@react-three/fiber";
import { memo, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Color, DynamicDrawUsage, InstancedMesh, Matrix4, Object3D, Quaternion, Vector3 } from "three";
import { HIGHWAY_LANES } from "@/lib/sim/traffic";
import { sim } from "@/lib/sim/world";
import { GJ_BELT, GJ_LANE, VAN_BOX_SLOTS, VAN_DIMS } from "@/lib/sites/gonjiam-layout";
import { GjHubBuilding, LampPost, Silo, SiteSign, Warehouse } from "@/scene/gonjiam/buildings";
import {
  Baked,
  BoxStack,
  BoxTruckModel,
  CarModel,
  Charger,
  ContainerBox,
  ForkliftModel,
  Marker,
  PalletDeck,
  PalletLoad,
  ParcelCage,
  ReeferModel,
  TractorModel,
  TrafficCone,
  TrailerModel,
  VanModel,
  WingBodyModel,
  Worker,
  flattenToGeometry,
  newParts,
} from "@/scene/vehicles/models";
import { useUi } from "@/store/ui-store";
import { beltTex, loadTex } from "@/three/canvas-textures";
import { UNIT_BOX, getMat, roundedBoxGeo } from "@/three/materials";
import { everyNth } from "@/three/uv-helpers";
export function TownAptBlocks() {
  return (
    <group>
      {[
        [-150, -132, 52, "101"],
        [-112, -128, 58, "102"],
        [-74, -134, 48, "103"],
        [-30, -130, 56, "104"],
        [10, -136, 50, "105"],
        [52, -128, 60, "106"],
        [92, -134, 46, "107"],
        [-128, -176, 62, "108"],
        [-82, -180, 58, "109"],
        [-36, -178, 64, "110"],
        [8, -182, 56, "111"],
        [56, -176, 62, "112"],
      ].map(([e, t, n, r]: any) => (
        <Silo p={[e, t]} h={n} label={r} key={r} />
      ))}
      <Warehouse p={[160, -20]} w={48} d={40} h={12} roof="#AFC0EA" />
      <Warehouse p={[150, 18]} w={30} d={20} h={7} roof="#C4CEE6" />
      <Warehouse p={[24, 88]} w={52} d={28} h={9} roof="#C4CEE6" />
      <Warehouse p={[260, -40]} w={56} d={40} h={11} roof="#B9C6E6" />
      <Warehouse p={[-282, -44]} w={50} d={36} h={10} roof="#C4CEE6" />
      <Warehouse p={[-300, 112]} w={44} d={30} h={9} />
      {[-30, -2, 26].map((e) => (
        <LampPost p={[e, GJ_LANE.z + 4.6]} rot={Math.PI} key={`y${e}`} />
      ))}
    </group>
  );
}
export function ContainerStacks() {
  return (
    <group>
      {[
        [24, 29.8, 0, "HANMAR", "#1F9C9A"],
        [27, 29.8, 0, "SEOHAE", "#E07A35"],
        [30, 29.8, 0, "NURI", "#2F55E6"],
        [27, 29.8, 2.6, "HANMAR", "#1F9C9A"],
        [36.5, 29.8, 0, "KORI", "#8A94A8"],
        [39.5, 29.8, 0, "NURI", "#2F55E6"],
      ].map(([e, t, n, r, i]: any, a) => (
        <group position={[e, n, t]} key={a}>
          <SiteSign name={r} color={i} />
        </group>
      ))}
      {Array.from(
        {
          length: 3,
        },
        (e, t) =>
          Array.from(
            {
              length: 10,
            },
            (e, n) => (
              <group position={[-15.5 + n * 1, 0, 28 + t * 1.6]} key={`${t}-${n}`}>
                <ParcelCage
                  fill={t === 2 && n % 3 == 0 ? 0.5 : 0}
                  color={n % 4 == 0 ? "#22377F" : "#2F55E6"}
                />
              </group>
            ),
          ),
      )}
      {[
        [0, 28.2, 7],
        [1.5, 28.2, 5],
        [3, 28.2, 8],
        [0, 30.2, 6],
        [1.5, 30.2, 9],
        [5, 30.6, 4],
        [7.5, 28.6, 6],
      ].map(([e, t, n]: any, r) => (
        <group position={[e, 0, t]} key={r}>
          <PalletDeck n={n} />
        </group>
      ))}
      {[
        [57.2, 31],
        [57.2, 29.6],
        [66.8, 30.8],
      ].map(([e, t]: any, n) => (
        <group position={[e, 0, t]} key={n}>
          <TrafficCone />
        </group>
      ))}
      {[
        [-2, "#F4F6FA", "sedan"],
        [1, "#2D3445", "suv"],
        [4, "#B8C2D6", "sedan"],
        [10, "#F4F6FA", "suv"],
        [13, "#5D79E8", "sedan"],
      ].map(([e, t, n]: any, r) => (
        <group position={[36 + e, 0, 2.2]} rotation={[0, Math.PI, 0]} key={r}>
          <CarModel color={t} kind={n} />
        </group>
      ))}
    </group>
  );
}
export const BG_CAR_KINDS = ["sedan", "suv", "donghae", "hangil", "baro"];
export const bgCarIndex = (e) => (e.kind === "truck" ? BG_CAR_KINDS.indexOf(e.color) : +(e.kind === "suv"));
export function BackgroundCars() {
  let e = useRef(null);
  let t = useRef(null);
  let r = useRef([]);
  let [i, o]: any = useState([]);
  let s = useThree((e) => e.controls) as any;
  let c = sim.traffic.cars;
  let l = useMemo(() => BG_CAR_KINDS.map((e, t) => c.filter((e) => bgCarIndex(e) === t).length), [c]);
  useLayoutEffect(() => {
    let t = e.current;
    if (!t) return;
    let n: any = [];
    t.children.forEach((e, t) => {
      for (let r of flattenToGeometry(e, true)) {
        r.removeFromParent();
        let e = r.material;
        n.push({
          k: t,
          geo: r.geometry,
          mat: e,
          tint: t < 2 && e.metalness < 0.1 && !e.transparent,
          cast: r.castShadow,
        });
      }
    });
    o(n);
    return () => {
      for (let e of n) {
        e.geo.dispose();
        e.mat.dispose();
      }
    };
  }, []);
  useLayoutEffect(() => {
    let e = new Color();
    i.forEach((t, n) => {
      let i = r.current[n];
      if (!i || !t.tint) return;
      let a = 0;
      for (let n of c) bgCarIndex(n) === t.k && i.setColorAt(a++, e.set(n.color));
      i.instanceColor && (i.instanceColor.needsUpdate = true);
    });
  }, [i, c]);
  let u = useMemo(() => new Matrix4(), []);
  let d = useMemo(() => new Quaternion(), []);
  let f = useMemo(() => new Vector3(), []);
  let p = useMemo(() => new Vector3(1, 1, 1), []);
  let m = useMemo(() => new Vector3(0, 1, 0), []);
  useFrame(() => {
    let e = (s?.distance ?? 0) < 700;
    if ((t.current && (t.current.visible = e), !e)) return;
    let n = BG_CAR_KINDS.map(() => 0);
    for (let e of c) {
      let t = bgCarIndex(e);
      let a = HIGHWAY_LANES[e.lane];
      f.set(e.x, 0, a.z + e.zOff);
      d.setFromAxisAngle(m, a.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
      u.compose(f, d, p);
      let o = n[t]++;
      i.forEach((e, n) => {
        e.k === t && r.current[n]?.setMatrixAt(o, u);
      });
    }
    for (let e of r.current) e && (e.instanceMatrix.needsUpdate = true);
  });
  return (
    <>
      <group ref={e} visible={false}>
        <group>
          <CarModel color="#FFFFFF" kind="sedan" />
        </group>
        <group>
          <CarModel color="#FFFFFF" kind="suv" />
        </group>
        <group>
          <BoxTruckModel carrier="donghae" />
        </group>
        <group>
          <BoxTruckModel carrier="hangil" />
        </group>
        <group>
          <BoxTruckModel carrier="baro" />
        </group>
      </group>
      <group ref={t}>
        {i.map((e, t) => (
          <instancedMesh
            ref={(e) => {
              r.current[t] = e;
            }}
            args={[e.geo, e.mat, Math.max(1, l[e.k])]}
            count={l[e.k]}
            castShadow={e.cast}
            receiveShadow
            frustumCulled={false}
            key={t}
          />
        ))}
      </group>
    </>
  );
}
export function selectProps(e) {
  return {
    onClick: (t) => {
      t.delta > 4 || (t.stopPropagation(), useUi.getState().select(e));
    },
    onPointerOver: (t) => {
      t.stopPropagation();
      useUi.getState().hover(e);
    },
    onPointerOut: () => useUi.getState().hover(null),
  };
}
export function palletSlotProps(e, t) {
  let n = () => {
    let n = e.cargo[t];
    return n && sim.pallets.get(n)?.state === "onTruck" ? n : null;
  };
  return {
    onClick: (e) => {
      let t = n();
      !t ||
        e.delta > 4 ||
        (e.stopPropagation(),
        useUi.getState().select({
          kind: "pallet",
          id: t,
        }));
    },
    onPointerOver: (e) => {
      let t = n();
      t &&
        (e.stopPropagation(),
        useUi.getState().hover({
          kind: "pallet",
          id: t,
        }));
    },
  };
}
export const WingBody = memo(WingBodyModel);
export const BoxTruck = memo(BoxTruckModel);
export const Van = memo(VanModel);
export const Reefer = memo(ReeferModel);
export const Trailer = memo(TrailerModel);
export const Tractor = memo(TractorModel);
export function Vehicle({ v: e }: any) {
  let t = useRef(null);
  let r = useMemo(newParts, []);
  let i = useRef([]);
  let o = useRef(null);
  let s = useRef(null);
  let c = useRef(null);
  let l = useRef(null);
  let u = useRef(null);
  let d = useRef(null);
  let f = useUi(() => e.container);
  let p = useUi(() => e.trip);
  let m = useMemo(() => e.cargo.map((e) => (e ? (sim.pallets.get(e)?.look ?? "boxes") : "boxes")), [p, e]);
  let h = useMemo(
    () =>
      selectProps({
        kind: "vehicle",
        id: e.id,
      }),
    [e.id],
  );
  let ee = useThree((e) => e.controls) as any;
  useFrame(() => {
    let n = t.current;
    if (!n) return;
    let a = (ee?.distance ?? 0) > 700 && useUi.getState().selected?.id !== e.id;
    if (((n.visible = e.visible && !a), s.current && (s.current.visible = n.visible), n.visible)) {
      n.position.set(e.x, 0, e.z);
      n.rotation.y = e.heading;
      for (let t of r.wheels) t.rotation.x = e.wheel;
      if (
        (r.wingR && (r.wingR.rotation.z = 1.25 * e.wing),
        r.wingL && (r.wingL.rotation.z = -1.25 * e.wing),
        r.doorL && (r.doorL.rotation.y = 1.9 * e.door),
        r.doorR && (r.doorR.rotation.y = -1.9 * e.door),
        r.roll && (r.roll.scale.y = 1 - 0.9 * e.door),
        i.current.forEach((t, n) => {
          t && (t.visible = !!e.cargo[n]);
        }),
        s.current &&
          (s.current.position.set(e.trailer.x, 0, e.trailer.z), (s.current.rotation.y = e.trailer.heading)),
        c.current && (c.current.visible = !!e.container),
        l.current)
      ) {
        let t = e.walk;
        if (((l.current.visible = t.on), t.on)) {
          let e = t.from.x + (t.to.x - t.from.x) * t.t;
          let n = t.from.z + (t.to.z - t.from.z) * t.t;
          l.current.position.set(e, 0, n);
          let r = t.stage === "back" ? -1 : 1;
          l.current.rotation.y = Math.atan2((t.to.x - t.from.x) * r, (t.to.z - t.from.z) * r);
        }
        let n = t.on && t.stage === "door";
        for (let [e, r] of [
          [u, "handover"],
          [d, "guard"],
        ]) {
          let i = (e as any).current;
          if (!i || ((i.visible = n && t.mode === r), !i.visible)) continue;
          let a = t.to.x - t.from.x;
          let o = t.to.z - t.from.z;
          let s = Math.hypot(a, o) || 1;
          i.position.set(t.to.x + (a / s) * 0.95, 0, t.to.z + (o / s) * 0.95);
          i.rotation.y = Math.atan2(-a, -o);
        }
      }
      if (o.current) {
        let t = e.cargoTotal ? e.cargoDone / e.cargoTotal : 0;
        o.current.visible = e.door > 0.05 && t > 0.02;
        o.current.scale.y = Math.max(0.05, t) * 1.6;
        o.current.position.y = 0.95 + o.current.scale.y / 2;
      }
    }
  });
  return (
    <>
      <group ref={t} {...h}>
        {e.kind === "reefer" && (
          <Baked>
            <Reefer parts={r} />
          </Baked>
        )}
        {e.kind === "trailer" && (
          <Baked>
            <Trailer carrier={e.carrier} parts={r} />
          </Baked>
        )}
        {e.kind === "wing" && (
          <>
            <Baked>
              <WingBody carrier={e.carrier} parts={r} />
            </Baked>
            {VAN_BOX_SLOTS.map((t, n) => (
              <group
                key={`${p}-${n}`}
                position={[t.lx, VAN_DIMS.bedY, t.lz]}
                ref={(e) => {
                  i.current[n] = e;
                }}
                {...palletSlotProps(e, n)}
              >
                <PalletLoad look={m[n]} height={1.05} />
              </group>
            ))}
          </>
        )}
        {e.kind === "box" && (
          <>
            <Baked>
              <BoxTruck carrier={e.carrier} parts={r} />
            </Baked>
            <Baked>
              {[-4.7, -3.8].flatMap((e) =>
                [-0.6, 0.3].map((t) => (
                  <group position={[t, 1.3, e]} key={`${t}${e}`}>
                    <ParcelCage fill={0.7} />
                  </group>
                )),
              )}
            </Baked>
          </>
        )}
        {e.kind === "van" && (
          <>
            <Baked>
              <Van carrier={e.carrier} parts={r} />
            </Baked>
            <mesh ref={o} geometry={UNIT_BOX} position={[0, 1.4, -1.6]} scale={[1.7, 1, 1.4]}>
              <meshStandardMaterial map={loadTex("parcel")} roughness={0.8} />
            </mesh>
          </>
        )}
      </group>
      {e.kind === "trailer" && (
        <group ref={s} {...h}>
          <Baked>
            <Tractor />
          </Baked>
          <group ref={c} position={[0, 1.28, 0]}>
            <Baked key={f ?? "none"}>
              <ContainerBox color={f ?? "#2F55E6"} name={f ? "NURI" : ""} />
            </Baked>
          </group>
        </group>
      )}
      {e.kind === "van" && e.home === "IN" && (
        <group ref={l} visible={false}>
          <Baked>
            <Worker vest="#2F55E6" cap />
            <group position={[0, 0, 0.75]}>
              <BoxStack boxes={3} />
            </group>
          </Baked>
        </group>
      )}
      {e.kind === "van" && e.home === "IN" && (
        <>
          <group ref={u} visible={false}>
            <Baked>
              <Worker vest="#E88A3A" helmet="#2B211B" cap />
            </Baked>
          </group>
          <group ref={d} visible={false}>
            <Baked>
              <Worker vest="#3B4A6B" helmet="#2D3445" cap />
            </Baked>
          </group>
        </>
      )}
    </>
  );
}
export function Vehicles() {
  return (
    <group>
      {sim.vehicles.map((e) => (
        <Vehicle v={e} key={e.id} />
      ))}
    </group>
  );
}
export function Forklift({ f: e }: any) {
  let t = useRef(null);
  let r = useRef(null);
  let i = useRef(null);
  let a = useRef(null);
  let o = useUi(() => e.carrying);
  let s = o ? (sim.pallets.get(o)?.look ?? "boxes") : "boxes";
  let c = useMemo(
    () =>
      selectProps({
        kind: "forklift",
        id: e.id,
      }),
    [e.id],
  );
  useFrame(({ clock: n }: any) => {
    let o = t.current;
    o &&
      (o.position.set(e.x, 0, e.z),
      (o.rotation.y = e.heading),
      r.current && (r.current.position.y = e.fork),
      i.current && (i.current.visible = !!e.carrying),
      a.current && (a.current.visible = !e.moving || Math.sin(n.elapsedTime * 10) > -0.2));
  });
  return (
    <group ref={t} {...c}>
      <Baked>
        <ForkliftModel
          carriageRef={(e) => {
            r.current = e;
          }}
          beaconRef={(e) => {
            a.current = e;
          }}
        >
          <group
            ref={i}
            position={[0, 0.03, 1.55]}
            userData={{
              skip: true,
            }}
          >
            <PalletLoad look={s} height={1} />
          </group>
        </ForkliftModel>
      </Baked>
    </group>
  );
}
export function Forklifts() {
  return (
    <group>
      {sim.forklifts.map((e) => (
        <Forklift f={e} key={e.id} />
      ))}
    </group>
  );
}
export function Chargers() {
  useUi((e) => e.tick);
  return (
    <group>
      {sim.chargers.map((e) => (
        <group key={e.id} position={[e.x, 0, e.z]} {...selectProps({ kind: "charger", id: e.id })}>
          <Baked>
            <Charger active={!!e.forklift && sim.forklift(e.forklift)?.status === "charging"} />
          </Baked>
        </group>
      ))}
    </group>
  );
}
export function StagedPallets() {
  let e = useMemo(() => [...sim.pallets.values()].filter((e) => e.state === "staged"), []);
  let t = useRef([]);
  useFrame(({ clock: e }: any) => {
    t.current.forEach((t, n) => {
      t && (t.position.y = 1.55 + Math.sin(e.elapsedTime * 2 + n) * 0.12);
    });
  });
  return (
    <Baked>
      {e.map((e, n) => (
        <group
          key={e.id}
          position={[e.x, 0, e.z]}
          rotation={[0, e.heading, 0]}
          {...selectProps({ kind: "pallet", id: e.id })}
        >
          <PalletLoad look={e.look} height={n % 3 == 0 ? 1.25 : 1.05} />
          {e.pinned && (
            <group
              ref={(e) => {
                t.current[n] = e;
              }}
              position={[0, 1.55, 0]}
              userData={{
                dynamic: true,
              }}
            >
              <Marker scale={0.85} />
            </group>
          )}
        </group>
      ))}
    </Baked>
  );
}
export function DockDoors() {
  let e = useRef([]);
  useFrame(({ clock: t }: any) => {
    sim.slots.forEach((n, r) => {
      let i = e.current[r];
      if (!i) return;
      let a = n.vehicle ? sim.vehicle(n.vehicle) : null;
      i.visible = !!a && (a.phase === "loading" || a.phase === "closing");
      i.rotation.y = (n.side === "N" ? Math.PI : 0) + Math.sin(t.elapsedTime * 1.6 + r) * 0.5;
    });
  });
  return (
    <Baked>
      {sim.slots.map((t, n) => (
        <group
          userData={{
            dynamic: true,
          }}
          ref={(t) => {
            e.current[n] = t;
          }}
          position={[t.x + 1.05, 0, t.side === "N" ? -31.5 : -28.5]}
          key={t.id}
        >
          <Worker vest={n % 3 == 0 ? "#2F55E6" : "#FF8A1F"} />
        </group>
      ))}
    </Baked>
  );
}
export const BOX_COLORS = ["#D7A86E", "#C99A60", "#E2BC88", "#F1F3F8", "#B9CBF2"];
export function SorterBoxes() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(0.5, 0.34, 0.42, 0.04, 1),
      getMat("#ffffff", {
        rough: 0.8,
      }),
      320,
    );
    e.castShadow = true;
    e.instanceMatrix.setUsage(DynamicDrawUsage);
    for (let t = 0; t < 320; t++) e.setColorAt(t, new Color(BOX_COLORS[t % BOX_COLORS.length]));
    return e;
  }, []);
  let t = useMemo(() => new Object3D(), []);
  let r = useMemo(() => new Color(), []);
  useFrame(() => {
    let n = sim.parcels;
    let i = Math.min(n.length, 320);
    for (let a = 0; a < i; a++) {
      let i = n[a];
      t.position.set(i.x, i.y, i.z);
      t.rotation.set(0, i.spin, 0);
      t.scale.setScalar(i.size);
      t.updateMatrix();
      e.setMatrixAt(a, t.matrix);
      e.setColorAt(a, r.set(BOX_COLORS[Math.floor(i.tint * BOX_COLORS.length)]));
    }
    e.count = i;
    e.instanceMatrix.needsUpdate = true;
    everyNth(e);
    e.instanceColor && (e.instanceColor.needsUpdate = true);
  });
  return (
    <primitive
      object={e}
      {...selectProps({
        kind: "sorter",
        id: "S1",
      })}
    />
  );
}
export function DoorsAndDocks() {
  let e = useMemo(
    () => ({
      inDoors: [],
      docks: [],
    }),
    [],
  );
  let t = useMemo(() => beltTex(), []);
  useFrame(() => {
    sim.doors.forEach((t, n) => {
      let r = e.inDoors[n];
      r && (r.scale.y = 1 - 0.92 * t.open);
    });
    sim.docks.forEach((t, n) => {
      let r = e.docks[n];
      r && (r.scale.y = 1 - 0.92 * t.open);
    });
    let n = (GJ_BELT.x1 - GJ_BELT.x0) / 40;
    t.offset.x = -((sim.belt / n) % 1);
  });
  return (
    <group>
      <Baked
        {...selectProps({
          kind: "site",
          id: "GJ",
        })}
      >
        <GjHubBuilding refs={e} />
      </Baked>
    </group>
  );
}
