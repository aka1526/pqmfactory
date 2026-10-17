import { BotIcon, SparklesIcon, UserRoundIcon } from "lucide-react";
import { ITEMS } from "@/lib/data/content";
import { SITES } from "@/lib/data/sites";
import { pick, plural, tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { ROBOT_TASKS, describePerson, podId, podLocation } from "@/lib/labels/people";
import {
  aircraftStatus,
  cargoProgress,
  craneName,
  craneStatus,
  dockInfo,
  fmtClock,
  fmtNum,
  forkliftDetail,
  forkliftStatus,
  palletStatus,
  vehicleService,
} from "@/lib/labels/status";
import { SORTER_DESTS, SORTER_DEST_NAMES } from "@/lib/sim/hub-sorter";
import { PORT_BLOCK_SLOTS, PORT_LAYOUT } from "@/lib/sim/port";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
import { EntityIcon } from "@/ui/icons";
import { InspectorHead, InspectorNote, Meter } from "@/ui/inspector/primitives";
import { AIRLINES } from "@/ui/inspector/site-card";
import { Badge, Bar, Row, SectionTitle } from "@/ui/primitives";
export function ForkliftCard({ id: e }: any) {
  let t = sim.forklift(e);
  let n = forkliftStatus(t);
  let r = t.carrying ? sim.pallets.get(t.carrying) : null;
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="forklift" />}
        kicker={tr(
          `카운터밸런스 지게차 · 2.5t · ${SITES[t.site].code}`,
          `Counterbalance forklift · 2.5t · ${SITES[t.site].code}`,
          `โฟล์คลิฟต์เคาน์เตอร์บาลานซ์ · 2.5 ตัน · ${SITES[t.site].code}`,
        )}
        title={t.id}
        sub={tr(
          `운전 ${t.driver} · ${t.model}`,
          `Driver ${t.driver} · ${t.model}`,
          `คนขับ ${t.driver} · ${t.model}`,
        )}
        sel={{
          kind: "forklift",
          id: e,
        }}
        followable
      />
      <InspectorNote tone={n.tone} label={n.label} text={forkliftDetail(t)} />
      <div className="mt-2.5 flex items-center gap-2">
        <Bar value={t.battery / 100} tone={t.battery < 30 ? "amber" : "green"} className="flex-1" />
        <span className="num text-[11px] text-muted">
          {tr("배터리", "Battery", "แบตเตอรี่")} {Math.round(t.battery)}%
        </span>
      </div>
      <div className="mt-1 divide-y divide-line-2">
        <Row label={tr("운반 중", "Carrying", "กำลังขน")}>
          {r ? (
            <button
              type="button"
              className="text-brand"
              onClick={() =>
                useUi.getState().select({
                  kind: "pallet",
                  id: r.id,
                })
              }
            >
              {r.id}
              {" · "}
              {ITEMS[r.item].name}
            </button>
          ) : (
            tr("없음", "None", "ไม่มี")
          )}
        </Row>
        <Row label={tr("오늘 작업", "Moves today", "จำนวนมูฟวันนี้")}>
          {t.moves}
          {tr("회", "", "")}
        </Row>
        <Row label={tr("속도", "Speed", "ความเร็ว")}>
          {t.kmh}
          {" km/h"}
        </Row>
        <Row label={tr("포크 높이", "Fork height", "ความสูงงา")}>
          {t.fork.toFixed(2)}
          {" m"}
        </Row>
        <Row label={tr("오늘 이동 거리", "Distance today", "ระยะทางวันนี้")}>
          {(t.dist / 1e3).toFixed(2)}
          {" km"}
        </Row>
        <Row label={tr("충전기", "Charger", "แท่นชาร์จ")}>
          {t.charger >= 0 ? sim.chargers[t.charger].id : t.site === "GJ" ? "C1 · C2" : "C3"}
        </Row>
        <Row label={tr("거점", "Site", "ไซต์")}>{SITES[t.site].name}</Row>
      </div>
    </>
  );
}
export function MoverCard({ id: e }: any) {
  let t = sim.life.movers.find((t) => t.id === e);
  if (!t) return null;
  let n = describePerson(t);
  let r = t.kind === "robot" || t.kind === "drone";
  let i = pick(14, 24);
  return (
    <>
      <InspectorHead
        glyph={
          r ? (
            <BotIcon size={22} className="text-brand" />
          ) : (
            <UserRoundIcon size={22} className="text-brand" />
          )
        }
        kicker={n.role}
        title={
          r
            ? t.kind === "drone"
              ? tr(
                  `배송 드론 ${t.id.slice(2)}`,
                  `Delivery drone ${t.id.slice(2)}`,
                  `โดรนส่งของ ${t.id.slice(2)}`,
                )
              : tr("실외 배송 로봇", "Outdoor delivery robot", "หุ่นยนต์ส่งของกลางแจ้ง")
            : n.name
        }
        sub={r ? t.label || n.zone : `${t.id.toUpperCase()} · ${n.zone}`}
        sel={{
          kind: "mover",
          id: e,
        }}
        followable
      />
      <InspectorNote
        tone={n.tone}
        label={n.doing.length > i ? n.doing.slice(0, i) + "…" : n.doing}
        text={n.site ? SITES[n.site].name : tr("간선도로", "Highway", "ทางด่วน")}
      />
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("하는 일", "Doing", "กำลังทำ")}>{n.doing}</Row>
        {!r && <Row label={tr("근무", "Shift", "กะ")}>{n.shift}</Row>}
        <Row label={tr("구역", "Zone", "โซน")}>{n.zone}</Row>
        <Row label={tr("처리량", "Throughput", "ปริมาณงาน")}>{n.rate}</Row>
        {t.carry !== "none" && (
          <Row label={tr("들고 있는 것", "Carrying", "กำลังขน")}>
            {t.carry === "box"
              ? tr("택배 상자", "Parcel box", "กล่องพัสดุ")
              : tr("쇼핑백", "Shopping bag", "ถุงช้อปปิ้ง")}
          </Row>
        )}
        <Row label={tr("속도", "Speed", "ความเร็ว")}>
          {t.moving
            ? `${(Math.min(t.speed, t.cap) * 3.6).toFixed(1)} km/h`
            : tr("정지", "Stopped", "หยุดอยู่")}
        </Row>
      </div>
    </>
  );
}
export function RobotCard({ id: e }: any) {
  let t = sim.robots.find((t) => t.id === e);
  if (!t) return null;
  let n = t.path.length > 0 && t.wait <= 0;
  return (
    <>
      <InspectorHead
        glyph={<BotIcon size={22} className="text-brand" />}
        kicker={tr(
          "구동 로봇 · 상품→작업자",
          "Drive robot · goods-to-person",
          "หุ่นยนต์ขับเคลื่อน · สินค้าสู่คน",
        )}
        title={t.id}
        sub={tr(
          "450kg 포드를 들어 피킹대로 운반",
          "Lifts 450 kg pods to picking stations",
          "ยกพ็อด 450 กก. ไปยังสถานีหยิบ",
        )}
        sel={{
          kind: "robot",
          id: e,
        }}
        followable
      />
      <InspectorNote
        tone={t.state === "idle" ? "gray" : "blue"}
        label={ROBOT_TASKS[t.state] ?? t.state}
        text={tr(
          `피킹 스테이션 ${t.station + 1}`,
          `Picking station ${t.station + 1}`,
          `สถานีหยิบ ${t.station + 1}`,
        )}
      />
      <div className="mt-2.5 flex items-center gap-2">
        <Bar value={t.battery / 100} tone={t.battery < 30 ? "amber" : "green"} className="flex-1" />
        <span className="num text-[11px] text-muted">
          {tr("배터리", "Battery", "แบตเตอรี่")} {Math.round(t.battery)}%
        </span>
      </div>
      <div className="mt-1 divide-y divide-line-2">
        <Row label={tr("작업", "Task", "งาน")}>{ROBOT_TASKS[t.state] ?? t.state}</Row>
        <Row label={tr("포드", "Pod", "พ็อด")}>{podId(t.pod)}</Row>
        <Row label={tr("격자 칸", "Grid cell", "ช่องกริด")}>{t.pod >= 0 ? podLocation(t.pod) : "-"}</Row>
        <Row label={tr("속도", "Speed", "ความเร็ว")}>{n ? "2.40 m/s" : "0.00 m/s"}</Row>
        <Row label={tr("오늘 이동 거리", "Distance today", "ระยะทางวันนี้")}>
          {(t.dist / 1e3).toFixed(2)}
          {" km"}
        </Row>
        <Row label={tr("거점", "Site", "ไซต์")}>
          {tr("이천 풀필먼트센터", "Icheon Fulfillment Center", "ศูนย์ฟูลฟิลเมนต์อีชอน")}
        </Row>
      </div>
    </>
  );
}
export function EquipCard({ id: e }: any) {
  let t = sim.djwh.equipById(e);
  if (!t) return null;
  let n = t.carrying ? sim.djwh.pallets.get(t.carrying) : null;
  let r = t.kind === "reach";
  let i = t.task === "대기" || /^(idle|wait)/i.test(t.task);
  let a = t.task.startsWith("반출") || /^retriev/i.test(t.task);
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="forklift" />}
        kicker={
          r
            ? tr(
                "리치트럭 · 10.5m 마스트 · DJ-07",
                "Reach truck · 10.5m mast · DJ-07",
                "รีชทรัค · เสา 10.5 ม. · DJ-07",
              )
            : tr(
                "카운터밸런스 지게차 · 2.5t · DJ-07",
                "Counterbalance forklift · 2.5t · DJ-07",
                "โฟล์คลิฟต์เคาน์เตอร์บาลานซ์ · 2.5 ตัน · DJ-07",
              )
        }
        title={t.id}
        sub={tr(`운전 ${t.operator}`, `Driver ${t.operator}`, `คนขับ ${t.operator}`)}
        sel={{
          kind: "equip",
          id: e,
        }}
        followable
      />
      <InspectorNote
        tone={i ? "gray" : "green"}
        label={
          i
            ? tr("대기", "Idle", "ว่าง")
            : r
              ? a
                ? tr("반출", "Retrieve", "เบิกออก")
                : tr("적치", "Put-away", "จัดเก็บ")
              : tr("운반", "Moving", "กำลังเคลื่อนที่")
        }
        text={t.task}
      />
      <div className="mt-2.5 flex items-center gap-2">
        <Bar value={t.battery / 100} tone={t.battery < 30 ? "amber" : "green"} className="flex-1" />
        <span className="num text-[11px] text-muted">
          {tr("배터리", "Battery", "แบตเตอรี่")} {Math.round(t.battery)}%
        </span>
      </div>
      <div className="mt-1 divide-y divide-line-2">
        <Row label={tr("작업", "Task", "งาน")}>{t.task}</Row>
        <Row label={tr("들고 있는 것", "Carrying", "กำลังขน")}>
          {n ? `${n.id}${n.loc >= 0 ? ` → ${sim.djwh.locs[n.loc].code}` : ""}` : tr("없음", "None", "ไม่มี")}
        </Row>
        <Row label={tr("포크 높이", "Fork height", "ความสูงงา")}>
          {t.fork.toFixed(2)}
          {" m"}
        </Row>
        {r && <Row label={tr("포크 뻗음", "Fork reach", "ระยะยื่นงา")}>{Math.round(t.reach * 100)}%</Row>}
        <Row label={tr("속도", "Speed", "ความเร็ว")}>
          {t.kmh.toFixed(1)}
          {" km/h"}
        </Row>
        <Row label={tr("오늘 이동 거리", "Distance today", "ระยะทางวันนี้")}>
          {(t.dist / 1e3).toFixed(2)}
          {" km"}
        </Row>
        <Row label={tr("오늘 작업", "Moves today", "จำนวนมูฟวันนี้")}>
          {t.moves}
          {tr("회", "", "")}
        </Row>
        <Row label={r ? tr("맡은 통로", "Aisles", "ช่องทางเดิน") : tr("맡은 도크", "Dock", "ด็อก")}>
          {r
            ? t.aisles.map((e) => `A${String(e + 1).padStart(2, "0")}`).join(" · ")
            : tr(`대전 ${t.dock + 1}`, `Daejeon ${t.dock + 1}`, `แทจอน ${t.dock + 1}`)}
        </Row>
      </div>
    </>
  );
}
export function PalletCard({ id: e }: any) {
  let t = sim.pallets.get(e);
  let n = palletStatus(t);
  let r = ITEMS[t.item];
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="pallet" />}
        kicker={tr(`파렛트 · ${r.category}`, `Pallet · ${r.category}`, `พาเลท · ${r.category}`)}
        title={r.name}
        sub={t.id}
        sel={{
          kind: "pallet",
          id: e,
        }}
      />
      <InspectorNote tone={n.tone} label={n.label} text={n.where} />
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("수량", "Qty", "จำนวน")}>
          {fmtNum(t.qty)}
          {tr(" 개", "", "")}
        </Row>
        <Row label={tr("총중량", "Gross weight", "น้ำหนักรวม")}>
          {fmtNum(t.kg)}
          {" kg"}
        </Row>
        <Row label={tr("포장", "Wrap", "พันฟิล์ม")}>
          {t.wrapped
            ? tr("스트레치 랩핑", "Stretch-wrapped", "พันฟิล์มยืดแล้ว")
            : tr("미포장", "Unwrapped", "ยังไม่พัน")}
        </Row>
        <Row label={tr("로트", "Lot", "ล็อต")}>{t.lot}</Row>
        <Row label={tr("입고 시각", "Received at", "รับเข้าเมื่อ")}>{fmtClock(t.received)}</Row>
        <Row label={tr("거점", "Site", "ไซต์")}>{SITES[t.site].name}</Row>
      </div>
      {t.story && (
        <div className="mt-2 rounded-lg bg-[#FFF1EB] px-2.5 py-2 text-[11.5px] text-[#D9531E]">
          {tr(
            `이 파렛트에 추적 중인 택배 ${sim.story.no}가 실려 있습니다`,
            `Tracked parcel ${sim.story.no} is on this pallet`,
            `พัสดุที่ติดตาม ${sim.story.no} อยู่บนพาเลทนี้`,
          )}
        </div>
      )}
      {t.pinned && (
        <div className="mt-2 rounded-lg bg-warn-soft px-2.5 py-2 text-[11.5px] text-warn">
          {tr(
            "외박스 파손 의심 · 검수 후 입고 처리 필요",
            "Outer box may be damaged · inspect before receiving",
            "กล่องนอกอาจเสียหาย · ตรวจก่อนรับเข้า",
          )}
        </div>
      )}
    </>
  );
}
export function ChargerCard({ id: e }: any) {
  let t = sim.chargers.find((t) => t.id === e);
  let n = t.forklift ? sim.forklift(t.forklift) : null;
  let r = n?.status === "charging";
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="charger" />}
        kicker={tr(
          `충전기 · ${SITES[t.site].code}`,
          `Charger · ${SITES[t.site].code}`,
          `แท่นชาร์จ · ${SITES[t.site].code}`,
        )}
        title={t.id}
        sub={tr(
          "48V 리튬이온 지게차 충전기",
          "48V Li-ion forklift charger",
          "เครื่องชาร์จโฟล์คลิฟต์ลิเทียมไอออน 48V",
        )}
        sel={{
          kind: "charger",
          id: e,
        }}
      />
      <InspectorNote
        tone={r ? "amber" : n ? "blue" : "green"}
        label={
          r
            ? tr("충전 중", "Charging", "กำลังชาร์จ")
            : n
              ? tr("배정됨", "Assigned", "ที่กำหนดไว้")
              : tr("사용 가능", "Available", "ว่าง")
        }
        text={
          n
            ? tr(
                `${n.id} ${r ? "충전 중" : "이동 중"}`,
                `${n.id} ${r ? "charging" : "on the way"}`,
                `${n.id} พัสดุ`,
              )
            : tr("대기 중인 지게차 없음", "No forklift waiting", "ไม่มีโฟล์คลิฟต์รออยู่")
        }
      />
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("지게차", "Forklift", "โฟล์คลิฟต์")}>
          {n ? (
            <span className="text-brand">
              {n.id}
              {" · "}
              {tr("배터리", "Battery", "แบตเตอรี่")} {Math.round(n.battery)}%
            </span>
          ) : (
            "-"
          )}
        </Row>
        <Row label={tr("오늘 충전", "Charges today", "จำนวนครั้งชาร์จวันนี้")}>
          {t.sessions}
          {tr("회", "", "")}
        </Row>
        <Row label={tr("오늘 충전량", "Energy today", "พลังงานวันนี้")}>
          {t.kwh.toFixed(1)}
          {" kWh"}
        </Row>
        <Row label={tr("충전 속도", "Charge rate", "อัตราการชาร์จ")}>
          {r
            ? tr(`${(12).toFixed(0)}% / 분`, `${(12).toFixed(0)}% / min`, `${(12).toFixed(0)}% / นาที`)
            : "-"}
        </Row>
        <Row label={tr("거점", "Site", "ไซต์")}>{SITES[t.site].name}</Row>
      </div>
    </>
  );
}
export function DockCard({ id: e }: any) {
  let t = dockInfo(e);
  let n = t.vehicle;
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="dock" />}
        kicker={tr(`도크 · ${t.type}`, `Dock · ${t.type}`, `ด็อก · ${t.type}`)}
        title={t.id}
        sub={`${SITES[t.site].name} · ${SITES[t.site].code}`}
        sel={{
          kind: "dock",
          id: e,
        }}
      />
      <InspectorNote
        tone={t.tone}
        label={t.status}
        text={
          n ? `${n.id} · ${vehicleService(n)}` : tr("배정 차량 없음", "No vehicle assigned", "ยังไม่กำหนดรถ")
        }
      />
      {n && <Bar value={n.cargoTotal ? n.cargoDone / n.cargoTotal : 0} tone="green" className="mt-2.5" />}
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("차량", "Vehicle", "รถ")}>
          {n ? (
            <button
              type="button"
              className="text-brand"
              onClick={() =>
                useUi.getState().select({
                  kind: "vehicle",
                  id: n.id,
                })
              }
            >
              {n.id}
            </button>
          ) : (
            "-"
          )}
        </Row>
        <Row label={tr("적재", "Load", "บรรทุก")}>{n ? cargoProgress(n) : "-"}</Row>
        {t.site === "IN" && /슬롯|slot/i.test(t.type) && (
          <Row label={tr("슈트 대기", "At chute", "ที่ชูต")}>
            {(sim.inSlots.find((t) => t.id === e)?.held ?? 0) * 8}
            {tr(" 박스", " boxes", " กล่อง")}
          </Row>
        )}
        <Row label={tr("오늘 처리", "Handled today", "จัดการวันนี้")}>
          {tr(`${t.today}대`, `${t.today} ${plural(t.today, "vehicle")}`, `${t.today} พัสดุ`)}
        </Row>
      </div>
    </>
  );
}
export const SORTER_STATES = {
  idle: tr("대기", "Idle", "ว่าง"),
  jev: tr("Jev 송장 판독 중", "Jev reading label", "Jev กำลังอ่านฉลาก"),
  ok: tr("판독 완료 · 재투입", "Read · re-inducted", "อ่านได้ · ป้อนเข้าใหม่"),
  manual: tr("수작업 입력 중", "Manual entry", "ป้อนด้วยมือ"),
  irregular: tr("이형물 라인으로 이동", "To irregulars line", "ไปไลน์สินค้ารูปทรงพิเศษ"),
};
export function SorterCard() {
  let e = sim.hub;
  let t = e.stats;
  let n = t.jev ? Math.round((t.jevCorrect / t.jev) * 100) : null;
  let r = e.deskQ.length + +!!e.desk.cur;
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="sorter" />}
        kicker={tr("분류 설비 · GJ-01", "Sorting equipment · GJ-01", "อุปกรณ์คัดแยก · GJ-01")}
        title={tr("크로스벨트 소터 X1", "Cross-belt sorter X1", "เครื่องคัดแยกครอสเบลต์ X1")}
        sub={tr(
          "투입 4라인 → ITS 6면 스캐너 → 순환 루프 60캐리어 → 행선지 슈트",
          "4 induct lines → ITS 6-side scanner → 60-carrier loop → destination chutes",
          "ไลน์ป้อนเข้า 4 ไลน์ → สแกนเนอร์ ITS 6 ด้าน → ลูป 60 แคร์ริเออร์ → ชูตปลายทาง",
        )}
        sel={{
          kind: "sorter",
          id: "X1",
        }}
      />
      <InspectorNote
        tone={r > 4 ? "amber" : "green"}
        label={
          r > 4
            ? tr("리젝트 적체", "Reject backlog", "งานตีกลับค้าง")
            : tr("가동 중", "Running", "กำลังทำงาน")
        }
        text={tr(
          `루프 위 ${e.carriers.filter(Boolean).length}/60 · 리젝트 대기 ${r}`,
          `On loop ${e.carriers.filter(Boolean).length}/60 · rejects waiting ${r}`,
          `บนลูป ${e.carriers.filter(Boolean).length}/60 · ตีกลับรออยู่ ${r}`,
        )}
      />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Meter
          label={tr("처리 속도", "Throughput", "ปริมาณงาน")}
          value={e.rate ? fmtNum(e.rate) : "—"}
          unit={tr("박스/시", "boxes/h", "กล่อง/ชม.")}
        />
        <Meter
          label={tr("오늘 분류", "Sorted today", "คัดแยกวันนี้")}
          value={t.sorted * 6}
          unit={tr("박스", plural(t.sorted * 6, "box", "boxes"), "กล่อง")}
        />
        <Meter
          label={tr("리젝트(미판독)", "Rejects (no read)", "ตีกลับ (อ่านไม่ได้)")}
          value={t.rejects}
          unit={tr("건", "", "")}
          tone="amber"
        />
        <Meter
          label={tr("Jev 재분류", "Jev re-sorted", "Jev คัดแยกใหม่")}
          value={t.jev}
          unit={n === null ? tr("건", "", "") : tr(`건 · 정확 ${n}%`, `· ${n}% correct`, `· ถูกต้อง ${n}%`)}
          tone="green"
        />
      </div>
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("수작업 입력", "Manual entry", "ป้อนด้วยมือ")}>
          {t.manual}
          {tr("건", "", "")}
        </Row>
        <Row label={tr("이형물 라인", "Irregulars line", "ไลน์สินค้ารูปทรงพิเศษ")}>
          {t.irregular}
          {tr("건", "", "")}
        </Row>
        <Row label={tr("주소 불명 보류", "Held: unknown address", "กักไว้: ที่อยู่ไม่ทราบ")}>
          {t.hold}
          {tr("건", "", "")}
        </Row>
        <Row label={tr("재순환(롤테이너 교체 중)", "Recirculated (cage swap)", "วนซ้ำ (สลับเคจ)")}>
          {t.recirc}
          {tr("회", "", "")}
        </Row>
        <Row label={tr("리젝트 데스크", "Reject desk", "โต๊ะตีกลับ")}>{SORTER_STATES[e.desk.mode]}</Row>
      </div>
      <SectionTitle right={tr("롤테이너", "Roll cage", "โรลเคจ")}>
        {tr("행선지 슈트", "Destination chutes", "ชูตปลายทาง")}
      </SectionTitle>
      <div className="space-y-1.5">
        {SORTER_DESTS.map((n) => {
          let r = e.cages.find((e) => e.dest === n);
          return (
            <div className="flex items-center gap-2 text-[12px]" key={n}>
              <span className="w-[74px] shrink-0 font-semibold">
                {n} {SORTER_DEST_NAMES[n]}
              </span>
              {r ? (
                <Bar
                  value={r.swap > 0 ? 0 : r.count / 24}
                  tone={r.swap > 0 ? "amber" : "blue"}
                  className="flex-1"
                />
              ) : (
                <span className="flex-1 text-muted">
                  {tr("캐노피 배송장으로 반출", "Out to canopy delivery yard", "ออกไปลานจัดส่งใต้หลังคา")}
                </span>
              )}
              <span className="num w-[52px] text-right text-muted">
                {r?.swap ? tr("교체 중", "Swapping", "กำลังสลับ") : `${fmtNum(t.byDest[n] * 6)}`}
              </span>
            </div>
          );
        })}
      </div>
      <SectionTitle
        right={
          <span className="flex items-center gap-1">
            <SparklesIcon size={11} />
            Jev
          </span>
        }
      >
        {tr("리젝트 송장 판독", "Reject label reading", "อ่านฉลากตีกลับ")}
      </SectionTitle>
      <div className="space-y-1">
        {e.log.slice(0, 5).map((e, t) => (
          <div className="rounded-lg bg-[#FAFBFE] px-2 py-1.5 text-[11px]" key={t}>
            <div className="flex items-center justify-between gap-2">
              <span className="truncate font-semibold text-ink">“{e.label}”</span>
              <span className="num shrink-0 text-faint">{fmtClock(e.time)}</span>
            </div>
            <div className="truncate text-muted">
              {tr("품목", "Item", "สินค้า")} {e.item}
              {e.ai
                ? tr(
                    ` · 행선지 ${e.ai.terminal} ${Math.round(e.ai.terminalConfidence * 100)}%`,
                    ` · dest ${e.ai.terminal} ${Math.round(e.ai.terminalConfidence * 100)}%`,
                    ` · ปลายทาง ${e.ai.terminal} ${Math.round(e.ai.terminalConfidence * 100)}%`,
                  )
                : ""}
            </div>
            <div className="mt-0.5 flex flex-wrap items-center gap-1">
              <Badge tone={e.tone}>{e.decision}</Badge>
              {e.notes.map((e) => (
                <Badge tone="gray" key={e}>
                  {e}
                </Badge>
              ))}
            </div>
          </div>
        ))}
        {!e.log.length && (
          <div className="text-[11.5px] text-muted">
            {tr(
              "스캐너가 못 읽은 상자가 나오면 표시됩니다",
              "Shown when the scanner misses a box",
              "แสดงเมื่อสแกนเนอร์อ่านกล่องไม่ได้",
            )}
          </div>
        )}
      </div>
    </>
  );
}
export function AircraftCard({ id: e }: any) {
  let t = sim.airport.aircraft.find((t) => t.id === e);
  if (!t) return null;
  let n = Math.round(t.speed * 3.6);
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="trailer" />}
        kicker={tr(
          `${AIRLINES[t.airline]} 화물기 · AP-06`,
          `${AIRLINES[t.airline]} freighter · AP-06`,
          `เครื่องบินขนส่ง ${AIRLINES[t.airline]} · AP-06`,
        )}
        title={t.flight}
        sub={`${t.type} · ${t.route}`}
        sel={{
          kind: "aircraft",
          id: e,
        }}
        followable
      />
      <InspectorNote
        tone={t.phase === "parked" ? "green" : "blue"}
        label={aircraftStatus(t)}
        text={
          t.phase === "away"
            ? ""
            : `${n} km/h${t.y > 1 ? tr(` · 고도 ${Math.round(t.y * 3.28)} ft`, ` · alt ${Math.round(t.y * 3.28)} ft`, ` · ความสูง ${Math.round(t.y * 3.28)} ฟุต`) : ""}`
        }
      />
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("주기장", "Stand", "หลุมจอด")}>
          {t.stand >= 0 ? tr(`${601 + t.stand}번`, `${601 + t.stand}`, `${601 + t.stand}`) : "-"}
        </Row>
        <Row label={tr("실은 ULD", "ULDs on board", "ULD บนเครื่อง")}>
          {t.onboard}
          {tr("개", "", "")}
        </Row>
        <Row label={tr("이번 편 탑재", "This flight", "เที่ยวบินนี้")}>
          {t.tons}
          {tr("톤", " t", " ตัน")}
        </Row>
        <Row label={tr("화물문", "Cargo door", "ประตูคาร์โก")}>
          {t.door > 0.9
            ? tr("열림", "Open", "เปิด")
            : t.door > 0.05
              ? tr("여닫는 중", "Moving", "กำลังเคลื่อนที่")
              : tr("닫힘", "Closed", "ปิด")}
        </Row>
        <Row label={tr("착륙장치", "Landing gear", "ฐานล้อ")}>
          {t.gear > 0.9
            ? tr("내림", "Down", "กางลง")
            : t.gear > 0.05
              ? tr("접는 중", "Retracting", "กำลังเก็บ")
              : tr("올림", "Up", "เก็บขึ้น")}
        </Row>
      </div>
    </>
  );
}
export function SorterOrCraneCard({ id: e }: any) {
  if (e === "X1") return <SorterCard />;
  let t = e === "S2";
  let n = sim.vehicles.filter(
    (e) => e.kind === "van" && e.home === (t ? "IN" : "GJ") && e.phase === "loading",
  ).length;
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind="sorter" />}
        kicker={tr(
          `분류 설비 · ${t ? "IN-05" : "GJ-01"}`,
          `Sorting equipment · ${t ? "IN-05" : "GJ-01"}`,
          `อุปกรณ์คัดแยก · ${t ? "IN-05" : "GJ-01"}`,
        )}
        title={
          t
            ? tr("인천 휠소터 S2", "Incheon wheel sorter S2", "เครื่องคัดแยกแบบล้อ S2 อินชอน")
            : tr("분류 라인 S1", "Sort line S1", "ไลน์คัดแยก S1")
        }
        sub={
          t
            ? tr(
                "신축 컨베이어 → ITS 스캐너 → 휠소터 → 슈트",
                "Telescopic conveyor → ITS scanner → wheel sorter → chutes",
                "สายพานยืดหด → สแกนเนอร์ ITS → เครื่องคัดแยกแบบล้อ → ชูต",
              )
            : tr(
                "휠소터 배송 분류장 · SUB-A",
                "Wheel sorter delivery sort area · SUB-A",
                "พื้นที่คัดแยกจัดส่งด้วยเครื่องคัดแยกแบบล้อ · SUB-A",
              )
        }
        sel={{
          kind: "sorter",
          id: e,
        }}
      />
      <InspectorNote
        tone="green"
        label={tr("가동 중", "Running", "กำลังทำงาน")}
        text={tr(`상차 중 ${n}/12 슬롯`, `Loading ${n}/12 slots`, `กำลังขนขึ้น ${n}/12 ช่อง`)}
      />
      <div className="mt-3 grid grid-cols-2 gap-2">
        <Meter
          label={tr("처리 속도", "Throughput", "ปริมาณงาน")}
          value={t ? 5760 : 8640}
          unit={tr("박스/시", "boxes/h", "กล่อง/ชม.")}
        />
        <Meter
          label={tr("벨트 위 상자", "Boxes on belt", "กล่องบนสายพาน")}
          value={t ? sim.inParcels.filter((e) => e.phase < 2).length : sim.parcels.length}
          unit={tr("개", "", "")}
        />
      </div>
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("라인 속도", "Line speed", "ความเร็วไลน์")}>2.4 m/s</Row>
        <Row label={tr("스캐너 인식률", "Scanner read rate", "อัตราอ่านของสแกนเนอร์")}>99.6%</Row>
        {t && (
          <Row label={tr("슈트 대기", "At chute", "ที่ชูต")}>
            {fmtNum(sim.inSlots.reduce((e, t) => e + t.held, 0) * 8)}
            {tr(" 박스", " boxes", " กล่อง")}
          </Row>
        )}
      </div>
    </>
  );
}
export function PortEquipCard({ id: e }: any) {
  let [t, n]: any = e.split("-");
  let r = Number(n);
  let i = sim.port;
  let a = t === "sts" ? i.sts[r]?.box : t === "armg" ? i.armgs[r]?.box : i.agvs[r]?.box;
  let o = a?.manifest;
  let s =
    t === "sts"
      ? tr(
          "듀얼 트롤리 안벽 크레인 · 40ft 스프레더",
          "Dual-trolley quay crane · 40ft spreader",
          "เครนหน้าท่าแบบดูอัลทรอลลีย์ · สเปรดเดอร์ 40 ฟุต",
        )
      : t === "armg"
        ? tr(
            `자동화 레일 야드 크레인 · 블록 ${"ABCD"[r >> 1]} ${r % 2 ? "육측(트레일러)" : "해측(AGV)"}`,
            `Automated rail yard crane · Block ${"ABCD"[r >> 1]} ${r % 2 ? "landside (trailer)" : "seaside (AGV)"}`,
            `เครนลานบนรางอัตโนมัติ · บล็อก ${"ABCD"[r >> 1]} ${r % 2 ? "ฝั่งบก (เทรลเลอร์)" : "ฝั่งทะเล (AGV)"}`,
          )
        : tr(
            "무인 운반차 · 안벽 ↔ 야드",
            "Automated guided vehicle · quay ↔ yard",
            "รถนำทางอัตโนมัติ · หน้าท่า ↔ ลาน",
          );
  return (
    <>
      <InspectorHead
        glyph={<EntityIcon kind={t === "agv" ? "trailer" : "crane"} />}
        kicker={tr("부산신항 · BS-04", "Busan New Port · BS-04", "ท่าเรือใหม่ปูซาน · BS-04")}
        title={craneName(e)}
        sub={s}
        sel={{
          kind: "crane",
          id: e,
        }}
        followable={t === "agv"}
      />
      <InspectorNote tone="blue" label={craneStatus(e)} />
      <div className="mt-2 divide-y divide-line-2">
        <Row label={tr("컨테이너", "Container", "ตู้คอนเทนเนอร์")}>
          {a ? (
            <span className="num">
              {a.id}
              {" · "}
              {a.kind === "import" ? tr("수입", "Import", "นำเข้า") : tr("수출", "Export", "ส่งออก")}
            </span>
          ) : (
            tr("없음", "None", "ไม่มี")
          )}
        </Row>
        {t === "sts" && (
          <Row label={tr("누적 작업", "Total moves", "มูฟทั้งหมด")}>
            {i.sts[r].moves}
            {tr(" 사이클", " cycles", " รอบ")}
          </Row>
        )}
        {t === "armg" && (
          <Row label={tr("대기 작업", "Queued tasks", "งานในคิว")}>
            {i.armgs[r].tasks.length}
            {tr("건", "", "")}
          </Row>
        )}
        {t === "armg" && (
          <Row label={tr("블록 장치량", "Block stock", "สต็อกในบล็อก")}>
            {i.blocks[r >> 1].reduce((e, t) => e + t.length, 0)}
            {" / "}
            {PORT_LAYOUT.blockBays.length * PORT_BLOCK_SLOTS}
          </Row>
        )}
        {o && <Row label={tr("신고 품명", "Declared goods", "สินค้าที่สำแดง")}>{o.declared}</Row>}
        {o && <Row label={tr("화주", "Shipper", "ผู้ส่ง")}>{o.shipper}</Row>}
      </div>
      {o && (
        <div className="mt-2 rounded-lg bg-[#FAFBFE] px-2.5 py-2 text-[11.5px]">
          <div className="flex items-center gap-1 font-semibold text-ink">
            <SparklesIcon size={11} className="text-brand" />
            {tr("적하목록 (Jev 검토)", "Manifest (Jev review)", "บัญชีสินค้า (Jev ตรวจ)")}
          </div>
          <div className="mt-0.5 text-muted">“{o.description}”</div>
          <div className="mt-1 flex flex-wrap gap-1">
            {o.status === "pending" && (
              <span className="text-faint">{tr("검토 중…", "Reviewing…", "กำลังตรวจ…")}</span>
            )}
            {o.status === "error" && (
              <span className="text-faint">
                {JEV.on
                  ? tr("검토 지연", "Review delayed", "ตรวจล่าช้า")
                  : tr("Jev 꺼짐", "Jev off", "Jev ปิด")}
                {tr(
                  " · 기본 규칙(일반 블록)",
                  " · default rule (general block)",
                  " · กฎเริ่มต้น (บล็อกทั่วไป)",
                )}
              </span>
            )}
            {o.flags && (
              <>
                {o.flags.dangerous > 0.5 && (
                  <Badge tone="red">{tr("위험물", "Dangerous goods", "สินค้าอันตราย")}</Badge>
                )}
                {o.flags.reefer > 0.5 && (
                  <Badge tone="blue">{tr("냉동·냉장", "Frozen · chilled", "แช่แข็ง · แช่เย็น")}</Badge>
                )}
                {o.flags.mismatch > 0.6 && (
                  <Badge tone="amber">
                    {tr("신고 불일치 → X-ray", "Mismatch → X-ray", "ไม่ตรง → เอกซเรย์")}
                  </Badge>
                )}
                {o.flags.dangerous <= 0.5 && o.flags.reefer <= 0.5 && o.flags.mismatch <= 0.6 && (
                  <Badge tone="green">{tr("일반 통관", "Normal clearance", "ผ่านพิธีการปกติ")}</Badge>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
