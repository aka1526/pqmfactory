import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useState } from "react";
import { CameraRig, GroundPlane, InvalidateOnEnv, ShadowTuner, SimTicker } from "@/scene/camera/camera-rig";
import { Environment } from "@/scene/env/environment";
import { FactorySite } from "@/scene/factory/factory-site";
import { PillLabel, SelectionMarker } from "@/scene/overlay/selection";
import { FlowStepChips } from "@/ui/flow-strip";
export function Scene() {
  let [e, t]: any = useState(() => Math.min(1.5, window.devicePixelRatio || 1));
  return (
    <Canvas
      shadows={{
        type: 2,
      }}
      dpr={e}
      camera={{
        fov: 28,
        near: 1,
        // factory-only view: no distant world to draw, so the plane can end early
        far: 900,
        position: [120, 140, 160],
      }}
      gl={{
        antialias: true,
        toneMapping: 7,
        toneMappingExposure: 1,
      }}
    >
      <PerformanceMonitor
        onDecline={() => t((e) => Math.max(0.75, +(e - 0.25).toFixed(2)))}
        onIncline={() =>
          t((e) => Math.min(Math.min(1.5, window.devicePixelRatio || 1), +(e + 0.25).toFixed(2)))
        }
        flipflops={4}
        bounds={() => [24, 55]}
      />
      <color attach="background" args={["#E7EBF6"]} />
      <fog attach="fog" args={["#E7EBF6", 260, 750]} />
      <SimTicker />
      <InvalidateOnEnv />
      <ShadowTuner />
      <Environment />
      <CameraRig />
      <GroundPlane />
      <SelectionMarker />
      <PillLabel />
      <FlowStepChips />
      <FactorySite />
    </Canvas>
  );
}
