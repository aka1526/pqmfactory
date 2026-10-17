import { LoaderCircleIcon } from "lucide-react";
import { useState } from "react";
import { tr } from "@/lib/i18n";
import { fmtClock, fmtNum } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { TW_STOPS } from "@/lib/sites/town-layout";
import { useUi } from "@/store/ui-store";
import { ByBadge, StatTile } from "@/ui/primitives";
export const ADDR_RESULT_BADGES = {
  fixed: {
    label: tr("자동 정정", "Auto-fixed", "แก้อัตโนมัติ"),
    cls: "bg-ok-soft text-ok",
  },
  contact: {
    label: tr("고객 확인", "Ask customer", "ถามลูกค้า"),
    cls: "bg-brand-soft text-brand",
  },
  manual: {
    label: tr("사람 확인", "Manual check", "ตรวจด้วยมือ"),
    cls: "bg-warn-soft text-warn",
  },
};
export const APT_PREFIX_RE2 =
  /^(누리마을 아파트|อพาร์ตเมนต์หมู่บ้านนูรี|Nuri Village Apt\.?|Nuri Village Apartments?)\s+/;
export function AddressCard({ c: e }: any) {
  let t = (e) => TW_STOPS[e]?.label.replace(APT_PREFIX_RE2, "") ?? e;
  return (
    <div className="rounded-lg border border-line bg-white px-2.5 py-2">
      <div className="flex items-center gap-1.5 text-[11px]">
        <span className="num text-faint">{fmtClock(e.time)}</span>
        <span className="rounded bg-line-2 px-1 text-[10px] font-semibold text-muted">{e.kind}</span>
        <span className="ml-auto flex items-center gap-1">
          {e.status === "pending" ? (
            <span className="flex items-center gap-1 text-muted">
              <LoaderCircleIcon size={10} className="animate-spin" />
              {tr("판독 중", "Reading", "กำลังอ่าน")}
            </span>
          ) : (
            <>
              <span
                className={`rounded px-1.5 py-[2px] text-[10px] font-semibold ${ADDR_RESULT_BADGES[e.outcome].cls}`}
              >
                {ADDR_RESULT_BADGES[e.outcome].label}
              </span>
              <ByBadge by={e.by} conf={e.ai?.confidence} />
            </>
          )}
        </span>
      </div>
      <div className="mt-0.5 text-[13px] font-semibold text-ink">“{e.label}”</div>
      <div className="mt-1 flex flex-wrap items-center gap-1 text-[10.5px]">
        <span className="text-muted">{tr("후보", "Candidates", "ตัวเลือก")}</span>
        {e.candidates.map((n) => (
          <span
            className={`num rounded px-1.5 py-[2px] ${e.ai?.stop === n.id || (!e.ai && e.stop === n.id) ? "bg-brand text-white" : "bg-line-2 text-ink-2"}`}
            key={n.id}
          >
            {t(n.id)} <span className="opacity-70">{n.score.toFixed(2)}</span>
          </span>
        ))}
        <span
          className={`rounded px-1.5 py-[2px] ${e.ai?.stop === "none" ? "bg-brand text-white" : "bg-line-2 text-muted"}`}
        >
          {tr("해당 없음", "None of these", "ไม่ใช่ทั้งหมดนี้")}
        </span>
        {e.ai && (
          <span className="num text-faint">
            {tr(
              `호수 누락 ${e.ai.unitMissing.toFixed(2)}`,
              `Unit missing ${e.ai.unitMissing.toFixed(2)}`,
              `ไม่มีเลขห้อง ${e.ai.unitMissing.toFixed(2)}`,
            )}
          </span>
        )}
      </div>
      {e.status === "ready" && (
        <div className="mt-1 text-[11px]">
          <span className={e.outcome === "fixed" ? "text-ok" : "text-ink-2"}>
            {"→ "}
            {e.note}
          </span>
          {e.resolved && e.truth && (
            <span className={`ml-1.5 font-semibold ${e.stop === e.truth ? "text-ok" : "text-bad"}`}>
              {e.stop === e.truth
                ? tr("· 배송 후 맞음 확인", "· Confirmed after delivery", "· ยืนยันหลังจัดส่ง")
                : tr(`· 실제 ${t(e.truth)}`, `· Actually ${t(e.truth)}`, `· ที่จริงคือ ${t(e.truth)}`)}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
export function AddressTab() {
  useUi((e) => e.tick);
  let [e, t]: any = useState("");
  let n = sim.addr.stats;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("주소 오류 상자", "Bad-address boxes", "กล่องที่อยู่ผิด")}
          value={fmtNum(n.cases)}
          sub={tr(
            "인천 서브 정정 데스크",
            "Incheon Sub-terminal fix desk",
            "โต๊ะแก้ที่อยู่ ซับเทอร์มินัลอินชอน",
          )}
        />
        <StatTile
          label={tr("자동 정정", "Auto-fixed", "แก้อัตโนมัติ")}
          value={fmtNum(n.fixed)}
          sub={tr(
            "그 동 배송차에 바로 상차",
            "Loaded straight onto that building’s van",
            "ขนขึ้นรถของอาคารนั้นโดยตรง",
          )}
          tone="ok"
        />
        <StatTile
          label={tr("고객 확인 · 사람 확인", "Ask customer · Manual", "ถามลูกค้า · ด้วยมือ")}
          value={`${n.contact} · ${n.manual}`}
          sub={tr("알림톡 · 정정 데스크", "Text alert · Fix desk", "แจ้งทางข้อความ · โต๊ะแก้ที่อยู่")}
          tone="brand"
        />
        <StatTile
          label={tr("정정이 틀린 상자", "Wrongly fixed", "แก้ผิด")}
          value={fmtNum(n.wrong)}
          sub={tr(
            `맞음 ${n.correct} · 배송 후 확인`,
            `Correct ${n.correct} · Checked after delivery`,
            `ถูกต้อง ${n.correct} · ตรวจหลังจัดส่ง`,
          )}
          tone={n.wrong ? "bad" : "ok"}
        />
      </div>
      <form
        className="flex gap-1.5"
        onSubmit={(n) => {
          n.preventDefault();
          e.trim() && (sim.addr.add(e.trim()), t(""));
        }}
      >
        <input
          value={e}
          onChange={(e) => t(e.target.value)}
          placeholder={tr(
            "흐트러진 주소를 넣어 보세요 (예: 누리APT 105-702, 초록빌리 3층)",
            "Try a messy address (e.g. Nuri APT 105-702, Chorok Vila 3F)",
            "ลองใส่ที่อยู่ที่เขียนไม่เรียบร้อย (เช่น Nuri APT 105-702, Chorok Vila 3F)",
          )}
          aria-label={tr("주소 입력", "Address", "ที่อยู่")}
          className="h-8 min-w-0 flex-1 rounded-lg border border-line px-2.5 text-[12px] outline-none focus:border-brand"
        />
        <button type="submit" className="h-8 rounded-lg bg-brand px-3 text-[12px] font-semibold text-white">
          {tr("판독", "Read", "อ่าน")}
        </button>
      </form>
      <div className="grid grid-cols-2 gap-1.5">
        {sim.addr.list.slice(0, 14).map((e) => (
          <AddressCard c={e} key={e.id} />
        ))}
      </div>
      <p className="text-[10.5px] leading-snug text-faint">
        {tr(
          '후보는 코드가 글자 짝 유사도로 좁힙니다(정식 이름·옛 이름 비교). Jev는 후보 중에서만 고르므로 엉뚱한 주소를 만들어 내지 않습니다. 확신이 0.7보다 낮거나 "해당 없음"이면 코드가 고객에게 확인합니다.',
          'Code narrows candidates by character-pair similarity (comparing official and old names). Jev only picks among the candidates, so it never invents an address. If confidence is below 0.7 or the answer is "None of these", code asks the customer.',
          'โค้ดคัดตัวเลือกด้วยความคล้ายของคู่อักขระ (เทียบชื่อทางการและชื่อเก่า) Jev เลือกจากตัวเลือกเท่านั้น จึงไม่มีทางแต่งที่อยู่ขึ้นเอง หากความมั่นใจต่ำกว่า 0.7 หรือคำตอบคือ "ไม่ใช่ทั้งหมดนี้" โค้ดจะถามลูกค้า',
        )}
      </p>
    </div>
  );
}
