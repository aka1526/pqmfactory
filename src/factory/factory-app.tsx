"use client";
import { useEffect } from "react";
import { ProductionBoard } from "@/factory/board";
import { FactoryScene } from "@/factory/scene";
import { FactoryHeader, Palette, Summary } from "@/factory/ui";
import { LANG, tr } from "@/lib/i18n";

/** CNC factory layout editor: a 3D plot where buildings and machines can be added, moved and removed. */
export function FactoryApp() {
  useEffect(() => {
    document.documentElement.lang = LANG;
    document.documentElement.dataset.theme = "day";
    document.title = tr(
      "PQM 공장 배치 · 누리트랙",
      "PQM Factory Layout · NuriTrack",
      "ผังโรงงาน PQM · NuriTrack",
    );
  }, []);
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 top-14">
        <FactoryScene />
      </div>
      <div className="pointer-events-none absolute inset-0">
        <FactoryHeader />
        <Palette />
        <Summary />
        <ProductionBoard />
      </div>
    </div>
  );
}
