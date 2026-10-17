import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { Color } from "three";
import { seededRandom } from "@/lib/random";
import { Warehouse } from "@/scene/gonjiam/buildings";
import { ParkedCar } from "@/scene/town/buildings";
import { Baked, BoxTruckModel, flattenToGeometry } from "@/scene/vehicles/models";
import { ROAD_HALF_W, infillParcels, localRoads } from "@/scene/world/terrain-data";
import { Trees } from "@/scene/world/trees";
import { useEnv } from "@/store/env-store";
import { Box, Slab, getMat } from "@/three/materials";
import { PAL } from "@/three/palette";
export const FACTORY_NAMES = [
  "한빛 물산",
  "대성 정밀",
  "누리 식품",
  "동해 냉동",
  "서해 포장",
  "미래 부품",
  "하나 제지",
  "새벽 물류",
];
export const FACTORY_ROOFS = ["#B9C6E6", "#C4CEE6", "#AFC0EA", "#D9C7B0", "#C9D3C2", "#E2C9B8"];
export const FACTORY_ACCENTS = ["#2F55E6", "#3E8E5A", "#D9531E", "#13A39A", "#7A5CFF", "#5B6B90"];
export const INFILL_CAR_COLORS = ["#F4F6FA", "#2D3445", "#B8C2D6", "#5D79E8", "#E45B4B", "#7E889B"];
export function infillLots(e) {
  let t: any = [];
  for (let n of e) {
    if (n.kind !== "grove" && n.kind !== "field") continue;
    let e = seededRandom(n.seed);
    if (n.kind === "field") {
      for (let r = -22; r <= 22; r += 5.5)
        t.push([n.x + r + (e() - 0.5), n.z - 23 + (e() - 0.5), 0.8 + e() * 0.3]);
      continue;
    }
    let r = 20 + Math.floor(e() * 18);
    for (let i = 0; i < r; i++) {
      let r = e() * Math.PI * 2;
      let i = Math.sqrt(e()) * 25;
      t.push([n.x + Math.cos(r) * i, n.z + Math.sin(r) * i, 0.75 + e() * 0.6]);
    }
  }
  return t;
}
export function Factory({ c: e }: any) {
  let t = seededRandom(e.seed);
  let n = 30 + Math.floor(t() * 16);
  let r = 20 + Math.floor(t() * 12);
  let i = 8 + Math.floor(t() * 5);
  let a = t() < 0.5 ? 0 : Math.PI / 2;
  let o = FACTORY_NAMES[Math.floor(t() * FACTORY_NAMES.length)];
  let s = 2 + Math.floor(t() * 5);
  return (
    <group>
      <Warehouse
        p={[e.x, e.z - 4]}
        w={n}
        d={r}
        h={i}
        rot={a}
        roof={FACTORY_ROOFS[Math.floor(t() * FACTORY_ROOFS.length)]}
        sign={o}
        stripe={FACTORY_ACCENTS[Math.floor(t() * FACTORY_ACCENTS.length)]}
        chimney={t() < 0.35}
        silos={t() < 0.25 ? 2 : 0}
        vents={2 + Math.floor(t() * 3)}
        docks={2}
      />
      <Slab s={[40, 10]} p={[e.x, e.z + 20]} c="#C7CDD9" y={0.012} />
      <Slab s={[7, 6]} p={[e.x + 12, e.z + 27.5]} c="#C7CDD9" y={0.012} />
      {Array.from(
        {
          length: s,
        },
        (t, n) => (
          <group position={[e.x - 16 + n * 3, 0, e.z + 21]} rotation={[0, Math.PI / 2, 0]} key={n}>
            <ParkedCar
              color={INFILL_CAR_COLORS[(e.seed + n) % INFILL_CAR_COLORS.length]}
              kind={n % 3 ? "sedan" : "suv"}
            />
          </group>
        ),
      )}
    </group>
  );
}
export function WarehouseLot({ c: e }: any) {
  let t = seededRandom(e.seed);
  let n = 1 + Math.floor(t() * 3);
  return (
    <group>
      <Warehouse
        p={[e.x, e.z - 8]}
        w={48}
        d={24}
        h={9}
        roof={FACTORY_ROOFS[Math.floor(t() * FACTORY_ROOFS.length)]}
        sign={FACTORY_NAMES[Math.floor(t() * FACTORY_NAMES.length)]}
        stripe={FACTORY_ACCENTS[Math.floor(t() * FACTORY_ACCENTS.length)]}
        vents={3}
        docks={5}
      />
      <Slab s={[50, 16]} p={[e.x, e.z + 13]} c="#C7CDD9" y={0.012} />
      <Slab s={[10, 9]} p={[e.x - 14, e.z + 25.5]} c="#C7CDD9" y={0.012} />
      {Array.from(
        {
          length: n,
        },
        (t, n) => (
          <group position={[e.x + 19 - n * 5, 0, e.z + 11]} rotation={[0, Math.PI, 0]} key={n}>
            <BoxTruckModel carrier={["donghae", "hangil", "baro"][(e.seed + n) % 3]} />
          </group>
        ),
      )}
    </group>
  );
}
export function ParkingArea({ c: e }: any) {
  let t = seededRandom(e.seed);
  let n: any = [];
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 14; i++) t() < 0.6 && n.push([e.x - 20 + i * 3, e.z - 14 + r * 12]);
  return (
    <group>
      <Slab s={[48, 40]} p={[e.x, e.z]} c="#C7CDD9" y={0.012} />
      <Slab s={[8, 8]} p={[e.x + 16, e.z + 24]} c="#C7CDD9" y={0.012} />
      {n.map(([t, n]: any, r) => (
        <group position={[t, 0, n]} rotation={[0, Math.PI / 2 + (r % 2) * Math.PI, 0]} key={r}>
          <ParkedCar
            color={INFILL_CAR_COLORS[(e.seed + r * 3) % INFILL_CAR_COLORS.length]}
            kind={r % 4 ? "sedan" : "suv"}
          />
        </group>
      ))}
    </group>
  );
}
export function Field({ c: e }: any) {
  let t = seededRandom(e.seed);
  let n = ["#B9C98A", "#C9B97A", "#A9C48A", "#D0C08F"][Math.floor(t() * 4)];
  let r = t() < 0.6 ? 3 + Math.floor(t() * 3) : 0;
  return (
    <group>
      <Slab s={[54, 48]} p={[e.x, e.z + 3]} c={n} y={0.011} />
      {Array.from(
        {
          length: 12,
        },
        (t, n) => (
          <Slab s={[52, 0.5]} p={[e.x, e.z - 18 + n * 4]} c="#9DAE73" y={0.014} key={n} />
        ),
      )}
      {Array.from(
        {
          length: r,
        },
        (t, n) => (
          <group position={[e.x - 20 + n * 8, 0, e.z + 4]} key={`h${n}`}>
            <Box
              s={[6, 2.6, 22]}
              p={[0, 1.3, 0]}
              m={getMat("#EEF3F8", {
                opacity: 0.85,
                rough: 0.3,
              })}
            />
            <Box s={[6.2, 0.2, 22.2]} p={[0, 2.6, 0]} c="#DDE6EE" cast={false} />
          </group>
        ),
      )}
    </group>
  );
}
export const PADDY_COLORS = {
  spring: ["#9DBBE0", "#B9CFA0"],
  summer: ["#6FA65A", "#7DB266"],
  autumn: ["#D8BC5A", "#CFAE4E"],
  winter: ["#BFAF90", "#B5A587"],
};
export function Paddy({ c: e, season: t }: any) {
  let [n, r]: any = PADDY_COLORS[t];
  return (
    <group>
      <Slab s={[54, 50]} p={[e.x, e.z]} c="#B8A27A" y={0.011} />
      {[0, 1, 2].flatMap((t) =>
        [0, 1].map((i) => (
          <Slab
            s={[16.6, 23.2]}
            p={[e.x - 17.7 + t * 17.7, e.z - 12.2 + i * 24.4]}
            c={(t + i) % 2 ? n : r}
            y={0.014}
            key={`${t}${i}`}
          />
        )),
      )}
    </group>
  );
}
export function Infill() {
  let e = useMemo(() => infillParcels(), []);
  let t = useMemo(() => infillLots(e), [e]);
  let n = useEnv((e) => e.env.season);
  return (
    <group name="infill">
      <Baked flat>
        {e.map((e, t) =>
          e.kind === "factory" ? (
            <Factory c={e} key={t} />
          ) : e.kind === "warehouse" ? (
            <WarehouseLot c={e} key={t} />
          ) : e.kind === "parking" ? (
            <ParkingArea c={e} key={t} />
          ) : e.kind === "field" ? (
            <Field c={e} key={t} />
          ) : null,
        )}
      </Baked>
      <Baked flat key={n}>
        {e
          .filter((e) => e.kind === "paddy")
          .map((e, t) => (
            <Paddy c={e} season={n} key={t} />
          ))}
      </Baked>
      <Trees spots={t} shadows={false} seed={11} lowPoly />
    </group>
  );
}
export function InstancedFleet({
  kinds: e,
  counts: t,
  colors: r,
  update: i,
  visible: a = () => true,
  shadows: o = true,
}: any) {
  let s = useRef(null);
  let c = useRef(null);
  let l = useRef([]);
  let [u, d]: any = useState([]);
  useLayoutEffect(() => {
    let e = s.current;
    if (!e) return;
    let t: any = [];
    e.children.forEach((e, n) => {
      for (let i of flattenToGeometry(e, true)) {
        i.removeFromParent();
        let e = i.material;
        t.push({
          k: n,
          geo: i.geometry,
          mat: e,
          tint: !!r?.[n] && e.metalness < 0.1 && !e.transparent,
          cast: o && i.castShadow,
        });
      }
    });
    d(t);
    return () => {
      for (let e of t) {
        e.geo.dispose();
        e.mat.dispose();
      }
    };
  }, []);
  useLayoutEffect(() => {
    let e = new Color();
    u.forEach((t, n) => {
      let i = l.current[n];
      let a = r?.[t.k];
      i &&
        t.tint &&
        a &&
        (a.forEach((t, n) => i.setColorAt(n, e.set(t))),
        i.instanceColor && (i.instanceColor.needsUpdate = true));
    });
  }, [u, r]);
  let f = useMemo(() => {
    let t = e.map(() => []);
    u.forEach((e, n) => t[e.k].push(n));
    return t;
  }, [u, e]);
  useFrame(() => {
    let e = a();
    if ((c.current && (c.current.visible = e), e && u.length)) {
      i((e, t, n) => {
        for (let r of f[e]) l.current[r]?.setMatrixAt(t, n);
      });
      for (let e of l.current) e && (e.instanceMatrix.needsUpdate = true);
    }
  });
  return (
    <>
      <group ref={s} visible={false}>
        {e.map((e, t) => (
          <group key={t}>{e}</group>
        ))}
      </group>
      <group ref={c} name="fleet">
        {u.map((e, n) => (
          <instancedMesh
            ref={(e) => {
              l.current[n] = e;
            }}
            args={[e.geo, e.mat, Math.max(1, t[e.k])]}
            count={t[e.k]}
            castShadow={e.cast}
            receiveShadow
            frustumCulled={false}
            key={n}
          />
        ))}
      </group>
    </>
  );
}
export const localRoadMat = () => {
  let e = getMat("#C3CBDD", {
    rough: 0.95,
  });
  e.userData.snow = 0.35;
  return e;
};
export function LocalRoads() {
  let e = useMemo(() => localRoads(), []);
  let t = localRoadMat();
  let n = getMat(PAL.yellow, {
    rough: 0.9,
  });
  let r = ROAD_HALF_W * 2;
  return (
    <Baked name="local-roads">
      {e.map((e, i) => {
        let a = e.z0 === e.z1;
        let o = a ? e.x1 - e.x0 : e.z1 - e.z0;
        let s = (e.x0 + e.x1) / 2;
        let c = (e.z0 + e.z1) / 2;
        let l = e.link ? 0 : r;
        return (
          <group key={i}>
            <Slab s={a ? [o + l, r] : [r, o + l]} p={[s, c]} m={t} y={0.015} />
            {o > 14 && <Slab s={a ? [o - 12, 0.16] : [0.16, o - 12]} p={[s, c]} m={n} y={0.026} />}
          </group>
        );
      })}
    </Baked>
  );
}
