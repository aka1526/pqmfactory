import { KeyRoundIcon, LoaderCircleIcon, SparklesIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { tr } from "@/lib/i18n";
import { JEV_STATS, clearJevKey, jevState, saveJevKey, turnJevOff, turnJevOn } from "@/lib/jev/client";
import { JEV } from "@/lib/jev/flag";
import { useUi } from "@/store/ui-store";
import { JevSwitch } from "@/ui/header-controls";
export function JevPanel() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.jevOpen);
  let t = useUi((e) => e.setJevOpen);
  let n = useRef(null);
  let r = useRef(null);
  let [i, a]: any = useState("");
  let [o, s]: any = useState(false);
  let [c, l]: any = useState("");
  let [u, d]: any = useState(false);
  useEffect(() => {
    if (!e) return;
    let r = (e) => {
      n.current?.contains(e.target) || t(false);
    };
    window.addEventListener("mousedown", r);
    return () => window.removeEventListener("mousedown", r);
  }, [e, t]);
  useEffect(() => {
    e ? !JEV.on && !jevState.userKey && d(true) : (l(""), a(""), d(false));
  }, [e]);
  useEffect(() => {
    u && r.current?.focus();
  }, [u]);
  let f = JEV.on;
  let p = jevState.server === false;
  let m = !p && (u || !!jevState.userKey || !f);
  let h = async () => {
    if ((l(""), f)) {
      turnJevOff();
      return;
    }
    if (!jevState.userKey) {
      d(true);
      r.current?.focus();
      return;
    }
    s(true);
    let e = await turnJevOn();
    s(false);
    e.ok || (e.needKey ? d(true) : l(e.error));
  };
  let ee = async () => {
    if (!i.trim() || o) return;
    s(true);
    l("");
    let e = await saveJevKey(i);
    s(false);
    e.ok ? (a(""), d(false)) : l(e.error);
  };
  let g = f && JEV_STATS.lastError;
  return (
    <div ref={n} className="relative">
      <button
        type="button"
        onClick={() => t(!e)}
        aria-label={tr("Jev 설정", "Jev settings", "การตั้งค่า Jev")}
        aria-expanded={e}
        className={`num flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-[11.5px] font-semibold ${f ? (g ? "bg-warn-soft text-warn" : "bg-brand-soft text-brand") : "bg-line-2 text-muted"}`}
        title={
          f
            ? g
              ? tr(
                  `Jev 오류: ${JEV_STATS.lastError}`,
                  `Jev error: ${JEV_STATS.lastError}`,
                  `ข้อผิดพลาด Jev: ${JEV_STATS.lastError}`,
                )
              : tr(
                  `Jev 호출 ${JEV_STATS.calls}회 · 평균 ${Math.round(JEV_STATS.avgMs)}ms`,
                  `Jev calls ${JEV_STATS.calls} · avg ${Math.round(JEV_STATS.avgMs)}ms`,
                  `เรียก Jev ${JEV_STATS.calls} ครั้ง · เฉลี่ย ${Math.round(JEV_STATS.avgMs)}ms`,
                )
            : tr(
                "Jev 꺼짐 · 모든 판단을 기본 규칙으로 처리합니다",
                "Jev off · all decisions use the default rules",
                "Jev ปิด · การตัดสินใจทั้งหมดใช้กฎเริ่มต้น",
              )
        }
      >
        <SparklesIcon size={12} />
        Jev
        <span
          className={`relative h-3.5 w-6 rounded-full ${f ? (g ? "bg-warn" : "bg-brand") : "bg-faint/50"}`}
        >
          <span
            className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white ${f ? "left-3" : "left-0.5"}`}
          />
        </span>
        <span className="hidden xl:inline">
          {f
            ? JEV_STATS.calls
              ? `${Math.round(JEV_STATS.avgMs)}ms`
              : tr("켜짐", "On", "เปิด")
            : tr("꺼짐", "Off", "ปิด")}
        </span>
      </button>
      {e && (
        <div className="panel rise absolute right-0 top-11 z-50 w-[340px] space-y-3 p-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
                <SparklesIcon size={13} className="text-brand" />
                {tr("Jev AI 판독", "Jev AI reading", "การอ่านด้วย AI ของ Jev")}
              </div>
              <div className="mt-0.5 text-[11px] text-muted">
                {f
                  ? tr("켜짐 · Jev가 판독합니다", "On · Jev reads the text", "เปิด · Jev อ่านข้อความ")
                  : tr(
                      "꺼짐 · 기본 규칙으로 처리합니다",
                      "Off · default rules handle everything",
                      "ปิด · กฎเริ่มต้นจัดการทุกอย่าง",
                    )}
              </div>
            </div>
            <JevSwitch on={f} busy={o || p} onClick={() => void h()} />
          </div>
          <p className="text-[11px] leading-snug text-muted">
            {tr(
              "켜면 배송 메모, 현장 보고, 리젝트 송장, 적하목록, 항공 위험물, 돌발 상황과 말로 하는 관제 명령을 Jev가 판독합니다. 끄면 문 앞 배송·수동 확인·일반 블록 같은 기본 규칙으로 바로 처리합니다.",
              "When on, Jev reads delivery notes, field reports, rejected labels, manifests, air dangerous goods, incidents and spoken control commands. When off, default rules such as doorstep delivery, manual check and general block apply right away.",
              "เมื่อเปิด Jev จะอ่านโน้ตการจัดส่ง รายงานหน้างาน ฉลากที่ตีกลับ บัญชีสินค้า สินค้าอันตรายทางอากาศ เหตุฉุกเฉิน และคำสั่งควบคุมด้วยภาษาพูด เมื่อปิด กฎเริ่มต้น เช่น ส่งหน้าประตู ตรวจด้วยมือ และบล็อกทั่วไป จะถูกใช้ทันที",
            )}
          </p>
          <div className="rounded-lg bg-line-2 px-2.5 py-2 text-[11.5px]">
            <div className="flex items-center justify-between">
              <span className="text-muted">{tr("API 키", "API key", "คีย์ API")}</span>
              <span className="font-semibold text-ink-2">
                {jevState.server === null
                  ? tr("확인 중…", "Checking…", "กำลังตรวจสอบ…")
                  : p
                    ? tr("Jev 서버 없음", "No Jev server", "ไม่มีเซิร์ฟเวอร์ Jev")
                    : jevState.userKey
                      ? tr("내 키(이 브라우저)", "My key (this browser)", "คีย์ของฉัน (เบราว์เซอร์นี้)")
                      : tr("없음 · 키 입력 필요", "None · enter a key", "ไม่มี · ใส่คีย์")}
              </span>
            </div>
            {f && (
              <div className="num mt-1 flex items-center justify-between text-muted">
                <span>
                  {tr(
                    `호출 ${JEV_STATS.calls}회 · 평균 ${Math.round(JEV_STATS.avgMs)}ms`,
                    `${JEV_STATS.calls} calls · avg ${Math.round(JEV_STATS.avgMs)}ms`,
                    `${JEV_STATS.calls} ครั้ง · เฉลี่ย ${Math.round(JEV_STATS.avgMs)}ms`,
                  )}
                </span>
                {JEV_STATS.failures > 0 && (
                  <span className="text-warn">
                    {tr(
                      `실패 ${JEV_STATS.failures}`,
                      `${JEV_STATS.failures} failed`,
                      `ล้มเหลว ${JEV_STATS.failures}`,
                    )}
                  </span>
                )}
              </div>
            )}
            {p && (
              <div className="mt-1 leading-snug text-muted">
                {tr(
                  "이 배포에는 /api/jev 서버가 없어 Jev를 켤 수 없습니다. 개발 서버(npm run dev)나 미리보기(npm run preview)에서 사용할 수 있습니다.",
                  "This deployment has no /api/jev server, so Jev cannot be turned on. Use the dev server (npm run dev) or preview (npm run preview).",
                  "การ deploy นี้ไม่มีเซิร์ฟเวอร์ /api/jev จึงเปิด Jev ไม่ได้ ใช้ได้บน dev server (npm run dev) หรือ preview (npm run preview)",
                )}
              </div>
            )}
          </div>
          {m && (
            <div className="space-y-1.5">
              {jevState.userKey && !u ? (
                <div className="flex items-center justify-between rounded-lg border border-line px-2.5 py-2 text-[11.5px]">
                  <span className="flex items-center gap-1.5 text-ink-2">
                    <KeyRoundIcon size={12} />
                    {tr("저장된 내 키", "Saved key", "คีย์ที่บันทึกไว้")}{" "}
                    <span className="num text-muted">••••{jevState.userKey.slice(-4)}</span>
                  </span>
                  <span className="flex gap-2">
                    <button type="button" className="font-semibold text-brand" onClick={() => d(true)}>
                      {tr("바꾸기", "Change", "เปลี่ยน")}
                    </button>
                    <button type="button" className="font-semibold text-bad" onClick={() => clearJevKey()}>
                      {tr("지우기", "Remove", "ลบ")}
                    </button>
                  </span>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    ee();
                  }}
                  className="space-y-1.5"
                >
                  <label className="block text-[11.5px] font-semibold text-ink-2" htmlFor="jev-key">
                    {tr("내 Jev API 키", "My Jev API key", "คีย์ API ของ Jev ของฉัน")}
                  </label>
                  <div className="flex gap-1.5">
                    <input
                      id="jev-key"
                      ref={r}
                      type="password"
                      autoComplete="off"
                      spellCheck={false}
                      value={i}
                      onChange={(e) => a(e.target.value)}
                      placeholder={tr(
                        "TypeSafe API 키 붙여넣기",
                        "Paste your TypeSafe API key",
                        "วางคีย์ API ของ TypeSafe",
                      )}
                      className="h-8 min-w-0 flex-1 rounded-lg border border-line bg-white px-2.5 text-[12px] text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15"
                    />
                    <button
                      type="submit"
                      disabled={!i.trim() || o}
                      className="flex h-8 items-center gap-1 rounded-lg bg-brand px-2.5 text-[11.5px] font-semibold text-white disabled:opacity-50"
                    >
                      {o && <LoaderCircleIcon size={12} className="animate-spin" />}
                      {tr("확인하고 켜기", "Verify & turn on", "ตรวจสอบและเปิด")}
                    </button>
                  </div>
                </form>
              )}
              {!f && !jevState.userKey && (
                <p className="text-[10.5px] leading-snug text-muted">
                  {tr(
                    "키는 TypeSafe 콘솔에서 발급받습니다. 붙여 넣으면 아주 짧은 판단 하나로 키를 실제로 확인한 뒤 켭니다.",
                    "Get a key from the TypeSafe console. After you paste it, one tiny judgment checks the key before Jev turns on.",
                    "รับคีย์ได้จากคอนโซล TypeSafe หลังวางคีย์ ระบบจะทดสอบด้วยการวินิจฉัยเล็ก ๆ หนึ่งครั้งก่อนเปิด Jev",
                  )}
                </p>
              )}
              <p className="text-[10.5px] leading-snug text-muted">
                {tr(
                  "이 키는 서버에 저장되지 않습니다. 이 브라우저(localStorage)에만 저장되어 이 브라우저에서만 쓰이고, Jev를 부를 때 요청에 함께 실려 그 요청에만 사용됩니다. 공용 컴퓨터라면 다 쓴 뒤 지우세요.",
                  "The key is never stored on the server. It is saved only in this browser (localStorage), sent along with each Jev request and used for that request only. On a shared computer, remove it when you are done.",
                  "คีย์จะไม่ถูกเก็บบนเซิร์ฟเวอร์ ระบบบันทึกไว้เฉพาะในเบราว์เซอร์นี้ (localStorage) ส่งไปพร้อมคำขอ Jev แต่ละครั้ง และใช้เฉพาะคำขอนั้นเท่านั้น หากใช้คอมพิวเตอร์ร่วมกัน ให้ลบออกเมื่อใช้เสร็จ",
                )}
              </p>
            </div>
          )}
          {(c || g) && (
            <div className="rounded-lg bg-warn-soft px-2.5 py-1.5 text-[11.5px] leading-snug text-warn">
              {c ||
                tr(
                  `최근 오류: ${JEV_STATS.lastError}`,
                  `Last error: ${JEV_STATS.lastError}`,
                  `ข้อผิดพลาดล่าสุด: ${JEV_STATS.lastError}`,
                )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
