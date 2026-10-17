export type Lang = "ko" | "en" | "th";
/** Languages offered in the UI. Korean text is still in the source but is no longer selectable. */
export const LANGS: Lang[] = ["en", "th"];
export const LANG_LABELS: Record<Lang, string> = { en: "EN", ko: "KO", th: "TH" };
export const LANG_KEY = "nuritrack.lang";
export const globalScope: any = globalThis;
const asLang = (v: unknown): Lang | null => (v === "en" || v === "th" ? v : null);
export function detectLang(): Lang {
  try {
    if (globalScope.localStorage) return asLang(globalScope.localStorage.getItem(LANG_KEY)) ?? "en";
  } catch {
    return "en";
  }
  return asLang(globalScope.process?.env?.NURITRACK_LANG) ?? "en";
}
export const LANG: Lang = detectLang();
/** True for every non-Korean language. Used for layout tweaks (Latin/Thai text runs longer than Hangul). */
export const isEn = LANG !== "ko";
export const isTh = LANG === "th";
/**
 * Pick the text for the current language: tr(korean, english, thai?).
 * Thai falls back to English when no Thai text is given.
 */
export const tr = (ko: any, en: any, th?: any): any =>
  LANG === "ko" ? ko : LANG === "th" && th !== undefined ? th : en;
export function pick(ko: any, en: any, th?: any): any {
  return tr(ko, en, th);
}
export function setLang(e: Lang) {
  if (e !== LANG) {
    try {
      globalScope.localStorage?.setItem(LANG_KEY, e);
    } catch {}
    globalScope.location?.reload();
  }
}
export const plural = (e, t, n = `${t}s`) => (e === 1 ? t : n);
