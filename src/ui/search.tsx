import { ChevronRightIcon, LoaderCircleIcon, SearchIcon, SparklesIcon, XIcon } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { STATE_LABEL } from "@/factory/board";
import { isMachineKind, MACHINES, type MachineKind } from "@/factory/catalog";
import { useErp } from "@/factory/erp";
import { useFactory } from "@/factory/store";
import { ITEMS } from "@/lib/data/content";
import { SITES, SITE_ORDER } from "@/lib/data/sites";
import { isEn, pick, tr } from "@/lib/i18n";
import { askJev } from "@/lib/jev/assistant";
import { JEV } from "@/lib/jev/flag";
import { forkliftStatus, selectionSite, vehicleService, vehicleStatus } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
export function searchEntities(e) {
  let t = e.trim().toLowerCase();
  if (!t) return [];
  let n: any = [];
  let r = (...e: any[]) => e.some((e) => e.toLowerCase().includes(t));
  // factory machines first, so a code like MC-521 ranks above everything else; layout machines
  // focus the camera on the machine, ERP-only ones (not placed yet) fly to the factory overview
  let placed = new Set<string>();
  for (let e of useFactory.getState().items) {
    if (!isMachineKind(e.kind) || !e.name) continue;
    placed.add(e.name.replace(/\s+/g, "").toUpperCase());
    let label = MACHINES[e.kind as MachineKind]?.label;
    r(e.name, label) &&
      n.push({
        sel: { kind: "machine", id: e.id },
        title: e.name,
        sub: `${label ?? ""}${e.line ? ` · ${tr("라인", "line", "ไลน์")} ${e.line}` : ""}`,
        group: tr("설비", "Machine", "เครื่องจักร"),
      });
  }
  for (let [key, s] of Object.entries(useErp.getState().status)) {
    if (placed.has(key)) continue;
    r(s.machineCode) &&
      n.push({
        sel: { kind: "machine", id: `erp:${key}` },
        title: s.machineCode,
        sub: `${STATE_LABEL[s.state]} · ${tr(
          "ยังไม่อยู่ในผังโรงงาน",
          "not on the layout yet",
          "ยังไม่อยู่ในผังโรงงาน",
        )}`,
        group: tr("설비 ERP", "Machine ERP", "เครื่องจักร ERP"),
      });
  }
  for (let e of sim.vehicles)
    e.visible &&
      r(e.id, e.plate, e.driver, vehicleService(e), e.shipment.no) &&
      n.push({
        sel: {
          kind: "vehicle",
          id: e.id,
        },
        title: e.id,
        sub: `${vehicleService(e)} · ${e.plate} · ${vehicleStatus(e).label}`,
        group: tr("차량", "Vehicle", "รถ"),
      });
  for (let e of sim.forklifts)
    r(e.id, e.driver, tr("지게차", "forklift", "โฟล์คลิฟต์")) &&
      n.push({
        sel: {
          kind: "forklift",
          id: e.id,
        },
        title: e.id,
        sub: `${e.driver} · ${forkliftStatus(e).label}`,
        group: tr("지게차", "Forklift", "โฟล์คลิฟต์"),
      });
  for (let e of sim.pallets.values())
    e.state === "stored" ||
      n.length > 30 ||
      (r(e.id, ITEMS[e.item].name, e.lot) &&
        n.push({
          sel: {
            kind: "pallet",
            id: e.id,
          },
          title: e.id,
          sub: tr(
            `${ITEMS[e.item].name} · ${e.qty}개`,
            `${ITEMS[e.item].name} · ${e.qty} pcs`,
            `${ITEMS[e.item].name} · ${e.qty} ชิ้น`,
          ),
          group: tr("파렛트", "Pallet", "พาเลท"),
        }));
  for (let e of [
    ...sim.bays,
    ...sim.docks,
    ...sim.slots,
    ...sim.icBays,
    ...sim.icReefers,
    ...sim.inDocks,
    ...sim.inSlots,
  ])
    r(e.id, ...pick(["도크", "하차", "출고", "슬롯"], ["dock", "unloading", "outbound", "slot"])) &&
      n.push({
        sel: {
          kind: "dock",
          id: e.id,
        },
        title: e.id,
        sub: e.vehicle
          ? tr(`${e.vehicle} 사용 중`, `In use · ${e.vehicle}`, `ใช้งานอยู่ · ${e.vehicle}`)
          : tr("사용 가능", "Available", "ว่าง"),
        group: tr("도크", "Dock", "ด็อก"),
      });
  for (let e of sim.chargers)
    r(e.id, ...pick(["충전"], ["charger", "charging"])) &&
      n.push({
        sel: {
          kind: "charger",
          id: e.id,
        },
        title: tr(`충전기 ${e.id}`, `Charger ${e.id}`, `แท่นชาร์จ ${e.id}`),
        sub: e.forklift
          ? tr(`${e.forklift} 충전 중`, `Charging ${e.forklift}`, `กำลังชาร์จ ${e.forklift}`)
          : tr("사용 가능", "Available", "ว่าง"),
        group: tr("충전기", "Charger", "แท่นชาร์จ"),
      });
  for (let e of sim.airport.aircraft)
    r(
      e.flight,
      ...pick(["화물기", "비행기", "항공", "공항"], ["freighter", "plane", "air", "airport"]),
      e.type,
    ) &&
      n.push({
        sel: {
          kind: "aircraft",
          id: e.id,
        },
        title: e.flight,
        sub: `${e.airline === "nuri" ? tr("누리항공", "Nuri Air", "นูรี แอร์") : tr("한빛카고", "Hanbit Cargo", "ฮันบิท คาร์โก")} ${e.type} · ${e.route}`,
        group: tr("화물기", "Freighter", "เครื่องบินขนส่ง"),
      });
  r(
    ...pick(
      ["분류", "소터", "X1", "크로스벨트", "리젝트", "허브"],
      ["sort", "sorter", "X1", "cross-belt", "reject", "hub"],
    ),
  ) &&
    n.push({
      sel: {
        kind: "sorter",
        id: "X1",
      },
      title: tr("크로스벨트 소터 X1", "Cross-belt sorter X1", "เครื่องคัดแยกครอสเบลต์ X1"),
      sub: tr(
        "곤지암 허브 분류동 · 리젝트 데스크",
        "Gonjiam Hub sort hall · Reject desk",
        "โถงคัดแยกฮับกนจีอัม · โต๊ะตีกลับ",
      ),
      group: tr("설비", "Equip.", "อุปกรณ์"),
    });
  r(...pick(["분류", "소터", "S1", "컨베이어"], ["sort", "sorter", "S1", "conveyor"])) &&
    n.push({
      sel: {
        kind: "sorter",
        id: "S1",
      },
      title: tr("분류 라인 S1", "Sorting line S1", "ไลน์คัดแยก S1"),
      sub: tr("곤지암 배송 분류장", "Gonjiam delivery sort area", "พื้นที่คัดแยกจัดส่งกนจีอัม"),
      group: tr("설비", "Equip.", "อุปกรณ์"),
    });
  r(...pick(["분류", "소터", "S2", "휠소터", "인천"], ["sort", "sorter", "S2", "wheel sorter", "incheon"])) &&
    n.push({
      sel: {
        kind: "sorter",
        id: "S2",
      },
      title: tr("인천 휠소터 S2", "Incheon wheel sorter S2", "เครื่องคัดแยกแบบล้อ S2 อินชอน"),
      sub: tr("서브터미널 분류", "Sub-terminal sorting", "คัดแยกที่ซับเทอร์มินัล"),
      group: tr("설비", "Equip.", "อุปกรณ์"),
    });
  r(...pick(["크레인", "항만", "부산", "STS"], ["crane", "port", "busan", "STS"])) &&
    [0, 1, 2].forEach((e) =>
      n.push({
        sel: {
          kind: "crane",
          id: `sts-${e}`,
        },
        title: tr(`안벽 크레인 STS-${e + 1}`, `Quay crane STS-${e + 1}`, `เครนหน้าท่า STS-${e + 1}`),
        sub: tr("부산신항", "Busan New Port", "ท่าเรือใหม่ปูซาน"),
        group: tr("설비", "Equip.", "อุปกรณ์"),
      }),
    );
  r(...pick(["AGV", "무인"], ["AGV", "automated", "driverless"])) &&
    sim.port.agvs.forEach((e, t) =>
      n.push({
        sel: {
          kind: "crane",
          id: `agv-${t}`,
        },
        title: e.id,
        sub: tr("부산신항 무인 운반차", "Busan New Port driverless carrier", "รถขนไร้คนขับ ท่าเรือใหม่ปูซาน"),
        group: tr("설비", "Equip.", "อุปกรณ์"),
      }),
    );
  r(...pick(["ARMG", "야드 크레인", "블록"], ["ARMG", "yard crane", "block"])) &&
    [0, 1, 2, 3, 4, 5, 6, 7].forEach((e) =>
      n.push({
        sel: {
          kind: "crane",
          id: `armg-${e}`,
        },
        title: `ARMG-${"ABCD"[e >> 1]}${e % 2 ? "2" : "1"}`,
        sub: tr(
          `부산신항 야드 크레인 ${e % 2 ? "육측" : "해측"}`,
          `Busan New Port yard crane · ${e % 2 ? "Landside" : "Seaside"}`,
          `เครนลานท่าเรือใหม่ปูซาน · ${e % 2 ? "ฝั่งบก" : "ฝั่งทะเล"}`,
        ),
        group: tr("설비", "Equip.", "อุปกรณ์"),
      }),
    );
  r(
    ...pick(["택배", "여정", "스토리", "육로", "트럭"], ["parcel", "journey", "story", "road", "truck"]),
    sim.story.no,
  ) &&
    n.push({
      sel: {
        kind: "story",
        id: "story",
      },
      title: tr(`택배 ${sim.story.no}`, `Parcel ${sim.story.no}`, `พัสดุ ${sim.story.no}`),
      sub: tr(
        "육로 · 한 상자의 여정 따라가기",
        "Road · Follow one box’s journey",
        "ทางถนน · ติดตามเส้นทางของกล่องหนึ่งใบ",
      ),
      group: tr("여정", "Journey", "เส้นทาง"),
    });
  r(
    ...pick(
      ["여정", "해상", "배", "선박", "컨테이너", "수입"],
      ["journey", "sea", "ship", "vessel", "container", "import"],
    ),
    sim.sea.no,
  ) &&
    n.push({
      sel: {
        kind: "story",
        id: "sea",
      },
      title: tr(`컨테이너 ${sim.sea.no}`, `Container ${sim.sea.no}`, `ตู้ ${sim.sea.no}`),
      sub: tr(
        "해상 · 배로 오는 해외 직구 따라가기",
        "Sea · Follow an overseas order arriving by ship",
        "ทางทะเล · ติดตามออเดอร์ต่างประเทศที่มาทางเรือ",
      ),
      group: tr("여정", "Journey", "เส้นทาง"),
    });
  r(
    ...pick(["여정", "항공", "비행기", "화물기", "수출"], ["journey", "air", "plane", "freighter", "export"]),
    sim.air.no,
  ) &&
    n.push({
      sel: {
        kind: "story",
        id: "air",
      },
      title:
        sim.air.no ||
        tr(`항공 화물 #${sim.air.n}`, `Air cargo #${sim.air.n}`, `คาร์โกทางอากาศ #${sim.air.n}`),
      sub: tr(
        "항공 · 비행기로 가는 역직구 따라가기",
        "Air · Follow an export order leaving by plane",
        "ทางอากาศ · ติดตามออเดอร์ส่งออกที่ไปทางเครื่องบิน",
      ),
      group: tr("여정", "Journey", "เส้นทาง"),
    });
  for (let e of SITE_ORDER) {
    let t = SITES[e];
    r(t.code, t.name, t.type) &&
      n.push({
        sel: {
          kind: "site",
          id: e,
        },
        title: `${t.code} ${t.name}`,
        sub: t.type,
        group: tr("거점", "Site", "ไซต์"),
      });
  }
  return n.slice(0, 9);
}
export function SearchResults({ r: e, onClose: t }: any) {
  return (
    <div className="panel rise absolute left-0 right-0 top-11 z-40 p-2.5" role="status">
      <div className="flex items-start gap-2">
        <span
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md ${e.ok ? "bg-brand-soft text-brand" : "bg-warn-soft text-warn"}`}
        >
          <SparklesIcon size={13} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[11px] text-muted">“{e.text}”</div>
          <div className="mt-0.5 text-[12.5px] font-semibold text-ink">{e.summary}</div>
          <div className="mt-1.5 flex flex-wrap gap-1">
            {e.chips.map((e) => (
              <span
                className="num rounded-md bg-line-2 px-1.5 py-[3px] text-[10.5px] font-semibold text-ink-2"
                key={e.label}
              >
                {e.label}{" "}
                <span className={e.confidence < 0.7 ? "text-warn" : "text-faint"}>
                  {e.confidence.toFixed(2)}
                </span>
              </span>
            ))}
            <span className="num rounded-md px-1.5 py-[3px] text-[10.5px] text-faint">
              {"Jev · "}
              {Math.round(e.ms)}ms
            </span>
          </div>
        </div>
        <button
          type="button"
          aria-label={tr("닫기", "Close", "ปิด")}
          onClick={t}
          className="grid h-6 w-6 place-items-center rounded-md text-muted hover:bg-line-2"
        >
          <XIcon size={13} />
        </button>
      </div>
      {e.matches.length > 1 && (
        <div className="mt-2 grid grid-cols-2 gap-1 border-t border-line-2 pt-2">
          {e.matches.slice(0, 6).map((e) => (
            <button
              type="button"
              onClick={() => useUi.getState().select(e.sel, e.site)}
              className="flex items-center justify-between rounded-md px-2 py-1 text-left text-[11.5px] hover:bg-brand-soft"
              key={e.title}
            >
              <span className="font-semibold text-ink">{e.title}</span>
              <span className="num truncate pl-2 text-[10.5px] text-muted">{e.sub}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
export function SearchBox() {
  let [e, t]: any = useState("");
  let [n, r]: any = useState(false);
  let [i, a]: any = useState(0);
  let [o, s]: any = useState(false);
  let [c, l]: any = useState(null);
  let u = useRef(null);
  useUi((e) => e.tick);
  let d = useMemo(() => searchEntities(e), [e]);
  let f = e.trim().length >= 2 ? d.length + 1 : d.length;
  let p = e.trim().length >= 2;
  useEffect(() => {
    let e = (e) => {
      e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        (e.preventDefault(), u.current?.focus());
    };
    window.addEventListener("keydown", e);
    return () => window.removeEventListener("keydown", e);
  }, []);
  useEffect(() => {
    if (!c) return;
    let e = setTimeout(() => l(null), 14e3);
    return () => clearTimeout(e);
  }, [c]);
  let m = (e) => {
    useUi.getState().select(e.sel, selectionSite(e.sel));
    t("");
    r(false);
    u.current?.blur();
  };
  let h = async () => {
    let n = e.trim();
    if (!n || o) return;
    s(true);
    r(false);
    l(null);
    let i = await askJev(n);
    s(false);
    l(i);
    i.ok && t("");
    u.current?.blur();
  };
  let ee = (e) => {
    if (p && e === 0) JEV.on ? h() : useUi.getState().setJevOpen(true);
    else {
      let t = d[p ? e - 1 : e];
      t && m(t);
    }
  };
  return (
    <div className="relative w-full max-w-[380px]">
      <label className="flex h-9 items-center gap-2 rounded-xl border border-line bg-white px-3 text-[13px] text-muted focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/15">
        {o ? (
          <LoaderCircleIcon size={15} className="animate-spin text-brand" />
        ) : (
          <SearchIcon size={15} strokeWidth={2.2} />
        )}
        <input
          ref={u}
          value={e}
          onChange={(e) => {
            t(e.target.value);
            r(true);
            a(0);
            l(null);
          }}
          onFocus={() => r(true)}
          onBlur={() => setTimeout(() => r(false), 120)}
          onKeyDown={(e) => {
            e.key === "ArrowDown" && (e.preventDefault(), a((e) => Math.min(f - 1, e + 1)));
            e.key === "ArrowUp" && (e.preventDefault(), a((e) => Math.max(0, e - 1)));
            e.key === "Enter" && ee(i);
            e.key === "Escape" && (t(""), u.current?.blur());
          }}
          placeholder={tr(
            "명령하거나 검색 · 예: 인천 가는 간선 중 제일 늦는 차",
            "Command or search · e.g. latest linehaul truck to Incheon",
            "สั่งงานหรือค้นหา · เช่น latest linehaul truck to Incheon",
          )}
          aria-label={tr("검색 또는 명령", "Search or command", "ค้นหาหรือสั่งงาน")}
          className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-faint"
        />
        <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[11px] font-medium text-faint">
          /
        </kbd>
      </label>
      {n && e && (
        <div className="panel rise absolute left-0 right-0 top-11 z-50 overflow-hidden p-1">
          {p && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                JEV.on ? h() : useUi.getState().setJevOpen(true);
              }}
              onMouseEnter={() => a(0)}
              className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left ${i === 0 ? "bg-brand-soft" : ""}`}
            >
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-md bg-brand text-white">
                <SparklesIcon size={13} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold text-ink">
                  {JEV.on
                    ? tr(`Jev에게 명령: “${e}”`, `Ask Jev: “${e}”`, `ถาม Jev: “${e}”`)
                    : tr(
                        "Jev를 켜면 말로 명령할 수 있어요",
                        "Turn on Jev to give commands in plain words",
                        "เปิด Jev เพื่อสั่งงานด้วยภาษาพูด",
                      )}
                </span>
                <span className="block text-[11px] text-muted">
                  {JEV.on
                    ? tr(
                        "말로 거점 이동·차량 찾기·여정 따라가기·속도 변경",
                        "Go to sites, find vehicles, follow journeys, change speed",
                        "ไปที่ไซต์ ค้นหารถ ติดตามเส้นทาง เปลี่ยนความเร็ว",
                      )
                    : tr(
                        "지금은 꺼짐 · 눌러서 Jev 설정 열기(아래 검색 결과는 그대로 쓸 수 있어요)",
                        "Off now · Click to open Jev settings (search results below still work)",
                        "ปิดอยู่ · คลิกเพื่อเปิดการตั้งค่า Jev (ผลการค้นหาด้านล่างยังใช้ได้)",
                      )}
                </span>
              </span>
              <kbd className="rounded-md border border-line px-1.5 py-0.5 text-[10.5px] text-faint">
                Enter
              </kbd>
            </button>
          )}
          {d.map((e, t) => {
            let n = p ? t + 1 : t;
            return (
              <button
                type="button"
                onMouseDown={(t) => {
                  t.preventDefault();
                  m(e);
                }}
                onMouseEnter={() => a(n)}
                className={`flex w-full items-center gap-3 rounded-lg px-2.5 py-2 text-left ${n === i ? "bg-brand-soft" : ""}`}
                key={`${e.sel.kind}-${e.sel.id}`}
              >
                <span className={`${isEn ? "w-14" : "w-12"} shrink-0 text-[11px] font-semibold text-muted`}>
                  {e.group}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[13px] font-semibold text-ink">{e.title}</span>
                  <span className="block truncate text-[11px] text-muted">{e.sub}</span>
                </span>
                <ChevronRightIcon size={14} className="text-faint" />
              </button>
            );
          })}
        </div>
      )}
      {c && !(n && e) && <SearchResults r={c} onClose={() => l(null)} />}
    </div>
  );
}
