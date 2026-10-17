import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useMemo, useState } from "react";
import { GJ_ENTRY, GJ_SITE } from "@/lib/sites/gonjiam-layout";
import { AirportAnimations } from "@/scene/airport/aircraft";
import { AirportRoads } from "@/scene/airport/site";
import { GateBarriers, InAnimations, NetworkPins } from "@/scene/anim/site-animations";
import { PortAnimations, RailAnimations, TownPiles } from "@/scene/busan/animations";
import { RailTrain } from "@/scene/busan/rail-train";
import { BsSite, RailYard } from "@/scene/busan/site";
import { CameraRig, GroundPlane, InvalidateOnEnv, ShadowTuner, SimTicker } from "@/scene/camera/camera-rig";
import { DjPallets, DjSite } from "@/scene/daejeon/site";
import { Environment } from "@/scene/env/environment";
import { FactorySite } from "@/scene/factory/factory-site";
import { GjStorageHall, OfficeBlock } from "@/scene/gonjiam/buildings";
import { HubSorterGroup } from "@/scene/gonjiam/hub-sorter";
import { GjRoads } from "@/scene/gonjiam/roads";
import { GjSigns, GjYard } from "@/scene/gonjiam/yard";
import { InSite } from "@/scene/incheon/site";
import { Incidents } from "@/scene/overlay/incidents";
import {
  FlowLines,
  JourneyTags,
  NetworkFlows,
  PillLabel,
  PortChips,
  RouteLine,
  SelectionMarker,
  SiteChips,
  StoryArrows,
  VehicleChips,
} from "@/scene/overlay/selection";
import { RestAreas } from "@/scene/rest-area/site";
import { TownParcels } from "@/scene/town/parcels";
import { Movers } from "@/scene/town/people";
import { TownRoads } from "@/scene/town/roads";
import { TownSite } from "@/scene/town/streets";
import {
  BackgroundCars,
  Chargers,
  ContainerStacks,
  DockDoors,
  DoorsAndDocks,
  Forklifts,
  SorterBoxes,
  StagedPallets,
  TownAptBlocks,
  Vehicles,
} from "@/scene/vehicles/fleet";
import { Baked } from "@/scene/vehicles/models";
import { GasStation } from "@/scene/world/gas-station";
import {
  Billboards,
  HighwayBarriers,
  HighwayLamps,
  InterchangeSigns,
  LAMP_SPOTS,
} from "@/scene/world/highway-props";
import { Infill, LocalRoads } from "@/scene/world/infill";
import { Bridge, OffmapCity, TollGates } from "@/scene/world/offmap";
import { RampRoads } from "@/scene/world/ramps";
import { TerrainGroup } from "@/scene/world/terrain";
import { treeSpots } from "@/scene/world/terrain-data";
import { Fence, Trees } from "@/scene/world/trees";
import { FlowStepChips } from "@/ui/flow-strip";
export function WorldTrees() {
  let e = useMemo(treeSpots, []);
  return (
    <>
      <Baked>
        <GjRoads />
      </Baked>
      <GroundPlane />
      <Baked>
        <Fence
          x0={GJ_SITE.x0}
          x1={GJ_SITE.x1}
          z0={GJ_SITE.z0}
          z1={GJ_SITE.z1}
          gaps={[
            {
              side: "S",
              from: GJ_ENTRY.x - 3.6,
              to: GJ_ENTRY.x + 3.6,
            },
          ]}
        />
        <GjYard />
      </Baked>
      <Trees spots={e} />
      <Infill />
      <LocalRoads />
      <RampRoads />
      <Baked>
        <TownAptBlocks />
        <ContainerStacks />
        <GjStorageHall />
        <OfficeBlock p={[44, 9]} />
      </Baked>
      <BackgroundCars />
      <DoorsAndDocks />
      <HubSorterGroup />
      <AirportRoads />
      <AirportAnimations />
      <Movers />
      <TownParcels />
      <Incidents />
      <RailAnimations />
      <GateBarriers />
      <NetworkPins />
      <InSite />
      <DjSite />
      <DjPallets />
      <InAnimations />
      <TownRoads />
      <TownSite />
      <TownPiles />
      <BsSite />
      <PortAnimations />
      <RailYard />
      <RailTrain />
      <Bridge />
      <OffmapCity />
      <TollGates />
      <TerrainGroup />
      <GjSigns />
      <HighwayLamps spots={LAMP_SPOTS} />
      <Billboards />
      <InterchangeSigns />
      <HighwayBarriers />
      <GasStation p={[-310, 72]} />
      <RestAreas />
      <Chargers />
      <StagedPallets />
      <Vehicles />
      <Forklifts />
      <DockDoors />
      <SorterBoxes />
    </>
  );
}
export function Scene() {
  let [e, t]: any = useState(() => Math.min(2, window.devicePixelRatio || 1));
  return (
    <Canvas
      shadows={{
        type: 2,
      }}
      dpr={e}
      camera={{
        fov: 28,
        near: 1,
        far: 5e3,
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
          t((e) => Math.min(Math.min(2, window.devicePixelRatio || 1), +(e + 0.25).toFixed(2)))
        }
        flipflops={4}
        bounds={() => [24, 55]}
      />
      <color attach="background" args={["#E7EBF6"]} />
      <fog attach="fog" args={["#E7EBF6", 320, 900]} />
      <SimTicker />
      <InvalidateOnEnv />
      <ShadowTuner />
      <Environment />
      <CameraRig />
      <WorldTrees />
      <SelectionMarker />
      <PillLabel />
      <RouteLine />
      <StoryArrows />
      <VehicleChips />
      <PortChips />
      <FlowStepChips />
      <JourneyTags />
      <SiteChips />
      <FactorySite />
      <NetworkFlows />
      <FlowLines />
    </Canvas>
  );
}
