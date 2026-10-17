import { useLayoutEffect, useMemo, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  RepeatWrapping,
} from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { CARRIERS } from "@/lib/data/content";
import {
  chargerScreenTex,
  containerTex,
  liveryTex,
  loadTex,
  meshTex,
  palletSideTex,
  rearTex,
  reeferLiveryTex,
} from "@/three/canvas-textures";
import { markLamp } from "@/three/env-shader";
import { Box, Cyl, RBox, UNIT_BOX, coneGeo, cylGeo, getMat, sphereGeo, torusGeo } from "@/three/materials";
import { PAL } from "@/three/palette";
export const newParts = (): any => ({
  wheels: new Set(),
});
export const glassMat = () =>
  getMat(PAL.glass, {
    rough: 0.25,
    metal: 0.2,
  });
export const darkMat = () =>
  getMat("#2F3542", {
    rough: 0.6,
  });
export const chromeMat = () =>
  getMat("#C3CAD8", {
    rough: 0.45,
    metal: 0.25,
  });
export function Wheel({ p: e, r: t, w: n, parts: r }: any) {
  return (
    <group
      position={e}
      userData={{
        dynamic: true,
      }}
      ref={(e) => {
        e && r && r.wheels.add(e);
      }}
    >
      <mesh
        geometry={cylGeo(t, t, n, 20)}
        rotation={[0, 0, Math.PI / 2]}
        material={getMat(PAL.tire, {
          rough: 0.95,
        })}
        castShadow
      />
      <mesh
        geometry={cylGeo(t * 0.56, t * 0.56, n + 0.02, 16)}
        rotation={[0, 0, Math.PI / 2]}
        material={getMat(PAL.hub, {
          rough: 0.4,
          metal: 0.4,
        })}
      />
      <Box s={[n + 0.04, t * 0.16, t * 0.9]} c="#8F98AA" cast={false} />
    </group>
  );
}
export function Cab({ w: e, h: t, len: n, front: r, y0: i, accent: a, deflector: o }: any) {
  let s = r - n / 2;
  return (
    <group>
      <RBox s={[e, t, n]} rad={0.16} p={[0, i + t / 2, s]} c="#F8F9FC" />
      <Box s={[e * 0.88, t * 0.36, 0.05]} p={[0, i + t * 0.71, r + 0.004]} m={glassMat()} cast={false} />
      {[1, -1].map((o) => (
        <group key={o}>
          <Box
            s={[0.05, t * 0.3, n * 0.44]}
            p={[o * (e / 2 + 0.004), i + t * 0.72, r - n * 0.3]}
            m={glassMat()}
            cast={false}
          />
          <Box
            s={[0.05, t * 0.09, n * 0.86]}
            p={[o * (e / 2 + 0.006), i + t * 0.45, s + 0.04]}
            c={a}
            cast={false}
          />
          <Box s={[0.08, t * 0.2, 0.12]} p={[o * (e / 2 + 0.24), i + t * 0.66, r - 0.22]} m={darkMat()} />
          <Box
            s={[0.24, 0.04, 0.04]}
            p={[o * (e / 2 + 0.12), i + t * 0.76, r - 0.22]}
            m={darkMat()}
            cast={false}
          />
          <Box
            s={[e * 0.17, t * 0.075, 0.05]}
            p={[o * e * 0.35, i + t * 0.29, r + 0.01]}
            m={markLamp(
              getMat("#F8FAFF", {
                emissive: "#FFFFFF",
                emissiveIntensity: 0.35,
              }),
            )}
            cast={false}
          />
        </group>
      ))}
      <Box s={[e * 0.5, t * 0.13, 0.05]} p={[0, i + t * 0.31, r + 0.008]} m={darkMat()} cast={false} />
      <Box s={[e + 0.06, 0.26, 0.3]} p={[0, i + 0.05, r - 0.08]} m={darkMat()} />
      {o && (
        <Box s={[e * 0.94, 0.62, n * 0.62]} p={[0, i + t + 0.22, s - n * 0.08]} r={[-0.26, 0, 0]} c={a} />
      )}
    </group>
  );
}
export function useLiveryMat(e, t, n = true) {
  return useMemo(() => {
    let r = new MeshStandardMaterial({
      map: liveryTex(e, t),
      roughness: 0.6,
    });
    let i = getMat("#F6F8FB", {
      rough: 0.6,
    });
    return [
      r,
      r,
      i,
      getMat("#5A6274"),
      i,
      n
        ? getMat("#252B38")
        : new MeshStandardMaterial({
            map: rearTex(),
            roughness: 0.6,
          }),
    ];
  }, [e, t, n]);
}
export function VanModel({ carrier: e = "nuri", parts: t, open: n = 0 }: any) {
  let r = CARRIERS[e];
  let i = useLiveryMat(e, "van");
  return (
    <group>
      <Box s={[1, 0.22, 4.3]} p={[0, 0.5, 0]} m={darkMat()} />
      <Cab w={1.74} h={1.5} len={1.6} front={2.45} y0={0.6} accent={r.color} />
      <Box s={[1.9, 0.12, 3.24]} p={[0, 0.86, -0.84]} m={chromeMat()} />
      <mesh
        geometry={UNIT_BOX}
        position={[0, 1.84, -0.84]}
        scale={[1.9, 1.86, 3.2]}
        material={i}
        castShadow
        receiveShadow
      />
      <group
        position={[-0.95, 1.84, -2.46]}
        rotation={[0, 1.9 * n, 0]}
        userData={{
          dynamic: true,
        }}
        ref={(e) => {
          e && t && (t.doorL = e);
        }}
      >
        <Box s={[0.94, 1.84, 0.05]} p={[0.47, 0, 0]} c="#F2F4F8" />
        <Box s={[0.05, 0.5, 0.04]} p={[0.86, 0, -0.04]} c="#8A93A6" cast={false} />
      </group>
      <group
        position={[0.95, 1.84, -2.46]}
        rotation={[0, -1.9 * n, 0]}
        userData={{
          dynamic: true,
        }}
        ref={(e) => {
          e && t && (t.doorR = e);
        }}
      >
        <Box s={[0.94, 1.84, 0.05]} p={[-0.47, 0, 0]} c="#F2F4F8" />
        <Box s={[0.05, 0.5, 0.04]} p={[-0.86, 0, -0.04]} c="#8A93A6" cast={false} />
      </group>
      <Box s={[1.86, 0.14, 0.16]} p={[0, 0.62, -2.5]} m={darkMat()} />
      {[1, -1].map((e) => (
        <Box
          s={[0.22, 0.12, 0.04]}
          p={[e * 0.78, 0.72, -2.6]}
          m={markLamp(
            getMat("#E2463C", {
              emissive: "#E2463C",
              emissiveIntensity: 0.3,
            }),
          )}
          cast={false}
          key={e}
        />
      ))}
      <Wheel p={[0.77, 0.34, 1.7]} r={0.34} w={0.24} parts={t} />
      <Wheel p={[-0.77, 0.34, 1.7]} r={0.34} w={0.24} parts={t} />
      <Wheel p={[0.79, 0.34, -1.3]} r={0.34} w={0.3} parts={t} />
      <Wheel p={[-0.79, 0.34, -1.3]} r={0.34} w={0.3} parts={t} />
    </group>
  );
}
export function WingBodyModel({ carrier: e, parts: t, open: n = 0 }: any) {
  let r = CARRIERS[e];
  let i = useMemo(() => {
    let t = new MeshStandardMaterial({
      map: liveryTex(e, "wing"),
      roughness: 0.55,
    });
    let n = getMat("#D9DEE8");
    return {
      right: [t, n, n, n, n, n],
      left: [n, t, n, n, n, n],
    };
  }, [e]);
  let a = useMemo(() => {
    let e = new MeshStandardMaterial({
      map: rearTex("#EEF1F6"),
      roughness: 0.6,
    });
    let t = getMat("#E9EDF4");
    return [t, t, t, t, t, e];
  }, []);
  let o = 1.3 + 2.55;
  return (
    <group>
      <Box s={[1.2, 0.3, 9.6]} p={[0, 0.82, -0.1]} m={darkMat()} />
      <Cab w={2.36} h={2.2} len={2.3} front={5.1} y0={0.95} accent={r.color} deflector />
      <Box s={[2.5, 0.22, 7.4]} p={[0, 1.19, -1.25]} c="#8D96A8" />
      <Box s={[2.5, 2.55, 0.1]} p={[0, 2.575, 2.4]} c="#E9EDF4" />
      <mesh
        geometry={UNIT_BOX}
        position={[0, 2.575, -4.9]}
        scale={[2.5, 2.55, 0.1]}
        material={a}
        castShadow
        receiveShadow
      />
      {[1, -1].map((e) => (
        <group key={e}>
          <Box s={[0.06, 0.45, 7.4]} p={[e * 1.22, 1.525, -1.25]} m={chromeMat()} />
          <Box s={[0.1, 2.55, 0.1]} p={[e * 1.2, 2.575, 2.4]} m={chromeMat()} />
          <Box s={[0.1, 2.55, 0.1]} p={[e * 1.2, 2.575, -4.9]} m={chromeMat()} />
          <Box s={[0.05, 0.26, 3.2]} p={[e * 1.16, 0.78, 0.4]} m={chromeMat()} cast={false} />
          <Box s={[0.62, 0.08, 2.7]} p={[e * 0.92, 1.06, -3.2]} m={darkMat()} />
        </group>
      ))}
      <Box s={[0.22, 0.12, 7.45]} p={[0, 3.8699999999999997, -1.25]} m={chromeMat()} />
      <group
        position={[0, o, -1.25]}
        rotation={[0, 0, 1.25 * n]}
        userData={{
          dynamic: true,
        }}
        ref={(e) => {
          e && t && (t.wingR = e);
        }}
      >
        <Box s={[1.25, 0.06, 7.4]} p={[0.625, 0, 0]} c="#EEF1F6" />
        <mesh
          geometry={UNIT_BOX}
          position={[1.25, -1.05, 0]}
          scale={[0.06, 2.1, 7.4]}
          material={i.right}
          castShadow
          receiveShadow
        />
      </group>
      <group
        position={[0, o, -1.25]}
        rotation={[0, 0, -1.25 * n]}
        userData={{
          dynamic: true,
        }}
        ref={(e) => {
          e && t && (t.wingL = e);
        }}
      >
        <Box s={[1.25, 0.06, 7.4]} p={[-0.625, 0, 0]} c="#EEF1F6" />
        <mesh
          geometry={UNIT_BOX}
          position={[-1.25, -1.05, 0]}
          scale={[0.06, 2.1, 7.4]}
          material={i.left}
          castShadow
          receiveShadow
        />
      </group>
      <mesh
        geometry={cylGeo(0.26, 0.26, 1.1, 16)}
        rotation={[Math.PI / 2, 0, 0]}
        position={[0.95, 0.78, 1.7]}
        material={chromeMat()}
        castShadow
      />
      {[1, -1].map((e) => (
        <Box
          s={[0.28, 0.14, 0.04]}
          p={[e * 1, 1, -5]}
          m={markLamp(
            getMat("#E2463C", {
              emissive: "#E2463C",
              emissiveIntensity: 0.3,
            }),
          )}
          cast={false}
          key={e}
        />
      ))}
      {[3.9, -2.6, -3.75].flatMap((e) =>
        [1, -1].map((n) => (
          <Wheel
            p={[n * (e > 0 ? 1.02 : 0.9), 0.5, e]}
            r={0.5}
            w={e > 0 ? 0.32 : 0.52}
            parts={t}
            key={`${e}${n}`}
          />
        )),
      )}
    </group>
  );
}
export function BoxTruckModel({ carrier: e, parts: t, open: n = 0 }: any) {
  let r = CARRIERS[e];
  let i = useLiveryMat(e, "truck");
  let a = 2.7;
  return (
    <group>
      <Box s={[1.2, 0.3, 10.6]} p={[0, 0.84, -0.1]} m={darkMat()} />
      <Cab w={2.4} h={2.3} len={2.4} front={5.5} y0={1} accent={r.color} deflector />
      <mesh
        geometry={UNIT_BOX}
        position={[0, 2.67, -1.3]}
        scale={[2.5, a, 8.3]}
        material={i}
        castShadow
        receiveShadow
      />
      <Box s={[2.56, 0.16, 8.3]} p={[0, 1.24, -1.3]} m={chromeMat()} />
      <Box s={[2.56, 0.14, 0.12]} p={[0, 4.0200000000000005, -5.46]} m={chromeMat()} />
      {[1, -1].map((e) => (
        <group key={e}>
          <Box s={[0.12, a, 0.12]} p={[e * 1.22, 2.67, -5.46]} m={chromeMat()} />
          <Box s={[0.05, 0.26, 3.6]} p={[e * 1.16, 0.8, 0.6]} m={chromeMat()} cast={false} />
          <Box s={[0.62, 0.08, 2.7]} p={[e * 0.92, 1.1, -3.5]} m={darkMat()} />
          <Box
            s={[0.28, 0.14, 0.04]}
            p={[e * 1, 1.02, -5.55]}
            m={markLamp(
              getMat("#E2463C", {
                emissive: "#E2463C",
                emissiveIntensity: 0.3,
              }),
            )}
            cast={false}
          />
        </group>
      ))}
      <group
        position={[0, 4.0200000000000005, -5.49]}
        userData={{
          dynamic: true,
        }}
        ref={(e) => {
          e && t && (t.roll = e);
        }}
        scale={[1, 1 - 0.9 * n, 1]}
      >
        <mesh
          geometry={UNIT_BOX}
          position={[0, -2.7 / 2, 0]}
          scale={[2.32, a, 0.05]}
          material={getMat("#E3E8F1")}
          castShadow
        />
      </group>
      {[4.3, -2.9, -4.1].flatMap((e) =>
        [1, -1].map((n) => (
          <Wheel
            p={[n * (e > 0 ? 1.04 : 0.9), 0.52, e]}
            r={0.52}
            w={e > 0 ? 0.34 : 0.54}
            parts={t}
            key={`${e}${n}`}
          />
        )),
      )}
    </group>
  );
}
export function CarModel({ color: e = "#F4F6FA", kind: t = "sedan" }: any) {
  let n = t === "suv" ? 1.05 : 0.8;
  return (
    <group>
      <RBox s={[1.85, 0.62, 4.5]} rad={0.2} p={[0, 0.62, 0]} c={e} />
      <RBox
        s={[1.62, n * 0.72, t === "suv" ? 3 : 2.4]}
        rad={0.22}
        p={[0, 0.9 + n * 0.36, t === "suv" ? -0.3 : -0.2]}
        c={e}
      />
      <Box
        s={[1.5, n * 0.5, 0.05]}
        p={[0, 0.98 + n * 0.36, t === "suv" ? 1.18 : 0.98]}
        r={[-0.5, 0, 0]}
        m={glassMat()}
        cast={false}
      />
      {[1, -1].map((e) => (
        <group key={e}>
          <Box
            s={[0.04, n * 0.42, t === "suv" ? 2.6 : 2]}
            p={[e * 0.82, 0.96 + n * 0.36, t === "suv" ? -0.3 : -0.2]}
            m={glassMat()}
            cast={false}
          />
          <mesh
            geometry={cylGeo(0.34, 0.34, 0.24, 16)}
            rotation={[0, 0, Math.PI / 2]}
            position={[e * 0.82, 0.34, 1.45]}
            material={getMat(PAL.tire)}
            castShadow
          />
          <mesh
            geometry={cylGeo(0.34, 0.34, 0.24, 16)}
            rotation={[0, 0, Math.PI / 2]}
            position={[e * 0.82, 0.34, -1.45]}
            material={getMat(PAL.tire)}
            castShadow
          />
        </group>
      ))}
    </group>
  );
}
export function ReeferModel({ parts: e, open: t = 0 }: any) {
  let n = useMemo(() => {
    let e = new MeshStandardMaterial({
      map: reeferLiveryTex(),
      roughness: 0.5,
    });
    let t = getMat("#F7F9FC", {
      rough: 0.5,
    });
    return [e, e, t, getMat("#5A6274"), t, getMat("#1E2A3C")];
  }, []);
  return (
    <group>
      <Box s={[1.1, 0.28, 8.6]} p={[0, 0.78, -0.1]} m={darkMat()} />
      <Cab w={2.3} h={2.15} len={2.2} front={4.6} y0={0.95} accent="#13A39A" />
      <mesh
        geometry={UNIT_BOX}
        position={[0, 2.55, -1.05]}
        scale={[2.45, 2.5, 6.9]}
        material={n}
        castShadow
        receiveShadow
      />
      <RBox s={[1.7, 0.75, 0.55]} rad={0.08} p={[0, 3.2, 2.62]} c="#E9EDF4" />
      <Box s={[1.2, 0.36, 0.04]} p={[0, 3.2, 2.9]} c="#5A6274" cast={false} />
      <Box s={[2.5, 0.14, 6.9]} p={[0, 1.24, -1.05]} m={chromeMat()} />
      <group
        position={[-1.22, 2.55, -4.52]}
        userData={{
          dynamic: true,
        }}
        ref={(t) => {
          t && e && (e.doorL = t);
        }}
        rotation={[0, 1.9 * t, 0]}
      >
        <Box s={[1.22, 2.44, 0.06]} p={[0.61, 0, 0]} c="#F2F4F8" />
        <Box s={[0.05, 1.2, 0.04]} p={[1.1, 0, -0.05]} c="#8A93A6" cast={false} />
      </group>
      <group
        position={[1.22, 2.55, -4.52]}
        userData={{
          dynamic: true,
        }}
        ref={(t) => {
          t && e && (e.doorR = t);
        }}
        rotation={[0, -1.9 * t, 0]}
      >
        <Box s={[1.22, 2.44, 0.06]} p={[-0.61, 0, 0]} c="#F2F4F8" />
        <Box s={[0.05, 1.2, 0.04]} p={[-1.1, 0, -0.05]} c="#8A93A6" cast={false} />
      </group>
      {[1, -1].map((e) => (
        <Box s={[0.26, 0.14, 0.04]} p={[e * 0.98, 1, -4.6]} c="#E2463C" cast={false} key={e} />
      ))}
      {[3.5, -2.6, -3.6].flatMap((t) =>
        [1, -1].map((n) => (
          <Wheel
            p={[n * (t > 0 ? 1 : 0.88), 0.48, t]}
            r={0.48}
            w={t > 0 ? 0.3 : 0.5}
            parts={e}
            key={`${t}${n}`}
          />
        )),
      )}
    </group>
  );
}
export function TrailerModel({ carrier: e, parts: t }: any) {
  let n = CARRIERS[e];
  return (
    <group>
      <Box s={[1.1, 0.3, 5.8]} p={[0, 0.85, -0.3]} m={darkMat()} />
      <Cab w={2.4} h={2.35} len={2.3} front={2.9} y0={1} accent={n.color} deflector />
      <RBox s={[2.45, 1.3, 0.12]} rad={0.04} p={[0, 2.4, 0.55]} c={n.color} />
      <Box s={[1.5, 0.12, 1.4]} p={[0, 1.18, -2]} c="#2E3442" />
      <mesh
        geometry={cylGeo(0.28, 0.28, 1, 14)}
        rotation={[Math.PI / 2, 0, 0]}
        position={[1, 0.85, -0.3]}
        material={chromeMat()}
        castShadow
      />
      <Box s={[0.1, 1.6, 0.1]} p={[-0.95, 2.4, 0.35]} c="#C3CAD8" />
      {[2, -1.4, -2.6].flatMap((e) =>
        [1, -1].map((n) => (
          <Wheel
            p={[n * (e > 0 ? 1.04 : 0.9), 0.52, e]}
            r={0.52}
            w={e > 0 ? 0.32 : 0.52}
            parts={t}
            key={`${e}${n}`}
          />
        )),
      )}
    </group>
  );
}
export function TractorModel() {
  return (
    <group>
      <Box s={[0.9, 0.24, 12.2]} p={[0, 1.08, 0]} c="#3A4152" />
      <Box s={[2.44, 0.12, 0.3]} p={[0, 1.22, 5.95]} c="#3A4152" />
      <Box s={[2.44, 0.12, 0.3]} p={[0, 1.22, -5.95]} c="#3A4152" />
      <Box s={[2.2, 0.08, 0.2]} p={[0, 1.2, 0]} c="#3A4152" />
      <Box s={[0.12, 0.7, 0.12]} p={[0.7, 0.6, 3.6]} c="#5A6274" />
      <Box s={[0.12, 0.7, 0.12]} p={[-0.7, 0.6, 3.6]} c="#5A6274" />
      {[-4, -5.2].flatMap((e) =>
        [1, -1].map((t) => (
          <group position={[t * 0.9, 0.52, e]} key={`${e}${t}`}>
            <mesh
              geometry={cylGeo(0.52, 0.52, 0.5, 18)}
              rotation={[0, 0, Math.PI / 2]}
              material={getMat(PAL.tire, {
                rough: 0.95,
              })}
              castShadow
            />
            <mesh
              geometry={cylGeo(0.28, 0.28, 0.52, 12)}
              rotation={[0, 0, Math.PI / 2]}
              material={getMat(PAL.hub)}
            />
          </group>
        )),
      )}
      {[1, -1].map((e) => (
        <Box s={[0.26, 0.12, 0.04]} p={[e * 1, 0.95, -6.12]} c="#E2463C" cast={false} key={e} />
      ))}
    </group>
  );
}
export function ContainerBox({ color: e, name: t = "" }: any) {
  let n = useMemo(() => {
    let n = new MeshStandardMaterial({
      map: containerTex(t, e),
      roughness: 0.6,
    });
    let r = getMat(e, {
      rough: 0.6,
    });
    return [n, n, r, r, r, r];
  }, [e, t]);
  return (
    <mesh
      geometry={UNIT_BOX}
      position={[0, 1.3, 0]}
      scale={[2.44, 2.6, 12.1]}
      material={n}
      castShadow
      receiveShadow
    />
  );
}
export function BoxStack({ boxes: e = 3 }: any) {
  return (
    <group>
      <Box s={[0.5, 0.05, 0.62]} p={[0, 0.12, 0]} c="#3A4152" />
      <Box s={[0.04, 1, 0.04]} p={[0.22, 0.6, -0.3]} c="#9AA4B8" />
      <Box s={[0.04, 1, 0.04]} p={[-0.22, 0.6, -0.3]} c="#9AA4B8" />
      <Box s={[0.5, 0.04, 0.04]} p={[0, 1.1, -0.3]} c="#9AA4B8" />
      {[0.2, -0.2].map((e) => (
        <mesh
          geometry={cylGeo(0.09, 0.09, 0.05, 12)}
          rotation={[0, 0, Math.PI / 2]}
          position={[e, 0.09, 0.22]}
          material={getMat(PAL.tire)}
          key={e}
        />
      ))}
      {Array.from(
        {
          length: e,
        },
        (e, t) => (
          <Box
            s={[0.44 - t * 0.06, 0.26, 0.42 - t * 0.04]}
            p={[(t % 2) * 0.02, 0.28 + t * 0.27, 0.02]}
            c={t % 2 ? "#D9AE76" : "#C99A60"}
            key={t}
          />
        ),
      )}
    </group>
  );
}
export const tyreMat = () =>
  getMat("#2E3442", {
    rough: 0.6,
  });
export function Worker({
  vest: e = "#FF8A1F",
  helmet: t = "#FFFFFF",
  sitting: n = false,
  cap: r = false,
}: any) {
  return (
    <group>
      {!n && (
        <>
          <Box s={[0.16, 0.8, 0.2]} p={[0.11, 0.4, 0]} c="#3B4458" />
          <Box s={[0.16, 0.8, 0.2]} p={[-0.11, 0.4, 0]} c="#3B4458" />
        </>
      )}
      <RBox s={[0.5, 0.62, 0.3]} rad={0.12} p={[0, n ? 0.32 : 1.1, 0]} c={e} />
      <Box s={[0.52, 0.06, 0.32]} p={[0, n ? 0.22 : 1, 0]} c="#E7F05A" cast={false} />
      <mesh
        geometry={sphereGeo(0.15)}
        position={[0, n ? 0.78 : 1.56, 0]}
        material={getMat("#F1C8A5")}
        castShadow
      />
      {r ? (
        <>
          <mesh
            geometry={sphereGeo(0.16, 16, 8)}
            scale={[1, 0.6, 1]}
            position={[0, 1.64, 0]}
            material={getMat(e)}
            castShadow
          />
          <Box s={[0.2, 0.03, 0.14]} p={[0, 1.6, 0.16]} c={e} cast={false} />
        </>
      ) : (
        <mesh
          geometry={sphereGeo(0.17, 16, 8)}
          scale={[1, 0.75, 1]}
          position={[0, n ? 0.85 : 1.63, 0]}
          material={getMat(t)}
          castShadow
        />
      )}
    </group>
  );
}
export function PalletLoad({ look: e = "boxes", height: t = 1.15, empty: n = false }: any) {
  let r = useMemo(() => {
    let e = new MeshStandardMaterial({
      map: palletSideTex(),
      roughness: 0.85,
    });
    let t = getMat(PAL.wood, {
      rough: 0.85,
    });
    return [e, e, t, t, e, e];
  }, []);
  let i = useMemo(() => {
    let t = loadTex(e);
    let n = new MeshStandardMaterial({
      map: t,
      roughness: e === "water" || e === "stretch" ? 0.3 : 0.8,
    });
    let r =
      e === "water"
        ? getMat("#8DB2F4", {
            rough: 0.35,
          })
        : e === "wrapped"
          ? getMat("#F7F8FC")
          : e === "stretch"
            ? getMat("#E3D2BC", {
                rough: 0.3,
              })
            : getMat("#D9AB70");
    return [n, n, r, r, n, n];
  }, [e]);
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        position={[0, 0.07, 0]}
        scale={[1.1, 0.14, 1.1]}
        material={r}
        castShadow
        receiveShadow
      />
      {!n && e !== "mixed" && (
        <mesh
          geometry={UNIT_BOX}
          position={[0, 0.14 + t / 2, 0]}
          scale={[1.04, t, 1.04]}
          material={i}
          castShadow
          receiveShadow
        />
      )}
      {!n && e === "mixed" && (
        <>
          <mesh
            geometry={UNIT_BOX}
            position={[0, 0.46, 0]}
            scale={[1.04, 0.64, 1.04]}
            material={i}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={UNIT_BOX}
            position={[0.18, 1, -0.12]}
            scale={[0.62, 0.44, 0.7]}
            material={i}
            castShadow
            receiveShadow
          />
          <mesh
            geometry={UNIT_BOX}
            position={[-0.3, 0.78 + 0.16, 0.2]}
            scale={[0.4, 0.32, 0.5]}
            material={i}
            castShadow
            receiveShadow
          />
        </>
      )}
    </group>
  );
}
export function PalletDeck({ n: e = 6 }: any) {
  let t = useMemo(() => {
    let t = palletSideTex().clone();
    t.wrapS = t.wrapT = RepeatWrapping;
    t.repeat.set(1, e);
    t.needsUpdate = true;
    let n = new MeshStandardMaterial({
      map: t,
      roughness: 0.85,
    });
    let r = getMat(PAL.wood, {
      rough: 0.85,
    });
    return [n, n, r, r, n, n];
  }, [e]);
  return (
    <mesh
      geometry={UNIT_BOX}
      position={[0, 0.07 * e, 0]}
      scale={[1.1, 0.14 * e, 1.1]}
      material={t}
      castShadow
      receiveShadow
    />
  );
}
export function ParcelCage({ fill: e = 0.6, color: t = "#2F55E6" }: any) {
  let n = useMemo(
    () =>
      new MeshStandardMaterial({
        map: meshTex("#9AA4B8", 14),
        transparent: true,
        alphaTest: 0.4,
        side: 2,
        roughness: 0.5,
        metalness: 0.3,
      }),
    [],
  );
  let r = useMemo(() => {
    let e = loadTex("parcel");
    let t = new MeshStandardMaterial({
      map: e,
      roughness: 0.8,
    });
    return [t, t, getMat("#D9AE76"), t, t, t];
  }, []);
  let i = 1.7;
  return (
    <group>
      <Box s={[0.82, 0.08, 0.72]} p={[0, 0.16, 0]} c={t} />
      {[
        [0.34, 0.29],
        [-0.34, 0.29],
        [0.34, -0.29],
        [-0.34, -0.29],
      ].map(([e, t]: any, n) => (
        <mesh
          geometry={cylGeo(0.06, 0.06, 0.05, 10)}
          rotation={[0, 0, Math.PI / 2]}
          position={[e, 0.06, t]}
          material={tyreMat()}
          key={n}
        />
      ))}
      <mesh geometry={UNIT_BOX} position={[0, 1.05, -0.35]} scale={[0.8, i, 0.01]} material={n} castShadow />
      <mesh geometry={UNIT_BOX} position={[0.4, 1.05, 0]} scale={[0.01, i, 0.7]} material={n} castShadow />
      <mesh geometry={UNIT_BOX} position={[-0.4, 1.05, 0]} scale={[0.01, i, 0.7]} material={n} castShadow />
      {[
        [0.4, -0.35],
        [-0.4, -0.35],
        [0.4, 0.35],
        [-0.4, 0.35],
      ].map(([e, t]: any, n) => (
        <Box s={[0.035, i, 0.035]} p={[e, 1.05, t]} c="#8C96AA" key={n} />
      ))}
      {e > 0 && (
        <mesh
          geometry={UNIT_BOX}
          position={[0, 0.2 + (i * e) / 2, 0]}
          scale={[0.74, i * e, 0.64]}
          material={r}
          castShadow
        />
      )}
    </group>
  );
}
export function ForkliftModel({ carriageRef: e, fork: t = 0.3, children: n, beaconRef: r }: any) {
  let i = getMat(PAL.forklift, {
    rough: 0.55,
  });
  return (
    <group>
      <RBox s={[1.12, 0.62, 1.7]} rad={0.12} p={[0, 0.62, -0.15]} m={i} />
      <RBox s={[1.14, 0.78, 0.56]} rad={0.16} p={[0, 0.78, -1]} c="#3D4454" />
      <Box s={[1, 0.1, 0.9]} p={[0, 0.97, -0.25]} c="#E2A50D" />
      <Box s={[0.52, 0.12, 0.44]} p={[0, 1.08, -0.42]} c="#262B36" />
      <Box s={[0.52, 0.5, 0.1]} p={[0, 1.33, -0.66]} c="#262B36" />
      <group position={[0, 0.85, -0.32]}>
        <Worker sitting />
      </group>
      <Cyl rt={0.03} h={0.5} p={[0, 1.2, 0.12]} r={[0.6, 0, 0]} c="#262B36" />
      <mesh
        geometry={cylGeo(0.16, 0.16, 0.03, 16)}
        position={[0, 1.42, 0.24]}
        rotation={[0.6 + Math.PI / 2, 0, 0]}
        material={tyreMat()}
      />
      {[
        [0.5, 0.36],
        [-0.5, 0.36],
        [0.5, -0.78],
        [-0.5, -0.78],
      ].map(([e, t]: any, n) => (
        <Box s={[0.07, 1.3, 0.07]} p={[e, 1.6, t]} c="#262B36" key={n} />
      ))}
      <Box s={[1.1, 0.06, 1.24]} p={[0, 2.25, -0.21]} c="#262B36" />
      {[-0.3, -0.1, 0.1, 0.3].map((e) => (
        <Box s={[0.04, 0.03, 1.2]} p={[e, 2.26, -0.21]} c="#3D4454" cast={false} key={e} />
      ))}
      <mesh
        ref={r}
        userData={{
          noMerge: true,
        }}
        geometry={cylGeo(0.08, 0.09, 0.14, 12)}
        position={[0.38, 2.36, -0.7]}
        material={getMat("#FF9A1F", {
          emissive: "#FF8A00",
          emissiveIntensity: 0.8,
        })}
      />
      {[0.42, -0.42].map((e) => (
        <Box s={[0.1, 2.3, 0.14]} p={[e, 1.25, 0.78]} c="#353B48" key={e} />
      ))}
      <Box s={[0.94, 0.1, 0.12]} p={[0, 2.35, 0.78]} c="#353B48" />
      <group
        ref={e}
        position={[0, t, 0]}
        userData={{
          dynamic: true,
        }}
      >
        <Box s={[0.96, 0.62, 0.06]} p={[0, 0.34, 0.9]} c="#4A5162" />
        {[0.32, -0.32].map((e) => (
          <Box s={[0.13, 0.05, 1.18]} p={[e, 0, 1.52]} c="#4A5162" key={e} />
        ))}
        {n}
      </group>
      {[
        [0.5, 0.42, 0.3],
        [-0.5, 0.42, 0.3],
        [0.48, -0.86, 0.24],
        [-0.48, -0.86, 0.24],
      ].map(([e, t, n]: any, r) => (
        <group position={[e, n, t]} key={r}>
          <mesh
            geometry={cylGeo(n, n, 0.24, 16)}
            rotation={[0, 0, Math.PI / 2]}
            material={getMat(PAL.tire, {
              rough: 0.95,
            })}
            castShadow
          />
          <mesh
            geometry={cylGeo(n * 0.5, n * 0.5, 0.26, 12)}
            rotation={[0, 0, Math.PI / 2]}
            material={getMat("#F1C232")}
          />
        </group>
      ))}
      <Box
        s={[0.16, 0.08, 0.04]}
        p={[0.36, 0.95, 0.72]}
        m={getMat("#F8FAFF", {
          emissive: "#FFFFFF",
          emissiveIntensity: 0.4,
        })}
        cast={false}
      />
      <Box
        s={[0.16, 0.08, 0.04]}
        p={[-0.36, 0.95, 0.72]}
        m={getMat("#F8FAFF", {
          emissive: "#FFFFFF",
          emissiveIntensity: 0.4,
        })}
        cast={false}
      />
    </group>
  );
}
export function Charger({ active: e = false }: any) {
  let t = useMemo(
    () =>
      new MeshBasicMaterial({
        map: chargerScreenTex(),
        toneMapped: false,
      }),
    [],
  );
  return (
    <group>
      <RBox s={[0.9, 1.5, 0.5]} rad={0.08} p={[0, 0.75, 0]} c="#F6F8FC" />
      <Box s={[0.92, 0.16, 0.52]} p={[0, 1.52, 0]} c={PAL.brand} />
      <mesh geometry={UNIT_BOX} position={[0, 1.1, 0.256]} scale={[0.5, 0.36, 0.01]} material={t} />
      <mesh
        userData={{
          noMerge: true,
        }}
        geometry={sphereGeo(0.045, 10, 8)}
        position={[0.32, 1.32, 0.26]}
        material={getMat(e ? "#35D07F" : "#9AA3B5", {
          emissive: e ? "#35D07F" : "#000000",
          emissiveIntensity: e ? 1.2 : 0,
        })}
      />
      <mesh
        geometry={torusGeo(0.28, 0.035, Math.PI * 1.2)}
        position={[-0.52, 0.8, 0.05]}
        rotation={[0, Math.PI / 2, 0.4]}
        material={tyreMat()}
      />
      <Box s={[0.1, 0.24, 0.12]} p={[-0.52, 1.06, 0.18]} c="#2E3442" />
    </group>
  );
}
export function Marker({ color: e = PAL.brand, scale: t = 1 }: any) {
  return (
    <group scale={t}>
      <mesh
        geometry={sphereGeo(0.62, 24, 16)}
        position={[0, 1.15, 0]}
        material={getMat(e, {
          rough: 0.35,
        })}
        castShadow
      />
      <mesh
        geometry={coneGeo(0.5, 0.95, 24)}
        position={[0, 0.48, 0]}
        rotation={[Math.PI, 0, 0]}
        material={getMat(e, {
          rough: 0.35,
        })}
        castShadow
      />
      <mesh
        geometry={sphereGeo(0.25, 16, 12)}
        position={[0, 1.15, 0.45]}
        material={getMat("#FFFFFF", {
          emissive: "#FFFFFF",
          emissiveIntensity: 0.2,
        })}
      />
    </group>
  );
}
export function TrafficCone() {
  return (
    <group>
      <Box s={[0.42, 0.04, 0.42]} p={[0, 0.02, 0]} c="#E8562E" />
      <mesh
        geometry={coneGeo(0.16, 0.6, 14)}
        position={[0, 0.32, 0]}
        material={getMat("#F06A30")}
        castShadow
      />
      <mesh geometry={cylGeo(0.105, 0.125, 0.1, 14)} position={[0, 0.3, 0]} material={getMat("#FFFFFF")} />
    </group>
  );
}
export function flattenToGeometry(e, t = false) {
  e.updateWorldMatrix(true, true);
  let n = new Matrix4().copy(e.matrixWorld).invert();
  let r = new Map();
  let i: any = [];
  let a = new Matrix4();
  let o = (e, s) => {
    if (!s && e.userData.skip) return;
    if (!s && e.userData.dynamic && !t) {
      i.push(...flattenToGeometry(e));
      return;
    }
    let c = e;
    if (c.isMesh && !e.isInstancedMesh && !e.userData.noMerge && !e.userData.merged && c.visible) {
      let e = Array.isArray(c.material) ? c.material : [c.material];
      if (e.every((e) => e.isMeshStandardMaterial)) {
        let t = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
        for (let e of Object.keys(t.attributes))
          e !== "position" && e !== "normal" && e !== "uv" && t.deleteAttribute(e);
        t.attributes.uv ||
          t.setAttribute("uv", new BufferAttribute(new Float32Array(t.attributes.position.count * 2), 2));
        t.attributes.normal || t.computeVertexNormals();
        t.morphAttributes = {};
        a.multiplyMatrices(n, c.matrixWorld);
        t.applyMatrix4(a);
        let i: any = [];
        if (Array.isArray(c.material) && t.groups.length) {
          for (let n of t.groups) {
            let r = e[n.materialIndex ?? 0];
            if (!r || !r.visible) continue;
            let a = new BufferGeometry();
            for (let e of ["position", "normal", "uv"]) {
              let r = t.attributes[e];
              a.setAttribute(
                e,
                new BufferAttribute(
                  r.array.slice(n.start * r.itemSize, (n.start + n.count) * r.itemSize),
                  r.itemSize,
                ),
              );
            }
            i.push({
              geo: a,
              mat: r,
            });
          }
          t.dispose();
        } else {
          t.clearGroups();
          i.push({
            geo: t,
            mat: e[0],
          });
        }
        for (let { geo: e, mat: t } of i) {
          let n = t.metalness > 0.1;
          let i = [
            t.map?.uuid ?? "",
            t.transparent ? t.opacity : 1,
            n ? "m" : "d",
            t.emissive.getHexString(),
            t.emissiveIntensity,
            t.side,
            t.alphaTest,
            t.depthWrite,
          ].join("|");
          let a = e.attributes.position.count;
          let o = new Float32Array(a * 3);
          for (let e = 0; e < a; e++) o.set([t.color.r, t.color.g, t.color.b], e * 3);
          e.setAttribute("color", new BufferAttribute(o, 3));
          let s = r.get(i);
          if (!s) {
            let e = t.clone();
            e.vertexColors = true;
            e.color.set("#ffffff");
            n && ((e.roughness = 0.45), (e.metalness = 0.3));
            s = {
              geos: [],
              mat: e,
              cast: false,
            };
            r.set(i, s);
          }
          s.geos.push(e);
          s.cast ||= c.castShadow;
        }
        c.visible = false;
        c.userData.hiddenByMerge = true;
      }
    }
    for (let t of [...e.children]) o(t, false);
  };
  o(e, true);
  for (let t of r.values()) {
    let n = mergeGeometries(t.geos, false);
    if ((t.geos.forEach((e) => e.dispose()), !n)) continue;
    let r = new Mesh(n, t.mat);
    r.castShadow = t.cast;
    r.receiveShadow = true;
    r.userData.merged = true;
    r.raycast = () => {};
    e.add(r);
    i.push(r);
  }
  return i;
}
export function Baked({ children: e, noSnow: t, flat: n, ...r }: any) {
  let i = useRef(null);
  useLayoutEffect(() => {
    let e = i.current;
    if (!e) return;
    let r = flattenToGeometry(e, n);
    if (t) for (let e of r) e.material.userData.noSnow = true;
    return () => {
      for (let e of r) {
        e.removeFromParent();
        e.geometry.dispose();
        e.material.dispose();
      }
      e.traverse((e) => {
        e.userData.hiddenByMerge && ((e.visible = true), (e.userData.hiddenByMerge = false));
      });
    };
  }, []);
  return (
    <group ref={i} {...r}>
      {e}
    </group>
  );
}
