import { PauseIcon, PlayIcon, RadioIcon, RotateCcwIcon, XIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { tr } from "@/lib/i18n";
import { fmtClock } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { startReplay, stopReplay, useUi } from "@/store/ui-store";
export const TIMELINE_TONES = {
  red: "bg-bad",
  amber: "bg-warn",
  blue: "bg-brand",
  gray: "bg-faint",
};
export function Timeline() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.timeline);
  let t = useUi((e) => e.replay);
  let n = useRef(null);
  if (
    (useEffect(() => {
      document.documentElement.style.setProperty("--tl", e ? "56px" : "0px");
      return () => document.documentElement.style.setProperty("--tl", "0px");
    }, [e]),
    !e)
  )
    return null;
  let { t0: r, t1: i }: any = sim.history.range();
  let a = Math.max(1, i - r);
  let o = t.on ? t.t : i;
  let s = (e) => `${((e - r) / a) * 100}%`;
  let c = sim.history.events(r, i);
  let l: any = [];
  for (let e = Math.ceil(r / 600) * 600; e <= i; e += 600) l.push(e);
  let u = (e) => {
    let t = n.current.getBoundingClientRect();
    return r + Math.max(0, Math.min(1, (e - t.left) / t.width)) * a;
  };
  let d = (e) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    startReplay(u(e.clientX), false);
  };
  let f = (e) => {
    e.buttons & 1 && startReplay(u(e.clientX), false);
  };
  let p = Math.round((i - o) / 60);
  return (
    <section
      className="panel pointer-events-auto absolute inset-x-4 bottom-4 z-20 flex h-11 items-center gap-2.5 px-2.5"
      aria-label={tr("재생 막대", "Replay bar", "แถบเล่นย้อน")}
    >
      <button
        type="button"
        onClick={() => {
          t.on
            ? useUi.getState().setReplay({
                playing: !t.playing,
              })
            : startReplay(Math.max(r, i - 900), true);
        }}
        title={
          t.on
            ? t.playing
              ? tr("일시 정지", "Pause", "หยุดชั่วคราว")
              : tr("재생", "Replay", "เล่นย้อน")
            : tr("15분 전부터 재생", "Replay from 15 min ago", "เล่นย้อนจาก 15 นาทีก่อน")
        }
        aria-label={
          t.on && t.playing ? tr("일시 정지", "Pause", "หยุดชั่วคราว") : tr("재생", "Replay", "เล่นย้อน")
        }
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand text-white hover:brightness-110"
      >
        {t.on && t.playing ? <PauseIcon size={13} /> : <PlayIcon size={13} />}
      </button>
      <div
        className="flex h-7 shrink-0 items-center rounded-full bg-line-2 p-0.5"
        role="group"
        aria-label={tr("재생 배속", "Replay speed", "ความเร็วการเล่นย้อน")}
      >
        {[1, 4, 8].map((e) => (
          <button
            type="button"
            onClick={() =>
              useUi.getState().setReplay({
                rate: e,
              })
            }
            aria-pressed={t.rate === e}
            className={`num h-6 rounded-full px-1.5 text-[11px] font-semibold ${t.rate === e ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
            key={e}
          >
            ×{e}
          </button>
        ))}
      </div>
      <span
        className={`num w-[118px] shrink-0 text-[11.5px] font-semibold ${t.on ? (t.playing ? "text-brand" : "text-warn") : "text-ok"}`}
      >
        {t.on
          ? tr(
              `${t.playing ? "재생" : "정지"} ${fmtClock(o)} · ${p}분 전`,
              `${t.playing ? "Replay" : "Paused"} ${fmtClock(o)} · ${p} min ago`,
              `${t.playing ? "เล่นย้อน" : "หยุดชั่วคราว"} ${fmtClock(o)} · ${p} นาทีก่อน`,
            )
          : `LIVE ${fmtClock(i)}`}
      </span>
      <div
        ref={n}
        onPointerDown={d}
        onPointerMove={f}
        className="relative h-8 min-w-0 flex-1 cursor-pointer touch-none select-none"
        title={tr("끌어서 되감기", "Drag to rewind", "ลากเพื่อย้อนเวลา")}
      >
        <div className="absolute inset-x-0 top-[13px] h-1.5 rounded-full bg-line-2" />
        <div
          className="absolute left-0 top-[13px] h-1.5 rounded-full bg-brand/35"
          style={{
            width: s(o),
          }}
        />
        {l.map((e) => (
          <span
            className="num pointer-events-none absolute top-[21px] -translate-x-1/2 text-[9.5px] text-faint"
            style={{
              left: s(e),
            }}
            key={e}
          >
            {fmtClock(e)}
          </span>
        ))}
        {c.map((e, t) => (
          <button
            type="button"
            title={`${fmtClock(e.t)} ${e.label}`}
            aria-label={`${fmtClock(e.t)} ${e.label}`}
            onPointerDown={(t) => {
              t.stopPropagation();
              startReplay(e.t, false);
            }}
            className={`absolute top-[2px] h-2 w-2 -translate-x-1/2 rotate-45 rounded-[1px] ring-1 ring-white ${TIMELINE_TONES[e.tone]}`}
            style={{
              left: s(e.t),
            }}
            key={`${e.kind}${e.t}${t}`}
          />
        ))}
        <div
          className="pointer-events-none absolute top-[6px] h-5 w-[3px] -translate-x-1/2 rounded-full bg-brand shadow"
          style={{
            left: s(o),
          }}
        />
      </div>
      <button
        type="button"
        onClick={() => startReplay((t.on ? t.t : i) - 300, false)}
        title={tr("5분 뒤로", "Back 5 min", "ย้อน 5 นาที")}
        aria-label={tr("5분 뒤로", "Back 5 min", "ย้อน 5 นาที")}
        className="flex h-7 shrink-0 items-center gap-1 rounded-full px-2 text-[11px] font-semibold text-muted ring-1 ring-line hover:text-ink"
      >
        <RotateCcwIcon size={12} />
        {tr("5분", "5 min", "5 นาที")}
      </button>
      <button
        type="button"
        onClick={stopReplay}
        disabled={!t.on}
        className={`flex h-7 shrink-0 items-center gap-1 rounded-full px-2.5 text-[11px] font-semibold ${t.on ? "bg-ok text-white hover:brightness-110" : "bg-ok-soft text-ok"}`}
      >
        <RadioIcon size={12} />
        LIVE
      </button>
      <button
        type="button"
        onClick={() => {
          stopReplay();
          useUi.getState().setTimeline(false);
        }}
        aria-label={tr("재생 막대 닫기", "Close replay bar", "ปิดแถบเล่นย้อน")}
        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-muted hover:bg-line-2 hover:text-ink"
      >
        <XIcon size={14} />
      </button>
    </section>
  );
}
