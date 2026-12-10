import { LANG, LANGS, LANG_LABELS, setLang, tr } from "@/lib/i18n";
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
