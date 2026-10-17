import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Color, DynamicDrawUsage, InstancedMesh, Matrix4, Quaternion, Vector3 } from "three";
import { tr } from "@/lib/i18n";
import { sim } from "@/lib/sim/world";
import { selectProps } from "@/scene/vehicles/fleet";
import { Baked } from "@/scene/vehicles/models";
import { useEnv } from "@/store/env-store";
import { useUi } from "@/store/ui-store";
import { labelTex } from "@/three/canvas-textures";
import { markLamp } from "@/three/env-shader";
import {
  Box,
  Cyl,
  RBox,
  UNIT_BOX,
  coneGeo,
  cylGeo,
  getMat,
  roundedBoxGeo,
  sphereGeo,
} from "@/three/materials";
import { DecalPlane } from "@/three/town-atlas";
import { everyNth } from "@/three/uv-helpers";
export const Mat4 = Matrix4;
export const tmpMat4 = new Mat4();
export const tmpMat4b = new Mat4();
export const tmpQuat = new Quaternion();
export const UP = new Vector3(0, 1, 0);
export const tmpVec = new Vector3();
export const tmpVec2 = new Vector3();
export const tmpColor = new Color();
export const RIGHT = new Vector3(1, 0, 0);
export function People() {
  let e = useMemo(() => sim.life.movers.filter((e) => e.kind === "person"), []);
  let t = e.length;
  let r = useMemo(() => {
    let e = (e, n, r = true, i = t) => {
      let a = new InstancedMesh(e, n, i);
      a.castShadow = r;
      a.instanceMatrix.setUsage(DynamicDrawUsage);
      a.frustumCulled = false;
      return a;
    };
    return {
      leg: e(UNIT_BOX, getMat("#ffffff"), true, t * 2),
      body: e(roundedBoxGeo(0.5, 0.62, 0.3, 0.12, 2), getMat("#ffffff")),
      head: e(sphereGeo(0.15, 12, 10), getMat("#F1C8A5")),
      hair: e(sphereGeo(0.165, 12, 8), getMat("#ffffff")),
      vest: e(
        UNIT_BOX,
        getMat("#E7F05A", {
          emissive: "#E7F05A",
          emissiveIntensity: 0.15,
        }),
        false,
      ),
      box: e(roundedBoxGeo(0.42, 0.3, 0.34, 0.03, 1), getMat("#D6A76C")),
      bag: e(UNIT_BOX, getMat("#F4F6FB")),
      stroller: e(roundedBoxGeo(0.5, 0.42, 0.75, 0.08, 1), getMat("#3B4252"), true, 8),
      hood: e(sphereGeo(0.3, 10, 6), getMat("#5D79E8"), false, 8),
      dog: e(roundedBoxGeo(0.22, 0.24, 0.55, 0.08, 1), getMat("#C99A60"), true, 8),
      dogHead: e(sphereGeo(0.13, 8, 6), getMat("#B9884F"), false, 8),
      leash: e(UNIT_BOX, getMat("#E2453C"), false, 8),
      cart: e(UNIT_BOX, getMat("#7A5CFF"), true, 8),
      umbrella: e(
        coneGeo(0.62, 0.32, 10),
        getMat("#ffffff", {
          rough: 0.5,
        }),
        false,
        t,
      ),
    };
  }, [t]);
  useMemo(() => {
    e.forEach((e, t) => {
      r.body.setColorAt(t, tmpColor.set(e.look.vest ? "#FF8A1F" : e.look.top));
      r.leg.setColorAt(t * 2, tmpColor.set(e.look.bottom));
      r.leg.setColorAt(t * 2 + 1, tmpColor.set(e.look.bottom));
      r.hair.setColorAt(t, tmpColor.set(e.look.helmet ?? e.look.hair));
    });
    let t = ["#2F55E6", "#E45B4B", "#F2B92B", "#3E9A5A", "#2D3445", "#F4F6FA", "#7A4CC2"];
    e.forEach((e, n) => r.umbrella.setColorAt(n, tmpColor.set(t[(n * 5) % t.length])));
    for (let e of [r.body, r.leg, r.hair, r.umbrella])
      e.instanceColor && (e.instanceColor.needsUpdate = true);
  }, [e, r]);
  let i = (e, t, n) => {
    tmpMat4.multiplyMatrices(tmpMat4b, n);
    e.setMatrixAt(t, tmpMat4);
  };
  let a = useMemo(() => new Mat4(), []);
  let o = useMemo(() => new Mat4(), []);
  let s = useMemo(() => {
    let t = (t) => {
      let n = t.instanceId;
      if (n === undefined) return null;
      let i = t.object === r.leg ? Math.floor(n / 2) : n;
      return e[i] ?? null;
    };
    return {
      onClick: (e) => {
        let n = t(e);
        !n ||
          e.delta > 4 ||
          (e.stopPropagation(),
          useUi.getState().select({
            kind: "mover",
            id: n.id,
          }));
      },
      onPointerOver: (e) => {
        let n = t(e);
        n &&
          (e.stopPropagation(),
          useUi.getState().hover({
            kind: "mover",
            id: n.id,
          }));
      },
      onPointerOut: () => useUi.getState().hover(null),
    };
  }, [e, r]);
  useFrame(() => {
    let t = 0;
    let n = 0;
    let s = 0;
    let c = 0;
    let l = 0;
    let u = 0;
    let d = 0;
    let f = 0;
    let p = useEnv.getState().env.weather === "rain";
    e.forEach((e, m) => {
      let h = e.look.kid ? 0.66 : 1;
      tmpQuat.setFromAxisAngle(UP, e.heading);
      tmpMat4b.compose(tmpVec2.set(e.x, 0, e.z), tmpQuat, tmpVec.set(h, h, h));
      let ee = e.moving ? Math.sin(e.walkPhase) * 0.55 : 0;
      for (let e of [-1, 1]) {
        a.makeTranslation(e * 0.11, 0.8, 0);
        a.multiply(tmpMat4.makeRotationX(e * ee));
        a.multiply(tmpMat4.makeTranslation(0, -0.4, 0));
        a.multiply(tmpMat4.makeScale(0.16, 0.8, 0.2));
        o.multiplyMatrices(tmpMat4b, a);
        r.leg.setMatrixAt(t++, o);
      }
      a.makeTranslation(0, 1.1, 0);
      i(r.body, m, a);
      a.makeTranslation(0, 1.56, 0);
      i(r.head, m, a);
      a.compose(tmpVec2.set(0, 1.64, 0), tmpQuat.identity(), tmpVec.set(1, e.look.helmet ? 0.75 : 0.6, 1));
      i(r.hair, m, a);
      e.look.vest &&
        (a.compose(tmpVec2.set(0, 1, 0), tmpQuat.identity(), tmpVec.set(0.52, 0.06, 0.32)),
        i(r.vest, c++, a));
      let g = e.look.acc;
      if (g === "stroller") {
        a.makeTranslation(0, 0.55, 0.85);
        i(r.stroller, l, a);
        a.compose(tmpVec2.set(0, 0.8, 0.7), tmpQuat.identity(), tmpVec.set(1, 0.8, 1));
        i(r.hood, l++, a);
      } else if (g === "dog") {
        let t = e.moving ? Math.abs(Math.sin(e.walkPhase * 1.6)) * 0.05 : 0;
        a.makeTranslation(0.45, 0.24 + t, 1.25);
        i(r.dog, u, a);
        a.makeTranslation(0.45, 0.4 + t, 1.58);
        i(r.dogHead, u, a);
        a.compose(
          tmpVec2.set(0.38, 0.62, 0.78),
          tmpQuat.setFromAxisAngle(RIGHT, 0.9),
          tmpVec.set(0.02, 0.9, 0.02),
        );
        i(r.leash, u++, a);
      } else
        g === "cart" &&
          (a.compose(tmpVec2.set(0, 0.45, 0.62), tmpQuat.identity(), tmpVec.set(0.4, 0.55, 0.4)),
          i(r.cart, d++, a));
      p && !e.look.vest && !e.look.kid && !g && (a.makeTranslation(0.15, 2.05, 0.05), i(r.umbrella, f++, a));
      e.carry === "box"
        ? (a.makeTranslation(0, 1.05, 0.3), i(r.box, n++, a))
        : e.carry === "bag" &&
          (a.compose(tmpVec2.set(0.32, 0.7, 0), tmpQuat.identity(), tmpVec.set(0.28, 0.36, 0.14)),
          i(r.bag, s++, a));
    });
    r.leg.count = t;
    r.vest.count = c;
    r.box.count = n;
    r.bag.count = s;
    r.stroller.count = r.hood.count = l;
    r.dog.count = r.dogHead.count = r.leash.count = u;
    r.cart.count = d;
    r.umbrella.count = f;
    for (let e of Object.values(r)) {
      e.instanceMatrix.needsUpdate = true;
      everyNth(e);
    }
  });
  return (
    <group>
      {Object.entries(r).map(([e, t]: any) => (
        <primitive key={e} object={t} {...(e === "body" || e === "head" || e === "leg" ? s : {})} />
      ))}
    </group>
  );
}
export function Moto({ m: e }: any) {
  let t = useRef(null);
  useFrame(() => {
    let n = t.current;
    n && (n.position.set(e.x, 0, e.z), (n.rotation.y = e.heading));
  });
  let r = e.id === "m-post";
  let i = r ? "#E2463C" : e.id === "m-food" ? "#FF6B3D" : "#2D3445";
  return (
    <group
      ref={t}
      {...selectProps({
        kind: "mover",
        id: e.id,
      })}
    >
      <Baked>
        {[0.62, -0.62].map((e) => (
          <mesh
            geometry={cylGeo(0.3, 0.3, 0.14, 14)}
            rotation={[0, 0, Math.PI / 2]}
            position={[0, 0.3, e]}
            material={getMat("#23262E")}
            key={e}
          />
        ))}
        <RBox s={[0.32, 0.36, 1.1]} rad={0.08} p={[0, 0.62, 0]} c={r ? "#E2463C" : "#F4F6FB"} />
        <Box s={[0.5, 0.06, 0.3]} p={[0, 1.02, 0.55]} c="#5A6274" />
        <Box s={[0.05, 0.6, 0.05]} p={[0, 0.75, 0.6]} c="#5A6274" />
        <RBox s={[0.5, 0.42, 0.46]} rad={0.05} p={[0, 0.95, -0.55]} c={i} />
        <Box s={[0.15, 0.5, 0.18]} p={[0.15, 0.62, 0.05]} c="#2D3445" />
        <Box s={[0.15, 0.5, 0.18]} p={[-0.15, 0.62, 0.05]} c="#2D3445" />
        <RBox s={[0.46, 0.58, 0.3]} rad={0.1} p={[0, 1.18, -0.05]} c={e.look.top} />
        <mesh
          geometry={sphereGeo(0.19, 12, 10)}
          position={[0, 1.6, 0]}
          material={getMat(e.look.helmet ?? "#2D3445")}
          castShadow
        />
      </Baked>
      <mesh
        geometry={UNIT_BOX}
        position={[0, 0.7, 0.7]}
        scale={[0.12, 0.08, 0.04]}
        material={markLamp(
          getMat("#FFF6D8", {
            emissive: "#FFF2C2",
            emissiveIntensity: 0.6,
          }),
        )}
      />
    </group>
  );
}
export function DeliveryRobot({ m: e }: any) {
  let t = useRef(null);
  let r = useRef(null);
  useFrame(() => {
    let n = t.current;
    n &&
      (n.position.set(e.x, 0, e.z),
      (n.rotation.y = e.heading),
      r.current && (r.current.rotation.x = !e.moving && e.i === 6 ? -1.2 : 0));
  });
  return (
    <group
      ref={t}
      {...selectProps({
        kind: "mover",
        id: e.id,
      })}
    >
      <Baked>
        <RBox s={[0.62, 0.55, 0.8]} rad={0.12} p={[0, 0.5, 0]} c="#F4F6FB" />
        <Box s={[0.64, 0.1, 0.82]} p={[0, 0.42, 0]} c="#2F55E6" />
        {[-0.3, 0, 0.3].flatMap((e) =>
          [-0.33, 0.33].map((t) => (
            <mesh
              geometry={cylGeo(0.11, 0.11, 0.08, 10)}
              rotation={[0, 0, Math.PI / 2]}
              position={[t, 0.12, e]}
              material={getMat("#23262E")}
              key={`${t}${e}`}
            />
          )),
        )}
        <Cyl rt={0.012} h={0.9} p={[-0.22, 1.1, -0.3]} c="#9AA4B8" />
        <Box s={[0.16, 0.1, 0.01]} p={[-0.14, 1.5, -0.3]} c="#FF6B3D" />
        <Box s={[0.4, 0.12, 0.02]} p={[0, 0.6, 0.41]} c="#1A1F2B" />
      </Baked>
      <group ref={r} position={[0, 0.78, -0.38]}>
        <Box s={[0.6, 0.06, 0.78]} p={[0, 0, 0.39]} c="#E3E7F0" />
      </group>
    </group>
  );
}
export function Drone({ m: e }: any) {
  let t = useRef(null);
  let r = useRef([]);
  let i = useRef(null);
  let a = useRef(null);
  useFrame((n, o) => {
    let s = t.current;
    if (!s) return;
    s.position.set(e.x, e.y, e.z);
    s.rotation.y = e.heading;
    s.rotation.x = e.moving ? 0.12 : 0;
    r.current.forEach((e) => {
      e && (e.rotation.y += o * 40);
    });
    let c = e.winch * Math.max(0, e.y - 1.2);
    let l = e.i >= 3 && e.i < 5 && !(e.i === 3 && e.pause > 3.5);
    i.current && ((i.current.position.y = -0.55 - c), (i.current.visible = !l || e.winch > 0.05));
    a.current &&
      ((a.current.visible = e.winch > 0.02),
      (a.current.scale.y = Math.max(0.01, c)),
      (a.current.position.y = -0.3 - c / 2));
  });
  return (
    <group
      ref={t}
      {...selectProps({
        kind: "mover",
        id: e.id,
      })}
    >
      <Baked>
        <RBox s={[0.7, 0.24, 0.7]} rad={0.1} p={[0, 0, 0]} c="#F4F6FB" />
        <Box s={[0.72, 0.05, 0.1]} p={[0, 0.05, 0]} c="#2F55E6" />
        {[45, 135, 225, 315].map((e) => {
          let t = (e * Math.PI) / 180;
          return (
            <Box
              s={[0.08, 0.06, 1]}
              p={[Math.sin(t) * 0.5, 0.05, Math.cos(t) * 0.5]}
              r={[0, t, 0]}
              c="#5A6274"
              key={e}
            />
          );
        })}
        <Box s={[0.05, 0.3, 0.05]} p={[0.2, -0.25, 0]} c="#5A6274" />
        <Box s={[0.05, 0.3, 0.05]} p={[-0.2, -0.25, 0]} c="#5A6274" />
      </Baked>
      {[45, 135, 225, 315].map((e, t) => {
        let n = (e * Math.PI) / 180;
        return (
          <group
            position={[Math.sin(n) * 0.95, 0.14, Math.cos(n) * 0.95]}
            ref={(e) => {
              r.current[t] = e;
            }}
            key={e}
          >
            <mesh geometry={UNIT_BOX} scale={[0.7, 0.02, 0.07]} material={getMat("#2D3445")} />
          </group>
        );
      })}
      <mesh
        geometry={sphereGeo(0.06, 6, 4)}
        position={[0, -0.1, 0.36]}
        material={markLamp(
          getMat("#35D07F", {
            emissive: "#35D07F",
            emissiveIntensity: 1.2,
          }),
        )}
      />

      <mesh ref={a} geometry={UNIT_BOX} scale={[0.02, 1, 0.02]} material={getMat("#2D3445")} />
      <group ref={i}>
        <mesh geometry={roundedBoxGeo(0.4, 0.3, 0.4, 0.03, 1)} material={getMat("#D6A76C")} castShadow />
      </group>
    </group>
  );
}
export function DroneHub() {
  return (
    <group position={[-548, 0, 205]}>
      <Baked>
        <Box s={[8, 3.2, 6]} p={[-6, 1.6, 0]} c="#F4F6FB" />
        <Box s={[8.2, 0.3, 6.2]} p={[-6, 3.3, 0]} c="#2F55E6" />
        <Box s={[6, 0.1, 6]} p={[0, 0.06, 0]} c="#2D3445" />
        <Box s={[0.5, 0.02, 3.2]} p={[-1, 0.12, 0]} c="#FFFFFF" cast={false} />
        <Box s={[0.5, 0.02, 3.2]} p={[1, 0.12, 0]} c="#FFFFFF" cast={false} />
        <Box s={[2, 0.02, 0.5]} p={[0, 0.12, 0]} c="#FFFFFF" cast={false} />
        <DecalPlane
          tex={labelTex(tr("드론 배송 거점", "Drone hub", "ฮับโดรน"), "#2F55E6", "#FFFFFF", 360, 96)}
          w={4.6}
          h={1.23}
          p={[-6, 2.4, 3.02]}
        />
      </Baked>
    </group>
  );
}
export function Movers() {
  let e = sim.life.movers;
  return (
    <group>
      <People />
      {e
        .filter((e) => e.kind === "moto")
        .map((e) => (
          <Moto m={e} key={e.id} />
        ))}
      {e
        .filter((e) => e.kind === "robot")
        .map((e) => (
          <DeliveryRobot m={e} key={e.id} />
        ))}
      {e
        .filter((e) => e.kind === "drone")
        .map((e) => (
          <Drone m={e} key={e.id} />
        ))}
      <DroneHub />
    </group>
  );
}
