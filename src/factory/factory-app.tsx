"use client";
import { useEffect } from "react";
import { FactoryScene } from "@/factory/scene";
import { FactoryHeader, ItemInspector, Palette } from "@/factory/ui";
import { syncLayoutFromServer, useFactory } from "@/factory/store";
import { useFaults } from "@/factory/faults";
import { LANG, tr } from "@/lib/i18n";

/** CNC factory layout editor: a 3D plot where buildings and machines can be added, moved and removed. */
export function FactoryApp() {
  useEffect(() => {
    void syncLayoutFromServer();
    // the editor is for arranging the layout, so it stays still: animation lives in the monitoring views
    useFactory.setState({ animate: false });
    // no simulated breakdowns while arranging the layout; the monitoring views keep their own setting
    const wasRandom = useFaults.getState().random;
    useFaults.setState({ random: false });
    document.documentElement.lang = LANG;
    document.documentElement.dataset.theme = "day";
    document.title = tr(
      "PQM 공장 배치 · 누리트랙",
      "PQM Factory Layout · NuriTrack",
      "ผังโรงงาน PQM · NuriTrack",
    );
    return () => {
      useFactory.setState({ animate: true });
      useFaults.setState({ random: wasRandom });
    };
  }, []);
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 top-14">
        <FactoryScene />
      </div>
      <div className="pointer-events-none absolute inset-0">
        <FactoryHeader />
        <Palette />
        <ItemInspector />
      </div>
    </div>
  );
}
