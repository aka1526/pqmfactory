import { XIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { tr } from "@/lib/i18n";
import { ACTION_TYPES, MANAGER_LABEL } from "@/lib/sim/approvals";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { ApprovalCard, approvalHighlight, approvalListeners, setApprovalHighlight } from "@/ui/primitives";
export function ApprovalsPanel() {
  useUi((e) => e.tick);
  let [, e]: any = useState(0);
  if (
    (useEffect(() => {
      let t = () => e((e) => e + 1);
      approvalListeners.add(t);
      return () => void approvalListeners.delete(t);
    }, []),
    approvalHighlight === null)
  )
    return null;
  let t = sim.approvals.list.find((e) => e.id === approvalHighlight);
  if (!t) return null;
  let n = t.state !== "pending";
  let r = () => {
    setApprovalHighlight(sim.approvals.pending.filter((e) => e.id !== t.id)[0]?.id ?? null);
  };
  return (
    <div
      className="pointer-events-auto absolute inset-0 z-[60] grid place-items-center bg-ink/20 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={tr("승인", "Approval", "อนุมัติ")}
    >
      <div className="panel rise w-[min(720px,calc(100vw-48px))] p-4">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-semibold text-brand">
              {ACTION_TYPES[t.kind]}
              {" · "}
              {t.impact === "high"
                ? tr("승인 필요", "Approval needed", "ต้องอนุมัติ")
                : tr("알림", "Notice", "แจ้งให้ทราบ")}
            </div>
            <div className="mt-0.5 text-[15px] font-bold text-ink">{t.title}</div>
            <p className="mt-1 text-[12px] leading-snug text-ink-2">{t.why}</p>
          </div>
          <button
            type="button"
            aria-label={tr("닫기", "Close", "ปิด")}
            onClick={() => setApprovalHighlight(null)}
            className="grid h-7 w-7 place-items-center rounded-md text-muted hover:bg-line-2"
          >
            <XIcon size={15} />
          </button>
        </div>
        <div className="mt-3 flex gap-2">
          <ApprovalCard {...t.cur} tone="cur" />
          <ApprovalCard {...t.next} tone="next" />
        </div>
        <div className="mt-3 rounded-xl bg-line-2 px-3 py-2 text-[11.5px] text-ink-2">
          <div className="mb-0.5 font-semibold text-ink">
            {tr("예상 효과", "Expected effect", "ผลที่คาดว่าจะได้")}
          </div>
          {t.effect.map((e, t) => (
            <div key={t}>
              {"· "}
              {e}
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="min-w-0 flex-1 text-[11px] text-muted">
            {n
              ? `${t.state === "approved" ? tr("승인됨", "Approved", "อนุมัติแล้ว") : t.state === "rejected" ? tr("거절됨", "Rejected", "ปฏิเสธแล้ว") : tr("만료됨", "Expired", "หมดอายุ")}${t.by ? ` · ${t.by}` : ""}${t.outcome ? ` · ${t.outcome}` : ""}`
              : tr(
                  `승인자: ${MANAGER_LABEL} · 감사 기록에 남습니다`,
                  `Approver: ${MANAGER_LABEL} · Recorded in the audit log`,
                  `ผู้อนุมัติ: ${MANAGER_LABEL} · บันทึกในบันทึกตรวจสอบ`,
                )}
          </span>
          {!n && (
            <>
              <button
                type="button"
                onClick={() => {
                  sim.approvals.reject(t.id);
                  r();
                }}
                className="h-8 rounded-lg border border-line px-3 text-[12px] font-semibold text-ink-2 hover:bg-line-2"
              >
                {tr("거절", "Reject", "ปฏิเสธ")}
              </button>
              <button
                type="button"
                onClick={() => {
                  let e = sim.approvals.approve(t.id);
                  useUi
                    .getState()
                    .notify(
                      e?.state === "approved"
                        ? tr(
                            `승인: ${t.title} → ${e.outcome}`,
                            `Approved: ${t.title} → ${e.outcome}`,
                            `อนุมัติแล้ว: ${t.title} → ${e.outcome}`,
                          )
                        : tr(
                            "대상이 이미 지나가 제안이 만료됐습니다",
                            "The target has already passed, so the proposal expired",
                            "เป้าหมายผ่านไปแล้ว ข้อเสนอจึงหมดอายุ",
                          ),
                    );
                  r();
                }}
                className="h-8 rounded-lg bg-brand px-3 text-[12px] font-semibold text-white hover:bg-brand-2"
              >
                {tr("승인", "Approve", "อนุมัติ")}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
