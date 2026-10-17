import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import { MeshStandardMaterial } from "three";
import { Html } from "@/three/html";
import { tr } from "@/lib/i18n";
import { INCIDENT_LINKS, LINK_NAMES, LINK_POS } from "@/lib/sim/incidents";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { stripeTex } from "@/three/canvas-textures";
import { Box, coneGeo, getMat, sphereGeo } from "@/three/materials";
export function IncidentMarker({ link: e }: any) {
  let t = useRef(null);
  let r = useRef(null);
  let i = useThree((e) => e.controls) as any;
  let o = useMemo(
    () =>
      new MeshStandardMaterial({
        map: stripeTex("#E8453C", "#FFFFFF"),
        roughness: 0.6,
      }),
    [],
  );
  let s = useMemo(
    () =>
      getMat("#FFB020", {
        emissive: "#FF9A00",
        emissiveIntensity: 2.2,
      }),
    [],
  );
  let c = useMemo(() => getMat("#7A5A20"), []);
  useFrame(({ clock: e }: any) => {
    let n = t.current;
    if (!n) return;
    let a = i?.distance ?? 150;
    n.scale.setScalar(Math.max(1, a / 110));
    r.current && (r.current.material = Math.sin(e.elapsedTime * 7) > 0 ? s : c);
  });
  let [l, u]: any = LINK_POS[e];
  return (
    <group ref={t} position={[l, 0, u]}>
      {[-1.6, 0, 1.6].map((e) => (
        <group position={[e, 0, 2.2]} key={e}>
          <mesh
            geometry={coneGeo(0.32, 0.9, 16)}
            position={[0, 0.45, 0]}
            material={getMat("#FF6A1F")}
            castShadow
          />
          <Box s={[0.7, 0.06, 0.7]} p={[0, 0.03, 0]} c="#22262F" />
        </group>
      ))}
      <mesh position={[0, 1.1, 0]} material={o} castShadow>
        <boxGeometry args={[3.6, 0.6, 0.12]} />
      </mesh>
      {[-1.5, 1.5].map((e) => (
        <Box s={[0.1, 1.4, 0.1]} p={[e, 0.7, 0]} c="#E9EDF5" key={e} />
      ))}
      <mesh ref={r} geometry={sphereGeo(0.26)} position={[0, 1.65, 0]} material={s} />
    </group>
  );
}
export function IncidentTag({ link: e, text: t }: any) {
  let [n, r]: any = LINK_POS[e];
  return (
    <group position={[n, 14, r]}>
      <Html
        center
        zIndexRange={[16, 0]}
        style={{
          pointerEvents: "none",
        }}
      >
        <div className="incident-tag">
          {"⚠ "}
          {LINK_NAMES[e]}
          {" · "}
          {t}
        </div>
      </Html>
    </group>
  );
}
export function Incidents() {
  useUi((e) => e.tick);
  let e = new Map();
  for (let t of sim.incidents) {
    let n =
      t.applied?.link ??
      (t.state === "confirm" && t.ai && INCIDENT_LINKS.includes(t.ai.link) ? t.ai.link : null);
    n &&
      !e.has(n) &&
      (t.state === "active"
        ? e.set(
            n,
            n === "port_crane"
              ? tr(
                  `크레인 속도 ${Math.round(sim.port.windFactor * 100)}%`,
                  `Crane speed ${Math.round(sim.port.windFactor * 100)}%`,
                  `ความเร็วเครน ${Math.round(sim.port.windFactor * 100)}%`,
                )
              : tr(
                  `속도 ${Math.round(sim.linkFactor[n] * 100)}%`,
                  `Speed ${Math.round(sim.linkFactor[n] * 100)}%`,
                  `ความเร็ว ${Math.round(sim.linkFactor[n] * 100)}%`,
                ),
          )
        : t.state === "confirm" && e.set(n, tr("확인 필요", "Needs review", "ต้องตรวจสอบ")));
  }
  return (
    <group>
      {[...e.entries()].map(([e, t]: any) => (
        <group key={e}>
          <IncidentMarker link={e} />
          <IncidentTag link={e} text={t} />
        </group>
      ))}
    </group>
  );
}
