import { useMemo } from "react";
import { CylinderGeometry, InstancedMesh, MeshStandardMaterial, Object3D, RepeatWrapping } from "three";
import { tr } from "@/lib/i18n";
import { INTERCHANGES } from "@/lib/network/highway";
import { AP_DOCK_STOP_Z, AP_LAYOUT } from "@/lib/sites/airport-layout";
import { SolarArray } from "@/scene/gonjiam/buildings";
import { LightMast } from "@/scene/structures/structures";
import { Baked, CarModel } from "@/scene/vehicles/models";
import { HighwayLamps, LampPools } from "@/scene/world/highway-props";
import { Fence } from "@/scene/world/trees";
import { FONT_STACK, canvasTex, corrugatedTex, labelTex, shutterTex, signTex } from "@/three/canvas-textures";
import { markLamp, markWindows } from "@/three/env-shader";
import { Box, Cyl, RBox, Slab, UNIT_BOX, cylGeo, getMat, sphereGeo } from "@/three/materials";
import { PAL } from "@/three/palette";
import { Decal, DecalPlane } from "@/three/town-atlas";
export function tiledTex3(e, t, n) {
  let r = e.clone();
  r.wrapS = r.wrapT = RepeatWrapping;
  r.repeat.set(t, n);
  r.needsUpdate = true;
  return r;
}
export const fontStr4 = (e, t) => `${e} ${t}px ${FONT_STACK}`;
export function apPaintTex(e, t = 256, n = 256, r = 200) {
  return canvasTex(`ap-paint-${e}-${t}x${n}`, t, n, (i) => {
    i.fillStyle = "#FFFFFF";
    i.font = fontStr4(800, r);
    i.textAlign = "center";
    i.textBaseline = "middle";
    i.fillText(e, t / 2, n / 2 + 8);
  });
}
export function Runway() {
  let { x0: e, x1: t, z: n, w: r }: any = AP_LAYOUT.runway;
  let i = t - e;
  let a = useMemo(() => {
    let e = getMat("#7D8492", {
      rough: 0.95,
    });
    e.userData.snow = 0.3;
    return e;
  }, []);
  let o = getMat("#F4F6FA", {
    rough: 0.9,
  });
  return (
    <group>
      <Slab s={[i + 40, r + 24]} p={[(e + t) / 2, n]} c="#C9D3C3" y={0.01} />
      <Slab s={[i, r]} p={[(e + t) / 2, n]} m={a} y={0.02} />
      {[-1, 1].map((a) => (
        <Slab s={[i, 0.9]} p={[(e + t) / 2, n + a * (r / 2 - 1.2)]} m={o} y={0.03} key={a} />
      ))}
      {Array.from(
        {
          length: Math.floor((i - 120) / 50),
        },
        (t, n) => e + 70 + n * 50,
      ).map((e) => (
        <Slab s={[30, 0.9]} p={[e, n]} m={o} y={0.03} key={e} />
      ))}
      {[e + 8, t - 8].map((e) =>
        Array.from(
          {
            length: 12,
          },
          (e, t) => -r / 2 + 3 + t * ((r - 6) / 11),
        )
          .filter((e) => Math.abs(e) > 3)
          .map((t) => <Slab s={[30, 1.6]} p={[e, n + t]} m={o} y={0.03} key={`${e}${t}`} />),
      )}
      {[e + 150, t - 150].map((e) =>
        [-1, 1].map((t) => <Slab s={[45, 6]} p={[e, n + t * 9]} m={o} y={0.03} key={`${e}${t}`} />),
      )}
      {[e + 220, e + 270, t - 220, t - 270].map((e) =>
        [-1, 1].map((t) => <Slab s={[22, 1.6]} p={[e, n + t * 11]} m={o} y={0.03} key={`${e}${t}`} />),
      )}
      <Decal tex={apPaintTex("09")} w={22} h={22} p={[e + 50, n]} rot={Math.PI / 2} opacity={0.95} />
      <Decal tex={apPaintTex("27")} w={22} h={22} p={[t - 50, n]} rot={-Math.PI / 2} opacity={0.95} />
    </group>
  );
}
export function RunwayLights() {
  let e = useMemo(() => {
    let { x0: e, x1: t, z: n, w: r }: any = AP_LAYOUT.runway;
    let i: any = [];
    for (let a = e; a <= t; a += 30) {
      i.push([a, n - r / 2 - 0.8]);
      i.push([a, n + r / 2 + 0.8]);
    }
    let a: any = [];
    for (let e = AP_LAYOUT.links[0]; e <= AP_LAYOUT.links[2] + 10; e += 24) {
      a.push([e, AP_LAYOUT.taxiZ - 12.5]);
      a.push([e, AP_LAYOUT.taxiZ + 12.5]);
    }
    for (let e of AP_LAYOUT.links)
      for (let t = AP_LAYOUT.runway.z + r / 2 + 6; t < AP_LAYOUT.taxiZ - 14; t += 12) {
        a.push([e - 9.5, t]);
        a.push([e + 9.5, t]);
      }
    let o = Array.from(
      {
        length: 12,
      },
      (t, i) => [e - 1.5, n - r / 2 + 2 + i * ((r - 4) / 11)],
    );
    let s = Array.from(
      {
        length: 12,
      },
      (e, i) => [t + 1.5, n - r / 2 + 2 + i * ((r - 4) / 11)],
    );
    let c: any = [];
    for (let t = e - 30; t > e - 300; t -= 30) for (let e of [-6, -3, 0, 3, 6]) c.push([t, n + e]);
    let l = (e, t, n, r = 0.35) => {
      let i = new InstancedMesh(
        UNIT_BOX,
        markLamp(
          getMat(t, {
            emissive: t,
            emissiveIntensity: 0.9,
          }),
        ),
        e.length,
      );
      let a = new Object3D();
      e.forEach(([e, t]: any, o) => {
        a.position.set(e, r, t);
        a.scale.set(n, n * 0.8, n);
        a.updateMatrix();
        i.setMatrixAt(o, a.matrix);
      });
      return i;
    };
    let u = new InstancedMesh(UNIT_BOX, getMat("#B4BDCD"), c.length);
    let d = new Object3D();
    c.forEach(([e, t]: any, n) => {
      d.position.set(e, 1, t);
      d.scale.set(0.12, 2, 0.12);
      d.updateMatrix();
      u.setMatrixAt(n, d.matrix);
    });
    return [
      l(i, "#FFF6DE", 0.5),
      l(a, "#4C7DFF", 0.45),
      l(o, "#35D07F", 0.55),
      l(s, "#FF4B3E", 0.55),
      l(c, "#FFF6DE", 0.55, 2.1),
      u,
    ];
  }, []);
  return (
    <group>
      {e.map((e, t) => (
        <primitive object={e} key={t} />
      ))}
    </group>
  );
}
export function Apron() {
  let { x0: e, x1: t, z0: n, z1: r }: any = AP_LAYOUT.apron;
  let i = useMemo(() => {
    let e = getMat("#8C93A0", {
      rough: 0.95,
    });
    e.userData.snow = 0.3;
    return e;
  }, []);
  let a = useMemo(() => {
    let e = getMat("#CDD2DB", {
      rough: 0.9,
    });
    e.userData.snow = 0.45;
    return e;
  }, []);
  let o = getMat(PAL.yellow, {
    rough: 0.9,
  });
  let s = AP_LAYOUT.links[0] - 12;
  let c = AP_LAYOUT.links[2] + 12;
  return (
    <group>
      <Slab s={[c - s, 25]} p={[(s + c) / 2, AP_LAYOUT.taxiZ]} m={i} y={0.02} />
      <Slab s={[c - s - 10, 0.5]} p={[(s + c) / 2, AP_LAYOUT.taxiZ]} m={o} y={0.036} />
      {AP_LAYOUT.links.map((e) => (
        <group key={e}>
          <Slab
            s={[19, AP_LAYOUT.taxiZ - AP_LAYOUT.runway.z - 18]}
            p={[e, (AP_LAYOUT.taxiZ + AP_LAYOUT.runway.z) / 2]}
            m={i}
            y={0.016}
          />
          <Slab
            s={[0.5, AP_LAYOUT.taxiZ - AP_LAYOUT.runway.z - 24]}
            p={[e, (AP_LAYOUT.taxiZ + AP_LAYOUT.runway.z) / 2]}
            m={o}
            y={0.036}
          />
          {[0, 1].map((t) => (
            <Slab s={[19, 0.35]} p={[e, AP_LAYOUT.runway.z + 38 + t * 0.9]} m={o} y={0.036} key={t} />
          ))}
          {[0, 1].map((t) =>
            Array.from(
              {
                length: 5,
              },
              (n, r) => (
                <Slab
                  s={[2.4, 0.35]}
                  p={[e - 8 + r * 4, AP_LAYOUT.runway.z + 40 + t * 0.9]}
                  m={o}
                  y={0.036}
                  key={`${t}${r}`}
                />
              ),
            ),
          )}
        </group>
      ))}
      <Slab s={[t - e, r - n]} p={[(e + t) / 2, (n + r) / 2]} m={a} y={0.026} />
      <Slab
        s={[t - e, AP_LAYOUT.apron.z0 - AP_LAYOUT.taxiZ + 12]}
        p={[(e + t) / 2, (AP_LAYOUT.apron.z0 + AP_LAYOUT.taxiZ) / 2 - 3]}
        m={i}
        y={0.012}
      />
      {AP_LAYOUT.stands.map((e, t) => (
        <group key={t}>
          <Slab s={[0.45, e.z - AP_LAYOUT.taxiZ]} p={[e.x, (e.z + AP_LAYOUT.taxiZ) / 2 + 2]} m={o} y={0.04} />
          <Slab s={[6, 0.45]} p={[e.x, e.z + 28.5]} m={o} y={0.04} />
          <Slab s={[64, 0.3]} p={[e.x, e.z - 34]} c="#E8453C" y={0.04} />
          <Slab s={[0.3, 66]} p={[e.x - 32, e.z]} c="#E8453C" y={0.04} />
          <Slab s={[0.3, 66]} p={[e.x + 32, e.z]} c="#E8453C" y={0.04} />
          <Decal
            tex={labelTex(`${601 + t}`, "#F2C233", "#1A1F2B", 240, 110)}
            w={6}
            h={2.75}
            p={[e.x, e.z + 31]}
          />
        </group>
      ))}
    </group>
  );
}
export function CargoTerminal() {
  let { x0: e, x1: t, z0: n, z1: r, h: i }: any = AP_LAYOUT.terminal;
  let a = t - e;
  let o = r - n;
  let s = (e + t) / 2;
  let c = (n + r) / 2;
  let l = useMemo(() => {
    let e = corrugatedTex("#EEF2F8", "#D3DAE6");
    let t = new MeshStandardMaterial({
      map: tiledTex3(e, a / 6, 1),
      roughness: 0.8,
    });
    let n = new MeshStandardMaterial({
      map: tiledTex3(e, o / 6, 1),
      roughness: 0.8,
    });
    let r = getMat("#C9D3E6");
    return [n, n, r, r, t, t];
  }, [a, o]);
  let u = useMemo(
    () =>
      new MeshStandardMaterial({
        map: shutterTex("#DCE2EE"),
        roughness: 0.6,
      }),
    [],
  );
  let d = useMemo(
    () =>
      markWindows(
        new MeshStandardMaterial({
          color: "#9DB2E8",
          roughness: 0.2,
          metalness: 0.1,
        }),
        "office",
      ),
    [],
  );
  let f = useMemo(
    () =>
      signTex(
        tr("누리항공 화물터미널", "Nuri Air Cargo", "นูรี แอร์คาร์โก"),
        tr("NURI AIR CARGO TERMINAL · AP-06", "Freight Terminal · AP-06", "อาคารคลังสินค้า · AP-06"),
      ),
    [],
  );
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        position={[s, i / 2, c]}
        scale={[a, i, o]}
        material={l}
        castShadow
        receiveShadow
      />
      <Box s={[a + 0.6, 0.6, o + 0.6]} p={[s, i + 0.3, c]} c="#3A9BD9" />
      <SolarArray
        y={i + 0.6}
        panels={Array.from(
          {
            length: 13,
          },
          (t, n) => e + 14 + n * 15.5,
        ).flatMap((e) => [
          [e, c - 14, 13, 7],
          [e, c + 12, 13, 7],
        ])}
      />
      {[-80, -30, 20, 70].map((e) => (
        <RBox s={[6, 1.4, 3]} rad={0.15} p={[s + e, i + 1.3, c]} c="#F3F5FA" key={e} />
      ))}
      {Array.from(
        {
          length: 9,
        },
        (t, n) => e + 14 + n * ((a - 28) / 8),
      ).map((e) => (
        <group position={[e, 0, n - 0.01]} key={e}>
          <Box s={[8.4, 7.2, 0.3]} p={[0, 3.6, -0.12]} c="#3A9BD9" />
          <mesh geometry={UNIT_BOX} position={[0, 3.4, -0.3]} scale={[7.6, 6.8, 0.06]} material={u} />
        </group>
      ))}
      <DecalPlane tex={f} w={30} h={7.5} p={[s, i - 2.6, n - 0.4]} r={[0, Math.PI, 0]} />
      {AP_LAYOUT.docks.map((e, t) => (
        <group position={[e, 0, r + 0.01]} key={e}>
          <Box s={[3.9, 3.9, 0.5]} p={[0, 2.95, 0.25]} c="#2A2F3B" />
          <Box s={[3, 3.2, 0.06]} p={[0, 2.8, 0.52]} c="#11151F" cast={false} />
          <Box s={[3.7, 1.2, 0.4]} p={[0, 0.6, 0.2]} c="#C4CBDA" />
          <DecalPlane
            tex={labelTex(tr(`항공 ${t + 1}`, `Air ${t + 1}`, `ทางอากาศ ${t + 1}`), "#3A9BD9")}
            w={1.9}
            h={0.72}
            p={[0, 5.3, 0.55]}
          />
        </group>
      ))}
      <Box s={[a - 20, 0.3, 3.2]} p={[s - 40, 6.1, r + 1.6]} c="#F4F6FB" />
      <mesh geometry={UNIT_BOX} position={[t - 18, i / 2 + 1, r + 0.4]} scale={[30, i - 2, 1]} material={d} />
      <DecalPlane
        tex={labelTex(
          tr("수출입 통관 · 보안검색", "Customs & Security", "ศุลกากรและความปลอดภัย"),
          "#1E3BB3",
          "#FFFFFF",
          520,
          96,
        )}
        w={8}
        h={1.5}
        p={[t - 18, i - 1, r + 1]}
      />
      {AP_LAYOUT.docks.map((e) =>
        [-1.7, 1.7].map((t) => (
          <Slab s={[0.16, 12]} p={[e + t, AP_DOCK_STOP_Z + 1]} c={PAL.yellow} y={0.04} key={`${e}${t}`} />
        )),
      )}
    </group>
  );
}
export function AirportTower() {
  let e = useMemo(
    () =>
      markLamp(
        new MeshStandardMaterial({
          color: "#2B3E66",
          roughness: 0.1,
          metalness: 0.4,
          emissive: "#7FB4FF",
          emissiveIntensity: 0.15,
        }),
      ),
    [],
  );
  return (
    <group>
      <Box s={[18, 6, 14]} p={[0, 3, 0]} c="#E9EDF5" />
      <Box s={[18.2, 0.5, 14.2]} p={[0, 6.1, 0]} c="#3A9BD9" />
      <mesh
        geometry={cylGeo(2.6, 3.4, 44, 20)}
        position={[0, 22, 0]}
        material={getMat("#EEF1F7")}
        castShadow
      />
      <mesh
        geometry={cylGeo(6.2, 4.8, 1.6, 8)}
        position={[0, 44.8, 0]}
        material={getMat("#DDE3EE")}
        castShadow
      />
      <mesh geometry={cylGeo(6.6, 5.6, 4.2, 8)} position={[0, 47.7, 0]} material={e} castShadow />
      <mesh
        geometry={cylGeo(7.2, 6.6, 1, 8)}
        position={[0, 50.3, 0]}
        material={getMat("#F4F6FB")}
        castShadow
      />
      <mesh geometry={cylGeo(0.12, 0.12, 6, 6)} position={[1.5, 53.8, 0]} material={getMat("#9AA4B8")} />
      <mesh
        geometry={sphereGeo(0.35, 8, 6)}
        position={[1.5, 56.9, 0]}
        material={markLamp(
          getMat("#FF2D2D", {
            emissive: "#FF2D2D",
            emissiveIntensity: 1.2,
          }),
        )}
      />
      <mesh geometry={sphereGeo(1.2, 16, 10)} position={[-2.6, 51.6, 1.2]} material={getMat("#F4F6FB")} />
      <DecalPlane
        tex={labelTex(tr("관제탑", "Control Tower", "หอบังคับการ"), "#1E3BB3", "#FFFFFF", 220, 90)}
        w={4.4}
        h={1.8}
        p={[0, 4.4, 7.05]}
      />
    </group>
  );
}
export function Hangar() {
  let e = useMemo(() => {
    let e = new CylinderGeometry(24, 24, 60, 24, 1, true, -Math.PI / 2, Math.PI);
    e.rotateZ(Math.PI / 2);
    return e;
  }, []);
  return (
    <group>
      <mesh
        geometry={e}
        position={[0, 6, 0]}
        scale={[1, 0.55, 1]}
        rotation={[0, Math.PI / 2, 0]}
        material={getMat("#D9DEE8", {
          side: 2,
        })}
        castShadow
        receiveShadow
      />
      <Box s={[48, 6, 60]} p={[0, 3, 0]} c="#E9EDF5" />
      <Box s={[44, 14, 0.4]} p={[0, 7, -30.1]} c="#B9C3D6" />
      <DecalPlane
        tex={labelTex(
          tr("정비 격납고 H1", "Maintenance Hangar H1", "โรงซ่อมบำรุง H1"),
          "#1E3BB3",
          "#FFFFFF",
          420,
          96,
        )}
        w={10}
        h={2.3}
        p={[0, 15, -30.4]}
        r={[0, Math.PI, 0]}
      />
    </group>
  );
}
export function FireStation() {
  return (
    <group>
      <Box s={[26, 7, 14]} p={[0, 3.5, 0]} c="#F2F4F8" />
      <Box s={[26.2, 0.6, 14.2]} p={[0, 7.1, 0]} c="#E2463C" />
      {[-8, 0, 8].map((e) => (
        <Box s={[6.4, 5, 0.1]} p={[e, 2.5, -7.05]} c="#E2463C" key={e} />
      ))}
      <DecalPlane
        tex={labelTex(
          tr("공항 소방대", "Airport Fire Station", "สถานีดับเพลิงสนามบิน"),
          "#E2463C",
          "#FFFFFF",
          300,
          90,
        )}
        w={6}
        h={1.8}
        p={[0, 6, -7.15]}
        r={[0, Math.PI, 0]}
      />
      {[-8, 8].map((e) => (
        <group position={[e, 0, -13]} key={e}>
          <RBox s={[3, 2.8, 9]} rad={0.3} p={[0, 1.9, 0]} c="#E2463C" />
          <Box s={[2.9, 0.8, 2.4]} p={[0, 2.7, 3.4]} c="#2B3654" />
          {[-3, 0, 3].flatMap((e) =>
            [-1.4, 1.4].map((t) => (
              <mesh
                geometry={cylGeo(0.7, 0.7, 0.5, 14)}
                rotation={[0, 0, Math.PI / 2]}
                position={[t, 0.7, e]}
                material={getMat("#23262E")}
                key={`${e}${t}`}
              />
            )),
          )}
          <Box
            s={[1.6, 0.25, 0.4]}
            p={[0, 3.4, 3.2]}
            m={markLamp(
              getMat("#FF2D2D", {
                emissive: "#FF2D2D",
                emissiveIntensity: 0.6,
              }),
            )}
          />
        </group>
      ))}
    </group>
  );
}
export function FuelFarm() {
  return (
    <group>
      <Box s={[5, 18, 5]} p={[0, 9, 0]} c="#E9EDF5" />
      <mesh geometry={sphereGeo(4.2, 20, 14)} position={[0, 21, 0]} material={getMat("#F4F6FB")} castShadow />
    </group>
  );
}
export function Windsock() {
  let e = useMemo(
    () =>
      canvasTex("windsock", 128, 32, (e, t, n) => {
        for (let r = 0; r < 5; r++) {
          e.fillStyle = r % 2 ? "#FFFFFF" : "#FF6A1F";
          e.fillRect((r * t) / 5, 0, t / 5, n);
        }
      }),
    [],
  );
  return (
    <group>
      <Cyl rt={0.1} h={7} p={[0, 3.5, 0]} c="#9AA4B8" />
      <mesh
        geometry={cylGeo(0.6, 0.3, 4, 12)}
        rotation={[0, 0, Math.PI / 2]}
        position={[2.1, 6.8, 0]}
        material={
          new MeshStandardMaterial({
            map: e,
            side: 2,
          })
        }
      />
    </group>
  );
}
export function ApronLights() {
  return (
    <group>
      {Array.from(
        {
          length: 6,
        },
        (e, t) => (
          <group position={[t * 3.6, 0, 0]} key={t}>
            <Box s={[3.2, 0.25, 2.6]} p={[0, 0.5, 0]} c="#6B7383" />
            {[0, 1].map((e) => (
              <RBox
                s={[1.5, 1.55, 1.5]}
                rad={0.06}
                p={[e * 1.6 - 0.8, 1.42, 0]}
                c={e ? "#C9CED8" : "#B8BFCC"}
                key={e}
              />
            ))}
          </group>
        ),
      )}
    </group>
  );
}
export const AP_CAR_COLORS = ["#F4F6FA", "#2D3445", "#B8C2D6", "#E45B4B", "#5D79E8", "#F4F6FA", "#8A94A8"];
export function AirportRoads() {
  let e = INTERCHANGES.AP;
  let t = useMemo(() => {
    let e = getMat(PAL.road, {
      rough: 0.95,
    });
    e.userData.snow = 0.35;
    return e;
  }, []);
  let n = useMemo(() => {
    let t: any = [];
    for (let e = -1e3; e < -700; e += 30) t.push([e, AP_LAYOUT.landOut + 4.6, Math.PI]);
    for (let n = -2; n < 30; n += 28) t.push([e.x + 5.6, n, -Math.PI / 2]);
    return t;
  }, [e.x]);
  let r = useMemo(() => {
    let e: any = [];
    for (let t = 0; t < 16; t++)
      e.push({
        x: -995 + t * 3.2,
        z: 6,
        c: AP_CAR_COLORS[t % AP_CAR_COLORS.length],
        r: Math.PI,
      });
    for (let t = 0; t < 12; t++)
      t % 4 != 2 &&
        e.push({
          x: -995 + t * 3.2,
          z: 14,
          c: AP_CAR_COLORS[(t + 3) % AP_CAR_COLORS.length],
          r: 0,
        });
    return e;
  }, []);
  let { x0: i, x1: a, z0: o }: any = AP_LAYOUT.site;
  return (
    <group>
      <Baked>
        <Slab
          s={[a - i, AP_LAYOUT.terminal.z0 - o - 4]}
          p={[(i + a) / 2, (o + AP_LAYOUT.terminal.z0 - 4) / 2]}
          c="#D6E3CF"
          y={0.005}
        />
        <Runway />
        <Apron />
        <CargoTerminal />
        <group position={[AP_LAYOUT.tower.x, 0, AP_LAYOUT.tower.z]}>
          <AirportTower />
        </group>
        <group position={[-735, 0, -140]}>
          <Hangar />
        </group>
        <group position={[-1066, 0, -150]}>
          <FireStation />
        </group>
        <group position={[-1160, 0, -60]}>
          <FuelFarm />
        </group>
        <group position={[-1140, 0, -305]}>
          <Windsock />
        </group>
        <group position={[-1006, 0, -97]}>
          <ApronLights />
        </group>
        {[
          [-1012, -92],
          [-900, -92],
          [-776, -92],
        ].map(([e, t]: any, n) => (
          <group position={[e, 0, t]} key={n}>
            <LightMast h={30} />
          </group>
        ))}
        <Slab s={[7, 34 - AP_LAYOUT.landIn + 4]} p={[e.x, (34 + AP_LAYOUT.landIn - 4) / 2]} m={t} y={0.016} />
        <Slab
          s={[e.x - AP_LAYOUT.terminal.x0 + 12, 12]}
          p={[(e.x + AP_LAYOUT.terminal.x0 - 12) / 2 + 3.5, (AP_LAYOUT.landIn + AP_LAYOUT.landOut) / 2]}
          m={t}
          y={0.016}
        />
        <Slab
          s={[e.x - AP_LAYOUT.terminal.x0, 0.16]}
          p={[(e.x + AP_LAYOUT.terminal.x0) / 2, (AP_LAYOUT.landIn + AP_LAYOUT.landOut) / 2]}
          c={PAL.yellow}
          y={0.03}
        />
        <Slab s={[56, 18]} p={[-972, 10]} c="#DCE1EA" y={0.014} />
        {Array.from(
          {
            length: 17,
          },
          (e, t) => (
            <Slab s={[0.12, 4.6]} p={[-996.6 + t * 3.2, 6]} c="#FFFFFF" y={0.03} key={t} />
          ),
        )}
        {Array.from(
          {
            length: 13,
          },
          (e, t) => (
            <Slab s={[0.12, 4.6]} p={[-996.6 + t * 3.2, 14]} c="#FFFFFF" y={0.03} key={`b${t}`} />
          ),
        )}
        {r.map((e, t) => (
          <group position={[e.x, 0, e.z]} rotation={[0, e.r, 0]} key={t}>
            <CarModel color={e.c} kind={t % 3 == 0 ? "suv" : "sedan"} />
          </group>
        ))}
        <Fence x0={i} x1={a} z0={o} z1={AP_LAYOUT.terminal.z1 - 2} open={["S"]} />
      </Baked>
      <RunwayLights />
      <HighwayLamps spots={n} />
      <LampPools
        spots={[
          [-1012, -112, 60],
          [-900, -112, 60],
          [-776, -112, 60],
        ]}
      />
    </group>
  );
}
