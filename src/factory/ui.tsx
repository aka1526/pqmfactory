import {
  ArrowLeftIcon,
  DownloadIcon,
  HistoryIcon,
  MoonIcon,
  MousePointer2Icon,
  Redo2Icon,
  RotateCcwIcon,
  RotateCwIcon,
  SaveIcon,
  SunIcon,
  Trash2Icon,
  Undo2Icon,
  UploadIcon,
  WarehouseIcon,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  isFlatArea,
  isMachineKind,
  isMultiStorey,
  isSiteProp,
  MAX_FLOORS,
  MAX_LAYER,
  LAND,
  MACHINE_KINDS,
  MACHINES,
  BUILDING_KINDS,
  FURNITURE_KINDS,
  PEOPLE_KINDS,
  resizeOf,
  SITE_KINDS,
  STRUCTURES,
  TARGET_MACHINES,
  type ItemKind,
  type StructureKind,
} from "@/factory/catalog";
import {
  countByKind,
  currentLayout,
  floorsOf,
  footprint,
  parseLayout,
  saveNow,
  staffing,
  useFactory,
  type Shift,
} from "@/factory/store";
import { codeKey, useErp } from "@/factory/erp";
import { ProductionRows, RepairBlock, useProduction } from "@/factory/production";
import { catalogThumbnails } from "@/factory/thumbnails";
import { LANG, LANG_LABELS, LANGS, setLang, tr } from "@/lib/i18n";

const num = (n: number) => Math.round(n).toLocaleString("en-US");

const fmtSaved = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleString(undefined, {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
};

type HistoryEntry = { id: number; savedAt: string; bytes: number };

/** List of every saved layout snapshot in SQLite; picking one rolls the editor back to it. */
function HistoryButton({ onMessage }: { onMessage: (msg: string) => void }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<HistoryEntry[] | null>(null);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    let alive = true;
    setItems(null);
    fetch("/api/factory-layout/history")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then((d: { items?: HistoryEntry[] }) => {
        if (alive) setItems(d.items ?? []);
      })
      .catch(() => {
        if (alive) setItems([]);
      });
    return () => {
      alive = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("mousedown", close);
    return () => window.removeEventListener("mousedown", close);
  }, [open]);

  const restore = async (id: number) => {
    if (
      !window.confirm(
        tr(
          "이 시점의 배치로 되돌릴까요? (현재 배치도 히스토리에 남습니다)",
          "Restore the layout from this save? (The current layout is kept in history too.)",
          "กู้คืนผังจากจุดบันทึกนี้หรือไม่ (ผังปัจจุบันก็ถูกเก็บในประวัติด้วย)",
        ),
      )
    )
      return;
    try {
      const r = await fetch(`/api/factory-layout/history?id=${id}`);
      if (!r.ok) throw new Error(String(r.status));
      const d = (await r.json()) as { layout?: unknown };
      const layout = parseLayout(d.layout);
      if (!layout) throw new Error("bad layout");
      useFactory.getState().load(layout);
      setOpen(false);
      onMessage(tr("히스토리에서 복구했습니다", "Restored from history", "กู้คืนผังจากประวัติแล้ว"));
    } catch {
      onMessage(
        tr("복구하지 못했습니다", "Could not restore that snapshot", "กู้คืนฉบับนี้ไม่ได้"),
      );
    }
  };

  return (
    <div ref={wrap} className="relative">
      <IconButton label={tr("저장 기록 복구", "Restore a saved layout", "กู้คืนผังจากที่เคยเซฟ")} active={open} onClick={() => setOpen((v) => !v)}>
        <HistoryIcon size={14} />
        {tr("히스토리", "History", "ประวัติ")}
      </IconButton>
      {open && (
        <div className="absolute right-0 top-10 z-40 max-h-80 w-64 overflow-y-auto rounded-xl border border-line bg-white p-1.5 shadow-xl">
          <div className="px-2 py-1.5 text-[11px] font-bold uppercase tracking-wide text-muted">
            {tr("최근 저장", "Recent saves", "เซฟล่าสุด")}
          </div>
          {items === null && <div className="px-2 py-2 text-[12px] text-muted">…</div>}
          {items?.length === 0 && (
            <div className="px-2 py-2 text-[12px] text-muted">
              {tr("아직 기록이 없습니다", "No saved history yet", "ยังไม่มีประวัติ")}
            </div>
          )}
          {items?.map((it) => (
            <button
              key={it.id}
              type="button"
              onClick={() => restore(it.id)}
              className="flex w-full items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-left text-[12px] hover:bg-brand-soft hover:text-brand"
            >
              <span className="font-semibold">{fmtSaved(it.savedAt)}</span>
              <span className="text-[10.5px] text-muted">{(it.bytes / 1024).toFixed(0)} KB</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      className={`flex h-8 items-center gap-1.5 rounded-full px-2.5 text-[12px] font-semibold disabled:opacity-40 ${
        active ? "bg-brand text-white" : "bg-line-2 text-ink-2 hover:bg-brand-soft hover:text-brand"
      }`}
    >
      {children}
    </button>
  );
}

export function FactoryHeader() {
  const shift = useFactory((s) => s.shift);
  const showRoof = useFactory((s) => s.showRoof);
  const view = useFactory((s) => s.view);
  const lineFilter = useFactory((s) => s.lineFilter);
  const codeFilter = useFactory((s) => s.codeFilter);
  const canUndo = useFactory((s) => s.past.length > 0);
  const canRedo = useFactory((s) => s.future.length > 0);
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const save = async () => {
    setSaving(true);
    const ok = await saveNow();
    setMessage(
      ok
        ? tr("레이아웃을 저장했습니다", "Layout saved", "บันทึกผังแล้ว")
        : tr("저장에 실패했습니다", "Could not save", "บันทึกไม่สำเร็จ"),
    );
    setSaving(false);
    setTimeout(() => setMessage(""), 3000);
  };

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(currentLayout(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "factory-layout.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  const importJson = async (f: File | undefined) => {
    if (!f) return;
    try {
      const layout = parseLayout(JSON.parse(await f.text()));
      if (!layout) throw new Error("bad layout");
      useFactory.getState().load(layout);
      setMessage(tr("배치를 불러왔습니다", "Layout imported", "นำเข้าผังแล้ว"));
    } catch {
      setMessage(
        tr("배치 파일을 읽을 수 없습니다", "Could not read that layout file", "อ่านไฟล์ผังนี้ไม่ได้"),
      );
    }
    if (file.current) file.current.value = "";
    setTimeout(() => setMessage(""), 3000);
  };

  const reset = () => {
    if (
      window.confirm(
        tr(
          "기본 배치로 되돌릴까요? (실행 취소로 복구할 수 있습니다)",
          "Reset to the default layout? (You can undo this.)",
          "รีเซ็ตเป็นผังเริ่มต้นหรือไม่ (ย้อนกลับได้ด้วยปุ่มเลิกทำ)",
        ),
      )
    )
      useFactory.getState().reset();
  };

  const clearAll = () => {
    if (
      window.confirm(
        tr(
          "모든 배치를 지우고 빈 부지에서 시작할까요? (실행 취소로 복구할 수 있습니다)",
          "Clear everything and start from an empty site? (You can undo this.)",
          "ล้างทั้งหมดเริ่มวางใหม่จากที่ว่างหรือไม่ (ย้อนกลับได้ด้วยปุ่มเลิกทำ)",
        ),
      )
    )
      useFactory.getState().clearAll();
  };

  return (
    <header className="pointer-events-auto absolute inset-x-0 top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur">
      <Link
        href="/"
        className="flex h-8 shrink-0 items-center gap-1.5 rounded-full bg-line-2 px-2.5 text-[12px] font-semibold text-ink-2 hover:bg-brand-soft hover:text-brand"
      >
        <ArrowLeftIcon size={14} />
        {tr("물류 관제", "Control room", "ศูนย์ควบคุม")}
      </Link>
      <div className="flex shrink-0 items-center gap-2">
        <WarehouseIcon size={20} className="text-brand" />
        <span className="whitespace-nowrap text-[16px] font-extrabold tracking-[-0.02em]">
          {tr("PQM 공장 배치", "PQM Factory Layout", "ผังโรงงาน PQM")}
        </span>
      </div>
      {message && (
        <span className="rise rounded-md bg-ok-soft px-2 py-1 text-[11.5px] font-semibold text-ok">
          {message}
        </span>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-2">
        <input
          value={codeFilter}
          onChange={(e) => useFactory.getState().setCodeFilter(e.target.value)}
          placeholder={tr("설비 번호 검색", "Filter machine no.", "กรองหมายเลขเครื่อง")}
          maxLength={12}
          className="h-8 w-[150px] rounded-full border border-line bg-white px-3 text-[12px] text-ink outline-none focus:border-brand"
        />
        <div
          className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
          role="group"
          aria-label="Line"
        >
          {[0, 1, 2, 3, 4, 5, 6].map((l) => (
            <button
              key={l}
              type="button"
              aria-pressed={lineFilter === l}
              onClick={() => useFactory.getState().setLineFilter(l)}
              className={`flex h-7 items-center rounded-full px-2 text-[12px] font-semibold ${
                lineFilter === l ? "bg-white text-brand shadow-sm" : "text-ink-2 hover:text-brand"
              }`}
            >
              {l === 0 ? tr("전체", "All", "ทั้งหมด") : `L${l}`}
            </button>
          ))}
        </div>
        <div
          className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
          role="group"
          aria-label={tr("근무조", "Shift", "กะ")}
        >
          {(["day", "night"] as Shift[]).map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={shift === s}
              onClick={() => useFactory.getState().setShift(s)}
              className={`flex h-7 items-center gap-1 rounded-full px-2.5 text-[12px] font-semibold ${
                shift === s ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {s === "day" ? <SunIcon size={13} /> : <MoonIcon size={13} />}
              {s === "day" ? tr("주간조", "Day shift", "กะเช้า") : tr("야간조", "Night shift", "กะค่ำ")}
            </button>
          ))}
        </div>
        <div
          className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
          role="group"
          aria-label={tr("보기 방식", "View", "มุมมอง")}
        >
          {(["3d", "plan"] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => useFactory.getState().setView(v)}
              className={`h-7 rounded-full px-2.5 text-[12px] font-semibold ${
                view === v ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              {v === "3d" ? "3D" : tr("평면도", "Floor plan", "แผนผัง")}
            </button>
          ))}
        </div>
        <IconButton
          label={tr("실행 취소 (Ctrl+Z)", "Undo (Ctrl+Z)", "เลิกทำ (Ctrl+Z)")}
          disabled={!canUndo}
          onClick={() => useFactory.getState().undo()}
        >
          <Undo2Icon size={14} />
        </IconButton>
        <IconButton
          label={tr("다시 실행 (Ctrl+Y)", "Redo (Ctrl+Y)", "ทำซ้ำ (Ctrl+Y)")}
          disabled={!canRedo}
          onClick={() => useFactory.getState().redo()}
        >
          <Redo2Icon size={14} />
        </IconButton>
        <IconButton label={tr("기본 배치로", "Reset to default", "รีเซ็ตเป็นค่าเริ่มต้น")} onClick={reset}>
          <RotateCcwIcon size={14} />
        </IconButton>
        <IconButton label={tr("모두 지우기", "Clear all", "ล้างทั้งหมด")} onClick={clearAll}>
          <Trash2Icon size={14} />
        </IconButton>
        <IconButton
          label={tr("데이터베이스에 저장", "Save to database", "บันทึกลงฐานข้อมูล")}
          disabled={saving}
          onClick={save}
        >
          <SaveIcon size={14} />
          {saving ? tr("저장 중…", "Saving…", "กำลังบันทึก…") : tr("저장", "Save", "บันทึก")}
        </IconButton>
        <IconButton
          label={tr("배치 내보내기 (JSON)", "Export layout (JSON)", "ส่งออกผัง (JSON)")}
          onClick={exportJson}
        >
          <DownloadIcon size={14} />
          {tr("내보내기", "Export", "ส่งออก")}
        </IconButton>
        <IconButton
          label={tr("배치 가져오기 (JSON)", "Import layout (JSON)", "นำเข้าผัง (JSON)")}
          onClick={() => file.current?.click()}
        >
          <UploadIcon size={14} />
          {tr("가져오기", "Import", "นำเข้า")}
        </IconButton>
        <input
          ref={file}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => importJson(e.target.files?.[0])}
        />
        <HistoryButton onMessage={setMessage} />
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

function PaletteButton({
  kind,
  label,
  sub,
  color,
  thumb,
}: {
  kind: ItemKind;
  label: string;
  sub: string;
  color: string;
  thumb?: string;
}) {
  const placing = useFactory((s) => s.placing);
  const active = placing === kind;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => useFactory.getState().setPlacing(active ? null : kind)}
      className={`flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left ${
        active ? "bg-brand-soft ring-1 ring-brand" : "hover:bg-line-2"
      }`}
    >
      {/* small preview rendered from the real 3D model; colour swatch until it is ready */}
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-[#F2F5FC] ring-1 ring-line-2">
        {thumb ? (
          <img
            src={thumb}
            alt=""
            width={40}
            height={40}
            className="h-10 w-10 max-w-none object-contain"
            draggable={false}
          />
        ) : (
          <span className="h-3.5 w-3.5 rounded-[4px]" style={{ background: color }} />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[12.5px] font-semibold text-ink">{label}</span>
        <span className="num block truncate text-[11px] text-muted">{sub}</span>
      </span>
    </button>
  );
}

/** Ready-made ground colours, plus a custom colour picker for anything else. */
const GROUND_SWATCHES = ["#E9ECF3", "#DCE5D2", "#E7DFCE", "#D7E4EE", "#3E4759"];

function GroundColorPicker() {
  const groundColor = useFactory((s) => s.groundColor);
  return (
    <div className="mb-1 flex items-center gap-2 rounded-lg px-2 py-1.5">
      <span className="text-[12.5px] font-semibold text-ink-2">{tr("바닥 색", "Ground colour", "สีพื้น")}</span>
      <div className="ml-auto flex items-center gap-1">
        {GROUND_SWATCHES.map((c) => (
          <button
            key={c}
            type="button"
            aria-label={c}
            aria-pressed={groundColor === c}
            onClick={() => useFactory.getState().setGroundColor(c)}
            className={`h-5 w-5 rounded-full ${
              groundColor === c ? "ring-2 ring-brand ring-offset-1" : "ring-1 ring-line-2"
            }`}
            style={{ background: c }}
          />
        ))}
        <input
          type="color"
          value={groundColor}
          title={tr("색 직접 고르기", "Pick any colour", "เลือกสีเอง")}
          onChange={(e) => useFactory.getState().setGroundColor(e.target.value)}
          className="h-5 w-5 cursor-pointer appearance-none rounded-full border-0 bg-transparent p-0 [&::-webkit-color-swatch]:rounded-full [&::-webkit-color-swatch]:border-0 [&::-webkit-color-swatch-wrapper]:p-0"
        />
      </div>
    </div>
  );
}

export function Palette() {
  const placing = useFactory((s) => s.placing);
  const items = useFactory((s) => s.items);
  const counts = useMemo(() => countByKind(items), [items]);
  const [thumbs, setThumbs] = useState<Record<string, string>>({});
  useEffect(() => {
    // render the previews just after first paint so the editor itself appears first
    const id = setTimeout(() => setThumbs(catalogThumbnails()), 60);
    return () => clearTimeout(id);
  }, []);
  const sizeLabel = (k: StructureKind) => {
    const spec = STRUCTURES[k];
    return resizeOf(k) === "length" ? `${spec.w} m` : `${spec.w}×${spec.d} m`;
  };
  return (
    <aside
      className="panel pointer-events-auto absolute left-4 top-[72px] z-20 flex max-h-[calc(100%-90px)] w-[250px] flex-col p-2"
      aria-label={tr("배치 도구", "Placement tools", "เครื่องมือวางผัง")}
    >
      <button
        type="button"
        aria-pressed={!placing}
        onClick={() => useFactory.getState().setPlacing(null)}
        className={`mb-1 flex items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] font-semibold ${
          !placing ? "bg-ink text-white" : "text-ink-2 hover:bg-line-2"
        }`}
      >
        <MousePointer2Icon size={14} />
        {tr("선택 · 이동", "Select · move", "เลือก · ย้าย")}
      </button>
      <GroundColorPicker />
      <div className="scroll-thin min-h-0 flex-1 overflow-y-auto">
        <div className="px-2 pb-1 pt-2 text-[11px] font-bold uppercase tracking-wide text-muted">
          {tr("건물 · 부지", "Buildings · areas", "อาคาร · พื้นที่")}
        </div>
        {BUILDING_KINDS.map((k) => (
          <PaletteButton
            key={k}
            kind={k}
            label={STRUCTURES[k].label}
            sub={sizeLabel(k)}
            color={STRUCTURES[k].roof}
            thumb={thumbs[k]}
          />
        ))}
        <div className="px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-muted">
          {tr("부지 시설물", "Site objects", "สิ่งของในพื้นที่")}
        </div>
        {SITE_KINDS.map((k) => (
          <PaletteButton
            key={k}
            kind={k}
            label={STRUCTURES[k].label}
            sub={sizeLabel(k)}
            color={STRUCTURES[k].roof}
            thumb={thumbs[k]}
          />
        ))}
        {(
          [
            [tr("사람", "People", "พนักงาน"), PEOPLE_KINDS],
            [tr("사무 가구", "Office furniture", "เฟอร์นิเจอร์สำนักงาน"), FURNITURE_KINDS],
          ] as [string, StructureKind[]][]
        ).map(([title, kinds]) => (
          <div key={title}>
            <div className="px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-muted">
              {title}
            </div>
            {kinds.map((k) => (
              <PaletteButton
                key={k}
                kind={k}
                label={STRUCTURES[k].label}
                sub={sizeLabel(k)}
                color={STRUCTURES[k].roof}
                thumb={thumbs[k]}
              />
            ))}
          </div>
        ))}
        <div className="px-2 pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-muted">
          {tr("CNC 설비", "CNC machines", "เครื่องจักร CNC")}
        </div>
        {MACHINE_KINDS.map((k) => (
          <PaletteButton
            key={k}
            kind={k}
            label={MACHINES[k].label}
            sub={tr(`${num(counts[k])}대`, `${num(counts[k])} placed`, `${num(counts[k])} เครื่อง`)}
            color={MACHINES[k].color}
            thumb={thumbs[k]}
          />
        ))}
      </div>
      <p className="mt-1 border-t border-line-2 px-2 pt-2 text-[11px] leading-snug text-muted">
        {placing
          ? tr(
              "바닥을 클릭해 놓습니다 · R 회전 · Esc 취소",
              "Click the ground to place · R rotates · Esc cancels",
              "คลิกพื้นเพื่อวาง · R หมุน · Esc ยกเลิก",
            )
          : tr(
              "항목을 끌어 옮깁니다 · R 회전 · Delete 삭제",
              "Drag an item to move it · R rotates · Delete removes",
              "ลากเพื่อย้าย · R หมุน · Delete ลบ",
            )}
      </p>
    </aside>
  );
}

function NumberField({
  label,
  value,
  onChange,
  min = 0,
  max = 9999,
}: {
  label: string;
  value: number;
  onChange: (n: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <label className="flex items-center justify-between gap-2 py-1 text-[12px]">
      <span className="text-muted">{label}</span>
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="num h-7 w-[84px] rounded-md border border-line bg-white px-2 text-right text-[12.5px] font-semibold text-ink outline-none focus:border-brand"
      />
    </label>
  );
}

function Stat({
  label,
  value,
  sub,
  tone = "ink",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "ink" | "ok" | "warn";
}) {
  const color = tone === "ok" ? "text-ok" : tone === "warn" ? "text-warn" : "text-ink";
  return (
    <div className="min-w-0 rounded-xl border border-line-2 bg-[#FAFBFE] px-2.5 py-2">
      <div className="truncate text-[11px] text-muted">{label}</div>
      <div className={`num text-[18px] font-extrabold leading-tight ${color}`}>{value}</div>
      {sub && <div className="truncate text-[10.5px] text-muted">{sub}</div>}
    </div>
  );
}

/** Today's production figures of the selected machine, shown inside the editor's side panel. */
function SelectedProduction({ id }: { id: string }) {
  const found = useProduction(id);
  if (!found) return null;
  return (
    <div className="mt-2">
      <div className="rounded-lg bg-line-2 px-2 py-1 text-center text-[11.5px] font-bold text-ink">
        {tr("일일 생산 현황 (시뮬레이션)", "Daily production (simulated)", "ข้อมูลการผลิตประจำวัน (จำลอง)")}
      </div>
      <ProductionRows data={found.data} />
      <RepairBlock id={id} data={found.data} />
    </div>
  );
}

function SelectedItem() {
  const item = useFactory((s) => s.items.find((i) => i.id === s.selectedId));
  // the line the ERP has for the selected machine (0 when it has none)
  const erpLine = useErp((e) => (item?.name ? (e.status[codeKey(item.name)]?.line ?? 0) : 0));
  if (!item)
    return (
      <p className="py-2 text-[12px] text-muted">
        {tr(
          "항목을 클릭하면 여기에서 편집할 수 있습니다",
          "Click an item to edit it here",
          "คลิกสิ่งของเพื่อแก้ไขที่นี่",
        )}
      </p>
    );
  const machine = isMachineKind(item.kind);
  const spec = machine
    ? MACHINES[item.kind as keyof typeof MACHINES]
    : STRUCTURES[item.kind as StructureKind];
  const [w, d] = footprint(item);
  const s = useFactory.getState();
  const site = isSiteProp(item.kind);
  const resize = machine ? "none" : resizeOf(item.kind as StructureKind);
  const minSize = site ? 1 : 4;
  return (
    <div>
      <div className="flex items-center gap-2 pb-1">
        <span
          className="h-3.5 w-3.5 rounded-[4px]"
          style={{ background: machine ? spec.color : (spec as any).roof }}
        />
        <span className="min-w-0 flex-1 truncate text-[13px] font-bold text-ink">{spec.label}</span>
        <span className="num text-[11px] text-muted">
          {w}×{d} m
        </span>
      </div>
      {(!site || item.kind === "floorPad" || item.kind === "areaSign" || item.kind === "mechanic") && (
        <label className="flex items-center justify-between gap-2 py-1 text-[12px]">
          <span className="text-muted">
            {machine
              ? tr("설비 번호", "Machine no.", "หมายเลขเครื่อง")
              : isMultiStorey(item.kind) || item.kind === "areaSign"
                ? tr("간판 이름", "Sign name", "ชื่อบนป้าย")
                : item.kind === "mechanic"
                  ? tr("정비공 이름", "Mechanic name", "ชื่อช่าง")
                  : tr("이름", "Name", "ชื่อ")}
          </span>
          <input
            value={item.name ?? ""}
            placeholder={spec.label}
            maxLength={40}
            onChange={(e) => s.patch(item.id, { name: e.target.value })}
            className="h-7 w-[150px] rounded-md border border-line bg-white px-2 text-[12.5px] text-ink outline-none focus:border-brand"
          />
        </label>
      )}
      {item.kind === "mechanic" && (
        <label className="flex items-center justify-between gap-2 py-1 text-[12px]">
          <span className="text-muted">{tr("사원 번호", "Employee ID", "รหัสพนักงาน")}</span>
          <input
            value={item.code ?? ""}
            placeholder="M-01"
            maxLength={12}
            onChange={(e) => s.patch(item.id, { code: e.target.value })}
            className="h-7 w-[150px] rounded-md border border-line bg-white px-2 text-[12.5px] text-ink outline-none focus:border-brand"
          />
        </label>
      )}
      <NumberField
        label="X (m)"
        value={item.x}
        min={-LAND.w / 2}
        max={LAND.w / 2}
        onChange={(v) => s.patch(item.id, { x: v })}
      />
      <NumberField
        label="Z (m)"
        value={item.z}
        min={-LAND.d / 2}
        max={LAND.d / 2}
        onChange={(v) => s.patch(item.id, { z: v })}
      />
      {item.kind === "forklift" && (
        <div className="py-1">
          <div className="flex items-center justify-between py-1 text-[12px]">
            <span className="text-muted">{tr("운행 경로", "Driving route", "เส้นทางวิ่ง")}</span>
            <button
              type="button"
              onClick={() => {
                // extend the line: a new point 4 m ahead of the last one (or of the forklift itself)
                const route = item.route ?? [];
                const last = route[route.length - 1] ?? item;
                const p = {
                  x: Math.max(-LAND.w / 2, Math.min(LAND.w / 2, last.x + 4)),
                  z: Math.max(-LAND.d / 2, Math.min(LAND.d / 2, last.z)),
                };
                s.patch(item.id, { route: [...route, p] });
              }}
              className="flex h-6 items-center rounded-md bg-line-2 px-2 text-[11px] font-semibold text-ink-2 hover:bg-brand-soft hover:text-brand"
            >
              ＋ {tr("추가", "Add point", "เพิ่มจุด")}
            </button>
          </div>
          {(item.route ?? []).map((p, i) => (
            <div key={i} className="flex items-center gap-1 py-0.5 text-[11.5px]">
              <span className="num w-4 shrink-0 text-muted">{i + 1}</span>
              <input
                type="number"
                step={0.5}
                value={p.x}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isFinite(v)) return;
                  s.patch(
                    item.id,
                    {
                      route: (item.route ?? []).map((q, j) =>
                        j === i ? { ...q, x: Math.max(-LAND.w / 2, Math.min(LAND.w / 2, v)) } : q,
                      ),
                    },
                  );
                }}
                className="num h-6 w-full min-w-0 rounded-md border border-line bg-white px-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              />
              <input
                type="number"
                step={0.5}
                value={p.z}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (!Number.isFinite(v)) return;
                  s.patch(
                    item.id,
                    {
                      route: (item.route ?? []).map((q, j) =>
                        j === i ? { ...q, z: Math.max(-LAND.d / 2, Math.min(LAND.d / 2, v)) } : q,
                      ),
                    },
                  );
                }}
                className="num h-6 w-full min-w-0 rounded-md border border-line bg-white px-1.5 text-[11.5px] text-ink outline-none focus:border-brand"
              />
              <button
                type="button"
                onClick={() => s.patch(item.id, { route: (item.route ?? []).filter((_, j) => j !== i) })}
                className="h-5 w-5 shrink-0 rounded border border-line text-[10px] text-muted hover:border-red-300 hover:text-red-500"
              >
                ✕
              </button>
            </div>
          ))}
          {!!item.route?.length && (
            <button
              type="button"
              onClick={() => s.patch(item.id, { route: [] })}
              className="mt-1 h-6 w-full rounded-md border border-line text-[11px] text-muted hover:bg-line-2"
            >
              {tr("경로 지우기", "Clear route", "ล้างเส้นทาง")}
            </button>
          )}
          <p className="pt-0.5 text-[10.5px] leading-snug text-muted">
            {tr(
              "지점을 추가하고 노란 점을 끌어 배치하세요. 직선으로 왕복 운행합니다.",
              "Add points and drag the yellow dots to place them. The forklift shuttles along the line.",
              "กดเพิ่มจุดแล้วลากจุดสีเหลืองบนเส้นประไปวาง รถจะวิ่งไป–กลับตามเส้น (จุดไม่จำกัด)",
            )}
          </p>
        </div>
      )}
      {!machine && (
        <>
          {resize !== "none" && (
            <NumberField
              label={
                site ? tr("길이 (m)", "Length (m)", "ยาว (ม.)") : tr("가로 (m)", "Width (m)", "กว้าง (ม.)")
              }
              value={item.w ?? 0}
              min={minSize}
              max={LAND.w}
              onChange={(v) => s.patch(item.id, { w: v })}
            />
          )}
          {resize === "both" && (
            <NumberField
              label={site ? tr("폭 (m)", "Width (m)", "กว้าง (ม.)") : tr("세로 (m)", "Depth (m)", "ลึก (ม.)")}
              value={item.d ?? 0}
              min={minSize}
              max={LAND.d}
              onChange={(v) => s.patch(item.id, { d: v })}
            />
          )}
          {isMultiStorey(item.kind) && (
            <NumberField
              label={tr("층수", "Floors", "จำนวนชั้น")}
              value={floorsOf(item)}
              min={1}
              max={MAX_FLOORS}
              onChange={(v) => s.patch(item.id, { floors: v })}
            />
          )}
          {isFlatArea(item.kind) && (
            <label className="flex items-center justify-between gap-2 py-1 text-[12px]">
              <span className="text-muted">{tr("겹침 순서", "Stacking order", "ลำดับการซ้อนทับ")}</span>
              <span className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={(item.layer ?? 0) <= 0}
                  onClick={() => s.patch(item.id, { layer: (item.layer ?? 0) - 1 })}
                  className="flex h-7 w-8 items-center justify-center rounded-md border border-line bg-white text-[13px] text-ink-2 hover:bg-line-2 disabled:opacity-40"
                >
                  ▼
                </button>
                <span className="num w-9 text-center text-[12px] text-muted">
                  {(item.layer ?? 0) + 1}/{MAX_LAYER + 1}
                </span>
                <button
                  type="button"
                  disabled={(item.layer ?? 0) >= MAX_LAYER}
                  onClick={() => s.patch(item.id, { layer: (item.layer ?? 0) + 1 })}
                  className="flex h-7 w-8 items-center justify-center rounded-md border border-line bg-white text-[13px] text-ink-2 hover:bg-line-2 disabled:opacity-40"
                >
                  ▲
                </button>
              </span>
            </label>
          )}
        </>
      )}
      {machine && (
        <NumberField
          label={tr(
            "라인 (1-2: 1공장 · 3-6: 2공장)",
            "Line (1-2 Plant 1 · 3-6 Plant 2)",
            "Line (1-2 โรงงาน 1 · 3-6 โรงงาน 2)",
          )}
          value={item.line ?? 0}
          min={1}
          max={6}
          onChange={(v) => s.patch(item.id, { line: Math.min(6, Math.max(1, Math.round(v) || 1)) })}
        />
      )}
      {machine && (
        <button
          type="button"
          disabled={!erpLine}
          onClick={() => erpLine && s.patch(item.id, { line: erpLine })}
          className="mb-1 h-7 w-full rounded-md bg-line-2 text-[11.5px] font-semibold text-ink-2 hover:bg-brand-soft hover:text-brand disabled:opacity-40"
        >
          {tr("ERP 라인으로 설정", "Set machine line from ERP", "ตั้ง Line เครื่องตาม ERP")}
          {erpLine ? ` (L${erpLine})` : ""}
        </button>
      )}
      {machine && <SelectedProduction id={item.id} />}
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          onClick={() => s.rotate(item.id)}
          className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-line-2 text-[12px] font-semibold text-ink-2 hover:bg-brand-soft hover:text-brand"
        >
          <RotateCwIcon size={14} />
          {tr("90° 회전", "Rotate 90°", "หมุน 90°")}
        </button>
        <button
          type="button"
          onClick={() => s.remove(item.id)}
          className="flex h-8 flex-1 items-center justify-center gap-1.5 rounded-lg bg-bad-soft text-[12px] font-semibold text-bad hover:brightness-95"
        >
          <Trash2Icon size={14} />
          {tr("삭제", "Delete", "ลบ")}
        </button>
      </div>
    </div>
  );
}

/** Floating editor for the selected item; hidden until something is clicked. */
export function ItemInspector() {
  const selectedId = useFactory((s) => s.selectedId);
  if (!selectedId) return null;
  return (
    <aside
      className="panel scroll-thin pointer-events-auto absolute right-4 top-[72px] z-20 max-h-[calc(100%-90px)] w-[300px] overflow-y-auto p-3"
      aria-label={tr("선택한 항목", "Selected item", "สิ่งที่เลือก")}
    >
      <div className="pb-1 text-[11px] font-bold uppercase tracking-wide text-muted">
        {tr("선택한 항목", "Selected item", "สิ่งที่เลือก")}
      </div>
      <SelectedItem />
    </aside>
  );
}

export function Summary() {
  const items = useFactory((s) => s.items);
  const shift = useFactory((s) => s.shift);
  const staff = useFactory((s) => s.staff);
  const perWorker = useFactory((s) => s.machinesPerWorker);
  const counts = useMemo(() => countByKind(items), [items]);
  const erpRows = useErp((s) => s.status);
  const plan = useMemo(() => staffing(items, erpRows, perWorker), [items, erpRows, perWorker]);
  const diff = plan.total - TARGET_MACHINES;
  const s = useFactory.getState();
  return (
    <aside
      className="panel scroll-thin pointer-events-auto absolute right-4 top-[72px] z-20 max-h-[calc(100%-90px)] w-[300px] overflow-y-auto p-3"
      aria-label={tr("공장 요약", "Plant summary", "สรุปโรงงาน")}
    >
      <div className="grid grid-cols-2 gap-2">
        <Stat
          label={tr("설비 합계", "Machines", "เครื่องจักรทั้งหมด")}
          value={num(plan.total)}
          sub={
            diff === 0
              ? tr(
                  `목표 ${TARGET_MACHINES}대`,
                  `Target ${TARGET_MACHINES}`,
                  `เป้าหมาย ${TARGET_MACHINES} เครื่อง`,
                )
              : tr(
                  `목표 ${TARGET_MACHINES}대 대비 ${diff > 0 ? "+" : ""}${diff}`,
                  `${diff > 0 ? "+" : ""}${diff} vs target ${TARGET_MACHINES}`,
                  `${diff > 0 ? "+" : ""}${diff} จากเป้า ${TARGET_MACHINES}`,
                )
          }
          tone={diff === 0 ? "ink" : "warn"}
        />
        <Stat
          label={
            shift === "day"
              ? tr("주간조 인원", "Day-shift staff", "พนักงานกะเช้า")
              : tr("야간조 인원", "Night-shift staff", "พนักงานกะค่ำ")
          }
          value={num(staff[shift])}
          sub={tr(
            `설비 배치 ${plan.workers}명`,
            `${plan.workers} at machines`,
            `ประจำเครื่อง ${plan.workers} คน`,
          )}
        />
        <Stat
          label={tr("가동 중", "Running now", "กำลังเดินเครื่อง")}
          value={num(plan.running)}
          tone="ok"
          sub={`${plan.total ? Math.round((plan.running / plan.total) * 100) : 0}%`}
        />
        <Stat
          label={tr("대기", "Idle", "หยุดรอ")}
          value={num(plan.idle)}
          tone={plan.idle ? "warn" : "ink"}
          sub={tr("담당자 없음", "No operator", "ไม่มีผู้ควบคุม")}
        />
      </div>

      <div className="pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-muted">
        {tr("근무 인원", "Staffing", "กำลังคน")}
      </div>
      <NumberField
        label={tr("주간조 (명)", "Day shift (people)", "กะเช้า (คน)")}
        value={staff.day}
        onChange={(v) => s.setStaff("day", v)}
      />
      <NumberField
        label={tr("야간조 (명)", "Night shift (people)", "กะค่ำ (คน)")}
        value={staff.night}
        onChange={(v) => s.setStaff("night", v)}
      />
      <NumberField
        label={tr("1인당 담당 설비", "Machines per operator", "เครื่องต่อพนักงาน 1 คน")}
        value={perWorker}
        min={1}
        max={4}
        onChange={(v) => s.setMachinesPerWorker(v)}
      />

      <div className="pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-muted">
        {tr("설비 종류별", "By machine type", "แยกตามประเภทเครื่อง")}
      </div>
      <div className="divide-y divide-line-2">
        {MACHINE_KINDS.map((k) => (
          <div key={k} className="flex items-center gap-2 py-[5px] text-[12px]">
            <span className="h-3 w-3 shrink-0 rounded-[3px]" style={{ background: MACHINES[k].color }} />
            <span className="min-w-0 flex-1 truncate text-ink-2">{MACHINES[k].label}</span>
            <span className="num font-semibold text-ink">{num(counts[k])}</span>
            <span className="num w-10 text-right text-[11px] text-faint">/ {MACHINES[k].count}</span>
          </div>
        ))}
      </div>

      <div className="pb-1 pt-3 text-[11px] font-bold uppercase tracking-wide text-muted">
        {tr("선택한 항목", "Selected item", "สิ่งที่เลือก")}
      </div>
      <SelectedItem />

      <p className="mt-3 border-t border-line-2 pt-2 text-[10.5px] leading-snug text-muted">
        {tr(
          `부지 ${LAND.w}×${LAND.d} m · 배치는 이 브라우저에 자동 저장됩니다. 녹색 등은 현재 근무조에 담당자가 있는 설비입니다.`,
          `Site ${LAND.w}×${LAND.d} m · The layout saves automatically in this browser. A green lamp marks a machine with an operator in the current shift.`,
          `พื้นที่ ${LAND.w}×${LAND.d} ม. · ผังบันทึกอัตโนมัติในเบราว์เซอร์นี้ ไฟสีเขียวคือเครื่องที่มีผู้ควบคุมในกะปัจจุบัน`,
        )}
      </p>
    </aside>
  );
}

/**
 * ERP machine codes starting with MC- (inactive ones dimmed) that have no machine in the layout yet.
 * Collapsed to a single chip until opened.
 */
export function MissingMachines() {
  const master = useErp((e) => e.master);
  const items = useFactory((s) => s.items);
  const lineFilter = useFactory((s) => s.lineFilter);
  const codeFilter = useFactory((s) => s.codeFilter);
  const [open, setOpen] = useState(false);
  const [hint, setHint] = useState("");
  const missing = useMemo(() => {
    const q = codeKey(codeFilter);
    const placed = new Set(items.filter((i) => isMachineKind(i.kind) && i.name).map((i) => codeKey(i.name!)));
    return master
      // follows the header filters: the picked line and the typed machine number
      .filter((m) => /^MC-/i.test(m.code) && !placed.has(codeKey(m.code)))
      .filter((m) => (!lineFilter || m.line === lineFilter) && (!q || codeKey(m.code).includes(q)))
      .sort((a, b) => a.code.localeCompare(b.code, "en", { numeric: true }));
  }, [master, items, lineFilter, codeFilter]);
  if (!master.length) return null;
  return (
    <div className="pointer-events-auto absolute bottom-4 left-1/2 z-30 w-[300px] -translate-x-1/2 rounded-xl border border-line bg-white/95 text-[12px] shadow-lg backdrop-blur">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex h-9 w-full items-center justify-between px-3 font-semibold text-ink"
      >
        <span>
          {tr("레이아웃에 없는 ERP 설비", "ERP machines not in the layout", "เครื่องใน ERP ที่ยังไม่มีในผัง")}
          {lineFilter ? ` · L${lineFilter}` : ""}
        </span>
        <span className={`num rounded-full px-2 py-0.5 text-[11px] ${missing.length ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"}`}>
          {missing.length}
        </span>
      </button>
      {open && hint && <p className="px-3 pb-1 text-[11.5px] font-semibold text-bad">{hint}</p>}
      {open && (
        <ul className="max-h-[240px] divide-y divide-line-2 overflow-y-auto border-t border-line-2 px-3">
          {missing.map((m) => (
            <li key={m.code} className={m.active ? "" : "opacity-50"}>
              <button
                type="button"
                onClick={() => {
                  const ok = useFactory.getState().addMachineLike(m.code, m.line ?? undefined);
                  setHint(
                    ok
                      ? ""
                      : tr(
                          "먼저 복사할 설비 블록을 선택하세요",
                          "Select a machine block to copy first",
                          "เลือกบล็อกเครื่องที่จะคัดลอกก่อน",
                        ),
                  );
                }}
                title={tr("선택한 설비를 복사해 추가", "Add a copy of the selected machine", "เพิ่มโดยคัดลอกจากเครื่องที่เลือก")}
                className="flex w-full items-center gap-2 py-1.5 text-left hover:bg-line-2"
              >
              <span className="num w-[62px] shrink-0 font-bold text-ink">{m.code}</span>
              <span className="min-w-0 flex-1 truncate text-ink-2">{m.name}</span>
              <span className="num shrink-0 text-muted">{m.line ? `L${m.line}` : "-"}</span>
              </button>
            </li>
          ))}
          {missing.length === 0 && <li className="py-2 text-muted">{tr("모두 배치됨", "All placed", "วางครบแล้ว")}</li>}
        </ul>
      )}
    </div>
  );
}
