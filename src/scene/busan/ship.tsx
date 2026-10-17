import { useMemo } from "react";
import { ExtrudeGeometry, MeshStandardMaterial, Quaternion, Shape, ShapeGeometry, Vector3 } from "three";
import { FONT_STACK, canvasTex } from "@/three/canvas-textures";
import { markLamp, markWindows } from "@/three/env-shader";
import { Box, Cyl, cylGeo, getMat } from "@/three/materials";
import { DecalPlane } from "@/three/town-atlas";
export function roundedRectShape(e, t, n = 0) {
  let r = e / 2;
  let i = t / 2 - n;
  let a = new Shape();
  a.moveTo(r - n, i);
  a.lineTo(-r + 34, i);
  a.bezierCurveTo(-r + 12, i, -r - 6 + n, i * 0.45, -r - 12 + n * 2, 0);
  a.bezierCurveTo(-r - 6 + n, -i * 0.45, -r + 12, -i, -r + 34, -i);
  a.lineTo(r - n, -i);
  a.quadraticCurveTo(r + 3 - n, 0, r - n, i);
  return a;
}
export function hullShape(e, t) {
  let n = e / 2;
  let r = t / 2;
  let i = new Shape();
  i.moveTo(-n + 30, r);
  i.lineTo(-n + 34, r);
  i.bezierCurveTo(-n + 12, r, -n - 6, r * 0.45, -n - 12, 0);
  i.bezierCurveTo(-n - 6, -r * 0.45, -n + 12, -r, -n + 34, -r);
  i.lineTo(-n + 30, -r);
  i.closePath();
  return i;
}
export function extrudeRounded(e, t, n, r = 0) {
  let i = new ExtrudeGeometry(roundedRectShape(e, t, r), {
    depth: n,
    bevelEnabled: false,
    curveSegments: 18,
  });
  i.rotateX(-Math.PI / 2);
  return i;
}
export function shipNameTex(e, t) {
  return canvasTex(`ship-name-${e}`, 1024, 160, (n, r, i) => {
    n.clearRect(0, 0, r, i);
    n.fillStyle = "#FFFFFF";
    n.font = `900 96px ${FONT_STACK}`;
    n.textBaseline = "middle";
    n.fillText(e, 10, i * 0.42);
    n.font = `700 40px ${FONT_STACK}`;
    n.fillText(t, 14, i * 0.86);
  });
}
export function funnelTex() {
  return canvasTex("ship-funnel", 256, 256, (e, t, n) => {
    e.fillStyle = "#1E3BB3";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#FFFFFF";
    e.fillRect(0, n * 0.32, t, n * 0.3);
    e.fillStyle = "#2F55E6";
    e.beginPath();
    e.arc(t / 2, n * 0.47, n * 0.11, 0, Math.PI * 2);
    e.fill();
    e.fillStyle = "#1A1F2B";
    e.fillRect(0, 0, t, n * 0.1);
  });
}
export function Ship({
  len: e = 162,
  beam: t = 30,
  deckY: n = 4,
  bays: r = [],
  name: i = "NURI OCEAN",
  hull: a = "#1F2D4A",
}: any) {
  let o = useMemo(() => {
    let e = getMat(a, {
      rough: 0.55,
    });
    e.userData.snow = 0.2;
    let t = getMat("#5D6B66", {
      rough: 0.8,
    });
    t.userData.snow = 0.5;
    return {
      hull: e,
      deck: t,
      red: getMat("#B8443F", {
        rough: 0.6,
      }),
      white: getMat("#F2F4F8", {
        rough: 0.55,
      }),
    };
  }, [a]);
  let s = useMemo(
    () => ({
      hull: extrudeRounded(e, t, n + 0.4),
      boot: extrudeRounded(e + 0.3, t + 0.3, 1.4),
      deck: new ShapeGeometry(roundedRectShape(e, t, 0.8), 18).rotateX(-Math.PI / 2),
      fore: new ExtrudeGeometry(hullShape(e, t), {
        depth: 2.6,
        bevelEnabled: false,
        curveSegments: 18,
      }).rotateX(-Math.PI / 2),
    }),
    [e, t, n],
  );
  let c = useMemo(() => shipNameTex(i, "BUSAN · IMO 9876543"), [i]);
  let l = useMemo(
    () =>
      new MeshStandardMaterial({
        map: funnelTex(),
        roughness: 0.5,
      }),
    [],
  );
  let u = useMemo(
    () =>
      markWindows(
        new MeshStandardMaterial({
          color: "#2B3654",
          roughness: 0.15,
          metalness: 0.3,
        }),
        "office",
      ),
    [],
  );
  let d = e / 2;
  let f = d - 16;
  let p = r.slice(0, -1).map((e, t) => (e + r[t + 1]) / 2);
  return (
    <group>
      <mesh geometry={s.hull} position={[0, -0.4, 0]} material={o.hull} castShadow receiveShadow />
      <mesh geometry={s.boot} position={[0, -0.6, 0]} material={o.red} />
      <mesh geometry={s.deck} position={[0, n + 0.015, 0]} material={o.deck} receiveShadow />
      <mesh geometry={s.fore} position={[0, n - 0.2, 0]} material={o.hull} castShadow />
      <Box s={[6, 0.6, 3]} p={[-d + 6, n + 2.5, 0]} c="#5A6274" />
      {[1, -1].map((e) => (
        <DecalPlane
          tex={c}
          w={22}
          h={3.4}
          p={[-d + 50, n - 1.4, e * (t / 2 + 0.05)]}
          r={[0, e > 0 ? 0 : Math.PI, 0]}
          key={e}
        />
      ))}
      {[0.6, 1.6, 2.6].map((e) => (
        <Box s={[0.8, 0.12, 0.04]} p={[-d - 4, e, t / 2 - 3.6]} c="#FFFFFF" cast={false} key={e} />
      ))}
      {r.map((e) => (
        <Box s={[11.6, 0.3, t - 3]} p={[e, n - 0.12, 0]} c="#3E4A47" cast={false} key={e} />
      ))}
      {p.map((e) => (
        <group position={[e, n, 0]} key={e}>
          {[-t / 2 + 2, -t / 6, t / 6, t / 2 - 2].map((e) => (
            <Box s={[0.25, 2.8, 0.25]} p={[0, 1.4, e]} c="#C9CED8" key={e} />
          ))}
          <Box s={[0.9, 0.12, t - 3]} p={[0, 2.8, 0]} c="#C9CED8" />
          <Box s={[0.08, 0.08, t - 3]} p={[0.4, 3.6, 0]} c="#E3B341" cast={false} />
        </group>
      ))}
      {[1, -1].map((r) => (
        <Box s={[e - 40, 0.06, 0.06]} p={[0, n + 1.1, r * (t / 2 - 0.4)]} c="#C9CED8" cast={false} key={r} />
      ))}
      <group position={[f, n, 0]}>
        <Box s={[12, 13, t - 6]} p={[0, 6.5, 0]} m={o.white} />
        {[2.6, 5.2, 7.8, 10.4].map((e) => (
          <mesh position={[-6.03, e, 0]} rotation={[0, -Math.PI / 2, 0]} material={u} key={e}>
            <planeGeometry args={[t - 8, 1.1]} />
          </mesh>
        ))}
        {[2.6, 5.2, 7.8, 10.4].flatMap((e) => [
          ...[1, -1].map((n) => (
            <mesh
              position={[0, e, n * ((t - 6) / 2 + 0.03)]}
              rotation={[0, n > 0 ? 0 : Math.PI, 0]}
              material={u}
              key={`${e}${n}`}
            >
              <planeGeometry args={[9, 0.9]} />
            </mesh>
          )),
          <mesh position={[6.03, e, 0]} rotation={[0, Math.PI / 2, 0]} material={u} key={`${e}a`}>
            <planeGeometry args={[t - 10, 0.9]} />
          </mesh>,
        ])}
        <Box s={[11, 3, t + 4]} p={[-0.5, 14.5, 0]} m={o.white} />
        <mesh position={[-6.05, 14.6, 0]} rotation={[0, -Math.PI / 2, 0]} material={u}>
          <planeGeometry args={[t + 3.6, 1.6]} />
        </mesh>
        <Box s={[11.2, 0.3, t + 4.2]} p={[-0.5, 16.1, 0]} c="#C9CED8" />
        <Cyl rt={0.18} h={7} p={[0, 19.6, 0]} c="#E3E7F0" />
        <Box s={[0.2, 0.2, 4]} p={[0, 21.6, 0]} c="#E3E7F0" />
        <Box s={[0.6, 0.15, 2.6]} p={[0.4, 18.6, 3]} c="#2D3445" />
        <mesh geometry={cylGeo(0.5, 0.5, 0.4, 12)} position={[0, 23.2, 0]} material={getMat("#F4F6FB")} />
        <mesh
          geometry={cylGeo(0.12, 0.12, 0.3, 8)}
          position={[0, 23.6, 0]}
          material={markLamp(
            getMat("#FFFFFF", {
              emissive: "#FFFFFF",
              emissiveIntensity: 1,
            }),
          )}
        />
        <mesh
          geometry={cylGeo(2.2, 2.6, 8, 4)}
          rotation={[0, Math.PI / 4, 0]}
          position={[6.5, 16, 0]}
          scale={[1, 1, 1.4]}
          material={l}
          castShadow
        />
        <Box s={[3.6, 0.5, 4.6]} p={[6.5, 20.2, 0]} c="#1A1F2B" />
        {[1, -1].map((e) => (
          <Box s={[6, 1.6, 2]} p={[2, 4.2, e * (t / 2 - 1.5)]} c="#FF7A1F" key={e} />
        ))}
      </group>
      <mesh
        geometry={cylGeo(0.2, 0.2, 0.3, 8)}
        position={[f - 6, n + 15.4, t / 2 + 2]}
        material={markLamp(
          getMat("#FF3B30", {
            emissive: "#FF3B30",
            emissiveIntensity: 1.2,
          }),
        )}
      />
      <mesh
        geometry={cylGeo(0.2, 0.2, 0.3, 8)}
        position={[f - 6, n + 15.4, -t / 2 - 2]}
        material={markLamp(
          getMat("#2BD96B", {
            emissive: "#2BD96B",
            emissiveIntensity: 1.2,
          }),
        )}
      />
      {[-d + 30, -d + 70, d - 70, d - 30].map((e) => (
        <mesh
          geometry={cylGeo(1.1, 1.1, 2.6, 12)}
          rotation={[Math.PI / 2, 0, 0]}
          position={[e, 0.9, -t / 2 - 0.9]}
          material={getMat("#23262E")}
          key={e}
        />
      ))}
      {[
        [-d + 8, -16],
        [-d + 18, -6],
        [d - 18, 6],
        [d - 8, 16],
      ].map(([e, r]: any, i) => {
        let a = new Vector3(e, n + 0.6, -t / 2 + 0.3);
        let o = new Vector3(e + r, 0.9, -t / 2 - 3.5);
        let s = a.clone().add(o).multiplyScalar(0.5);
        let c = a.distanceTo(o);
        let l = o.clone().sub(a).normalize();
        let u = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), l);
        return (
          <group key={i}>
            <mesh
              geometry={cylGeo(0.08, 0.08, 1, 6)}
              position={s}
              quaternion={u}
              scale={[1, c, 1]}
              material={getMat("#E8D9A8")}
            />
            <Cyl rt={0.35} h={0.9} p={[o.x, 0.45, o.z]} c="#2D3445" />
          </group>
        );
      })}
    </group>
  );
}
