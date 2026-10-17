import { CrosshairIcon, XIcon } from "lucide-react";
import { ITEMS } from "@/lib/data/content";
import { tr } from "@/lib/i18n";
import { fmtNum, forkliftDetail } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { ItemIcon } from "@/ui/icons";
import { Badge, Bar, Chip, SectionTitle } from "@/ui/primitives";
export function InspectorHead({
  glyph: e,
  kicker: t,
  kickerColor: n,
  title: r,
  sub: i,
  sel: a,
  followable: o,
}: any) {
  let s = useUi((e) => e.follow);
  return (
    <div className="flex items-start gap-3">
      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#F2F5FC]">{e}</span>
      <span className="min-w-0 flex-1 leading-tight">
        <span
          className="block truncate text-[10.5px] font-bold uppercase tracking-[0.04em]"
          style={{
            color: n ?? "#2F55E6",
          }}
        >
          {t}
        </span>
        <span className="block truncate text-[16px] font-bold tracking-[-0.01em] text-ink">{r}</span>
        <span className="block truncate text-[11.5px] text-muted">{i}</span>
      </span>
      {a && (
        <span className="flex gap-1">
          {o && (
            <Chip
              label={
                s
                  ? tr("추적 해제", "Stop following", "หยุดติดตาม")
                  : tr("카메라 추적", "Follow camera", "กล้องติดตาม")
              }
              active={s}
              onClick={() => useUi.getState().setFollow(!s)}
            >
              <CrosshairIcon size={14} />
            </Chip>
          )}
          <Chip label={tr("닫기", "Close", "ปิด")} onClick={() => useUi.getState().select(null)}>
            <XIcon size={14} />
          </Chip>
        </span>
      )}
    </div>
  );
}
export function InspectorNote({ tone: e, label: t, text: n }: any) {
  return (
    <div className="mt-3 flex items-center gap-2 text-[12px]">
      <Badge tone={e}>{t}</Badge>
      {n && <span className="truncate text-muted">{n}</span>}
    </div>
  );
}
export function Meter({ label: e, value: t, total: n, unit: r, tone: i = "blue" }: any) {
  return (
    <div className="rounded-xl border border-line-2 bg-[#FAFBFE] px-2.5 py-2">
      <div className="text-[11px] text-muted">{e}</div>
      <div className="num mt-0.5 text-[14px] font-bold text-ink">
        {typeof t == "number" ? fmtNum(t) : t}
        {n !== undefined && (
          <span className="text-[11px] font-medium text-muted">
            {" / "}
            {fmtNum(n)}
          </span>
        )}
        {r && <span className="text-[11px] font-medium text-muted"> {r}</span>}
      </div>
      {n !== undefined && typeof t == "number" && <Bar value={t / n} tone={i} className="mt-1.5" />}
    </div>
  );
}
export function KeyValueRows({ rows: e }: any) {
  return (
    <div className="divide-y divide-line-2">
      {e.map((e) => (
        <div className="flex items-center gap-2.5 py-[7px] text-[12px]" key={e.item}>
          <ItemIcon item={e.item} size={20} />
          <span className="flex-1 truncate text-ink">{ITEMS[e.item].name}</span>
          <span className="num font-semibold text-ink">{fmtNum(e.qty)}</span>
          <Badge tone={e.low ? "amber" : "green"} className="w-[38px] justify-center">
            {e.low ? tr("부족", "Low", "ต่ำ") : tr("정상", "OK", "ปกติ")}
          </Badge>
        </div>
      ))}
    </div>
  );
}
export function ForkliftSummary({ site: e }: any) {
  let t = sim.forklifts.filter((t) => t.site === e);
  let n = t.filter((e) => ["unloading", "loading", "putaway", "toJob"].includes(e.status));
  let r = n[0] ?? t[0];
  return (
    <>
      <SectionTitle
        right={tr(
          `${n.length}/${t.length} 작업 중`,
          `${n.length}/${t.length} working`,
          `ทำงาน ${n.length}/${t.length}`,
        )}
      >
        {tr("지게차 현황", "Forklifts", "โฟล์คลิฟต์")}
      </SectionTitle>
      <button
        type="button"
        onClick={() =>
          useUi.getState().select({
            kind: "forklift",
            id: r.id,
          })
        }
        className="flex w-full items-center gap-2.5 rounded-lg py-1 text-left text-[12px] hover:bg-line-2"
      >
        <span className="font-semibold">{r.id}</span>
        <span className="flex-1 truncate text-muted">{forkliftDetail(r)}</span>
        <Bar value={r.battery / 100} tone={r.battery < 30 ? "amber" : "green"} className="w-12" />
        <span className="num w-8 text-right text-muted">{Math.round(r.battery)}%</span>
      </button>
    </>
  );
}
