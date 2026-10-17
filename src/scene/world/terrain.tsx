import { useLayoutEffect, useMemo } from "react";
import {
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  Float32BufferAttribute,
  MeshStandardMaterial,
  Vector3,
} from "three";
import { RAIL_LAYOUT } from "@/lib/sim/rail";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { Baked } from "@/scene/vehicles/models";
import { RIVER_PTS } from "@/scene/world/terrain-data";
import { Trees } from "@/scene/world/trees";
import { useEnv } from "@/store/env-store";
import { Box, getMat } from "@/three/materials";
import { AtlasQuad, signCell } from "@/three/town-atlas";
export const WORLD_RECT = {
  x0: -1190,
  x1: 1190,
  z0: -470,
  z1: 450,
};
export const WORLD_EDGE_X = 1150;
export function hash2(e, t) {
  let n = (e * 374761393 + t * 668265263) | 0;
  n = (n ^ (n >>> 13)) * 1274126177;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}
export function noise2(e, t) {
  let n = Math.floor(e);
  let r = Math.floor(t);
  let i = e - n;
  let a = t - r;
  let o = i * i * (3 - 2 * i);
  let s = a * a * (3 - 2 * a);
  let c = hash2(n, r);
  let l = hash2(n + 1, r);
  let u = hash2(n, r + 1);
  let d = hash2(n + 1, r + 1);
  return c + (l - c) * o + (u - c) * s + (c - l - u + d) * o * s;
}
export const terrainNoise = (e, t) =>
  0.55 * noise2(e / 330, t / 330) +
  0.3 * noise2(e / 140 + 17, t / 140 + 5) +
  0.15 * noise2(e / 60 + 3, t / 60 + 11);
export const smoothStep = (e, t, n) => {
  let r = Math.max(0, Math.min(1, (n - e) / (t - e)));
  return r * r * (3 - 2 * r);
};
export const RIVER_CURVE = new CatmullRomCurve3(
  RIVER_PTS.map(([e, t]: any) => new Vector3(e, 0, t)),
).getSpacedPoints(260);
export function riverDist(e, t) {
  let n = 1 / 0;
  for (let r = 0; r < RIVER_CURVE.length - 1; r += 2) {
    let i = RIVER_CURVE[r];
    let a = (i.x - e) ** 2 + (i.z - t) ** 2;
    a < n && (n = a);
  }
  return Math.sqrt(n);
}
export const riverWidthAt = (e) => (e > WORLD_RECT.z0 ? 34 : 22);
export function terrainHeight(e, t) {
  if (e > 90 && t > 296) return -6;
  let n = Math.max(WORLD_RECT.x0 - e, 0, e - WORLD_RECT.x1);
  let r = Math.max(WORLD_RECT.z0 - t, 0, t - WORLD_RECT.z1);
  let i = Math.hypot(n, r);
  let a = Math.abs(e);
  if (a > 1150) {
    let n = Math.max(
      1 - smoothStep(22, 60, Math.abs(t - HIGHWAY.z)),
      e > 0 ? 1 - smoothStep(10, 36, Math.abs(t - RAIL_LAYOUT.z)) : 0,
    );
    i = Math.max(i * (1 - n), n * Math.max(0, a - WORLD_EDGE_X - 10) * 7);
  }
  let o = smoothStep(0, 260, i);
  if (o <= 0) return -0.6;
  let s = (30 + 190 * terrainNoise(e, t)) * o;
  s *= smoothStep(riverWidthAt(t) / 2 + 6, 190, riverDist(e, t));
  return s - 0.6;
}
export const TERRAIN_COLORS = {
  spring: {
    low: ["#8DBB6A", "#9CC57A", "#E9B7C9", "#86B565"],
    mid: "#6F9E58",
    high: "#9C9488",
  },
  summer: {
    low: ["#5E9A52", "#4E8C48", "#6AA65B"],
    mid: "#4A7F45",
    high: "#8E8A7E",
  },
  autumn: {
    low: ["#B7813F", "#8E9B4E", "#C2672F", "#A88A44", "#D19A45"],
    mid: "#7E7448",
    high: "#9C9488",
  },
  winter: {
    low: ["#A7AFA4", "#B9C0B6", "#97A196"],
    mid: "#C9D0CF",
    high: "#F2F4F6",
  },
};
export function buildTerrainGeo() {
  let e = -2200;
  let t = -2200;
  let n: any = [];
  for (let r = 0; r <= 110; r++) for (let i = 0; i <= 110; i++) n.push(terrainHeight(e + i * 40, t + r * 40));
  let r: any = [];
  let i = (r, i) => [e + r * 40, n[i * 111 + r], t + i * 40];
  for (let e = 0; e < 110; e++)
    for (let t = 0; t < 110; t++) {
      let n = i(t, e);
      let a = i(t + 1, e);
      let o = i(t, e + 1);
      let s = i(t + 1, e + 1);
      let c =
        (t + e) % 2
          ? [
              [n, o, a],
              [a, o, s],
            ]
          : [
              [n, o, s],
              [n, s, a],
            ];
      for (let e of c)
        if (!(Math.max(e[0][1], e[1][1], e[2][1]) <= 0.3)) for (let t of e) r.push(t[0], t[1], t[2]);
    }
  let a = new BufferGeometry();
  a.setAttribute("position", new Float32BufferAttribute(r, 3));
  a.computeVertexNormals();
  a.setAttribute("color", new Float32BufferAttribute(new Float32Array(r.length), 3));
  return a;
}
export function colorTerrain(e, t) {
  let n = TERRAIN_COLORS[t];
  let r = e.attributes.position;
  let i = e.attributes.normal;
  let a = e.attributes.color;
  let o = new Color();
  for (let e = 0; e < r.count; e += 3) {
    let s = (r.getY(e) + r.getY(e + 1) + r.getY(e + 2)) / 3;
    let c = r.getX(e);
    let l = r.getZ(e);
    let u = 1 - i.getY(e);
    let d = hash2(Math.floor(c / 37), Math.floor(l / 41));
    s > (t === "winter" ? 95 : 150)
      ? o.set(n.high)
      : s > 90 || u > 0.55
        ? o.set(n.mid)
        : o.set(n.low[Math.floor(d * n.low.length)]);
    o.multiplyScalar(0.92 + hash2(e, 7) * 0.14);
    for (let t = 0; t < 3; t++) a.setXYZ(e + t, o.r, o.g, o.b);
  }
  a.needsUpdate = true;
}
export function Terrain() {
  let e = useEnv((e) => e.env.season);
  let t = useMemo(() => buildTerrainGeo(), []);
  let n = useMemo(
    () =>
      new MeshStandardMaterial({
        vertexColors: true,
        flatShading: true,
        roughness: 1,
      }),
    [],
  );
  useLayoutEffect(() => colorTerrain(t, e), [t, e]);
  return <mesh geometry={t} material={n} />;
}
export function riverBankPts(e, t, n, r, i) {
  let a: any = [];
  let o = RIVER_CURVE.filter((e) => e.z >= n && e.z <= r);
  for (let n = 0; n < o.length - 1; n++) {
    let r = o[n];
    let s = o[n + 1];
    let c = s.x - r.x;
    let l = s.z - r.z;
    let u = Math.hypot(c, l) || 1;
    let d = -l / u;
    let f = c / u;
    let p = i(r.z) / 2;
    let m = i(s.z) / 2;
    let h = (e, t, n) => [e.x + d * t * n, e.z + f * t * n];
    let ee = h(r, p, e);
    let g = h(r, p, t);
    let _ = h(s, m, e);
    let te = h(s, m, t);
    a.push(ee[0], 0, ee[1], _[0], 0, _[1], g[0], 0, g[1], g[0], 0, g[1], _[0], 0, _[1], te[0], 0, te[1]);
  }
  let s = new BufferGeometry();
  s.setAttribute("position", new Float32BufferAttribute(a, 3));
  s.computeVertexNormals();
  let c = s.attributes.normal;
  if (c.count && c.getY(0) < 0) {
    for (let e = 0; e < a.length; e += 9) {
      [a[e + 3], a[e + 6]] = [a[e + 6], a[e + 3]];
      [a[e + 4], a[e + 7]] = [a[e + 7], a[e + 4]];
      [a[e + 5], a[e + 8]] = [a[e + 8], a[e + 5]];
    }
    s.setAttribute("position", new Float32BufferAttribute(a, 3));
    s.computeVertexNormals();
  }
  return s;
}
export function River() {
  let e = useMemo(() => {
    let e = new MeshStandardMaterial({
      color: "#7FA2DC",
      roughness: 0.28,
      metalness: 0.05,
    });
    e.userData.noSnow = true;
    return e;
  }, []);
  let t = useMemo(() => {
    let e = (e) => riverWidthAt(e);
    return {
      water: riverBankPts(-1, 1, -2200, 312, e),
      grassL: riverBankPts(-1.65, -1, WORLD_RECT.z0, 300, e),
      grassR: riverBankPts(1, 1.75, WORLD_RECT.z0, 300, e),
      bike: riverBankPts(1.75, 1.92, WORLD_RECT.z0, 300, e),
    };
  }, []);
  let n = getMat("#B9D7A8", {
    rough: 1,
  });
  let r = getMat("#C77A5E", {
    rough: 0.95,
  });
  let i = useMemo(() => {
    let e: any = [];
    for (let t = 0; t < RIVER_CURVE.length; t += 5) {
      let n = RIVER_CURVE[t];
      if (n.z < WORLD_RECT.z0 || n.z > 285 || Math.abs(n.z - HIGHWAY.z) < 22) continue;
      let r = RIVER_CURVE[Math.min(RIVER_CURVE.length - 1, t + 1)];
      let i = Math.hypot(r.x - n.x, r.z - n.z) || 1;
      let a = -(r.z - n.z) / i;
      let o = (r.x - n.x) / i;
      for (let r of [-1, 1]) {
        let i = 26 + (hash2(t, r) - 0.5) * 4;
        e.push([n.x + a * i * r, n.z + o * i * r, 0.9 + hash2(r, t) * 0.4]);
      }
    }
    return e;
  }, []);
  return (
    <group>
      <mesh geometry={t.water} material={e} position={[0, 0.012, 0]} receiveShadow />
      <mesh geometry={t.grassL} material={n} position={[0, 0.011, 0]} receiveShadow />
      <mesh geometry={t.grassR} material={n} position={[0, 0.011, 0]} receiveShadow />
      <mesh geometry={t.bike} material={r} position={[0, 0.013, 0]} receiveShadow />
      <Trees spots={i} shadows={false} seed={23} lowPoly />
      <RiverBridges />
    </group>
  );
}
export function RiverBridges() {
  let e = (e) => {
    let t = RIVER_CURVE[0];
    for (let n of RIVER_CURVE) Math.abs(n.z - e) < Math.abs(t.z - e) && (t = n);
    return t.x;
  };
  let t = e(HIGHWAY.z);
  let n = e(RAIL_LAYOUT.z);
  let r = getMat("#7E8796", {
    rough: 0.5,
    metal: 0.4,
  });
  return (
    <Baked>
      {[HIGHWAY.z0 - 0.5, HIGHWAY.z1 + 0.5].map((e) => (
        <group key={e}>
          <Box s={[52, 1, 0.45]} p={[t, 0.5, e]} c="#D9DEE8" />
          <Box s={[52, 0.12, 0.5]} p={[t, 1.06, e]} c="#9AA3B2" cast={false} />
          {[-26, 26].map((n) => (
            <Box s={[2.4, 1.4, 1.2]} p={[t + n, 0.7, e]} c="#C9CFDB" key={n} />
          ))}
        </group>
      ))}
      {[RAIL_LAYOUT.z - 2.2, RAIL_LAYOUT.z + 2.2].map((e) => (
        <group key={e}>
          <Box s={[52, 0.7, 0.35]} p={[n, 0.45, e]} m={r} />
          <Box s={[52, 0.4, 0.3]} p={[n, 4.4, e]} m={r} />
          {Array.from(
            {
              length: 11,
            },
            (t, i) => (
              <Box s={[0.3, 4, 0.3]} p={[n - 26 + i * 5, 2.4, e]} m={r} key={i} />
            ),
          )}
        </group>
      ))}
      {Array.from(
        {
          length: 11,
        },
        (e, t) => (
          <Box
            s={[0.25, 0.25, 4.4]}
            p={[n - 26 + t * 5, 4.55, RAIL_LAYOUT.z]}
            m={r}
            cast={false}
            key={`t${t}`}
          />
        ),
      )}
    </Baked>
  );
}
export function WorldEdges() {
  let e = [
    [-1150, HIGHWAY.z, 17, -1],
    [WORLD_EDGE_X, HIGHWAY.z, 17, 1],
    [WORLD_EDGE_X, RAIL_LAYOUT.z, 7, 1],
  ];
  let t = getMat("#1C2130", {
    rough: 1,
  });
  return (
    <Baked>
      {e.map(([e, n, r, i]: any, a) => {
        let o = r > 10 ? 8 : 7;
        return (
          <group position={[e, 0, n]} key={a}>
            <Box s={[1.6, o + 3, 3]} p={[0, (o + 3) / 2, -r / 2 - 1.5]} c="#C9CED8" />
            <Box s={[1.6, o + 3, 3]} p={[0, (o + 3) / 2, r / 2 + 1.5]} c="#C9CED8" />
            <Box s={[1.6, 3, r + 6]} p={[0, o + 1.5, 0]} c="#C9CED8" />
            <Box s={[70, o + 2.4, r + 4]} p={[i * 35.8, (o + 2.4) / 2, 0]} c="#B9BFCB" />
            <Box s={[70, o, r]} p={[i * 35.6, o / 2, 0]} m={t} cast={false} />
            {r > 10 && (
              <AtlasQuad
                cell={signCell("누리터널")}
                w={6}
                h={1.3}
                p={[-i * 0.85, o + 1.6, 0]}
                r={[0, (-i * Math.PI) / 2, 0]}
                lit
              />
            )}
          </group>
        );
      })}
    </Baked>
  );
}
export function TerrainGroup() {
  return (
    <group name="terrain">
      <Terrain />
      <River />
      <WorldEdges />
    </group>
  );
}
