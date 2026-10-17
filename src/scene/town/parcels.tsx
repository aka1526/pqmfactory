import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { Color, DynamicDrawUsage, InstancedMesh, MeshBasicMaterial, Object3D } from "three";
import { RECYCLE_IDS, RECYCLE_POS, TW_PILE_STOPS } from "@/lib/sim/town-piles";
import { sim } from "@/lib/sim/world";
import { TW_LAYOUT, TW_STOPS } from "@/lib/sites/town-layout";
import { useUi } from "@/store/ui-store";
import { UNIT_BOX, getMat, roundedBoxGeo } from "@/three/materials";
export const PILE_COLORS = ["#D7A86E", "#C99A60", "#F1F3F8", "#E2BC88", "#B9C7DC"];
export const PILE_COUNT = 220;
export function stopDropPos(e, t) {
  let n = TW_STOPS[e];
  if (!n) return null;
  if (e.startsWith("A")) {
    let e = n.door.z < TW_LAYOUT.apt.roadZ;
    let r = n.door.x;
    return t === "door"
      ? e
        ? [r - 1.3, 0.16, TW_LAYOUT.northZ + 7.75]
        : [r + 1.3, 0.16, TW_LAYOUT.southZ - 7.75]
      : e
        ? [r + 8.9, 0, TW_LAYOUT.northZ + 9.2]
        : [r + 8.9, 0, TW_LAYOUT.southZ - 9.2];
  }
  return e.startsWith("V")
    ? t === "door"
      ? [TW_LAYOUT.villaX - 5, 0, n.door.z + 2.2]
      : null
    : e === "STORE" && t === "door"
      ? [-378.3, 0, TW_LAYOUT.store.z + 3.2]
      : null;
}
export function lockerPos(e) {
  if (e === "LOCK")
    return {
      x: TW_LAYOUT.locker.x,
      z: TW_LAYOUT.locker.z,
      rot: 0,
      s: 1,
    };
  let t = ["A101", "A102", "A103"].includes(e);
  let n = TW_STOPS[e].door.x - 7;
  return t
    ? {
        x: n,
        z: TW_LAYOUT.northZ + 6.2,
        rot: Math.PI,
        s: 0.7,
      }
    : {
        x: n,
        z: TW_LAYOUT.southZ - 6.2,
        rot: 0,
        s: 0.7,
      };
}
export const LOCKER_CELLS: any = [];
for (let e = 0; e < 6; e++)
  for (let t = 0; t < 5; t++)
    (e === 2 && t < 3) ||
      LOCKER_CELLS.push([1.6 - ((14 + e * 82 + 65) / 512) * 3.2, 2.2 - ((54 + t * 56 + 26) / 340) * 2.2]);
export const LOCKER_ORDER = LOCKER_CELLS.map((e, t) => t).sort((e, t) => ((e * 37) % 29) - ((t * 37) % 29));
export function ParcelPiles() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(0.5, 0.36, 0.42, 0.04, 1),
      getMat("#ffffff", {
        rough: 0.8,
      }),
      PILE_COUNT,
    );
    e.castShadow = true;
    e.instanceMatrix.setUsage(DynamicDrawUsage);
    let t = new Color();
    for (let n = 0; n < PILE_COUNT; n++) e.setColorAt(n, t.set(PILE_COLORS[(n * 7) % PILE_COLORS.length]));
    e.count = 0;
    return e;
  }, []);
  let t = useMemo(() => new Object3D(), []);
  useFrame(() => {
    let n = sim.town;
    let r = 0;
    let i = (n, i, a) => {
      for (let o = 0; o < i && r < PILE_COUNT; o++) {
        let i = o % 2;
        let s = Math.floor(o / 2) % 2;
        let c = Math.floor(o / 4);
        t.position.set(n[0] + (i - 0.5) * 0.54, n[1] + 0.18 + c * 0.37, n[2] + (s - 0.5) * 0.46);
        t.rotation.set(0, a + ((o * 13) % 7) * 0.04, 0);
        t.updateMatrix();
        e.setMatrixAt(r++, t.matrix);
      }
    };
    for (let e of Object.keys(n.piles)) {
      let t = n.piles[e];
      let r = stopDropPos(e, "door");
      r && t.door && i(r, t.door, 0);
      let a = stopDropPos(e, "guard");
      a && t.guard && i(a, t.guard, Math.PI / 2);
    }
    let a = stopDropPos("STORE", "door");
    a && i(a, n.storeDrop, 0);
    r !== e.count && (e.count = r);
    e.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={e} />;
}
export function LockerDoors() {
  let e = TW_PILE_STOPS.length * 27;
  let { mesh: t, last: r }: any = useMemo(() => {
    let t = new InstancedMesh(
      UNIT_BOX,
      new MeshBasicMaterial({
        color: "#ffffff",
        toneMapped: false,
      }),
      e,
    );
    let n = new Object3D();
    let r = new Color("#35D07F");
    TW_PILE_STOPS.forEach((e, i) => {
      let a = lockerPos(e);
      let o = Math.cos(a.rot);
      LOCKER_CELLS.forEach(([e, s]: any, c) => {
        let l = e * a.s;
        let u = -0.37 * a.s;
        n.position.set(a.x + l * o + u * Math.sin(a.rot), s * a.s, a.z - l * Math.sin(a.rot) + u * o);
        n.rotation.set(0, a.rot, 0);
        n.scale.set(0.09 * a.s, 0.11 * a.s, 0.02);
        n.updateMatrix();
        t.setMatrixAt(i * 27 + c, n.matrix);
        t.setColorAt(i * 27 + c, r);
      });
    });
    return {
      mesh: t,
      last: TW_PILE_STOPS.map(() => -1),
    };
  }, [e]);
  let i = useMemo(() => new Color("#E8453C"), []);
  let a = useMemo(() => new Color("#35D07F"), []);
  useFrame(() => {
    let e = false;
    TW_PILE_STOPS.forEach((n, o) => {
      let s = sim.town.lockers[n] ?? 0;
      s !== r[o] &&
        ((r[o] = s), (e = true), LOCKER_ORDER.forEach((e, n) => t.setColorAt(o * 27 + e, n < s ? i : a)));
    });
    e && t.instanceColor && (t.instanceColor.needsUpdate = true);
  });
  return <primitive object={t} />;
}
export function RecycleBins() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(1, 1, 1, 0.08, 1),
      getMat("#C99A60", {
        rough: 0.95,
      }),
      RECYCLE_IDS.length,
    );
    e.castShadow = true;
    return e;
  }, []);
  let t = useMemo(() => new Object3D(), []);
  useFrame(() => {
    RECYCLE_IDS.forEach((n, r) => {
      let [i, a]: any = RECYCLE_POS[n];
      let o = 0.15 + sim.town.recycle[n] * 1.5;
      t.position.set(i - 1.6, o / 2, a);
      t.rotation.set(0, 0.08 * r, 0);
      t.scale.set(1.5, o, 1.6);
      t.updateMatrix();
      e.setMatrixAt(r, t.matrix);
    });
    e.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={e} />;
}
export function TownParcels() {
  return useUi((e) => e.view) === "network" ? null : (
    <group>
      <ParcelPiles />
      <LockerDoors />
      <RecycleBins />
    </group>
  );
}
