import {
  EyeIcon,
  GripHorizontalIcon,
  HouseIcon,
  MaximizeIcon,
  MinimizeIcon,
  MinusIcon,
  PanelsTopLeftIcon,
  PlusIcon,
  RotateCcwIcon,
  RotateCwIcon,
  TagIcon,
  Volume2Icon,
  VolumeXIcon,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useFaults } from "@/factory/faults";
import { tr } from "@/lib/i18n";
import { flyToFactory } from "@/scene/factory/factory-site";
import { useDraggable } from "@/ui/use-draggable";
import { useUi } from "@/store/ui-store";
export function Toolbar() {
  let e = (e) => () => useUi.getState().camera(e);
  let t = useUi((e) => e.labels);
  let n = useUi((e) => e.panels);
  let r = useUi((e) => e.view);
  let i = useUi((e) => e.beaconMode);
  let o = "grid h-9 w-9 place-items-center text-ink-2 hover:bg-line-2 hover:text-ink transition-colors";
  let s = "grid h-9 w-9 place-items-center bg-brand-soft text-brand transition-colors";
  // full screen: track the browser state so the icon flips when Esc leaves full screen
  const [full, setFull] = useState(false);
  useEffect(() => {
    const h = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", h);
    return () => document.removeEventListener("fullscreenchange", h);
  }, []);
  const sound = useFaults((f) => f.sound);
  // the whole tool column can be dragged elsewhere by its grip and stays there
  const drag = useDraggable("nuritrack.toolbar.pos");
  return (
    <div
      className={`pointer-events-auto absolute ${n ? "right-[332px]" : "right-4"} top-[72px] z-20 flex flex-col items-end`}
      style={drag.style}
    >
      <div
        {...drag.handle}
        onDoubleClick={drag.reset}
        role="button"
        tabIndex={0}
        aria-label={tr("도구 모음 이동", "Move toolbar", "ลากเพื่อย้ายแถบเครื่องมือ")}
        title={tr(
          "끌어서 이동 · 두 번 클릭하면 원래 자리로",
          "Drag to move · double-click to put it back",
          "ลากเพื่อย้าย · ดับเบิลคลิกเพื่อกลับที่เดิม",
        )}
        className="panel mb-2 grid h-5 w-9 place-items-center text-faint hover:text-ink"
      >
        <GripHorizontalIcon size={14} />
      </div>
      <div className="panel flex flex-col overflow-hidden">
        <button
          type="button"
          aria-label={tr("확대", "Zoom in", "ซูมเข้า")}
          title={tr("확대", "Zoom in", "ซูมเข้า")}
          className={o}
          onClick={e("zoomIn")}
        >
          <PlusIcon size={17} />
        </button>
        <button
          type="button"
          aria-label={tr("축소", "Zoom out", "ซูมออก")}
          title={tr("축소", "Zoom out", "ซูมออก")}
          className={`${o} border-t border-line`}
          onClick={e("zoomOut")}
        >
          <MinusIcon size={17} />
        </button>
      </div>
      <div className="panel mt-2 flex flex-col overflow-hidden">
        <button
          type="button"
          aria-label={tr("왼쪽으로 회전", "Rotate left", "หมุนซ้าย")}
          title={tr("왼쪽으로 회전", "Rotate left", "หมุนซ้าย")}
          className={o}
          onClick={e("rotL")}
        >
          <RotateCcwIcon size={16} />
        </button>
        <button
          type="button"
          aria-label={tr("오른쪽으로 회전", "Rotate right", "หมุนขวา")}
          title={tr("오른쪽으로 회전", "Rotate right", "หมุนขวา")}
          className={`${o} border-t border-line`}
          onClick={e("rotR")}
        >
          <RotateCwIcon size={16} />
        </button>
        <button
          type="button"
          aria-label={tr("PQM 공장 보기", "Focus PQM Factory", "ไปที่โรงงาน PQM")}
          title={tr("PQM 공장 보기", "Focus PQM Factory", "ไปที่โรงงาน PQM")}
          className={`${o} border-t border-line`}
          onClick={() => flyToFactory()}
        >
          <HouseIcon size={16} />
        </button>
        <button
          type="button"
          aria-label={tr("전체 화면", "Full screen", "เต็มหน้าจอ")}
          title={tr("전체 화면", "Full screen", "เต็มหน้าจอ")}
          className={`${o} border-t border-line`}
          onClick={() => {
            if (document.fullscreenElement) document.exitFullscreen();
            else document.documentElement.requestFullscreen();
          }}
        >
          {full ? <MinimizeIcon size={16} /> : <MaximizeIcon size={16} />}
        </button>
        <button
          type="button"
          aria-label={
            sound
              ? tr("알림 소리 끄기", "Mute alerts", "ปิดเสียงเตือน")
              : tr("알림 소리 켜기", "Unmute alerts", "เปิดเสียงเตือน")
          }
          title={
            sound
              ? tr("알림 소리 끄기", "Mute alerts", "ปิดเสียงเตือน")
              : tr("알림 소리 켜기", "Unmute alerts", "เปิดเสียงเตือน")
          }
          className={`${o} border-t border-line`}
          onClick={() => {
            useFaults.getState().setSound(!sound);
            // stop the announcement already playing when muting
            if (!sound) return;
            if (typeof window !== "undefined" && "speechSynthesis" in window) speechSynthesis.cancel();
          }}
        >
          {sound ? <Volume2Icon size={16} /> : <VolumeXIcon size={16} />}
        </button>
      </div>
      {r === "network" && (
        <div className="panel mt-2 w-[118px] p-1.5 text-[10.5px]">
          <div className="mb-1 font-semibold text-ink">{tr("차량 점 색", "Vehicle dots", "จุดแสดงรถ")}</div>
          <div className="flex gap-1">
            {["kind", "promise"].map((e) => (
              <button
                type="button"
                aria-pressed={i === e}
                onClick={() => useUi.getState().setBeaconMode(e)}
                className={`flex-1 rounded-md px-1 py-0.5 font-semibold ${i === e ? "bg-brand text-white" : "bg-line-2 text-muted hover:text-ink"}`}
                key={e}
              >
                {e === "kind" ? tr("차종", "Type", "ประเภท") : tr("약속", "Promise", "สัญญา")}
              </button>
            ))}
          </div>
          {i === "promise" && (
            <div className="mt-1.5 space-y-0.5 text-muted">
              {[
                ["#22B07D", tr("정시", "On time", "ตรงเวลา")],
                ["#F2A33A", tr("위험", "At risk", "เสี่ยง")],
                ["#E8453C", tr("지연", "Late", "ช้า")],
                ["#A3ABBF", tr("약속 없음", "No promise", "ไม่มีสัญญา")],
              ].map(([e, t]: any) => (
                <div className="flex items-center gap-1.5" key={t}>
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{
                      background: e,
                    }}
                  />
                  {t}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      <div className="panel mt-2 flex flex-col overflow-hidden">
        <button
          type="button"
          aria-label={tr("이름표 보기", "Show labels", "แสดงป้ายกำกับ")}
          title={
            t
              ? tr("이름표 숨기기", "Hide labels", "ซ่อนป้ายกำกับ")
              : tr("이름표 보기", "Show labels", "แสดงป้ายกำกับ")
          }
          aria-pressed={t}
          className={t ? s : o}
          onClick={() => useUi.getState().setLabels(!t)}
        >
          <TagIcon size={16} />
        </button>
        <button
          type="button"
          aria-label={tr("패널 보기", "Show panels", "แสดงแผง")}
          title={
            n
              ? tr("패널 숨기기(장면만 보기)", "Hide panels (scene only)", "ซ่อนแผง (เฉพาะฉาก)")
              : tr("패널 보기", "Show panels", "แสดงแผง")
          }
          aria-pressed={n}
          className={`${n ? s : o} border-t border-line`}
          onClick={() => useUi.getState().setPanels(!n)}
        >
          {n ? <PanelsTopLeftIcon size={16} /> : <EyeIcon size={16} />}
        </button>
      </div>
    </div>
  );
}
export function Toast() {
  let e = useUi((e) => e.toast);
  let [t, n]: any = useState(false);
  useEffect(() => {
    if (!e) return;
    n(true);
    let t = setTimeout(() => n(false), 4200);
    return () => clearTimeout(t);
  }, [e]);
  return !e || !t ? null : (
    <div className="rise pointer-events-none absolute left-1/2 top-[76px] z-50 -translate-x-1/2 rounded-full bg-ink px-4 py-2 text-[12px] font-medium text-white shadow-lg">
      {e.text}
    </div>
  );
}
