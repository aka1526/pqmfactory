import { useMemo } from "react";
import { seededRandom } from "@/lib/random";
import { CarModel } from "@/scene/vehicles/models";
import { Box, Cyl, RBox, Slab, cylGeo, getMat, sphereGeo, torusGeo } from "@/three/materials";
import { AtlasQuad, officeWindowMat, signCell } from "@/three/town-atlas";
import { boxUvGeo } from "@/three/uv-helpers";
export const glassBlueMat = () =>
  getMat("#9DB2E8", {
    rough: 0.2,
    metal: 0.1,
  });
export function MixedUseBuilding({
  shops: e,
  upper: t = [],
  floors: n = 3,
  color: r = "#EDE6DC",
  w: i = 30,
  d: a = 11,
}: any) {
  let o = 3.8;
  let s = (n - 1) * 3.2;
  let c = i / e.length;
  let l = boxUvGeo([
    [a / 6, (n - 1) / 2.4],
    [a / 6, (n - 1) / 2.4],
    null,
    null,
    [i / 6, (n - 1) / 2.4],
    [i / 6, (n - 1) / 2.4],
  ]);
  let u = getMat(r);
  return (
    <group>
      <Box s={[i, o, a]} p={[0, o / 2, 0]} m={u} />
      {n > 1 && (
        <mesh
          geometry={l}
          position={[0, o + s / 2, 0]}
          scale={[i - 0.4, s, a - 0.4]}
          material={[officeWindowMat(), officeWindowMat(), u, u, officeWindowMat(), officeWindowMat()]}
          castShadow
          receiveShadow
        />
      )}
      <Box s={[i + 0.3, 0.3, a + 0.3]} p={[0, o, 0]} c="#CFC7BB" />
      <Box s={[i + 0.3, 0.7, a + 0.3]} p={[0, o + s + 0.35, 0]} c="#B9AFA2" />
      {e.map((e, t) => {
        let n = -i / 2 + c * (t + 0.5);
        return (
          <group position={[n, 0, a / 2]} key={e}>
            <Box s={[c - 1.4, 2.7, 0.08]} p={[0, 1.45, 0.05]} m={glassBlueMat()} cast={false} />
            <Box s={[1.2, 2.3, 0.1]} p={[c / 2 - 1.6, 1.15, 0.08]} c="#3B4252" cast={false} />
            <AtlasQuad cell={signCell(e)} w={c - 2} h={0.95} p={[0, 3.2, 0.12]} lit />
            <Box s={[c - 1.2, 0.08, 1.5]} p={[0, 2.88, 0.75]} r={[0.18, 0, 0]} c="#E9ECF4" />
          </group>
        );
      })}
      {t.map((e, t) => (
        <AtlasQuad
          cell={signCell(e)}
          w={5.5}
          h={0.85}
          p={[-i / 2 + 4 + t * 8.5, 5.1, a / 2 + 0.08]}
          lit
          key={e}
        />
      ))}
      {[-i / 2 + 3, -i / 2 + 6, i / 2 - 5].map((e) => (
        <RBox s={[1.6, 0.9, 1.1]} rad={0.06} p={[e, o + s + 1.15, -a / 4]} c="#F1F3F8" key={e} />
      ))}
      <Cyl rt={0.9} h={1.4} p={[i / 2 - 2.5, o + s + 1.4, a / 4]} c="#D9DFEB" />
    </group>
  );
}
export function Pharmacy() {
  return (
    <group>
      <Box s={[1.6, 1.2, 0.5]} p={[0, 0.6, 0]} c="#9AA4B8" />
      {[0.35, 0.8].map((e) => (
        <Box s={[1.5, 0.04, 0.45]} p={[0, e, 0.02]} c="#C9D0DE" cast={false} key={e} />
      ))}
      {[-0.5, -0.1, 0.35].map((e, t) => (
        <Box
          s={[0.3, 0.32, 0.26]}
          p={[e, 0.55 + (t % 2) * 0.45, 0.02]}
          c={t % 2 ? "#F4F6FB" : "#E9DCC8"}
          key={e}
        />
      ))}
    </group>
  );
}
export function PostCenter() {
  return (
    <group>
      <Box s={[12, 4.6, 11]} p={[0, 2.3, 0]} c="#F4F6FB" />
      <Box s={[12.2, 0.9, 11.2]} p={[0, 4.4, 0]} c="#D9531E" />
      <Box s={[8, 2.6, 0.08]} p={[0, 1.45, 5.55]} m={glassBlueMat()} cast={false} />
      <AtlasQuad cell={signCell("누리 우편센터")} w={7} h={1.2} p={[0, 3.3, 5.6]} lit />
      <group position={[4.8, 0, 6.8]}>
        <PostBox />
      </group>
    </group>
  );
}
export function PostBox() {
  return (
    <group>
      <Box s={[0.12, 0.6, 0.12]} p={[0, 0.3, 0]} c="#5B6274" />
      <RBox s={[0.55, 0.85, 0.5]} rad={0.2} p={[0, 1, 0]} c="#D9381E" />
      <Box s={[0.3, 0.04, 0.02]} p={[0, 1.2, 0.26]} c="#2E3442" cast={false} />
    </group>
  );
}
export function Park() {
  return (
    <group>
      <Slab s={[6.6, 3.2]} p={[0, 0]} c="#C9CFDA" y={0.03} />
      {[
        [-3.1, -1.4],
        [3.1, -1.4],
        [-3.1, 1.4],
        [3.1, 1.4],
      ].map(([e, t]: any, n) => (
        <Box s={[0.12, 2.4, 0.12]} p={[e, 1.2, t]} c="#7E889B" key={n} />
      ))}
      <Box s={[6.8, 0.12, 3.4]} p={[0, 2.45, 0]} c="#3E8E5A" />
      <Box s={[6.4, 1.1, 0.06]} p={[0, 0.55, -1.5]} c="#C9CFDA" />
      {[
        ["#2F55E6", 0.2],
        ["#F2B92B", 1.1],
        ["#7E889B", 2],
        ["#3E8E5A", 2.9],
      ].map(([e, t]: any) => (
        <group position={[t, 0, -0.6]} key={e}>
          <RBox s={[0.75, 1.05, 0.8]} rad={0.06} p={[0, 0.53, 0]} c={e} />
          <Box s={[0.78, 0.06, 0.84]} p={[0, 1.08, 0]} c="#2E3442" cast={false} />
        </group>
      ))}
      <AtlasQuad cell={signCell("분리수거장")} w={2.4} h={0.6} p={[1.2, 1.9, -1.45]} />
    </group>
  );
}
export function ParkedVan({ color: e = "#F4F6FA", ev: t = false, load: n = 3 }: any) {
  return (
    <group>
      {[
        [-0.75, 1.35],
        [0.75, 1.35],
        [-0.75, -1.25],
        [0.75, -1.25],
      ].map(([e, t]: any, n) => (
        <mesh
          geometry={cylGeo(0.33, 0.33, 0.24, 14)}
          rotation={[0, 0, Math.PI / 2]}
          position={[e, 0.33, t]}
          material={getMat("#22262F", {
            rough: 0.9,
          })}
          castShadow
          key={n}
        />
      ))}
      <RBox s={[1.75, 1.45, 1.5]} rad={0.14} p={[0, 1.25, 1.55]} c={e} />
      <Box s={[1.62, 0.6, 0.05]} p={[0, 1.5, 2.31]} m={glassBlueMat()} cast={false} />
      <Box s={[1.8, 0.18, 2.9]} p={[0, 0.72, -0.6]} c="#5B6274" />
      {[-0.88, 0.88].map((t) => (
        <Box s={[0.05, 0.42, 2.9]} p={[t, 1, -0.6]} c={e} key={t} />
      ))}
      <Box s={[1.8, 0.42, 0.05]} p={[0, 1, -2.04]} c={e} />
      {Array.from(
        {
          length: n,
        },
        (e, t) => (
          <Box
            s={[0.55, 0.45, 0.5]}
            p={[-0.45 + (t % 3) * 0.45, 1.05 + Math.floor(t / 3) * 0.45, -0.1 - (t % 2) * 0.7]}
            c={t % 2 ? "#D7A86E" : "#E2BC88"}
            key={t}
          />
        ),
      )}
      <Box s={[0.52, 0.12, 0.02]} p={[0, 0.55, 2.31]} c={t ? "#8FD0F5" : "#F4F6FB"} cast={false} />
      <Box s={[0.52, 0.12, 0.02]} p={[0, 0.85, -2.06]} c={t ? "#8FD0F5" : "#F4F6FB"} cast={false} />
    </group>
  );
}
export function ParkedBike({ color: e = "#F4F6FA", stripe: t = "#2F55E6" }: any) {
  return (
    <group>
      {[
        [-0.6, 1],
        [0.6, 1],
        [-0.6, -0.95],
        [0.6, -0.95],
      ].map(([e, t]: any, n) => (
        <mesh
          geometry={cylGeo(0.26, 0.26, 0.2, 12)}
          rotation={[0, 0, Math.PI / 2]}
          position={[e, 0.26, t]}
          material={getMat("#22262F", {
            rough: 0.9,
          })}
          castShadow
          key={n}
        />
      ))}
      <RBox s={[1.4, 1.6, 3.4]} rad={0.2} p={[0, 1.15, 0]} c={e} />
      <Box s={[1.3, 0.55, 0.05]} p={[0, 1.45, 1.71]} m={glassBlueMat()} cast={false} />
      <Box s={[1.42, 0.18, 3]} p={[0, 0.95, -0.15]} c={t} cast={false} />
    </group>
  );
}
export function MailCart({ box: e = "#E2453C" }: any) {
  return (
    <group>
      {[0.55, -0.55].map((e) => (
        <mesh
          geometry={torusGeo(0.25, 0.08)}
          rotation={[0, Math.PI / 2, 0]}
          position={[0, 0.3, e]}
          material={getMat("#22262F", {
            rough: 0.9,
          })}
          castShadow
          key={e}
        />
      ))}
      <Box s={[0.32, 0.35, 1]} p={[0, 0.5, 0]} c="#E9ECF4" />
      <Box s={[0.28, 0.12, 0.55]} p={[0, 0.74, -0.15]} c="#22262F" />
      <Box s={[0.06, 0.6, 0.06]} p={[0, 0.85, 0.5]} r={[-0.3, 0, 0]} c="#7E889B" />
      <Box s={[0.6, 0.05, 0.05]} p={[0, 1.12, 0.58]} c="#22262F" />
      <RBox s={[0.5, 0.45, 0.48]} rad={0.05} p={[0, 0.98, -0.5]} c={e} />
    </group>
  );
}
export function Bench({ color: e = "#35D07F" }: any) {
  return (
    <group rotation={[0, 0, 0.06]}>
      <Box s={[0.16, 0.06, 0.95]} p={[0, 0.1, 0]} c={e} />
      <Box s={[0.05, 1, 0.05]} p={[0, 0.6, 0.42]} r={[-0.12, 0, 0]} c="#3B4252" />
      <Box s={[0.45, 0.04, 0.04]} p={[0, 1.08, 0.48]} c="#3B4252" />
      {[0.42, -0.42].map((e) => (
        <mesh
          geometry={cylGeo(0.08, 0.08, 0.06, 10)}
          rotation={[0, 0, Math.PI / 2]}
          position={[0, 0.08, e]}
          material={getMat("#22262F")}
          key={e}
        />
      ))}
    </group>
  );
}
export function Planter() {
  return (
    <group>
      <Box s={[1.8, 0.08, 0.45]} p={[0, 0.45, 0]} c="#B9763E" />
      <Box s={[1.8, 0.4, 0.06]} p={[0, 0.72, -0.21]} c="#B9763E" />
      {[-0.75, 0.75].map((e) => (
        <Box s={[0.08, 0.45, 0.45]} p={[e, 0.22, 0]} c="#3B4252" key={e} />
      ))}
    </group>
  );
}
export function FireHydrant() {
  return (
    <group>
      <Cyl rt={0.14} rb={0.17} h={0.75} p={[0, 0.38, 0]} c="#D9381E" />
      <mesh geometry={sphereGeo(0.15, 10, 8)} position={[0, 0.78, 0]} material={getMat("#D9381E")} />
      <Box s={[0.42, 0.1, 0.1]} p={[0, 0.5, 0]} c="#D9381E" />
    </group>
  );
}
export function Bollard() {
  return (
    <group>
      <Cyl rt={0.11} h={0.85} p={[0, 0.42, 0]} c="#5B6274" />
      <Cyl rt={0.115} h={0.1} p={[0, 0.7, 0]} c="#F2C233" />
    </group>
  );
}
export function Villa({ w: e = 30, d: t = 56 }: any) {
  return (
    <group>
      <Slab s={[e, t]} p={[0, 0]} c="#C9B79A" y={0.02} />
      <Box s={[e, 3, 0.15]} p={[0, 1.5, t / 2]} c="#E9ECF4" />
      <Box s={[e, 3, 0.15]} p={[0, 1.5, -t / 2]} c="#E9ECF4" />
      <Box s={[0.15, 3, t]} p={[-e / 2, 1.5, 0]} c="#E9ECF4" />
      <Box s={[0.15, 3, t - 10]} p={[e / 2, 1.5, -5]} c="#E9ECF4" />
      <Box s={[e, 0.3, 0.17]} p={[0, 2.9, t / 2]} c="#2F55E6" />
      <AtlasQuad cell={signCell("누리 리버뷰 신축 공사")} w={10} h={1.3} p={[0, 1.7, t / 2 + 0.1]} />
      <AtlasQuad
        cell={signCell("공사 중 · 안전 제일")}
        w={4.5}
        h={0.8}
        p={[e / 2 + 0.1, 2.2, 3]}
        r={[0, Math.PI / 2, 0]}
      />
      {Array.from(
        {
          length: 6,
        },
        (e, t) => (
          <group key={t}>
            <Box s={[16, 0.25, 12]} p={[-3, 3 + t * 3, -10]} c="#B9BFCB" />
            {[
              [-10.5, -15.5],
              [4.5, -15.5],
              [-10.5, -4.5],
              [4.5, -4.5],
              [-3, -15.5],
              [-3, -4.5],
            ].map(([e, n]: any, r) => (
              <Box s={[0.45, 3, 0.45]} p={[e, 1.5 + t * 3, n]} c="#C9CFDA" key={r} />
            ))}
          </group>
        ),
      )}
      <Box s={[4, 0.6, 1.2]} p={[6, 0.3, 12]} c="#8A94A8" />
      <Box s={[4, 0.6, 1.2]} p={[6, 0.9, 12]} c="#8A94A8" />
      <Box s={[6, 2.6, 2.4]} p={[-8, 1.3, 20]} c="#F2C233" />
      <Box s={[1.2, 0.9, 0.06]} p={[-8, 1.5, 21.23]} m={glassBlueMat()} cast={false} />
      <group position={[8, 0, 22]}>
        <Box s={[2.3, 1.4, 2]} p={[0, 1.6, 3.2]} c="#F4F6FA" />
        <Box s={[2.3, 0.4, 6]} p={[0, 0.8, 0]} c="#3B4252" />
        <mesh
          geometry={cylGeo(1, 1.25, 3.2, 14)}
          rotation={[Math.PI / 2 - 0.3, 0, 0]}
          position={[0, 2.2, -0.6]}
          material={getMat("#E9ECF4")}
          castShadow
        />
      </group>
      <Box s={[1.2, 34, 1.2]} p={[9, 17, -10]} c="#F2B92B" />
    </group>
  );
}
export function Church() {
  let e = boxUvGeo([[2, 4 / 2.4], [2, 4 / 2.4], null, null, [44 / 6, 4 / 2.4], [44 / 6, 4 / 2.4]]);
  return (
    <group>
      <mesh
        geometry={e}
        position={[0, 6.8, 0]}
        scale={[44, 13.6, 12]}
        material={[
          officeWindowMat(),
          officeWindowMat(),
          getMat("#E9DCC8"),
          getMat("#E9DCC8"),
          officeWindowMat(),
          officeWindowMat(),
        ]}
        castShadow
        receiveShadow
      />
      <Box s={[44.4, 0.6, 12.4]} p={[0, 13.9, 0]} c="#C8483F" />
      <Box s={[6, 4, 2]} p={[-12, 2, 7]} c="#E9DCC8" />
      <AtlasQuad cell={signCell("누리초등학교")} w={8} h={1.5} p={[0, 12.2, 6.05]} lit />
      <Slab s={[40, 18]} p={[0, 17]} c="#D9B98F" y={0.02} />
      <mesh
        geometry={torusGeo(7, 0.12)}
        rotation={[-Math.PI / 2, 0, 0]}
        scale={[2.2, 1, 1]}
        position={[0, 0.04, 17]}
        material={getMat("#FFFFFF")}
      />
      {[-17, 17].map((e) => (
        <group position={[e, 0, 17]} key={e}>
          <Box s={[0.1, 2.2, 0.1]} p={[0, 1.1, -1.5]} c="#F4F6FB" />
          <Box s={[0.1, 2.2, 0.1]} p={[0, 1.1, 1.5]} c="#F4F6FB" />
          <Box s={[0.1, 0.1, 3]} p={[0, 2.2, 0]} c="#F4F6FB" />
        </group>
      ))}
    </group>
  );
}
export function ParkedCar({ color: e = "#F4F6FA", kind: t = "sedan" }: any) {
  let n = t === "suv" ? 0.95 : 0.7;
  let r = getMat("#22262F", {
    rough: 0.9,
  });
  return (
    <group>
      <Box s={[1.8, 0.6, 4.4]} p={[0, 0.6, 0]} c={e} />
      <Box s={[1.6, n, t === "suv" ? 2.9 : 2.3]} p={[0, 0.9 + n / 2, t === "suv" ? -0.3 : -0.2]} c={e} />
      <Box
        s={[1.5, n * 0.6, 0.05]}
        p={[0, 0.95 + n / 2, t === "suv" ? 1.18 : 0.96]}
        m={glassBlueMat()}
        cast={false}
      />
      {[
        [0.8, 1.4],
        [-0.8, 1.4],
        [0.8, -1.4],
        [-0.8, -1.4],
      ].map(([e, t]: any, n) => (
        <Box s={[0.24, 0.62, 0.62]} p={[e, 0.31, t]} m={r} cast={false} key={n} />
      ))}
    </group>
  );
}
export const SIDEWALK = "#D9D4CB";
export const CURB = "#BFC4CE";
export const TOWN_CAR_COLORS = ["#F4F6FA", "#2D3445", "#B8C2D6", "#5D79E8", "#E45B4B", "#F4F6FA", "#7E889B"];
export const TOWN_SHOPS = {
  z: 74.5,
  front: 69,
  xs: [-440, -478, -516],
  post: -545,
};
export const TW_CHURCH_PT = {
  x: -447,
  z: 236,
};
export const TW_PARK_PT = {
  x: -345,
  z: 185,
};
export function Crosswalk({ x: e, z: t, along: n, n: r, len: i }: any) {
  let a = getMat("#FFFFFF", {
    rough: 0.9,
  });
  return (
    <group>
      {Array.from(
        {
          length: r,
        },
        (o, s) => {
          let c = (s - (r - 1) / 2) * 1.4;
          return n === "x" ? (
            <Slab s={[0.7, i]} p={[e + c, t]} m={a} y={0.034} key={s} />
          ) : (
            <Slab s={[i, 0.7]} p={[e, t + c]} m={a} y={0.034} key={s} />
          );
        },
      )}
    </group>
  );
}
export function TownParkedCars() {
  let e = useMemo(() => {
    let e = seededRandom(77);
    let t: any = [];
    for (let n = -553; n < -424; n += 2.7)
      TOWN_SHOPS.xs.some((e) => Math.abs(n - (e - 19)) < 3) ||
        (e() < 0.55 &&
          t.push({
            x: n,
            c: TOWN_CAR_COLORS[Math.floor(e() * TOWN_CAR_COLORS.length)],
            k: e() < 0.35 ? "suv" : "sedan",
          }));
    return t;
  }, []);
  return (
    <group>
      <Slab s={[132, 5.4]} p={[-489, 63.6]} c="#C7CDD9" y={0.015} />
      {Array.from(
        {
          length: 50,
        },
        (e, t) => -555 + t * 2.7,
      ).map((e) => (
        <Slab s={[0.1, 4.6]} p={[e, 63.6]} c="#FFFFFF" y={0.03} key={e} />
      ))}
      {e.map((e, t) => (
        <group
          position={[e.x + 1.35, 0, 63.6]}
          rotation={[0, Math.PI / 2 + (t % 2 ? Math.PI : 0), 0]}
          key={t}
        >
          <CarModel color={e.c} kind={e.k} />
        </group>
      ))}
    </group>
  );
}
export function TownShops() {
  let [e, t, n]: any = TOWN_SHOPS.xs;
  return (
    <group>
      <Slab s={[134, 2.7]} p={[-489, 67.6]} c={SIDEWALK} y={0.02} />
      <group position={[e, 0, TOWN_SHOPS.z]} rotation={[0, Math.PI, 0]}>
        <MixedUseBuilding
          shops={["누리치킨", "카페 하루", "온누리약국"]}
          upper={["누리 수학학원", "하늘 영어"]}
          floors={3}
          color="#EDE6DC"
        />
      </group>
      <group position={[t, 0, TOWN_SHOPS.z]} rotation={[0, Math.PI, 0]}>
        <MixedUseBuilding
          shops={["분식 꼬마김밥", "엄마손 반찬", "누리마트"]}
          upper={["바른 치과", "튼튼 소아과"]}
          floors={4}
          color="#E6E9F2"
        />
      </group>
      <group position={[n, 0, TOWN_SHOPS.z]} rotation={[0, Math.PI, 0]}>
        <MixedUseBuilding
          shops={["행복 부동산", "누리 꽃집", "동네 정육점"]}
          upper={["태권도 누리관", "피아노 교습소"]}
          floors={3}
          color="#F0E7DA"
        />
      </group>
      <group position={[TOWN_SHOPS.post, 0, TOWN_SHOPS.z]} rotation={[0, Math.PI, 0]}>
        <PostCenter />
      </group>
      <group position={[e + 10, 0, TOWN_SHOPS.front - 0.8]} rotation={[0, Math.PI, 0]}>
        <Pharmacy />
      </group>
      {[0, 1, 2].map((t) => (
        <group
          position={[e + 6.4 - t * 1.1, 0, TOWN_SHOPS.front - 1.6]}
          rotation={[0, Math.PI + 0.15, 0]}
          key={t}
        >
          <MailCart box={["#E2453C", "#2F55E6", "#13A39A"][t]} />
        </group>
      ))}
      <group position={[t - 9, 0, 63.4]} rotation={[0, Math.PI, 0]}>
        <ParkedVan color="#F4F6FA" ev load={5} />
      </group>
      <group position={[TOWN_SHOPS.post - 2, 0, 63.4]} rotation={[0, Math.PI, 0]}>
        <ParkedBike color="#F4F6FA" stripe="#D9531E" />
      </group>
      {Array.from(
        {
          length: 42,
        },
        (e, t) => -554 + t * 3.2,
      ).map((e) => (
        <group position={[e, 0, 66.4]} key={e}>
          <Bollard />
        </group>
      ))}
      {[e - 14, t + 14, n - 14].map((e) => (
        <group position={[e, 0, TOWN_SHOPS.front - 0.6]} rotation={[0, Math.PI, 0]} key={e}>
          <Planter />
        </group>
      ))}
      {[t + 15.5, t + 16.2, n + 15.6].map((e, t) => (
        <group position={[e, 0, 67.4]} rotation={[0, 0.3 * t, 0]} key={e}>
          <Bench color={t % 2 ? "#F2B92B" : "#35D07F"} />
        </group>
      ))}
    </group>
  );
}
