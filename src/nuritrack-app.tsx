"use client";
import { useEffect } from "react";
import { LANG, tr } from "@/lib/i18n";
import { showMachineInWorld } from "@/scene/factory/factory-site";
import { syncLayoutFromServer } from "@/factory/store";
import { Scene } from "@/scene/scene";
import { useEnv } from "@/store/env-store";
import { useUi } from "@/store/ui-store";
import { ApprovalsPanel } from "@/ui/approvals-panel";
import { CenterPanel } from "@/ui/center-panel";
import { Header } from "@/ui/header";
import { Inspector } from "@/ui/inspector/inspector";
import { CncKpi } from "@/ui/cnc-cards";
import { CncMonitor } from "@/ui/cnc-monitor";
import { Timeline } from "@/ui/timeline";
import { Toast, Toolbar } from "@/ui/toolbar";
export function App() {
  useEffect(() => {
    // the control room shows the same plant the editor saved: pull the SQLite layout once
    void syncLayoutFromServer();
    document.documentElement.lang = LANG;
    document.title = tr(
      "PQM : 생산 관제",
      "PQM : Production Control Board",
      "PQM : กระดานควบคุมการผลิต",
    );
  }, []);
  let e = useEnv((e) => e.env.time);
  let t = useUi((e) => e.panels);
  useEffect(() => {
    document.documentElement.dataset.theme = e === "night" ? "night" : "day";
  }, [e]);
  useEffect(() => {
    let e = setTimeout(
      () =>
        useUi
          .getState()
          .notify(
            tr(
              "오른쪽 위에서 거점을 바꾸거나, 아래 '여정 따라가기'로 택배 한 상자를 따라가 보세요",
              "Switch sites at the top right, or follow a single parcel with 'Follow journey' below",
              "สลับไซต์ที่มุมขวาบน หรือติดตามพัสดุหนึ่งกล่องด้วย 'ติดตามเส้นทาง' ด้านล่าง",
            ),
          ),
      1800,
    );
    return () => clearTimeout(e);
  }, []);
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 top-14">
        <Scene />
      </div>
      <div className="pointer-events-none absolute inset-0">
        <Header />
        {t && <CncKpi />}
        <Toolbar />
        {t && <Inspector />}
        {t && <CncMonitor onPick={showMachineInWorld} />}
        {t && <Timeline />}
        <CenterPanel />
        <ApprovalsPanel />
        <Toast />
      </div>
    </div>
  );
}
