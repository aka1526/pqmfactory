"use client";
import { ChevronDownIcon, ChevronUpIcon, MoonIcon, SunIcon, WarehouseIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MachineCard } from "@/factory/production";
import { FactoryViewer } from "@/factory/scene";
import { useFactory, syncLayoutFromServer, type FactoryItem, type Shift } from "@/factory/store";
import { LANG, LANG_LABELS, LANGS, setLang, tr } from "@/lib/i18n";
import { CncKpi, FactoryCard } from "@/ui/cnc-cards";
import { CncMonitor } from "@/ui/cnc-monitor";

function pick(item: FactoryItem) {
  const f = useFactory.getState();
  f.setInspect(item.id);
  f.focusOn(item.x, item.z);
}

function Toggle({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={`flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold ${
        on ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Header() {
  const shift = useFactory((s) => s.shift);
  const view = useFactory((s) => s.view);
  const animate = useFactory((s) => s.animate);
  const showRoof = useFactory((s) => s.showRoof);
  const f = useFactory.getState();
  const pill = (active: boolean) =>
    `flex h-8 items-center rounded-full px-3 text-[12px] font-semibold ${
      active ? "bg-brand text-white" : "bg-line-2 text-ink-2 hover:bg-brand-soft hover:text-brand"
    }`;
  return (
    <header className="pointer-events-auto absolute inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur">
      <div className="flex shrink-0 items-center gap-2">
        <WarehouseIcon size={22} className="text-brand" />
        <span className="whitespace-nowrap text-[17px] font-extrabold tracking-[-0.02em]">PQM</span>
        <span className="whitespace-nowrap rounded-md bg-line-2 px-1.5 py-0.5 text-[11px] font-semibold text-muted">
          {tr("PQM 공장 모니터", "PQM Factory Monitor", "Monitor โรงงาน PQM")}
        </span>
      </div>
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <div
          className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
          role="group"
          aria-label={tr("근무조", "Shift", "กะ")}
        >
          {(["day", "night"] as Shift[]).map((s) => (
            <Toggle key={s} on={shift === s} onClick={() => f.setShift(s)}>
              {s === "day" ? <SunIcon size={13} /> : <MoonIcon size={13} />}
              {s === "day" ? tr("주간조", "Day shift", "กะเช้า") : tr("야간조", "Night shift", "กะค่ำ")}
            </Toggle>
          ))}
        </div>
        <div
          className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
          role="group"
          aria-label={tr("보기 방식", "View", "มุมมอง")}
        >
          <Toggle on={view === "3d"} onClick={() => f.setView("3d")}>
            3D
          </Toggle>
          <Toggle on={view === "plan"} onClick={() => f.setView("plan")}>
            {tr("평면도", "Floor plan", "แผนผัง")}
          </Toggle>
        </div>
        <button
          type="button"
          aria-pressed={animate}
          onClick={() => f.setAnimate(!animate)}
          className={pill(animate)}
        >
          {tr("움직임", "Motion", "เคลื่อนไหว")}
        </button>
        <button
          type="button"
          aria-pressed={showRoof}
          onClick={() => f.setShowRoof(!showRoof)}
          className={pill(showRoof)}
        >
          {tr("지붕", "Roof", "หลังคา")}
        </button>
        <Link href="/factory" className={pill(false)}>
          {tr("배치 편집", "Edit layout", "แก้ไขผัง")}
        </Link>
        <div
          className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
          role="group"
          aria-label={tr("화면 언어", "Display language", "ภาษาที่แสดง")}
        >
          {LANGS.map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={LANG === l}
              onClick={() => setLang(l)}
              className={`h-7 rounded-full px-2 text-[11px] font-semibold ${LANG === l ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
            >
              {LANG_LABELS[l]}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}

/** Right-hand card: the picked machine's production, or the whole factory when none is picked. */
function Details() {
  const machineId = useFactory((s) => s.inspectId);
  const [folded, setFolded] = useState(false);
  const label = tr("상세 정보", "Details", "รายละเอียด");
  if (folded)
    return (
      <button
        type="button"
        onClick={() => setFolded(false)}
        className="panel pointer-events-auto absolute right-4 top-[72px] z-20 flex h-9 items-center gap-1.5 px-3 text-[12px] font-semibold text-ink hover:text-brand"
      >
        {label}
        <ChevronDownIcon size={14} />
      </button>
    );
  return (
    <aside
      className="panel rise scroll-thin pointer-events-auto absolute right-4 top-[72px] z-20 w-[304px] overflow-y-auto p-3.5"
      style={{ maxHeight: "calc(100vh - 72px - 300px)" }}
      aria-label={label}
      key={machineId ?? "factory"}
    >
      <button
        type="button"
        onClick={() => setFolded(true)}
        aria-label={tr("카드 접기", "Collapse card", "หุบเก็บการ์ด")}
        title={tr("카드 접기", "Collapse card", "หุบเก็บการ์ด")}
        className="absolute left-1 top-1 z-10 grid h-5 w-5 place-items-center rounded-md text-faint hover:bg-line-2 hover:text-ink"
      >
        <ChevronUpIcon size={13} />
      </button>
      {machineId ? <MachineCard /> : <FactoryCard />}
    </aside>
  );
}

/**
 * PQM factory monitor: only the CNC plant, with no logistics network around it. It shows the layout
 * saved by the editor at /factory, read-only, with production totals, machine cards, breakdowns and
 * repair requests.
 */
export function PqmApp() {
  useEffect(() => {
    void syncLayoutFromServer();
    document.documentElement.lang = LANG;
    document.documentElement.dataset.theme = "day";
    document.title = tr("PQM · PQM 공장 모니터", "PQM · PQM Factory Monitor", "PQM · Monitor โรงงาน PQM");
  }, []);
  return (
    <div className="relative h-full w-full">
      <div className="absolute inset-0 top-14">
        <FactoryViewer />
      </div>
      <div className="pointer-events-none absolute inset-0">
        <Header />
        <CncKpi />
        <Details />
        <CncMonitor onPick={pick} />
      </div>
    </div>
  );
}
