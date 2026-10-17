import { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { tr } from "@/lib/i18n";
import { lockerTex, rollersTex, tiledTex2, wheelSorterTex } from "@/three/canvas-art";
import {
  canvasTex,
  corrugatedTex,
  drawFitText,
  labelTex,
  roofTex,
  shutterTex,
  signTex,
  solarTex,
  windowTex,
} from "@/three/canvas-textures";
import { markCut, markLamp, markWindows } from "@/three/env-shader";
import { Box, Cyl, RBox, UNIT_BOX, UNIT_PLANE, cylGeo, getMat, sphereGeo, torusGeo } from "@/three/materials";
import { PAL } from "@/three/palette";
import {
  AtlasQuad,
  DecalPlane,
  aptWindowMat,
  atlasMat,
  atlasUv,
  officeWindowMat,
  signCell,
} from "@/three/town-atlas";
import { boxUvGeo } from "@/three/uv-helpers";
export function IcFcBuilding({ b: e, glassX1: t, refs: n }: any) {
  let { x0: r, x1: i, z0: a, z1: o, h: s }: any = e;
  let c = o - a;
  let l = (a + o) / 2;
  let u = i - t;
  let d = (t + i) / 2;
  let f = useMemo(() => {
    let e = corrugatedTex("#F1F3F9", "#D9DFEB");
    let t = new MeshStandardMaterial({
      map: tiledTex2(e, u / 6, 1),
      roughness: 0.8,
    });
    let n = new MeshStandardMaterial({
      map: tiledTex2(e, c / 6, 1),
      roughness: 0.8,
    });
    let r = new MeshStandardMaterial({
      map: tiledTex2(roofTex("#3A60EE"), u / 10, 1),
      roughness: 0.65,
    });
    return {
      box: [n, n, r, r, t, t],
    };
  }, [u, c]);
  let p = useMemo(
    () =>
      markWindows(
        new MeshStandardMaterial({
          map: tiledTex2(windowTex("office"), 8, 0.6),
          roughness: 0.4,
          metalness: 0.05,
        }),
        "office",
      ),
    [],
  );
  let m = useMemo(
    () =>
      markCut(
        markWindows(
          new MeshStandardMaterial({
            map: tiledTex2(windowTex("office"), 8, 0.6),
            roughness: 0.4,
            metalness: 0.05,
          }),
          "office",
        ),
        "IC",
      ),
    [],
  );
  let h = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#CFE0FF",
        transparent: true,
        opacity: 0.1,
        depthWrite: false,
        roughness: 0.35,
      }),
    [],
  );
  let ee = useMemo(
    () =>
      new MeshStandardMaterial({
        map: solarTex(),
        roughness: 0.25,
        metalness: 0.3,
      }),
    [],
  );
  let g = useMemo(
    () =>
      new MeshStandardMaterial({
        map: shutterTex("#DCE2EE"),
        roughness: 0.6,
      }),
    [],
  );
  let _ = t - r;
  let te = (r + t) / 2;
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        position={[d, s / 2, l]}
        scale={[u, s, c]}
        material={f.box}
        castShadow
        receiveShadow
      />
      <Box s={[u + 0.3, 0.9, c + 0.3]} p={[d, s - 0.45, l]} c={PAL.brand} />
      <Box s={[u + 0.2, 0.8, c + 0.2]} p={[d, 0.4, l]} c="#C8D0E2" />
      {[-20, -10, 0, 10].map((e) =>
        [0, 1, 2].map((n) => (
          <mesh
            geometry={UNIT_BOX}
            position={[t + 8 + n * 14, s + 0.6, l + e]}
            rotation={[-0.25, 0, 0]}
            scale={[12, 0.12, 7]}
            material={ee}
            castShadow
            key={`${e}${n}`}
          />
        )),
      )}
      <DecalPlane
        tex={signTex(
          tr("누리 풀필먼트", "Nuri Fulfillment", "นูรี ฟูลฟิลเมนต์"),
          tr("이천 FC · IC-03", "Icheon FC · IC-03", "อีชอน FC · IC-03"),
        )}
        w={15}
        h={3.75}
        p={[t + 18, 8.6, o + 0.06]}
      />
      <DecalPlane
        tex={labelTex(tr("콜드체인 -18℃", "Cold Chain -18℃", "โคลด์เชน -18℃"), "#13A39A", "#FFFFFF", 480, 96)}
        w={7}
        h={1.4}
        p={[499.5, 7.2, o + 0.06]}
      />
      <mesh
        geometry={UNIT_BOX}
        position={[te, s / 2, a]}
        scale={[_, s, 0.4]}
        material={p}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={UNIT_BOX}
        position={[r, s / 2, l]}
        scale={[0.4, s, c]}
        material={p}
        castShadow
        receiveShadow
      />
      <mesh
        geometry={UNIT_BOX}
        position={[te, s / 2 + 2.5, o]}
        scale={[_, s - 5, 0.4]}
        material={m}
        userData={{
          skip: true,
        }}
        receiveShadow
      />
      <Box s={[_, 2.5, 0.4]} p={[te, 1.25, o]} c="#E6EAF3" />
      {Array.from(
        {
          length: Math.floor(_ / 7) + 1,
        },
        (e, t) => r + t * 7,
      ).map((e) => (
        <Box s={[0.3, 0.5, c]} p={[e, s, l]} c="#F4F6FB" key={e} />
      ))}
      <Box s={[_, 0.5, 0.3]} p={[te, s, a]} c="#F4F6FB" />
      <Box s={[_, 0.5, 0.3]} p={[te, s, o]} c="#F4F6FB" />
      <mesh geometry={UNIT_PLANE} scale={[_, 1, c]} position={[te, s + 0.3, l]} material={h} />
      <mesh
        geometry={UNIT_PLANE}
        scale={[_ - 0.6, 1, c - 0.6]}
        position={[te, 0.04, l]}
        material={getMat("#E4E8F1")}
        receiveShadow
      />
      {[417, 443, 469].map((e) => (
        <Box s={[1.8, 1.6, 0.1]} p={[e, 0.9, o + 0.22]} c="#151A25" cast={false} key={e} />
      ))}
      {[492, 507].map((e, t) => (
        <group position={[e, 0, o + 0.01]} key={e}>
          <Box s={[3.7, 3.9, 0.5]} p={[0, 2.95, 0.25]} c="#2A2F3B" />
          <Box s={[2.9, 3.1, 0.06]} p={[0, 2.8, 0.52]} c="#0E1520" cast={false} />
          <group
            position={[0, 4.35, 0.56]}
            userData={{
              dynamic: true,
            }}
            ref={(e) => {
              n && (n.reefers[t] = e);
            }}
          >
            <mesh geometry={UNIT_BOX} position={[0, -1.55, 0]} scale={[2.9, 3.1, 0.05]} material={g} />
          </group>
          <Box s={[3.6, 1.2, 0.4]} p={[0, 0.6, 0.2]} c="#C4CBDA" />
          <DecalPlane
            tex={labelTex(tr(`냉동 ${t + 1}`, `Frozen ${t + 1}`, `แช่แข็ง ${t + 1}`), "#13A39A")}
            w={1.9}
            h={0.72}
            p={[0, 5.3, 0.55]}
          />
        </group>
      ))}
      <Box s={[18, 0.3, 3.2]} p={[499.5, 6, o + 1.6]} c="#F4F6FB" />
    </group>
  );
}
export function RollerConveyor({ x: e, z0: t, z1: n, y: r = 0.45 }: any) {
  let i = useMemo(() => {
    let e = tiledTex2(rollersTex(), 1, (n - t) / 1.2);
    let r = new MeshStandardMaterial({
      map: e,
      roughness: 0.4,
      metalness: 0.3,
    });
    let i = getMat("#9AA4B8");
    return [i, i, r, i, i, i];
  }, [t, n]);
  let a = n - t;
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        position={[e, r - 0.06, (t + n) / 2]}
        scale={[1.3, 0.12, a]}
        material={i}
        receiveShadow
        castShadow
      />
      {[0.68, -0.68].map((i) => (
        <Box s={[0.06, 0.18, a]} p={[e + i, r, (t + n) / 2]} c="#F2B92B" key={i} />
      ))}
      {Array.from(
        {
          length: Math.floor(a / 2) + 1,
        },
        (e, n) => t + 0.4 + n * 2,
      ).map((t) => (
        <Box s={[1.2, r - 0.1, 0.08]} p={[e, (r - 0.1) / 2, t]} c="#8C96AA" key={t} />
      ))}
    </group>
  );
}
export function PalletizerArm({ armRef: e, rollRef: t }: any) {
  return (
    <group>
      <Box s={[0.3, 2.9, 0.3]} p={[-1.25, 1.45, -1.25]} c="#F4F6FB" />
      <Box s={[0.3, 2.9, 0.3]} p={[1.25, 1.45, -1.25]} c="#F4F6FB" />
      <Box s={[0.3, 2.9, 0.3]} p={[-1.25, 1.45, 1.25]} c="#F4F6FB" />
      <Box s={[0.3, 2.9, 0.3]} p={[1.25, 1.45, 1.25]} c="#F4F6FB" />
      <Box s={[2.8, 0.28, 2.8]} p={[0, 2.95, 0]} c={PAL.brand} />
      <group
        ref={e}
        position={[0, 2.8, 0]}
        userData={{
          dynamic: true,
        }}
      >
        <Box s={[1.1, 0.1, 0.12]} p={[0.55, 0, 0]} c="#3A4152" />
        <Box s={[0.1, 1.2, 0.1]} p={[1.1, -0.6, 0]} c="#3A4152" />
        <group ref={t} position={[1.1, -1.3, 0]}>
          <mesh
            geometry={cylGeo(0.09, 0.09, 0.5, 12)}
            material={getMat("#E9F0FF", {
              rough: 0.2,
            })}
          />
        </group>
      </group>
      <Box s={[0.5, 1.2, 0.4]} p={[1.6, 0.6, 1.4]} c="#F4F6FB" />
      <Box s={[0.3, 0.2, 0.02]} p={[1.6, 0.95, 1.61]} c="#16203A" cast={false} />
    </group>
  );
}
export function ControlCabinet() {
  return (
    <group>
      <Box s={[2.6, 0.9, 1]} p={[0, 0.45, 0]} c="#F4F6FB" />
      <Box s={[2.6, 0.06, 1]} p={[0, 0.92, 0]} c="#C9D2E6" />
      <Box s={[0.7, 0.45, 0.05]} p={[0.6, 1.4, -0.3]} c="#16203A" />
      <Box s={[0.05, 0.4, 0.05]} p={[0.6, 1.1, -0.3]} c="#3A4152" />
      <Cyl rt={0.03} h={1.8} p={[-1.2, 0.9, -0.4]} c="#3A4152" />
      <mesh
        geometry={cylGeo(0.08, 0.08, 0.3, 10)}
        position={[-1.2, 1.95, -0.4]}
        material={getMat("#35D07F", {
          emissive: "#35D07F",
          emissiveIntensity: 0.8,
        })}
      />
      {[-0.6, 0].map((e) => (
        <Box s={[0.5, 0.3, 0.38]} p={[e, 1.1, 0.2]} c="#3E63FF" key={e} />
      ))}
    </group>
  );
}
export function Workbench() {
  return (
    <group>
      <Box s={[1.6, 0.8, 1]} p={[0, 0.4, 0]} c="#E9EDF4" />
      <RBox s={[1.4, 1, 1.1]} rad={0.08} p={[0, 1.3, 0]} c={PAL.brand} />
      <Box s={[1.5, 0.3, 0.8]} p={[0, 0.82, 0]} c="#16203A" cast={false} />
      <Box s={[0.4, 0.2, 0.02]} p={[0.4, 1.4, 0.56]} c="#16203A" cast={false} />
    </group>
  );
}
export function StorageHall({ x0: e, x1: t, z0: n, z1: r, h: i = 7.4, label: a }: any) {
  let o = (e + t) / 2;
  let s = (n + r) / 2;
  let c = useMemo(
    () =>
      new MeshStandardMaterial({
        color: "#C7D6FF",
        transparent: true,
        opacity: 0.13,
        depthWrite: false,
        side: 2,
        roughness: 0.2,
      }),
    [],
  );
  let l = Math.max(2, Math.round((t - e) / 12));
  let u = Array.from(
    {
      length: l + 1,
    },
    (n, r) => e + ((t - e) * r) / l,
  );
  return (
    <group>
      {u.flatMap((e) =>
        [n, r].map((t) => <Box s={[0.4, i, 0.4]} p={[e, i / 2, t]} c="#E3E8F2" key={`${e}${t}`} />),
      )}
      <Box s={[t - e + 0.6, 0.6, 0.45]} p={[o, i, r]} c={PAL.brand} />
      <Box s={[t - e + 0.6, 0.6, 0.45]} p={[o, i, n]} c="#E3E8F2" />
      {u.map((e) => (
        <Box s={[0.32, 0.45, r - n]} p={[e, i, s]} c="#E3E8F2" key={e} />
      ))}
      {Array.from(
        {
          length: Math.floor((r - n) / 3.5),
        },
        (e, t) => n + 1.75 + t * 3.5,
      ).map((n) => (
        <Box s={[t - e, 0.1, 0.1]} p={[o, i + 0.26, n]} c="#F4F6FB" cast={false} key={n} />
      ))}
      <mesh geometry={UNIT_PLANE} scale={[t - e + 0.4, 1, r - n]} position={[o, i + 0.32, s]} material={c} />
      {a && (
        <DecalPlane
          tex={labelTex(a, "#2F55E6", "#FFFFFF", 720, 96)}
          w={11}
          h={1.47}
          p={[o, i - 0.1, r + 0.25]}
        />
      )}
    </group>
  );
}
export function SorterLine({
  x0: e,
  x1: t,
  z: n,
  y: r,
  chutes: i,
  sorterX0: a,
  sorterX1: o,
  scannerX: s,
  chuteLen: c = 1.55,
}: any) {
  let l = t - e;
  let u = useMemo(() => {
    let e = canvasTex(
      "belt-in",
      128,
      32,
      (e, t, n) => {
        e.fillStyle = "#3B4252";
        e.fillRect(0, 0, t, n);
        for (let r = 0; r < t; r += 16) {
          e.fillStyle = "#525A6D";
          e.fillRect(r, 0, 5, n);
        }
      },
      {
        repeat: [40, 1],
      },
    );
    return new MeshStandardMaterial({
      map: e,
      roughness: 0.7,
    });
  }, []);
  let d = useMemo(
    () =>
      new MeshStandardMaterial({
        map: tiledTex2(wheelSorterTex(), (o - a) / 2, 1),
        roughness: 0.5,
      }),
    [a, o],
  );
  let f = o - a;
  return (
    <group>
      <Box s={[l, 0.28, 1.34]} p={[e + l / 2, r - 0.2, n]} c="#C3CAD8" />
      <mesh
        geometry={UNIT_BOX}
        position={[e + l / 2, r, n]}
        scale={[l, 0.08, 1.02]}
        material={u}
        receiveShadow
        userData={{
          beltIn: true,
        }}
      />
      <mesh
        geometry={UNIT_BOX}
        position={[a + f / 2, r + 0.006, n]}
        scale={[f, 0.08, 1.02]}
        material={d}
        receiveShadow
      />
      {[0.6, -0.6].map((t) => (
        <Box s={[l, 0.2, 0.07]} p={[e + l / 2, r + 0.12, n + t]} c="#97A1B5" key={t} />
      ))}
      {Array.from(
        {
          length: Math.floor(l / 2.6) + 1,
        },
        (t, n) => e + 0.6 + n * 2.6,
      ).map((e) => (
        <group key={e}>
          <Box s={[0.1, r - 0.3, 0.1]} p={[e, (r - 0.3) / 2, n + 0.55]} c="#8C96AA" />
          <Box s={[0.1, r - 0.3, 0.1]} p={[e, (r - 0.3) / 2, n - 0.55]} c="#8C96AA" />
        </group>
      ))}
      {i.flatMap((e) =>
        [-1, 1].map((t) => (
          <group position={[e, 0, n + t * (0.55 + c / 2)]} key={`${e}${t}`}>
            <Box s={[1.1, 0.05, c]} p={[0, r - 0.18, 0]} r={[t * -0.14, 0, 0]} c="#B7C0D1" />
            <Box s={[0.05, 0.22, c]} p={[0.55, r - 0.08, 0]} r={[t * -0.14, 0, 0]} c="#97A1B5" />
            <Box s={[0.05, 0.22, c]} p={[-0.55, r - 0.08, 0]} r={[t * -0.14, 0, 0]} c="#97A1B5" />
            <Box s={[1.3, 0.5, 0.08]} p={[0, r - 0.25, (c / 2) * t]} c="#F2B92B" />
          </group>
        )),
      )}
      <group position={[s, 0, n]}>
        <Box s={[0.25, 2.6, 0.25]} p={[0, 1.3, 0.85]} c="#F4F6FB" />
        <Box s={[0.25, 2.6, 0.25]} p={[0, 1.3, -0.85]} c="#F4F6FB" />
        <RBox s={[0.9, 0.6, 2]} rad={0.1} p={[0, 2.7, 0]} c="#F4F6FB" />
        <Box
          s={[0.92, 0.12, 2.02]}
          p={[0, 2.55, 0]}
          m={getMat("#5B7CFF", {
            emissive: "#3E63FF",
            emissiveIntensity: 1.2,
          })}
          cast={false}
        />
        <DecalPlane
          tex={labelTex(tr("ITS 스캐너", "ITS Scanner", "สแกนเนอร์ ITS"), "#1E3BB3", "#FFFFFF", 300, 80)}
          w={1.4}
          h={0.38}
          p={[0.46, 2.72, 0]}
          r={[0, Math.PI / 2, 0]}
        />
      </group>
      <Box s={[1.4, 0.7, 1.7]} p={[e - 0.5, r - 0.1, n]} c="#97A1B5" />
    </group>
  );
}
export function BoomConveyor({ pts: e, y: t, boomRef: n }: any) {
  let [r, ...i]: any = e.slice(0, -1).map((t, n) => {
    let r = e[n + 1];
    let i = r[0] - t[0];
    let a = r[1] - t[1];
    return {
      cx: (t[0] + r[0]) / 2,
      cz: (t[1] + r[1]) / 2,
      len: Math.hypot(i, a),
      rot: Math.atan2(i, a),
    };
  });
  return (
    <group>
      {i.map((e, n) => (
        <group position={[e.cx, 0, e.cz]} rotation={[0, e.rot, 0]} key={n}>
          <Box s={[1.1, 0.12, e.len + 0.6]} p={[0, t, 0]} c="#3B4252" />
          <Box s={[1.3, 0.24, e.len + 0.6]} p={[0, t - 0.18, 0]} c="#C3CAD8" />
          <Box s={[0.1, t - 0.3, 0.1]} p={[0.5, (t - 0.3) / 2, 0]} c="#8C96AA" />
          <Box s={[0.1, t - 0.3, 0.1]} p={[-0.5, (t - 0.3) / 2, 0]} c="#8C96AA" />
        </group>
      ))}
      {r && (
        <group position={[e[1][0], 0, e[1][1]]} rotation={[0, r.rot + Math.PI, 0]}>
          <Box s={[1.4, t - 0.1, 1.2]} p={[0, (t - 0.1) / 2, 0]} c="#F2B92B" />
          <group
            ref={n}
            userData={{
              dynamic: true,
            }}
          >
            <Box s={[1, 0.14, r.len]} p={[0, t, -r.len / 2]} c="#3B4252" />
            <Box s={[1.16, 0.2, r.len]} p={[0, t - 0.16, -r.len / 2]} c="#F2B92B" />
          </group>
        </group>
      )}
    </group>
  );
}
export function SmallOffice({ w: e = 12, d: t = 8, floors: n = 2, label: r }: any) {
  let i = n * 3.4;
  let a = boxUvGeo([[t / 6, n / 2.4], [t / 6, n / 2.4], null, null, [e / 6, n / 2.4], [e / 6, n / 2.4]]);
  let o = useMemo(
    () => [
      officeWindowMat(),
      officeWindowMat(),
      getMat("#EEF1F7"),
      getMat("#EEF1F7"),
      officeWindowMat(),
      officeWindowMat(),
    ],
    [],
  );
  return (
    <group>
      <mesh geometry={a} position={[0, i / 2, 0]} scale={[e, i, t]} material={o} castShadow receiveShadow />
      <Box s={[e + 0.3, 0.4, t + 0.3]} p={[0, i + 0.2, 0]} c={PAL.brand} />
      {r && <AtlasQuad cell={signCell(r)} w={5} h={1.25} p={[0, i + 1, t / 2 - 0.3]} lit />}
      {r && <Box s={[5.2, 1.4, 0.2]} p={[0, i + 1, t / 2 - 0.45]} c="#FFFFFF" />}
    </group>
  );
}
export function AptTower({ h: e, label: t }: any) {
  let n = Number(t.replace(/\D/g, ""));
  let r = atlasUv(`end-${n}`);
  let i = boxUvGeo([r, r, null, null, [2.2, e / 26], [2.2, e / 26]]);
  let a = useMemo(
    () => [atlasMat(), atlasMat(), getMat("#E3E7F0"), getMat("#E3E7F0"), aptWindowMat(), aptWindowMat()],
    [],
  );
  let o = getMat("#9DB2E8", {
    rough: 0.2,
    metal: 0.1,
  });
  return (
    <group>
      <mesh geometry={i} position={[0, e / 2, 0]} scale={[30, e, 11]} material={a} castShadow receiveShadow />
      <Box s={[30.4, 0.6, 11.4]} p={[0, e + 0.3, 0]} c="#C9D3EA" />
      <Box s={[27, 0.14, 0.14]} p={[0, 0.6, -5.62]} c="#F2C233" cast={false} />
      {[-12.6, -4.2, 4.2, 12.6].map((t) => (
        <group key={t}>
          <Box s={[0.14, e - 1.2, 0.14]} p={[t, (e - 1.2) / 2 + 0.6, -5.62]} c="#F2C233" cast={false} />
          <Box s={[0.7, 0.9, 0.3]} p={[t + 0.6, 1.3, -5.7]} c="#D8DEE8" cast={false} />
        </group>
      ))}
      <Box s={[7, 3.2, 5]} p={[-8, e + 1.6, 0]} c="#F1F3F8" />
      <Cyl rt={1.1} h={1.8} p={[8, e + 1.5, 0]} c="#D9DFEB" />
      <Box s={[4.2, 3.2, 1.6]} p={[0, 1.6, 6.2]} c="#E9EDF4" />
      <Box s={[2.2, 2.4, 0.08]} p={[0, 1.2, 7.02]} m={o} cast={false} />
      <Box s={[0.06, 2.4, 0.1]} p={[0, 1.2, 7.06]} c="#5B6B90" cast={false} />
      <Box s={[5, 0.25, 2.6]} p={[0, 3.3, 6.6]} c={PAL.brand} />
      <AtlasQuad cell={`lbl-${n}`} w={1.8} h={0.68} p={[0, 2.8, 7.08]} lit />
      <Box s={[4.6, 0.16, 1.3]} p={[0, 0.08, 7.65]} c="#CDD3DE" />
      <Box s={[0.32, 1.3, 0.26]} p={[1.65, 0.65, 7.45]} c="#3B4252" />
      <Box s={[0.2, 0.26, 0.02]} p={[1.65, 1.05, 7.59]} c="#9FC3EA" cast={false} />
      <Box s={[2.8, 2.6, 1.4]} p={[-3.9, 1.3, 6.1]} c="#EEF1F6" />
      <Box s={[1.1, 2, 0.06]} p={[-3.9, 1, 6.82]} m={o} cast={false} />
      <AtlasQuad cell={signCell("택배 보관실")} w={1.9} h={0.48} p={[-3.9, 2.25, 6.83]} />
      <Box s={[3.6, 0.45, 1.3]} p={[4.4, 0.22, 6.5]} c="#B9AFA2" />
      <Box s={[3.4, 0.3, 1.1]} p={[4.4, 0.5, 6.5]} c="#5E9E5E" />
      {[3.3, 4.4, 5.5].map((e) => (
        <mesh
          geometry={sphereGeo(0.45, 10, 8)}
          position={[e, 0.85, 6.5]}
          material={getMat("#4F8F55")}
          castShadow
          key={e}
        />
      ))}
      <group position={[9.6, 0, 7.3]}>
        <Box s={[3.6, 0.08, 0.08]} p={[0, 0.7, 0]} c="#9AA4B8" />
        {[-1.6, 1.6].map((e) => (
          <Box s={[0.08, 0.7, 0.08]} p={[e, 0.35, 0]} c="#9AA4B8" key={e} />
        ))}
        {[-1.1, 0, 1.1].map((e, t) => (
          <group position={[e, 0, 0.2]} rotation={[0, Math.PI / 2, 0]} key={e}>
            <BikeRack color={["#2F55E6", "#E2453C", "#3B4252"][t]} />
          </group>
        ))}
      </group>
    </group>
  );
}
export function BikeRack({ color: e = "#2F55E6" }: any) {
  let t = getMat("#22262F", {
    rough: 0.9,
  });
  return (
    <group>
      {[-0.52, 0.52].map((e) => (
        <mesh geometry={torusGeo(0.33, 0.04)} position={[e, 0.37, 0]} material={t} castShadow key={e} />
      ))}
      <Box s={[1, 0.05, 0.05]} p={[0, 0.55, 0]} r={[0, 0, -0.18]} c={e} />
      <Box s={[0.05, 0.42, 0.05]} p={[-0.18, 0.55, 0]} c={e} />
      <Box s={[0.24, 0.05, 0.12]} p={[-0.2, 0.8, 0]} c="#22262F" />
      <Box s={[0.05, 0.05, 0.5]} p={[0.42, 0.88, 0]} c="#9AA4B8" />
    </group>
  );
}
export function ShopHouse({ name: e, color: t = "#EDE6DC" }: any) {
  let n = boxUvGeo([[0.9, 0.35], [0.9, 0.35], null, null, [0.9, 0.35], [0.9, 0.35]]);
  let r = useMemo(() => {
    let e = aptWindowMat().clone();
    e.color.set(t);
    return [e, e, getMat("#D9D2C8"), getMat("#D9D2C8"), e, e];
  }, [t]);
  return (
    <group>
      <mesh
        geometry={n}
        position={[0, 9.4, 0]}
        scale={[12, 12.8, 10]}
        material={r}
        castShadow
        receiveShadow
      />
      {[
        [-5.6, -4.6],
        [5.6, -4.6],
        [-5.6, 4.6],
        [5.6, 4.6],
        [0, 4.6],
      ].map(([e, t]: any, n) => (
        <Box s={[0.6, 3, 0.6]} p={[e, 1.5, t]} c="#D9D2C8" key={n} />
      ))}
      <Box s={[12.2, 0.4, 10.2]} p={[0, 3, 0]} c="#CFC7BB" />
      <Box s={[12.4, 0.5, 10.4]} p={[0, 16, 0]} c="#B9AFA2" />
      <AtlasQuad cell={signCell(e)} w={3.2} h={0.8} p={[-5.9, 4, 0]} r={[0, -Math.PI / 2, 0]} lit />
      <Box s={[0.5, 0.9, 1.6]} p={[-5.3, 1.3, -2.5]} c="#C9B79A" />
      <Box s={[0.08, 12.8, 0.08]} p={[6.05, 9.4, -3.5]} c="#F2C233" cast={false} />
      <Box s={[0.08, 0.08, 7]} p={[6.05, 3.4, 0]} c="#F2C233" cast={false} />
    </group>
  );
}
export function ShopRow() {
  return (
    <group>
      <Box s={[10, 7.2, 34]} p={[0, 3.6, 0]} c="#EEF1F6" />
      <Box s={[10.3, 0.4, 34.3]} p={[0, 7.4, 0]} c="#C9D3EA" />
      {[
        ["카페 온담", "#8A5A3B"],
        ["편의점 누리25", "#1FA35B"],
        ["누리 세탁", "#2F55E6"],
      ].map(([e, t]: any, n) => (
        <group position={[-5.05, 0, -11 + n * 11]} key={e}>
          <Box
            s={[0.1, 2.6, 9]}
            p={[0, 1.5, 0]}
            m={getMat("#AFC3EE", {
              rough: 0.2,
              metal: 0.1,
            })}
            cast={false}
          />
          <AtlasQuad cell={signCell(e)} w={6} h={1.5} p={[-0.02, 3.6, 0]} r={[0, -Math.PI / 2, 0]} lit />
          <Box s={[1.6, 0.12, 9]} p={[-0.8, 2.95, 0]} c={t} />
        </group>
      ))}
    </group>
  );
}
export function ParcelLocker() {
  let e = useMemo(
    () =>
      new MeshStandardMaterial({
        map: lockerTex(),
        roughness: 0.5,
      }),
    [],
  );
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        position={[0, 1.1, 0]}
        scale={[3.2, 2.2, 0.7]}
        material={[
          getMat("#2F55E6"),
          getMat("#2F55E6"),
          getMat("#1E3BB3"),
          getMat("#1E3BB3"),
          getMat("#2F55E6"),
          e,
        ]}
        castShadow
        receiveShadow
      />
      <Box s={[3.6, 0.15, 1.1]} p={[0, 2.3, -0.1]} c="#F4F6FB" />
    </group>
  );
}
export function GuardPost() {
  return (
    <group>
      <RBox s={[2.6, 2.6, 2.4]} rad={0.1} p={[0, 1.3, 0]} c="#F6F8FC" />
      <Box s={[2.62, 0.9, 2.42]} p={[0, 1.7, 0]} c={PAL.glass} cast={false} />
      <Box s={[3.4, 0.22, 3.2]} p={[0, 2.75, 0]} c="#5B6B90" />
    </group>
  );
}
export function Playground() {
  return (
    <group>
      <mesh
        geometry={UNIT_PLANE}
        scale={[12, 1, 9]}
        position={[0, 0.03, 0]}
        material={getMat("#F3D6B0")}
        receiveShadow
      />
      <Box s={[2, 2.2, 2]} p={[-3, 1.1, 0]} c="#FF8A5B" />
      <Box s={[0.9, 0.1, 3.4]} p={[-3, 1.2, 2.4]} r={[0.55, 0, 0]} c="#FFC93C" />
      <Box s={[0.1, 2.4, 0.1]} p={[2, 1.2, -1]} c="#5B7CFF" />
      <Box s={[0.1, 2.4, 0.1]} p={[5, 1.2, -1]} c="#5B7CFF" />
      <Box s={[3.2, 0.12, 0.12]} p={[3.5, 2.4, -1]} c="#5B7CFF" />
      <Box s={[0.6, 0.06, 0.3]} p={[3, 0.6, -1]} c="#3E8E5A" />
      <Box s={[0.6, 0.06, 0.3]} p={[4, 0.6, -1]} c="#3E8E5A" />
      <mesh
        geometry={sphereGeo(0.8, 16, 10)}
        scale={[1, 0.5, 1]}
        position={[2.5, 0.3, 2.6]}
        material={getMat("#7CD1A0")}
        castShadow
      />
    </group>
  );
}
export function StreetLamp({ lampRef: e, arm: t = 4 }: any) {
  return (
    <group>
      <Cyl rt={0.1} rb={0.13} h={6} p={[0, 3, 0]} c="#9AA4B8" />
      <Box s={[0.12, 0.12, t]} p={[0, 5.8, t / 2]} c="#9AA4B8" />
      <group position={[0, 5.5, t - 0.3]}>
        <Box s={[0.36, 0.36, 1.2]} c="#2E3442" />
        <group
          ref={e}
          userData={{
            noMerge: true,
          }}
        >
          {["#E2463C", "#F2B92B", "#35D07F"].map((e, t) => (
            <mesh
              userData={{
                noMerge: true,
              }}
              geometry={sphereGeo(0.12, 10, 8)}
              position={[0.19, 0, -0.38 + t * 0.38]}
              material={getMat(e, {
                emissive: e,
                emissiveIntensity: 0.2,
              })}
              key={e}
            />
          ))}
        </group>
      </group>
    </group>
  );
}
export function BusStop({ name: e }: any) {
  return (
    <group>
      <Box s={[4, 0.12, 1.6]} p={[0, 2.5, 0]} c="#2F55E6" />
      <Box s={[0.1, 2.5, 0.1]} p={[1.9, 1.25, 0.7]} c="#9AA4B8" />
      <Box s={[0.1, 2.5, 0.1]} p={[-1.9, 1.25, 0.7]} c="#9AA4B8" />
      <Box
        s={[4, 2.2, 0.06]}
        p={[0, 1.3, -0.75]}
        m={getMat("#CFE0FF", {
          opacity: 0.4,
        })}
        cast={false}
      />
      <Box s={[2.6, 0.12, 0.5]} p={[0, 0.5, -0.4]} c="#C9D0DE" />
      <AtlasQuad cell={signCell(e)} w={2.2} h={0.55} p={[0, 2.85, 0.82]} lit />
      <Box s={[2.3, 0.6, 0.06]} p={[0, 2.85, 0.79]} c="#1E3BB3" />
    </group>
  );
}
export function GantrySign({ text: e, sub: t, span: n = 16 }: any) {
  let r = useMemo(
    () =>
      canvasTex(`gantry-${e}`, 1024, 300, (n, r, i) => {
        n.fillStyle = "#1F7A4D";
        n.fillRect(0, 0, r, i);
        n.strokeStyle = "#FFFFFF";
        n.lineWidth = 8;
        n.strokeRect(10, 10, r - 20, i - 20);
        n.fillStyle = "#FFFFFF";
        n.textBaseline = "middle";
        drawFitText(n, e, 50, 120, r - 100, 800, 110);
        drawFitText(n, t, 54, 222, r - 104, 600, 52);
      }),
    [e, t],
  );
  return (
    <group>
      <Box s={[0.4, 7.5, 0.4]} p={[0, 3.75, -n / 2]} c="#9AA4B8" />
      <Box s={[0.4, 7.5, 0.4]} p={[0, 3.75, n / 2]} c="#9AA4B8" />
      <Box s={[0.3, 0.4, n]} p={[0, 7.3, 0]} c="#9AA4B8" />
      <DecalPlane tex={r} w={6.8} h={2} p={[0.2, 6.2, -3]} r={[0, Math.PI / 2, 0]} />
      <Box s={[0.15, 2.1, 7]} p={[0.06, 6.2, -3]} c="#1F7A4D" />
    </group>
  );
}
export function StsCrane({ trolleyRef: e, spreaderRef: t, cableRef: n, boxRef: r }: any) {
  let i = "#2F55E6";
  return (
    <group>
      {[-8, 8].flatMap((e) =>
        [-7, 7].map((t) => <Box s={[1.2, 30, 1.2]} p={[e, 15, t]} c={i} key={`${e}${t}`} />),
      )}
      {[-8, 8].map((e) => (
        <Box s={[1.4, 1.4, 16]} p={[e, 29, 0]} c={i} key={e} />
      ))}
      {[-7, 7].map((e) => (
        <Box s={[17, 1.4, 1.4]} p={[0, 29, e]} c={i} key={e} />
      ))}
      {[-8, 8].map((e) => (
        <Box s={[0.5, 0.5, 17]} p={[e, 15, 0]} r={[0.95, 0, 0]} c={i} key={`d${e}`} />
      ))}
      <Box s={[3.2, 2.2, 82]} p={[0, 38, 14]} c="#F4F6FB" />
      <Box s={[8, 6, 10]} p={[0, 33, -16]} c="#F4F6FB" />
      {[-1.6, 1.6].map((e) => (
        <Box s={[0.4, 10, 0.4]} p={[e, 34, 6]} r={[0.6, 0, 0]} c="#F4F6FB" key={e} />
      ))}
      <Box s={[2.8, 0.4, 10]} p={[0, 31, -22]} c="#F4F6FB" />
      {[-8, 8].flatMap((e) =>
        [-7, 7].map((t) => <Box s={[1.6, 0.6, 2.4]} p={[e, 0.3, t]} c="#3A4152" key={`w${e}${t}`} />),
      )}
      <group
        ref={e}
        position={[0, 36.6, 0]}
        userData={{
          dynamic: true,
        }}
      >
        <Box s={[3, 1.2, 3]} c="#3A4152" />
        <group
          ref={n}
          userData={{
            dynamic: true,
          }}
        >
          {[-1, 1].map((e) => (
            <Box s={[0.06, 1, 0.06]} p={[e, -0.5, 0]} c="#2E3442" cast={false} key={e} />
          ))}
        </group>
        <group
          ref={t}
          position={[0, -20, 0]}
          userData={{
            dynamic: true,
          }}
        >
          <Box s={[12.4, 0.4, 2.6]} c="#F2B92B" />
          <group
            ref={r}
            position={[0, -1.5, 0]}
            userData={{
              noMerge: true,
            }}
          />
        </group>
      </group>
    </group>
  );
}
export function LightMast({ h: e = 26 }: any) {
  return (
    <group>
      <Cyl rt={0.3} rb={0.5} h={e} p={[0, e / 2, 0]} c="#C3CAD8" />
      <Box
        s={[3, 1.2, 0.6]}
        p={[0, e, 0]}
        m={markLamp(
          getMat("#FFFBEA", {
            emissive: "#FFF2C2",
            emissiveIntensity: 0.5,
          }),
        )}
      />
    </group>
  );
}
export function ReachStacker() {
  return (
    <group>
      <RBox s={[3.2, 1.6, 6.6]} rad={0.12} p={[0, 1.4, 0]} c="#F2B92B" />
      <Box s={[1.8, 2, 1.8]} p={[0, 3, -0.6]} c="#2E3442" />
      <Box s={[1.82, 1, 1.82]} p={[0, 3.3, -0.6]} c={PAL.glass} cast={false} />
      <Box s={[0.9, 0.9, 9]} p={[0, 4.6, 2.2]} r={[0.35, 0, 0]} c="#F2B92B" />
      <Box s={[2.6, 0.3, 6]} p={[0, 6, 6.2]} c="#3A4152" />
      {[2.2, -2.2].flatMap((e) =>
        [1.5, -1.5].map((t) => (
          <mesh
            geometry={cylGeo(0.75, 0.75, 0.7, 16)}
            rotation={[0, 0, Math.PI / 2]}
            position={[t, 0.75, e]}
            material={getMat(PAL.tire)}
            castShadow
            key={`${t}${e}`}
          />
        )),
      )}
    </group>
  );
}
