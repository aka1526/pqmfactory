import { useEffect, useRef, useState } from "react";
import { LANG, LANGS, LANG_LABELS, setLang, tr } from "@/lib/i18n";
import { fmtClock } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { SEASON_LABELS, TIME_LABELS, WEATHER_LABELS, secondsOfDay } from "@/scene/env/environment";
import { useEnv } from "@/store/env-store";
import { stopReplay, useUi } from "@/store/ui-store";
import { SEASON_ICONS, TIME_ICONS, WEATHER_ICONS } from "@/ui/icons";
export function EnvPicker({ label: e, value: t, auto: n, options: r, onPick: i }: any) {
  let a = (e) =>
    `h-7 flex-1 rounded-md px-1.5 text-[11.5px] font-semibold ${e ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`;
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[11px]">
        <span className="font-semibold text-ink-2">{e}</span>
        {t === "auto" && (
          <span className="text-faint">
            {tr("자동", "Auto", "อัตโนมัติ")}
            {" → "}
            {n}
          </span>
        )}
      </div>
      <div className="flex gap-0.5 rounded-lg bg-line-2 p-0.5">
        <button type="button" className={a(t === "auto")} onClick={() => i("auto")}>
          {tr("자동", "Auto", "อัตโนมัติ")}
        </button>
        {r.map((e) => (
          <button type="button" className={a(t === e.v)} onClick={() => i(e.v)} key={e.v}>
            {e.label}
          </button>
        ))}
      </div>
    </div>
  );
}
export function EnvMenu() {
  let [e, t]: any = useState(false);
  let n = useRef(null);
  let r = useEnv((e) => e.env);
  let i = useUi((e) => e.env);
  let a = useUi((e) => e.setEnv);
  useUi((e) => e.tick);
  let o = useUi((e) => e.replay);
  useEffect(() => {
    if (!e) return;
    let r = (e) => {
      n.current?.contains(e.target) || t(false);
    };
    window.addEventListener("mousedown", r);
    return () => window.removeEventListener("mousedown", r);
  }, [e]);
  let s = TIME_ICONS[r.time];
  let CompC = r.weather === "clear" ? s : WEATHER_ICONS[r.weather];
  let CompL = SEASON_ICONS[r.season];
  let u = i.season === "auto" && i.time === "auto" && i.weather === "auto";
  let d = new Date();
  let f = d.getMonth() + 1;
  let p = fmtClock(secondsOfDay(d));
  return o.on ? (
    <button
      type="button"
      onClick={stopReplay}
      title={tr("LIVE로 돌아가기", "Back to LIVE", "กลับสู่ LIVE")}
      className={`num flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[12px] font-semibold hover:brightness-95 ${o.playing ? "bg-brand-soft text-brand" : "bg-warn-soft text-warn"}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${o.playing ? "bg-brand" : "bg-warn"}`} />
      {o.playing
        ? tr(`재생 ×${o.rate}`, `Replay ×${o.rate}`, `เล่นย้อน ×${o.rate}`)
        : tr("정지", "Paused", "หยุดชั่วคราว")}{" "}
      {fmtClock(o.t)}
      <span className="mx-0.5 h-3 w-px bg-current opacity-30" />
      {tr("LIVE로", "Go LIVE", "ไปที่ LIVE")}
    </button>
  ) : (
    <div ref={n} className="relative">
      <button
        type="button"
        onClick={() => t((e) => !e)}
        aria-label={tr(
          "현재 시각과 환경 설정",
          "Current time and environment settings",
          "การตั้งค่าเวลาและสภาพแวดล้อมปัจจุบัน",
        )}
        className="num flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-ok-soft px-2.5 text-[12px] font-semibold text-ok hover:brightness-95"
        title={`${SEASON_LABELS[r.season]} · ${TIME_LABELS[r.time]} · ${WEATHER_LABELS[r.weather]}${u ? tr(" (자동)", " (auto)", " (อัตโนมัติ)") : tr(" (수동)", " (manual)", " (กำหนดเอง)")}`}
      >
        <span className="live-dot h-1.5 w-1.5 rounded-full bg-ok" />
        {"LIVE "}
        {p}
        <span className="mx-0.5 h-3 w-px bg-ok/30" />
        <CompL size={13} />
        <CompC size={13} />
        <span className="hidden 2xl:inline">
          {SEASON_LABELS[r.season]}
          {" · "}
          {r.weather === "clear" ? TIME_LABELS[r.time] : WEATHER_LABELS[r.weather]}
        </span>
        {!u && <span className="h-1.5 w-1.5 rounded-full bg-warn" />}
      </button>
      {e && (
        <div className="panel rise absolute right-0 top-11 z-50 w-[320px] space-y-3 p-3">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-semibold">
              {tr("환경 · 계절과 날씨", "Environment · Season & weather", "สภาพแวดล้อม · ฤดูและสภาพอากาศ")}
            </span>
            {!u && (
              <button
                type="button"
                className="text-[11.5px] font-semibold text-brand"
                onClick={() =>
                  a({
                    season: "auto",
                    time: "auto",
                    weather: "auto",
                  })
                }
              >
                {tr("모두 자동으로", "All to auto", "ตั้งทั้งหมดเป็นอัตโนมัติ")}
              </button>
            )}
          </div>
          <EnvPicker
            label={tr("계절", "Season", "ฤดู")}
            value={i.season}
            auto={tr(
              `${f}월 · ${SEASON_LABELS[r.season]}`,
              `${d.toLocaleString("en-US", {
                month: "short",
              })} · ${SEASON_LABELS[r.season]}`,
              `${d.toLocaleString("th-TH", { month: "short" })} · ${SEASON_LABELS[r.season]}`,
            )}
            options={["spring", "summer", "autumn", "winter"].map((e) => ({
              v: e,
              label: SEASON_LABELS[e],
            }))}
            onPick={(e) =>
              a({
                season: e,
              })
            }
          />
          <EnvPicker
            label={tr("시간대", "Time of day", "ช่วงเวลาของวัน")}
            value={i.time}
            auto={tr(
              `현재 ${p} · ${TIME_LABELS[r.time]}`,
              `Now ${p} · ${TIME_LABELS[r.time]}`,
              `ตอนนี้ ${p} · ${TIME_LABELS[r.time]}`,
            )}
            options={["day", "sunset", "night"].map((e) => ({
              v: e,
              label: TIME_LABELS[e],
            }))}
            onPick={(e) =>
              a({
                time: e,
              })
            }
          />
          <EnvPicker
            label={tr("날씨", "Weather", "สภาพอากาศ")}
            value={i.weather}
            auto={WEATHER_LABELS[r.weather]}
            options={["clear", "rain", "snow"].map((e) => ({
              v: e,
              label: WEATHER_LABELS[e],
            }))}
            onPick={(e) =>
              a({
                weather: e,
              })
            }
          />
          <p className="text-[11px] leading-snug text-muted">
            {tr(
              "LIVE 시각은 이 컴퓨터의 현재 시각입니다. 자동이면 오늘 날짜로 계절을, 현재 시각으로 낮·석양·야간을 정합니다. 날씨는 날짜와 3시간 단위로 계절별 확률에 따라 바뀝니다.",
              "LIVE time is this computer’s current time. On auto, today’s date sets the season and the current time sets day, sunset or night. Weather changes in 3-hour blocks by date, using seasonal odds.",
              "เวลา LIVE คือเวลาปัจจุบันของคอมพิวเตอร์เครื่องนี้ ในโหมดอัตโนมัติ วันที่ของวันนี้กำหนดฤดู และเวลาปัจจุบันกำหนดกลางวัน พระอาทิตย์ตก หรือกลางคืน สภาพอากาศเปลี่ยนทุกช่วง 3 ชั่วโมงตามวันที่ โดยใช้โอกาสตามฤดู",
            )}
          </p>
          <p className="num rounded-lg bg-line-2 px-2 py-1.5 text-[11px] leading-snug text-muted">
            {tr(
              `시뮬레이션 시각 ${fmtClock(sim.clock)} · 화면을 연 시각에서 시작해 ×1에서 실제보다 12배 빠르게 흐릅니다(배속을 올리면 그만큼 더). 택배 여정·현장 기록·도착 예정 시각은 이 시계를 씁니다.`,
              `Sim time ${fmtClock(sim.clock)} · Starts when you open the page and runs 12× faster than real time at ×1 (faster still at higher speeds). Parcel journeys, field logs and ETAs use this clock.`,
              `เวลาจำลอง ${fmtClock(sim.clock)} · เริ่มเมื่อคุณเปิดหน้า และเดินเร็วกว่าเวลาจริง 12 เท่าที่ ×1 (เร็วขึ้นอีกเมื่อเพิ่มความเร็ว) เส้นทางพัสดุ บันทึกหน้างาน และเวลาถึงใช้นาฬิกานี้`,
            )}
          </p>
        </div>
      )}
    </div>
  );
}
export function LangToggle() {
  return (
    <div
      className="flex h-8 items-center rounded-full bg-line-2 p-0.5"
      role="group"
      aria-label={tr("화면 언어", "Display language", "ภาษาที่แสดง")}
      title={tr(
        "화면 언어(바꾸면 화면을 다시 엽니다)",
        "Display language (switching reloads the page)",
        "ภาษาที่แสดง (การสลับจะโหลดหน้าใหม่)",
      )}
    >
      {LANGS.map((e) => (
        <button
          type="button"
          aria-pressed={LANG === e}
          onClick={() => setLang(e)}
          className={`h-7 rounded-full px-2 text-[11px] font-semibold ${LANG === e ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"}`}
          key={e}
        >
          {LANG_LABELS[e]}
        </button>
      ))}
    </div>
  );
}
export function JevSwitch({ on: e, busy: t, onClick: n }: any) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={e}
      aria-label={tr("Jev 사용", "Use Jev", "ใช้ Jev")}
      onClick={n}
      disabled={t}
      className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${e ? "bg-brand" : "bg-line"} ${t ? "opacity-60" : ""}`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${e ? "left-[22px]" : "left-0.5"}`}
      />
    </button>
  );
}
