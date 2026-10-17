import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  DynamicDrawUsage,
  ExtrudeGeometry,
  InstancedMesh,
  LatheGeometry,
  MeshStandardMaterial,
  Object3D,
  Shape,
  ShapeGeometry,
  Vector2,
} from "three";
import { tr } from "@/lib/i18n";
import { sim } from "@/lib/sim/world";
import { AP_LAYOUT, AP_TUG_SPEED, AP_ULD_OFFSET } from "@/lib/sites/airport-layout";
import { selectProps } from "@/scene/vehicles/fleet";
import { Baked, Worker } from "@/scene/vehicles/models";
import { FONT_STACK, canvasTex, loadTex } from "@/three/canvas-textures";
import { markLamp } from "@/three/env-shader";
import { Box, RBox, UNIT_BOX, cylGeo, getMat, roundedBoxGeo, sphereGeo } from "@/three/materials";
import { everyNth } from "@/three/uv-helpers";
export const FUSELAGE_R = 3.05;
export const FUSELAGE_LEN = 56;
export const fontStr5 = (e, t) => `${e} ${t}px ${FONT_STACK}`;
export function fuselageProfile() {
  let e: any = [];
  for (let t = 0; t <= 48; t++) {
    let n = t / 48;
    let r: any;
    r =
      n < 0.24
        ? FUSELAGE_R * (0.22 + 0.78 * (n / 0.24) ** 0.75)
        : n < 0.86
          ? FUSELAGE_R
          : FUSELAGE_R * Math.sqrt(Math.max(0, 1 - ((n - 0.86) / 0.14) ** 2));
    e.push(new Vector2(Math.max(0.001, r), -FUSELAGE_LEN / 2 + n * FUSELAGE_LEN));
  }
  let t = new LatheGeometry(e, 40);
  t.rotateX(Math.PI / 2);
  let n = t.attributes.position;
  for (let e = 0; e < n.count; e++) {
    let t = n.getZ(e);
    if (t < -FUSELAGE_LEN / 2 + FUSELAGE_LEN * 0.24) {
      let r = 1 - (t + FUSELAGE_LEN / 2) / (FUSELAGE_LEN * 0.24);
      n.setY(e, n.getY(e) + r * r * 1.6);
    }
  }
  t.computeVertexNormals();
  return t;
}
export function fuselageTex(e) {
  return canvasTex(`fus-${e}`, 1024, 2048, (t, n, r) => {
    let i = e === "nuri";
    t.fillStyle = i ? "#D5DAE1" : "#C9CDD4";
    t.fillRect(0, 0, n, r);
    let a = n * (i ? 0.31 : 0.27);
    let o = n * (i ? 0.69 : 0.73);
    t.fillStyle = i ? "#83C6EA" : "#F6F7F9";
    t.fillRect(a, 0, o - a, r);
    t.fillStyle = i ? "#2B6FAE" : "#8C939E";
    t.fillRect(a - 6, 0, 6, r);
    t.fillRect(o, 0, 6, r);
    i || ((t.fillStyle = "#7B828D"), t.fillRect(0, 0, n * 0.12, r), t.fillRect(n * 0.88, 0, n * 0.12, r));
    t.fillStyle = "#1C2433";
    for (let e of [-1, 1]) {
      t.save();
      t.translate(n * 0.5 + e * n * 0.06, r * 0.03);
      t.rotate(e * 0.25);
      t.fillRect(-n * 0.035, -r * 0.004, n * 0.07, r * 0.012);
      t.restore();
    }
    let s = i ? "NURI AIR CARGO" : "HANBIT CARGO";
    let c = tr(i ? "누리항공" : "한빛카고", "", "");
    let l = i ? "#0B3F75" : "#3A3F4A";
    let u = (e, i) => {
      t.save();
      t.translate(n * e, r * 0.5);
      t.rotate(i);
      t.fillStyle = l;
      t.textAlign = "center";
      t.textBaseline = "middle";
      t.font = fontStr5(900, 92);
      t.fillText(s, -r * 0.05, 0);
      t.font = fontStr5(800, 80);
      t.fillText(c, r * 0.3, 0);
      t.restore();
    };
    u(0.4, Math.PI / 2);
    u(0.6, -Math.PI / 2);
    t.save();
    t.translate(n * 0.36, r * 0.86);
    t.rotate(Math.PI / 2);
    t.fillStyle = l;
    t.font = fontStr5(700, 40);
    t.fillText(i ? "HL7601" : "HL8227", 0, 0);
    t.restore();
  });
}
export function finTex(e) {
  return canvasTex(`fin-${e}`, 512, 512, (t, n, r) => {
    if (e === "nuri") {
      t.fillStyle = "#FFFFFF";
      t.fillRect(0, 0, n, r);
      let e = n * 0.55;
      let i = r * 0.42;
      t.fillStyle = "#2B6FAE";
      t.beginPath();
      t.arc(e, i, 120, 0, Math.PI * 2);
      t.fill();
      t.fillStyle = "#E2463C";
      t.beginPath();
      t.moveTo(e - 120, i + 8);
      t.bezierCurveTo(e - 60, i - 80, e + 40, i + 60, e + 120, i - 8);
      t.lineTo(e + 120, i - 40);
      t.bezierCurveTo(e + 40, i + 20, e - 60, i - 120, e - 120, i - 24);
      t.fill();
      t.fillStyle = "#FFFFFF";
      t.beginPath();
      t.arc(e, i, 34, 0, Math.PI * 2);
      t.fill();
    } else {
      t.fillStyle = "#F6F7F9";
      t.fillRect(0, 0, n, r);
      t.save();
      t.translate(0, r);
      t.rotate(-0.42);
      ["#E2463C", "#F2B92B", "#2E9E5B", "#2F6FDB", "#F6F7F9", "#E86AA6", "#7A4CC2"].forEach((e, i) => {
        t.fillStyle = e;
        t.fillRect(-200, -r * 0.55 - i * 46, n * 2, 46);
      });
      t.restore();
    }
  });
}
export function wingShape(e, t, n, r, i) {
  let a = new Shape();
  let o = Math.tan(r) * e;
  a.moveTo(0, t / 2);
  a.lineTo(e, t / 2 - o);
  a.lineTo(e, t / 2 - o - n);
  a.lineTo(0, -t / 2);
  a.closePath();
  let s = new ExtrudeGeometry(a, {
    depth: i,
    bevelEnabled: true,
    bevelThickness: i * 0.25,
    bevelSize: i * 0.25,
    bevelSegments: 1,
  });
  s.translate(0, 0, -i / 2);
  s.rotateX(Math.PI / 2);
  return s;
}
export function tailShape(e, t, n, r) {
  let i = new Shape();
  let a = Math.tan(r) * e;
  i.moveTo(t / 2, 0);
  i.lineTo(t / 2 - a, e);
  i.lineTo(t / 2 - a - n, e);
  i.lineTo(-t / 2, 0);
  i.closePath();
  let o = new ShapeGeometry(i);
  o.computeBoundingBox();
  let s = o.boundingBox;
  let c = o.attributes.uv;
  let l = o.attributes.position;
  for (let e = 0; e < c.count; e++)
    c.setXY(e, (l.getX(e) - s.min.x) / (s.max.x - s.min.x), (l.getY(e) - s.min.y) / (s.max.y - s.min.y));
  o.rotateY(-Math.PI / 2);
  return o;
}
export function Engine({ p: e, big: t }: any) {
  let n = t ? 1.75 : 1.25;
  let r = t ? 7 : 5.2;
  return (
    <group position={e}>
      <mesh
        geometry={cylGeo(n, n * 0.82, r, 24)}
        rotation={[Math.PI / 2, 0, 0]}
        material={getMat("#E9ECF1", {
          rough: 0.4,
          metal: 0.2,
        })}
        castShadow
      />
      <mesh
        geometry={cylGeo(n * 0.86, n * 0.86, 0.1, 24)}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, r / 2 + 0.02]}
        material={getMat("#262B35")}
      />
      <mesh
        geometry={cylGeo(n * 0.3, 0.05, 1.2, 12)}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, r / 2 + 0.5]}
        material={getMat("#3A4050", {
          metal: 0.4,
        })}
      />
      <mesh
        geometry={cylGeo(n * 0.55, n * 0.35, 1.6, 16)}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0, 0, -r / 2 - 0.6]}
        material={getMat("#9DA4B0", {
          metal: 0.5,
          rough: 0.4,
        })}
      />
      <mesh
        geometry={UNIT_BOX}
        position={[0, n + 0.5, 0.6]}
        scale={[0.35, 1.2, r * 0.7]}
        material={getMat("#D3D8E0")}
      />
    </group>
  );
}
export function LandingGear({ p: e, bogie: t }: any) {
  let n = getMat("#23262E");
  return (
    <group position={e}>
      <mesh
        geometry={UNIT_BOX}
        position={[0, -1.4, 0]}
        scale={[0.22, 2.8, 0.22]}
        material={getMat("#B8BEC8", {
          metal: 0.4,
        })}
      />
      {(t ? [-0.9, 0.9] : [0]).flatMap((e) =>
        [-0.45, 0.45].map((t) => (
          <mesh
            geometry={cylGeo(0.62, 0.62, 0.38, 16)}
            rotation={[0, 0, Math.PI / 2]}
            position={[t, -2.75, e]}
            material={n}
            castShadow
            key={`${e}${t}`}
          />
        )),
      )}
    </group>
  );
}
export function Aircraft({ airline: e, refs: t }: any) {
  let n = e === "nuri";
  let r = useMemo(() => {
    let t = new MeshStandardMaterial({
      map: fuselageTex(e),
      roughness: 0.42,
      metalness: 0.15,
    });
    let r = new MeshStandardMaterial({
      map: finTex(e),
      roughness: 0.45,
      side: 2,
    });
    let i = new MeshStandardMaterial({
      color: "#D6DBE3",
      roughness: 0.5,
      metalness: 0.2,
    });
    let a = new MeshStandardMaterial({
      color: n ? "#83C6EA" : "#F6F7F9",
      roughness: 0.42,
    });
    for (let e of [t, r, i, a]) e.userData.snow = 0.4;
    return {
      body: t,
      fin: r,
      wing: i,
      hump: a,
    };
  }, [e, n]);
  let i = useMemo(
    () => ({
      fus: fuselageProfile(),
      wing: wingShape(27, 13, 3.4, 0.6, 0.7),
      stab: wingShape(10.5, 6.5, 2.4, 0.66, 0.35),
      fin: tailShape(11.5, 10, 3.6, 0.72),
    }),
    [],
  );
  let a = n
    ? [
        [8.6, -1.6, 2.6],
        [17.2, -1, -3.4],
      ]
    : [[9.6, -1.9, 1.6]];
  return (
    <group>
      <mesh geometry={i.fus} material={r.body} castShadow receiveShadow />
      {n && (
        <mesh
          geometry={sphereGeo(1, 24, 14)}
          position={[0, FUSELAGE_R * 0.55, FUSELAGE_LEN * 0.27]}
          scale={[FUSELAGE_R * 0.72, FUSELAGE_R * 0.78, FUSELAGE_LEN * 0.2]}
          material={r.hump}
          castShadow
        />
      )}
      {[1, -1].map((e) => (
        <group scale={[e, 1, 1]} key={e}>
          <mesh
            geometry={i.wing}
            position={[FUSELAGE_R * 0.6, -1.6775, 4]}
            rotation={[0, 0, 0.07]}
            material={r.wing}
            castShadow
          />
          <mesh
            geometry={i.stab}
            position={[0.6, 0.9, -FUSELAGE_LEN / 2 + 6]}
            rotation={[0, 0, 0.1]}
            material={r.wing}
            castShadow
          />
          {a.map((e, t) => (
            <Engine p={e} big={!n} key={t} />
          ))}
          <mesh
            geometry={sphereGeo(0.22, 8, 6)}
            position={[28.83, -1.6775 + 1.9, 4 - Math.tan(0.6) * 27 + 13 / 2 - 2]}
            material={markLamp(
              getMat(e > 0 ? "#FF3B30" : "#2BD96B", {
                emissive: e > 0 ? "#FF3B30" : "#2BD96B",
                emissiveIntensity: 1.2,
              }),
            )}
          />
        </group>
      ))}
      <group position={[0, FUSELAGE_R * 0.7, -FUSELAGE_LEN / 2 + 7]}>
        <mesh geometry={i.fin} position={[0.2, 0, 0]} material={r.fin} castShadow />
        <mesh geometry={i.fin} position={[-0.2, 0, 0]} material={r.fin} />
        <mesh
          geometry={sphereGeo(0.2, 8, 6)}
          position={[0, 11.3, -5.6]}
          material={markLamp(
            getMat("#FFFFFF", {
              emissive: "#FFFFFF",
              emissiveIntensity: 1,
            }),
          )}
        />
      </group>
      <mesh
        ref={t?.beacon}
        geometry={sphereGeo(0.28, 10, 8)}
        position={[0, 3.1999999999999997, 2]}
        material={markLamp(
          getMat("#FF2D2D", {
            emissive: "#FF2D2D",
            emissiveIntensity: 1.5,
          }),
        )}
        userData={{
          noMerge: true,
        }}
      />
      <group ref={t?.gear}>
        <LandingGear p={[0, -3.05 + 0.2, FUSELAGE_LEN / 2 - 8]} />
        {(n
          ? [
              [2.6, -1],
              [-2.6, -1],
              [4.4, 2.2],
              [-4.4, 2.2],
            ]
          : [
              [3.4, -0.5],
              [-3.4, -0.5],
            ]
        ).map(([e, t]: any, n) => (
          <LandingGear p={[e, -2.8, t]} bogie key={n} />
        ))}
      </group>
      <group position={[AP_ULD_OFFSET.x - 0.05, 0.8, AP_ULD_OFFSET.z]} ref={t?.door}>
        <mesh
          geometry={UNIT_BOX}
          position={[0.12, -1.5, 0]}
          scale={[0.14, 3, 3.6]}
          material={r.wing}
          userData={{
            noMerge: true,
          }}
        />
      </group>
      <mesh
        geometry={UNIT_BOX}
        position={[AP_ULD_OFFSET.x - 0.2, -0.7, AP_ULD_OFFSET.z]}
        scale={[0.1, 3, 3.4]}
        material={getMat("#1E232D")}
      />
    </group>
  );
}
export function AircraftRig({ i: e }: any) {
  let t = sim.airport.aircraft[e];
  let r = useRef(null);
  let i = useRef(null);
  let a = useRef(null);
  let o = useRef(null);
  let s = useMemo(
    () =>
      selectProps({
        kind: "aircraft",
        id: t.id,
      }),
    [t.id],
  );
  useFrame(({ clock: n }: any) => {
    let s = r.current;
    s &&
      ((s.visible = t.phase !== "away"),
      s.visible &&
        (s.position.set(t.x, t.y + AP_TUG_SPEED, t.z),
        s.rotation.set(-t.pitch, t.heading, 0, "YXZ"),
        i.current && ((i.current.scale.y = Math.max(0.05, t.gear)), (i.current.visible = t.gear > 0.05)),
        a.current && (a.current.rotation.z = t.door * 1.45),
        o.current && (o.current.visible = Math.sin(n.elapsedTime * 6 + e) > 0.3)));
  });
  return (
    <group ref={r} {...s}>
      <Aircraft
        airline={t.airline}
        refs={{
          gear: i,
          door: a,
          beacon: o,
        }}
      />
    </group>
  );
}
export const ULD_COUNT = 48;
export function Ulds() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(1.56, 1.6, 1.5, 0.06, 1),
      getMat("#C9CED8", {
        rough: 0.45,
        metal: 0.4,
      }),
      ULD_COUNT,
    );
    let t = new MeshStandardMaterial({
      map: loadTex("mixed"),
      roughness: 0.8,
    });
    let n = new InstancedMesh(UNIT_BOX, [t, t, getMat("#D9AE76"), getMat("#9AA4B8"), t, t], ULD_COUNT);
    let r = new InstancedMesh(
      roundedBoxGeo(1.56, 1.6, 1.5, 0.06, 1),
      getMat("#F4F6FB", {
        rough: 0.4,
      }),
      ULD_COUNT,
    );
    for (let t of [e, n, r]) {
      t.castShadow = true;
      t.instanceMatrix.setUsage(DynamicDrawUsage);
    }
    return {
      ake: e,
      pmc: n,
      rkn: r,
    };
  }, []);
  let t = useMemo(() => new Object3D(), []);
  useFrame(() => {
    let n = {
      AKE: 0,
      PMC: 0,
      RKN: 0,
    };
    for (let r of sim.airport.ulds) {
      if (!r.vis) continue;
      let i = r.kind === "AKE" ? e.ake : r.kind === "PMC" ? e.pmc : e.rkn;
      let a = n[r.kind];
      a >= ULD_COUNT ||
        (t.position.set(r.x, r.kind === "PMC" ? r.y - 0.05 : r.y, r.z),
        t.rotation.set(0, r.heading, 0),
        r.kind === "PMC" ? t.scale.set(2.4, 1.5, 3) : t.scale.set(1, 1, 1),
        t.updateMatrix(),
        i.setMatrixAt(a, t.matrix),
        n[r.kind]++);
    }
    e.ake.count = n.AKE;
    e.pmc.count = n.PMC;
    e.rkn.count = n.RKN;
    for (let t of [e.ake, e.pmc, e.rkn]) {
      t.instanceMatrix.needsUpdate = true;
      everyNth(t);
    }
  });
  return (
    <group>
      <primitive object={e.ake} />
      <primitive object={e.pmc} />
      <primitive object={e.rkn} />
    </group>
  );
}
export function UldLoader({ k: e }: any) {
  let t = useRef(null);
  let r = useRef(null);
  let i = sim.airport.loaderPos(e);
  useFrame(() => {
    let n = sim.airport.stands[e];
    let i = sim.airport.aircraft[n.ac];
    let a = !!i && i.phase === "parked";
    t.current && ((t.current.visible = a), (t.current.position.y = n.lift));
    r.current && ((r.current.visible = a), (r.current.scale.y = Math.max(0.1, n.lift - 0.6)));
  });
  return (
    <group position={[i.x, 0, i.z]}>
      <Baked>
        <Box s={[3.4, 0.9, 6.2]} p={[0.4, 0.75, 0]} c="#F2B92B" />
        <Box s={[1.8, 1.6, 1.6]} p={[0.4, 1.5, 3.6]} c="#F2B92B" />
        <Box s={[1.6, 0.8, 0.05]} p={[0.4, 1.9, 4.42]} c="#2B3654" cast={false} />
        {[-2.4, 2.4].flatMap((e) =>
          [-1.2, 2].map((t) => (
            <mesh
              geometry={cylGeo(0.45, 0.45, 0.35, 12)}
              rotation={[0, 0, Math.PI / 2]}
              position={[t, 0.45, e]}
              material={getMat("#23262E")}
              key={`${t}${e}`}
            />
          )),
        )}
      </Baked>
      <group ref={r} position={[0.4, 0.6, 0]}>
        <mesh
          geometry={UNIT_BOX}
          position={[0, 0.5, 1.2]}
          rotation={[0.5, 0, 0]}
          scale={[0.2, 1, 0.2]}
          material={getMat("#7A808C", {
            metal: 0.4,
          })}
        />
        <mesh
          geometry={UNIT_BOX}
          position={[0, 0.5, -1.2]}
          rotation={[-0.5, 0, 0]}
          scale={[0.2, 1, 0.2]}
          material={getMat("#7A808C", {
            metal: 0.4,
          })}
        />
      </group>
      <group ref={t}>
        <Box s={[3.2, 0.3, 3.4]} p={[0, 0, 0]} c="#E3E7F0" />
        <Box
          s={[6.4 - 1.6 - AP_ULD_OFFSET.x + 0.2, 0.15, 2.8]}
          p={[-(1.6 + (6.4 - 1.6 - AP_ULD_OFFSET.x) / 2), 0.05, 0]}
          c="#C3CAD8"
        />
        <Box s={[3.2, 0.5, 0.06]} p={[0, 0.4, 1.7]} c="#F2B92B" />
        <Box s={[3.2, 0.5, 0.06]} p={[0, 0.4, -1.7]} c="#F2B92B" />
      </group>
    </group>
  );
}
export function DollyTrain({ k: e }: any) {
  let t = useRef(null);
  let r = useRef([]);
  useFrame(() => {
    let n = sim.airport;
    let i = t.current;
    if (i) {
      let t = n.trainPose(e, n.stands[e].tugD);
      i.position.set(t.x, 0, t.z);
      i.rotation.y = t.heading;
    }
    r.current.forEach((t, r) => {
      if (!t) return;
      let i = n.dollyPose(e, r);
      t.position.set(i.x, 0, i.z);
      t.rotation.y = i.heading;
    });
  });
  return (
    <group>
      <group ref={t}>
        <Baked>
          <RBox s={[1.7, 1.1, 2.6]} rad={0.15} p={[0, 0.85, 0]} c="#2F55E6" />
          <Box s={[1.5, 1, 1.1]} p={[0, 1.8, -0.5]} c="#E3E7F0" />
          <Box s={[1.42, 0.6, 0.05]} p={[0, 1.95, 0.06]} c="#2B3654" cast={false} />
          {[-0.95, 0.95].flatMap((e) =>
            [-0.8, 0.8].map((t) => (
              <mesh
                geometry={cylGeo(0.36, 0.36, 0.3, 12)}
                rotation={[0, 0, Math.PI / 2]}
                position={[t, 0.36, e]}
                material={getMat("#23262E")}
                key={`${t}${e}`}
              />
            )),
          )}
        </Baked>
        <mesh
          geometry={UNIT_BOX}
          position={[0, 2.38, -0.5]}
          scale={[0.3, 0.12, 0.2]}
          material={markLamp(
            getMat("#FFB020", {
              emissive: "#FFB020",
              emissiveIntensity: 0.8,
            }),
          )}
        />
      </group>
      {[0, 1, 2].map((e) => (
        <group
          ref={(t) => {
            r.current[e] = t;
          }}
          key={e}
        >
          <Baked>
            <Box s={[2, 0.12, 2.9]} p={[0, 0.48, 0]} c="#6B7383" />
            <Box s={[0.1, 0.1, 1.2]} p={[0, 0.35, 2]} c="#4A505C" />
            {[-1, 1].flatMap((e) =>
              [-0.8, 0.8].map((t) => (
                <mesh
                  geometry={cylGeo(0.22, 0.22, 0.2, 10)}
                  rotation={[0, 0, Math.PI / 2]}
                  position={[t, 0.22, e]}
                  material={getMat("#23262E")}
                  key={`${t}${e}`}
                />
              )),
            )}
          </Baked>
        </group>
      ))}
    </group>
  );
}
export function Pushback({ k: e }: any) {
  let t = useRef(null);
  let r = useRef(null);
  let i = useRef(null);
  let a = AP_LAYOUT.stands[e];
  useFrame(({ clock: n }: any) => {
    let a = sim.airport.stands[e].marshal;
    t.current && (t.current.visible = a);
    let o = Math.sin(n.elapsedTime * 3) * 0.6;
    r.current && (r.current.rotation.z = 2.4 + o);
    i.current && (i.current.rotation.z = -2.4 - o);
  });
  let o = markLamp(
    getMat("#FF7A1F", {
      emissive: "#FF7A1F",
      emissiveIntensity: 1,
    }),
  );
  return (
    <group ref={t} position={[a.x, 0, a.z + 34]} rotation={[0, Math.PI, 0]}>
      <Worker vest="#FF8A1F" />
      {[
        [r, 0.3],
        [i, -0.3],
      ].map(([e, t]: any, n) => (
        <group ref={e} position={[t, 1.35, 0]} key={n}>
          <mesh
            geometry={UNIT_BOX}
            position={[0, -0.3, 0]}
            scale={[0.08, 0.6, 0.08]}
            material={getMat("#FF8A1F")}
          />
          <mesh geometry={UNIT_BOX} position={[0, -0.85, 0]} scale={[0.07, 0.6, 0.07]} material={o} />
        </group>
      ))}
    </group>
  );
}
export function AirportAnimations() {
  return (
    <group>
      {sim.airport.aircraft.map((e, t) => (
        <AircraftRig i={t} key={t} />
      ))}
      <Ulds />
      {AP_LAYOUT.stands.map((e, t) => (
        <group key={t}>
          <UldLoader k={t} />
          <DollyTrain k={t} />
          <Pushback k={t} />
        </group>
      ))}
    </group>
  );
}
