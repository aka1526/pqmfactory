import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { LAND } from "@/factory/catalog";
import { FactoryModel } from "@/factory/scene";
import { useFactory, type FactoryItem } from "@/factory/store";
import { FACTORY_PLOT } from "@/scene/world/terrain-data";
import { useUi } from "@/store/ui-store";
import { getMat } from "@/three/materials";

function flyTo(x: number, z: number, d: number) {
  const ui = useUi.getState();
  useUi.setState({
    selected: null,
    follow: false,
    view: "site",
    cam: { cmd: "zone", x, z, d, n: (ui.cam?.n ?? 0) + 1 },
  });
}

/** Fly the control-room camera to the factory plot. */
export function flyToFactory() {
  flyTo(FACTORY_PLOT.x, FACTORY_PLOT.z, 210);
}

/** Pick a machine from a list: show its card and bring the control-room camera to it. */
export function showMachineInWorld(item: FactoryItem) {
  useFactory.getState().setInspect(item.id);
  flyTo(FACTORY_PLOT.x + item.x, FACTORY_PLOT.z + item.z, 60);
}

/**
 * The CNC factory inside the logistics world. It draws the layout saved by the editor at
 * /factory, on its own plot north of the Gonjiam hub. The control room opens looking at it.
 */
export function FactorySite() {
  const controls = useThree((s) => s.controls) as any;
  // The control room opens on the factory: fly there once the camera rig has settled.
  useEffect(() => {
    if (!controls) return;
    const t = setTimeout(flyToFactory, 700);
    return () => clearTimeout(t);
  }, [controls]);
  // Only one thing is highlighted at a time: choosing a vehicle or site drops the machine card.
  const selected = useUi((s) => s.selected);
  useEffect(() => {
    if (selected) useFactory.getState().setInspect(null);
  }, [selected]);
  const { x, z, w, d } = FACTORY_PLOT;
  return (
    <group position={[x, 0, z]}>
      {/* paved plot, the factory land on top of it, and a driveway out to the block road */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.03} material={getMat("#D9DEE8", { rough: 0.95 })}>
        <planeGeometry args={[w, d]} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} position-y={0.05} material={getMat("#E9ECF3", { rough: 0.95 })}>
        <planeGeometry args={[LAND.w, LAND.d]} />
      </mesh>
      <mesh
        rotation-x={-Math.PI / 2}
        position={[0, 0.06, LAND.d / 2 + (d - LAND.d) / 4 + 2]}
        material={getMat("#C5CBDA", { rough: 0.95 })}
      >
        <planeGeometry args={[8, (d - LAND.d) / 2 + 12]} />
      </mesh>
      <group position-y={0.06}>
        <FactoryModel />
      </group>
    </group>
  );
}
