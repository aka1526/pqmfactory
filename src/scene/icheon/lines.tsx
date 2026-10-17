import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { Color, DynamicDrawUsage, InstancedMesh, MeshStandardMaterial, Object3D } from "three";
import { IC_LINES_LAYOUT } from "@/lib/sim/icheon-lines";
import { sim } from "@/lib/sim/world";
import { IC_LAYOUT } from "@/lib/sites/icheon-layout";
import { Workbench } from "@/scene/structures/structures";
import { Baked } from "@/scene/vehicles/models";
import { canvasTex } from "@/three/canvas-textures";
import { Box, Cyl, UNIT_BOX, getMat, roundedBoxGeo } from "@/three/materials";
import { everyNth } from "@/three/uv-helpers";
export const SORT_BOX_COLORS = ["#D7A86E", "#C99A60", "#E2BC88", "#F1F3F8"];
export const SORT_BOX_COUNT = 64;
export function shoeSorterTex() {
  return canvasTex(
    "shoe-sorter",
    128,
    32,
    (e, t, n) => {
      e.fillStyle = "#AEB6C6";
      e.fillRect(0, 0, t, n);
      for (let r = 0; r < t; r += 8) {
        e.fillStyle = "#C9D0DC";
        e.fillRect(r, 0, 6, n);
        e.fillStyle = "#2F55E6";
        e.fillRect(r + 1, n * 0.12, 4, 4);
      }
    },
    {
      repeat: [(IC_LINES_LAYOUT.x1 - IC_LINES_LAYOUT.x0) / 4, 1],
    },
  );
}
export function chuteRollersTex(e) {
  return canvasTex(
    `chute-rollers-${e}`,
    32,
    64,
    (e, t, n) => {
      e.fillStyle = "#7C8597";
      e.fillRect(0, 0, t, n);
      for (let r = 0; r < n; r += 8) {
        e.fillStyle = "#C3CAD7";
        e.fillRect(0, r, t, 5);
      }
    },
    {
      repeat: [1, e],
    },
  );
}
export function IcLinesSorter() {
  let e = IC_LINES_LAYOUT.x1 - IC_LINES_LAYOUT.x0;
  let t = (IC_LINES_LAYOUT.x0 + IC_LINES_LAYOUT.x1) / 2;
  let n = useMemo(() => {
    let e = new MeshStandardMaterial({
      map: shoeSorterTex(),
      roughness: 0.45,
      metalness: 0.25,
    });
    e.userData.noSnow = true;
    let t = getMat("#5F6B82");
    return [t, t, e, t, t, t];
  }, []);
  let r = IC_LINES_LAYOUT.chuteZ1 - IC_LINES_LAYOUT.z + 0.3;
  let i = useMemo(() => {
    let e = new MeshStandardMaterial({
      map: chuteRollersTex(6),
      roughness: 0.4,
      metalness: 0.3,
    });
    let t = getMat("#9AA4B8");
    return [t, t, e, t, t, t];
  }, []);
  let a = IC_LINES_LAYOUT.z - IC_LINES_LAYOUT.inZ0 + 0.6;
  let o = Math.atan2(IC_LINES_LAYOUT.y - IC_LINES_LAYOUT.chuteY1, r);
  return (
    <Baked>
      <mesh
        geometry={UNIT_BOX}
        position={[t, IC_LINES_LAYOUT.y - 0.12, IC_LINES_LAYOUT.z]}
        scale={[e, 0.14, 0.95]}
        material={n}
        receiveShadow
        castShadow
      />
      {[-0.52, 0.52].map((n) => (
        <Box
          s={[e, 0.16, 0.06]}
          p={[t, IC_LINES_LAYOUT.y - 0.02, IC_LINES_LAYOUT.z + n]}
          c="#3B4252"
          key={n}
        />
      ))}
      {Array.from(
        {
          length: Math.floor(e / 3) + 1,
        },
        (e, t) => IC_LINES_LAYOUT.x0 + 0.3 + t * 3,
      ).map((e) => (
        <group key={e}>
          <Box
            s={[0.08, IC_LINES_LAYOUT.y - 0.2, 0.08]}
            p={[e, (IC_LINES_LAYOUT.y - 0.2) / 2, IC_LINES_LAYOUT.z - 0.4]}
            c="#8A94A8"
          />
          <Box
            s={[0.08, IC_LINES_LAYOUT.y - 0.2, 0.08]}
            p={[e, (IC_LINES_LAYOUT.y - 0.2) / 2, IC_LINES_LAYOUT.z + 0.4]}
            c="#8A94A8"
          />
        </group>
      ))}
      <mesh
        geometry={UNIT_BOX}
        position={[
          IC_LINES_LAYOUT.inX,
          IC_LINES_LAYOUT.y - 0.12,
          (IC_LINES_LAYOUT.inZ0 + IC_LINES_LAYOUT.z) / 2 - 0.3,
        ]}
        scale={[0.95, 0.14, a]}
        material={n}
      />
      {[-0.52, 0.52].map((e) => (
        <Box
          s={[0.06, 0.16, a]}
          p={[
            IC_LINES_LAYOUT.inX + e,
            IC_LINES_LAYOUT.y - 0.02,
            (IC_LINES_LAYOUT.inZ0 + IC_LINES_LAYOUT.z) / 2 - 0.3,
          ]}
          c="#3B4252"
          key={e}
        />
      ))}
      <group position={[IC_LINES_LAYOUT.inX, 0.15, -21.8]} rotation={[0, Math.PI / 2, 0]}>
        <Workbench />
      </group>
      <Box
        s={[0.12, 1.3, 0.12]}
        p={[IC_LINES_LAYOUT.x0 + 4, IC_LINES_LAYOUT.y + 0.55, IC_LINES_LAYOUT.z - 0.62]}
        c="#3B4252"
      />
      <Box
        s={[0.12, 1.3, 0.12]}
        p={[IC_LINES_LAYOUT.x0 + 4, IC_LINES_LAYOUT.y + 0.55, IC_LINES_LAYOUT.z + 0.62]}
        c="#3B4252"
      />
      <Box
        s={[0.5, 0.22, 1.36]}
        p={[IC_LINES_LAYOUT.x0 + 4, IC_LINES_LAYOUT.y + 1.25, IC_LINES_LAYOUT.z]}
        c="#2F55E6"
      />
      {IC_LAYOUT.lines.map((e) => (
        <group key={e}>
          <mesh
            geometry={UNIT_BOX}
            position={[
              e,
              (IC_LINES_LAYOUT.y + IC_LINES_LAYOUT.chuteY1) / 2 - 0.12,
              (IC_LINES_LAYOUT.z + IC_LINES_LAYOUT.chuteZ1) / 2 + 0.15,
            ]}
            rotation={[-o, 0, 0]}
            scale={[1.05, 0.1, r]}
            material={i}
            castShadow
            receiveShadow
          />
          {[-0.56, 0.56].map((t) => (
            <Box
              s={[0.05, 0.22, r]}
              p={[
                e + t,
                (IC_LINES_LAYOUT.y + IC_LINES_LAYOUT.chuteY1) / 2 - 0.02,
                (IC_LINES_LAYOUT.z + IC_LINES_LAYOUT.chuteZ1) / 2 + 0.15,
              ]}
              r={[-o, 0, 0]}
              c="#F2B92B"
              key={t}
            />
          ))}
          <Cyl
            rt={0.04}
            h={IC_LINES_LAYOUT.chuteY1}
            p={[e - 0.5, IC_LINES_LAYOUT.chuteY1 / 2, IC_LINES_LAYOUT.chuteZ1]}
            c="#8A94A8"
          />
          <Cyl
            rt={0.04}
            h={IC_LINES_LAYOUT.chuteY1}
            p={[e + 0.5, IC_LINES_LAYOUT.chuteY1 / 2, IC_LINES_LAYOUT.chuteZ1]}
            c="#8A94A8"
          />
          <Box s={[0.3, 0.3, 0.06]} p={[e, IC_LINES_LAYOUT.y + 0.55, IC_LINES_LAYOUT.z - 0.62]} c="#22B07D" />
          <Cyl rt={0.03} h={0.6} p={[e, IC_LINES_LAYOUT.y + 0.25, IC_LINES_LAYOUT.z - 0.62]} c="#3B4252" />
        </group>
      ))}
    </Baked>
  );
}
export function IcLineBoxes() {
  let e = useMemo(() => {
    let e = new InstancedMesh(
      roundedBoxGeo(0.5, 0.34, 0.42, 0.04, 1),
      getMat("#ffffff", {
        rough: 0.8,
      }),
      SORT_BOX_COUNT,
    );
    e.castShadow = true;
    e.instanceMatrix.setUsage(DynamicDrawUsage);
    let t = new Color();
    for (let n = 0; n < SORT_BOX_COUNT; n++) e.setColorAt(n, t.set(SORT_BOX_COLORS[0]));
    return e;
  }, []);
  let t = useMemo(() => new Object3D(), []);
  let r = useMemo(() => new Color(), []);
  useFrame(() => {
    let n = sim.icSort.boxes;
    let i = Math.min(SORT_BOX_COUNT, n.length);
    for (let a = 0; a < i; a++) {
      let i = n[a];
      t.position.set(i.x, i.y + 0.17, i.z);
      t.rotation.set(0, i.stage === 0 ? Math.PI / 2 : i.push * 0.5, 0);
      t.updateMatrix();
      e.setMatrixAt(a, t.matrix);
      e.setColorAt(a, r.set(SORT_BOX_COLORS[i.tint]));
    }
    e.count = i;
    e.instanceMatrix.needsUpdate = true;
    everyNth(e);
    e.instanceColor && (e.instanceColor.needsUpdate = true);
  });
  return <primitive object={e} />;
}
export function IcCartons() {
  let e = IC_LAYOUT.lines.length;
  let {
    cartons: t,
    queue: r,
    bases: i,
  }: any = useMemo(() => {
    let t = new InstancedMesh(
      roundedBoxGeo(0.5, 0.54, 0.5, 0.03, 1),
      getMat("#D7A86E", {
        rough: 0.8,
      }),
      e * IC_LINES_LAYOUT.PER,
    );
    let n = new InstancedMesh(
      roundedBoxGeo(0.5, 0.34, 0.42, 0.04, 1),
      getMat("#ffffff", {
        rough: 0.8,
      }),
      e * IC_LINES_LAYOUT.QMAX,
    );
    let r = new InstancedMesh(
      UNIT_BOX,
      getMat("#B98A55", {
        rough: 0.85,
      }),
      e,
    );
    t.castShadow = n.castShadow = true;
    r.receiveShadow = true;
    let i = new Color();
    for (let n = 0; n < e * IC_LINES_LAYOUT.PER; n++) t.setColorAt(n, i.set(SORT_BOX_COLORS[(n * 7) % 3]));
    for (let t = 0; t < e * IC_LINES_LAYOUT.QMAX; t++) n.setColorAt(t, i.set(SORT_BOX_COLORS[(t * 5) % 4]));
    for (let e of [t, n, r]) {
      e.instanceMatrix.setUsage(DynamicDrawUsage);
      e.frustumCulled = false;
    }
    return {
      cartons: t,
      queue: n,
      bases: r,
    };
  }, [e]);
  let a = useMemo(() => new Object3D(), []);
  let o = Math.atan2(
    IC_LINES_LAYOUT.y - IC_LINES_LAYOUT.chuteY1,
    IC_LINES_LAYOUT.chuteZ1 - IC_LINES_LAYOUT.z + 0.3,
  );
  useFrame(() => {
    let e = sim.icSort;
    let n = 0;
    let s = 0;
    let c = 0;
    let l = IC_LAYOUT.rollerY + 0.02;
    IC_LAYOUT.lines.forEach((u, d) => {
      if (e.headClear[d]) {
        a.position.set(u, l + 0.07, IC_LINES_LAYOUT.headZ);
        a.rotation.set(0, 0, 0);
        a.scale.set(1.1, 0.14, 1.1);
        a.updateMatrix();
        i.setMatrixAt(c++, a.matrix);
        let r = e.stackOf(d);
        a.scale.set(1, 1, 1);
        for (let e = 0; e < r; e++) {
          let r = Math.floor(e / 4);
          let i = e % 4;
          a.position.set(
            u + (i % 2 ? 0.26 : -0.26),
            l + 0.14 + 0.27 + r * 0.54,
            IC_LINES_LAYOUT.headZ + (i < 2 ? -0.26 : 0.26),
          );
          a.updateMatrix();
          t.setMatrixAt(n++, a.matrix);
        }
      }
      let f = e.queueOf(d);
      for (let e = 0; e < f; e++) {
        let t = IC_LINES_LAYOUT.chuteZ1 - 0.25 - e * IC_LINES_LAYOUT.QSTEP;
        let n = Math.min(1, (t - IC_LINES_LAYOUT.z) / (IC_LINES_LAYOUT.chuteZ1 - IC_LINES_LAYOUT.z));
        a.position.set(u, IC_LINES_LAYOUT.y + (IC_LINES_LAYOUT.chuteY1 - IC_LINES_LAYOUT.y) * n + 0.17, t);
        a.rotation.set(-o, 0, 0);
        a.scale.set(1, 1, 1);
        a.updateMatrix();
        r.setMatrixAt(s++, a.matrix);
      }
    });
    t.count = n;
    r.count = s;
    i.count = c;
    for (let e of [t, r, i]) e.instanceMatrix.needsUpdate = true;
  });
  return (
    <group>
      <primitive object={i} />
      <primitive object={t} />
      <primitive object={r} />
    </group>
  );
}
export function IcLines() {
  return (
    <group>
      <IcLinesSorter />
      <IcLineBoxes />
      <IcCartons />
    </group>
  );
}
