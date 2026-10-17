import { LoaderCircleIcon } from "lucide-react";
import { useState } from "react";
import { tr } from "@/lib/i18n";
import { fmtClock, fmtNum } from "@/lib/labels/status";
import { HS_CHAPTERS } from "@/lib/sim/customs";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { ByBadge, StatTile } from "@/ui/primitives";
export const fmtWon = (e) =>
  e >= 1e8
    ? tr(`${(e / 1e8).toFixed(1)}억 원`, `₩${fmtNum(e / 1e6)}M`, `₩${fmtNum(e / 1e6)}M`)
    : e >= 1e4
      ? tr(
          `${Math.round(e / 1e4).toLocaleString("ko-KR")}만 원`,
          e >= 1e6 ? `₩${(e / 1e6).toFixed(1)}M` : `₩${Math.round(e / 1e3)}K`,
        )
      : tr(`${fmtNum(e)}원`, `₩${fmtNum(e)}`, `₩${fmtNum(e)}`);
export function DeclarationCard({ d: e }: any) {
  let t = HS_CHAPTERS[e.chapter];
  return (
    <div className="rounded-xl border border-line bg-[#FAFBFE] p-3 text-[11.5px]">
      <div className="num text-[13px] font-bold text-ink">
        {tr("신고", "Declaration", "ใบขนสินค้า")} {e.no}
      </div>
      <div className="text-[11px] text-muted">
        {e.shipper}
        {" · "}
        {tr(
          `원산지 ${e.origin} · 접수 ${fmtClock(e.time)}`,
          `Origin ${e.origin} · filed ${fmtClock(e.time)}`,
          `ต้นทาง ${e.origin} · ยื่นเมื่อ ${fmtClock(e.time)}`,
        )}
      </div>
      <div className="mt-2 space-y-1.5">
        <div className="rounded-lg bg-white px-2.5 py-1.5">
          <div className="text-[10.5px] text-muted">
            {tr("신고 품명(수입자)", "Declared goods (importer)", "สินค้าที่สำแดง (ผู้นำเข้า)")}
          </div>
          <div className="font-semibold text-ink">{e.declared}</div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-2">
            {"→ "}
            {HS_CHAPTERS[e.declaredChapter].label}{" "}
            {e.status === "ready" && <ByBadge by={e.by} conf={e.ai?.declaredConfidence} />}
          </div>
        </div>
        <div className="rounded-lg bg-white px-2.5 py-1.5">
          <div className="text-[10.5px] text-muted">
            {tr("상세 설명(적하목록)", "Description (manifest)", "รายละเอียด (บัญชีสินค้า)")}
          </div>
          <div className="font-semibold text-ink">{e.description}</div>
          <div className="mt-0.5 flex items-center gap-1 text-[11px] text-ink-2">
            {"→ "}
            {t.label} {e.status === "ready" && <ByBadge by={e.by} conf={e.ai?.chapterConfidence} />}
          </div>
        </div>
      </div>
      {e.status === "ready" && (
        <>
          <div
            className={`mt-2 rounded-lg px-2.5 py-1.5 font-semibold ${e.mismatch ? "bg-bad-soft text-bad" : e.clearance === "list" ? "bg-ok-soft text-ok" : "bg-brand-soft text-brand"}`}
          >
            {e.action}
          </div>
          <table className="mt-2 w-full">
            <tbody className="divide-y divide-line-2">
              <tr>
                <td className="py-1 text-muted">{tr("과세 가격", "Customs value", "ราคาศุลกากร")}</td>
                <td className="num text-right text-ink">
                  {"US$ "}
                  {fmtNum(e.value)}
                  {" ("}
                  {fmtWon(e.value * 1380)})
                </td>
              </tr>
              {e.parcels > 0 && (
                <tr>
                  <td className="py-1 text-muted">
                    {tr("상자 수 · 상자당", "Boxes · per box", "กล่อง · ต่อกล่อง")}
                  </td>
                  <td className="num text-right text-ink">
                    {tr(`${fmtNum(e.parcels)}개`, fmtNum(e.parcels))}
                    {" · US$ "}
                    {(e.value / e.parcels).toFixed(0)}
                  </td>
                </tr>
              )}
              <tr>
                <td className="py-1 text-muted">
                  {tr("예시 관세율", "Sample duty rate", "อัตราอากรตัวอย่าง")}
                </td>
                <td className="num text-right text-ink">
                  {e.clearance === "list"
                    ? tr("면세(목록통관)", "Duty-free (list clearance)", "ยกเว้นอากร (พิธีการแบบรายการ)")
                    : `${t.rate}%`}
                </td>
              </tr>
              <tr>
                <td className="py-1 text-muted">
                  {tr("관세 · 부가세(예시)", "Duty · VAT (sample)", "อากร · VAT (ตัวอย่าง)")}
                </td>
                <td className="num text-right text-ink">
                  {fmtWon(e.duty)}
                  {" · "}
                  {fmtWon(e.vat)}
                </td>
              </tr>
              <tr>
                <td className="py-1 text-muted">
                  {tr("개인 직구 묶음", "Personal direct-buy bundle", "ชุดสั่งตรงส่วนบุคคล")}
                </td>
                <td className="num text-right text-ink">
                  {e.personal ? tr("예", "Yes", "ใช่") : tr("아니오", "No", "ไม่")}
                  {e.ai ? ` (${e.ai.personal.toFixed(2)})` : ""}
                </td>
              </tr>
            </tbody>
          </table>
        </>
      )}
      <p className="mt-2 text-[10px] leading-snug text-faint">
        {tr(
          "세율은 설명용 예시입니다. 실제는 10단위 세번(HSK)·관세율표 해석 통칙·FTA 원산지증명·감면에 따라 달라집니다. 목록통관도 예시 규칙(개인 자가사용·상자당 US$150 이하·식품·의약품 제외)으로 계산했습니다.",
          "Rates are illustrative samples. Real rates depend on the 10-digit tariff code (HSK), the General Interpretive Rules, FTA certificates of origin and reliefs. List clearance also uses a sample rule (personal use, US$150 or less per box, no food or medicine).",
          "อัตราเป็นตัวอย่างเพื่อประกอบการอธิบาย อัตราจริงขึ้นกับพิกัดศุลกากร 10 หลัก (HSK) หลักเกณฑ์การตีความทั่วไป หนังสือรับรองถิ่นกำเนิด FTA และสิทธิลดหย่อน พิธีการแบบรายการก็ใช้กฎตัวอย่างเช่นกัน (ใช้ส่วนตัว ไม่เกิน US$150 ต่อกล่อง ไม่มีอาหารหรือยา)",
        )}
      </p>
    </div>
  );
}
export function CustomsTab() {
  useUi((e) => e.tick);
  let [e, t]: any = useState(null);
  let n = sim.customs.list;
  let r = n.find((t) => t.id === e) ?? n[0];
  let i = sim.customs.stats;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        <StatTile
          label={tr("오늘 수입 신고", "Import declarations today", "ใบขนขาเข้าวันนี้")}
          value={fmtNum(i.declared)}
          sub={tr(
            "부산신항 양하 컨테이너",
            "Containers discharged at Busan New Port",
            "ตู้ที่ขนลงที่ท่าเรือใหม่ปูซาน",
          )}
        />
        <StatTile
          label={tr("세번 불일치 · 정밀 심사", "HS mismatch · close review", "HS ไม่ตรง · ตรวจละเอียด")}
          value={fmtNum(i.mismatch)}
          sub={tr("신고 품명 ↔ 실제 내용", "Declared goods ↔ actual contents", "สินค้าที่สำแดง ↔ สินค้าจริง")}
          tone={i.mismatch ? "bad" : "ok"}
        />
        <StatTile
          label={tr("목록통관 · 일반 신고", "List clearance · general", "พิธีการแบบรายการ · ทั่วไป")}
          value={`${i.list} · ${i.general}`}
          sub={tr("개인 직구 묶음은 목록통관", "Personal bundles clear by list", "ชุดส่วนบุคคลผ่านแบบรายการ")}
        />
        <StatTile
          label={tr("예상 관세 + 부가세", "Est. duty + VAT", "อากร + VAT โดยประมาณ")}
          value={fmtWon(i.duty + i.vat)}
          sub={tr("예시 세율 기준", "At sample rates", "ตามอัตราตัวอย่าง")}
          tone="brand"
        />
      </div>
      <div className="flex gap-3">
        <div className="min-w-0 flex-1 space-y-1">
          {n.slice(0, 18).map((e) => (
            <button
              type="button"
              onClick={() => t(e.id)}
              className={`block w-full rounded-lg border px-2.5 py-1.5 text-left ${r?.id === e.id ? "border-brand bg-brand-soft/40" : "border-line bg-white hover:border-brand/40"}`}
              key={e.id}
            >
              <div className="flex items-center gap-1.5 text-[11px]">
                <span className="num text-faint">{fmtClock(e.time)}</span>
                <span className="font-semibold text-ink-2">{e.declared}</span>
                <span className="truncate text-muted">{e.shipper}</span>
                <span className="ml-auto shrink-0">
                  {e.status === "pending" ? (
                    <span className="flex items-center gap-1 text-muted">
                      <LoaderCircleIcon size={10} className="animate-spin" />
                      {tr("분류 중", "Classifying…", "กำลังจำแนก…")}
                    </span>
                  ) : e.mismatch ? (
                    <span className="rounded bg-bad-soft px-1.5 py-[2px] text-[10px] font-semibold text-bad">
                      {tr("정밀 심사", "Close review", "ตรวจละเอียด")}
                    </span>
                  ) : e.clearance === "list" ? (
                    <span className="rounded bg-ok-soft px-1.5 py-[2px] text-[10px] font-semibold text-ok">
                      {tr("목록통관", "List clearance", "พิธีการแบบรายการ")}
                    </span>
                  ) : (
                    <span className="rounded bg-brand-soft px-1.5 py-[2px] text-[10px] font-semibold text-brand">
                      {tr("일반 신고", "General entry", "นำเข้าทั่วไป")}
                    </span>
                  )}
                </span>
              </div>
              <div className="mt-0.5 truncate text-[11.5px] text-ink">{e.description}</div>
              {e.status === "ready" && (
                <div className="mt-0.5 flex items-center gap-1 text-[10.5px] text-muted">
                  <span>
                    {tr("신고", "Declared", "สำแดง")} {HS_CHAPTERS[e.declaredChapter].label}
                  </span>
                  <span className={e.mismatch ? "font-bold text-bad" : "text-faint"}>
                    {e.mismatch ? "≠" : "="}
                  </span>
                  <span>
                    {tr("내용", "Contents", "สินค้าจริง")} {HS_CHAPTERS[e.chapter].label}
                  </span>
                  <ByBadge by={e.by} conf={e.ai?.chapterConfidence} />
                </div>
              )}
            </button>
          ))}
          {!n.length && (
            <div className="py-8 text-center text-[12px] text-muted">
              {tr(
                "안벽 크레인이 수입 컨테이너를 내리면 신고서가 들어옵니다",
                "Declarations arrive once the quay crane unloads import containers",
                "ใบขนจะเข้ามาเมื่อเครนหน้าท่าขนตู้นำเข้าลง",
              )}
            </div>
          )}
        </div>
        <div className="w-[340px] shrink-0">{r && <DeclarationCard d={r} />}</div>
      </div>
    </div>
  );
}
