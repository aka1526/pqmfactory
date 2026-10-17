import { ChevronDownIcon, ChevronUpIcon } from "lucide-react";
import { useState } from "react";
import { MachineCard } from "@/factory/production";
import { useFactory } from "@/factory/store";
import { tr } from "@/lib/i18n";
import { dockInfo } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import {
  AircraftCard,
  ChargerCard,
  DockCard,
  EquipCard,
  ForkliftCard,
  MoverCard,
  PalletCard,
  PortEquipCard,
  RobotCard,
  SorterOrCraneCard,
} from "@/ui/inspector/entity-cards";
import { FleetOverviewCard, JourneyCard, ReturnStoryCard, StoryCard } from "@/ui/inspector/journey-cards";
import { SiteCard } from "@/ui/inspector/site-card";
import { VehicleCard } from "@/ui/inspector/vehicle-card";
export function Inspector() {
  useUi((e) => e.tick);
  // folded: the card shrinks to a small button so the map behind it is visible
  const [folded, setFolded] = useState(false);
  let e = useUi((e) => e.selected);
  let t = useUi((e) => e.site);
  let machineId = useFactory((s) => s.inspectId);
  // With nothing selected the factory view shows no default card any more (picked entities and
  // machines still open their cards); the network view keeps its fleet overview.
  let n = useUi((e) => e.view) === "network" ? <FleetOverviewCard /> : null;
  if (e?.kind === "vehicle") {
    let t = sim.vehicle(e.id);
    t && (n = <VehicleCard v={t} />);
  } else
    e?.kind === "forklift" && sim.forklift(e.id)
      ? (n = <ForkliftCard id={e.id} />)
      : e?.kind === "pallet" && sim.pallets.get(e.id)
        ? (n = <PalletCard id={e.id} />)
        : e?.kind === "charger"
          ? (n = <ChargerCard id={e.id} />)
          : e?.kind === "dock" && dockInfo(e.id)
            ? (n = <DockCard id={e.id} />)
            : e?.kind === "sorter"
              ? (n = <SorterOrCraneCard id={e.id} />)
              : e?.kind === "crane"
                ? (n = <PortEquipCard id={e.id} />)
                : e?.kind === "aircraft"
                  ? (n = <AircraftCard id={e.id} />)
                  : e?.kind === "mover"
                    ? (n = <MoverCard id={e.id} />)
                    : e?.kind === "robot"
                      ? (n = <RobotCard id={e.id} />)
                      : e?.kind === "equip"
                        ? (n = <EquipCard id={e.id} />)
                        : e?.kind === "story"
                          ? (n =
                              e.id === "sea" || e.id === "air" ? (
                                <JourneyCard mode={e.id} />
                              ) : e.id === "ret" ? (
                                <ReturnStoryCard />
                              ) : (
                                <StoryCard />
                              ))
                          : e?.kind === "site" && (n = <SiteCard id={e.id} />);
  // A CNC machine picked on the map replaces whatever the panel was showing.
  if (machineId) n = <MachineCard />;
  const details = tr("상세 정보", "Details", "รายละเอียด");
  // Nothing picked and nothing to show: hide the panel entirely instead of an empty card.
  if (!machineId && !e && !n) return null;
  if (folded)
    return (
      <button
        type="button"
        onClick={() => setFolded(false)}
        aria-expanded={false}
        className="panel pointer-events-auto absolute right-4 top-[72px] z-20 flex h-9 items-center gap-1.5 px-3 text-[12px] font-semibold text-ink hover:text-brand"
      >
        {details}
        <ChevronDownIcon size={14} />
      </button>
    );
  return (
    <aside
      className="panel rise scroll-thin pointer-events-auto absolute right-4 top-[72px] z-20 w-[304px] overflow-y-auto p-3.5"
      style={{
        maxHeight: "calc(100vh - 72px - 262px - var(--tl, 0px))",
      }}
      aria-label={details}
      key={machineId ? `cnc-${machineId}` : e ? `${e.kind}-${e.id}` : `site-${t}`}
    >
      {/* fold button sits in the top-left corner, clear of each card's own close button */}
      <button
        type="button"
        onClick={() => setFolded(true)}
        aria-expanded
        aria-label={tr("카드 접기", "Collapse card", "หุบเก็บการ์ด")}
        title={tr("카드 접기", "Collapse card", "หุบเก็บการ์ด")}
        className="absolute left-1 top-1 z-10 grid h-5 w-5 place-items-center rounded-md text-faint hover:bg-line-2 hover:text-ink"
      >
        <ChevronUpIcon size={13} />
      </button>
      {n}
    </aside>
  );
}
