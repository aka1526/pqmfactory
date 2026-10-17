import { ShieldCheckIcon, SparklesIcon } from "lucide-react";
import { tr } from "@/lib/i18n";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
export const TONE_BADGE = {
  green: "bg-ok-soft text-ok",
  blue: "bg-brand-soft text-brand",
  amber: "bg-warn-soft text-warn",
  gray: "bg-line-2 text-muted",
  red: "bg-bad-soft text-bad",
};
export const TONE_BG = {
  green: "bg-ok",
  blue: "bg-brand",
  amber: "bg-warn",
  gray: "bg-faint",
  red: "bg-bad",
};
export const TONE_BAR = {
  green: "bg-ok",
  blue: "bg-brand",
  amber: "bg-warn",
  gray: "bg-faint",
  red: "bg-bad",
};
export function Badge({ tone: e, children: t, className: n = "" }: any) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-[3px] text-[11px] font-semibold leading-none whitespace-nowrap ${TONE_BADGE[e]} ${n}`}
    >
      {t}
    </span>
  );
}
export function Dot({ tone: e }: any) {
  return <span className={`inline-block h-1.5 w-1.5 shrink-0 rounded-full ${TONE_BG[e]}`} />;
}
export function Bar({ value: e, tone: t = "blue", className: n = "" }: any) {
  let r = Math.max(0, Math.min(1, e));
  return (
    <div className={`h-1.5 overflow-hidden rounded-full bg-line-2 ${n}`}>
      <div
        className={`h-full rounded-full transition-[width] duration-300 ${TONE_BAR[t]}`}
        style={{
          width: `${r * 100}%`,
        }}
      />
    </div>
  );
}
export function Row({ label: e, children: t }: any) {
  return (
    <div className="flex items-center justify-between gap-3 py-[7px] text-[12px]">
      <span className="text-muted">{e}</span>
      <span className="num text-right font-medium text-ink">{t}</span>
    </div>
  );
}
export function Chip({ label: e, onClick: t, active: n, children: r }: any) {
  return (
    <button
      type="button"
      aria-label={e}
      title={e}
      onClick={t}
      className={`grid h-7 w-7 place-items-center rounded-lg border transition-colors ${n ? "border-brand bg-brand text-white" : "border-line bg-white text-ink-2 hover:bg-line-2"}`}
    >
      {r}
    </button>
  );
}
export function SectionTitle({ children: e, right: t }: any) {
  return (
    <div className="flex items-center justify-between pb-1.5 pt-3 text-[12px]">
      <span className="font-semibold text-ink">{e}</span>
      {t && <span className="text-muted">{t}</span>}
    </div>
  );
}
export let approvalHighlight: any = null;
export const approvalListeners = new Set<() => void>();
export function setApprovalHighlight(e) {
  approvalHighlight = e;
  approvalListeners.forEach((e) => e());
}
export function ApprovalCard({ title: e, lines: t, inWin: n, tone: r }: any) {
  return (
    <div
      className={`min-w-0 flex-1 rounded-xl border p-3 ${r === "next" ? "border-brand/40 bg-brand-soft" : "border-line bg-white"}`}
    >
      <div className="flex items-center gap-2 text-[11px] font-semibold text-muted">
        {r === "cur" ? tr("지금", "Now", "ตอนนี้") : tr("제안", "Proposed", "เสนอแล้ว")}
        {n !== undefined && (
          <Badge tone={n ? "green" : "amber"}>
            {n ? tr("약속 안", "In window", "ในช่วงเวลา") : tr("약속 밖", "Out of window", "นอกช่วงเวลา")}
          </Badge>
        )}
      </div>
      <div className="mt-1 text-[13px] font-semibold text-ink">{e}</div>
      <ul className="mt-1.5 space-y-0.5 text-[11.5px] text-ink-2">
        {t.map((e, t) => (
          <li className="leading-snug" key={t}>
            {e}
          </li>
        ))}
      </ul>
    </div>
  );
}
export function ApprovalsButton() {
  useUi((e) => e.tick);
  let e = sim.approvals.pending.length;
  return e ? (
    <button
      type="button"
      onClick={() => setApprovalHighlight(sim.approvals.pending[0].id)}
      className="flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-warn-soft px-3 text-[12px] font-semibold text-warn hover:brightness-95"
    >
      <ShieldCheckIcon size={13} />
      {tr(`승인 대기 ${e}`, `${e} to approve`, `รออนุมัติ ${e}`)}
    </button>
  ) : null;
}
export function StatTile({ label: e, value: t, sub: n, tone: r }: any) {
  return (
    <div className="min-w-0 rounded-xl border border-line bg-white px-3 py-2">
      <div className="truncate text-[11px] text-muted">{e}</div>
      <div
        className={`num mt-0.5 truncate text-[18px] font-bold tracking-[-0.02em] ${r === "ok" ? "text-ok" : r === "warn" ? "text-warn" : r === "bad" ? "text-bad" : r === "brand" ? "text-brand" : "text-ink"}`}
      >
        {t}
      </div>
      {n && <div className="truncate text-[10.5px] text-faint">{n}</div>}
    </div>
  );
}
export function ByBadge({ by: e, conf: t }: any) {
  return e === "jev" ? (
    <span
      className={`num inline-flex items-center gap-0.5 rounded px-1 py-[2px] text-[10px] font-semibold ${t !== undefined && t < 0.6 ? "bg-warn-soft text-warn" : "bg-brand-soft text-brand"}`}
    >
      <SparklesIcon size={9} />
      Jev{t === undefined ? "" : ` ${t.toFixed(2)}`}
    </span>
  ) : (
    <span className="rounded bg-line-2 px-1 py-[2px] text-[10px] font-semibold text-muted">
      {tr("규칙", "Rule", "กฎ")}
    </span>
  );
}
export function MiniStat({ label: e, value: t, sub: n, warn: r }: any) {
  return (
    <div className={`rounded-lg px-2 py-1 ring-1 ${r ? "bg-warn-soft ring-warn/30" : "bg-white ring-line"}`}>
      <div className="flex items-baseline justify-between gap-1">
        <span className="text-muted">{e}</span>
        <span className={`num font-semibold ${r ? "text-warn" : "text-ink"}`}>{t}</span>
      </div>
      <div className="text-[10px] text-faint">{n}</div>
    </div>
  );
}
