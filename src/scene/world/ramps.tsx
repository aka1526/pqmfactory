import { useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { Matrix4, Quaternion, Vector3 } from "three";
import { seededRandom } from "@/lib/random";
import { BoxTruckModel, CarModel, VanModel } from "@/scene/vehicles/models";
import { InstancedFleet } from "@/scene/world/infill";
import { infillParcels, localRoads } from "@/scene/world/terrain-data";
export function rampPath(e, t, n, r) {
  let i = 28.25;
  let a = i * 2 - 10;
  let o = a + (Math.PI * 5) / 2;
  let s = o * 4;
  let c = ((n % s) + s) % s;
  let l = Math.floor(c / o);
  c -= l * o;
  let u = [
    [1, 0],
    [0, 1],
    [-1, 0],
    [0, -1],
  ];
  let d = [
    [-23.25, -28.25],
    [i, -23.25],
    [23.25, i],
    [-28.25, 23.25],
  ];
  let [f, p]: any = u[l];
  let [m, h]: any = d[l];
  if (c < a) {
    r.x = e + m + f * c;
    r.z = t + h + p * c;
    r.h = Math.atan2(f, p);
    return;
  }
  let ee = (c - a) / 5;
  let [g, _]: any = u[(l + 1) % 4];
  let te = m + f * a;
  let ne = h + p * a;
  let re = te + g * 5;
  let ie = ne + _ * 5;
  let ae = Math.atan2(-_, -g) + ee * (f * _ - p * g > 0 ? 1 : -1);
  r.x = e + re + Math.cos(ae) * 5;
  r.z = t + ie + Math.sin(ae) * 5;
  let oe = f * Math.cos(ee) + g * Math.sin(ee);
  let se = p * Math.cos(ee) + _ * Math.sin(ee);
  r.h = Math.atan2(oe, se);
}
export function RampRoads() {
  let e = useThree((e) => e.controls) as any;
  let t = useMemo(() => {
    let e = localRoads();
    let t = new Set(e.map((e) => `${e.x0},${e.z0},${e.x1},${e.z1}`));
    let n = infillParcels().filter(
      (e) =>
        t.has(`${e.x - 30},${e.z - 30},${e.x + 30},${e.z - 30}`) &&
        t.has(`${e.x - 30},${e.z + 30},${e.x + 30},${e.z + 30}`) &&
        t.has(`${e.x - 30},${e.z - 30},${e.x - 30},${e.z + 30}`) &&
        t.has(`${e.x + 30},${e.z - 30},${e.x + 30},${e.z + 30}`),
    );
    let r = seededRandom(77);
    let i = n
      .map((e) => ({
        c: e,
        o: r(),
      }))
      .sort((e, t) => e.o - t.o)
      .slice(0, 30)
      .map((e) => e.c)
      .map((e, t) => {
        let n = r();
        let i = n < 0.5 ? 0 : n < 0.7 ? 1 : n < 0.87 ? 2 : 3;
        return {
          cx: e.x,
          cz: e.z,
          kind: i,
          s: r() * 400,
          speed: i === 3 ? 7 + r() * 2 : 8.5 + r() * 3,
          i: t,
        };
      });
    let a = [0, 0, 0, 0];
    let o = i.map((e) => a[e.kind]++);
    let s = ["#F4F6FA", "#2D3445", "#B8C2D6", "#E45B4B", "#5D79E8", "#8A94A8", "#1F2633", "#C9D3E6"];
    return {
      cars: i,
      counts: a,
      slot: o,
      colors: [
        i.filter((e) => e.kind === 0).map((e) => s[e.i % s.length]),
        i.filter((e) => e.kind === 1).map((e) => s[(e.i * 3) % s.length]),
        null,
        null,
      ],
    };
  }, []);
  let n = useMemo(
    () => [
      <CarModel color="#FFFFFF" kind="sedan" key={"s"} />,
      <CarModel color="#FFFFFF" kind="suv" key={"u"} />,
      <VanModel carrier="nuri" key={"v"} />,
      <BoxTruckModel carrier="hangil" key={"b"} />,
    ],
    [],
  );
  let r = useMemo(() => new Matrix4(), []);
  let i = useMemo(() => new Quaternion(), []);
  let o = useMemo(() => new Vector3(), []);
  let s = useMemo(() => new Vector3(1, 1, 1), []);
  let c = useMemo(() => new Vector3(0, 1, 0), []);
  let l = useMemo(
    () => ({
      x: 0,
      z: 0,
      h: 0,
    }),
    [],
  );
  let u = useRef(performance.now());
  return (
    <InstancedFleet
      kinds={n}
      counts={t.counts}
      colors={t.colors}
      shadows={false}
      visible={() => (e?.distance ?? 0) < 1600}
      update={(e) => {
        let n = performance.now();
        let a = Math.min(0.05, (n - u.current) / 1e3);
        u.current = n;
        t.cars.forEach((n, u) => {
          n.s += n.speed * a;
          rampPath(n.cx, n.cz, n.s, l);
          o.set(l.x, 0, l.z);
          i.setFromAxisAngle(c, l.h);
          r.compose(o, i, s);
          e(n.kind, t.slot[u], r);
        });
      }}
    />
  );
}
