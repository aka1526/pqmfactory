import { pick, tr } from "@/lib/i18n";
import { seededRandom } from "@/lib/random";
import { DJ_LAYOUT } from "@/lib/sites/daejeon-layout";
export const rngDj = seededRandom(7007);
export const pickDj = (e) => e[Math.floor(rngDj() * e.length)];
export const DJ_RACKS = {
  aisles: 15,
  x0: 600.7,
  pitch: 5.4,
  side: 2.1,
  bays: 6,
  bayZ0: -47.5,
  bayPitch: 2.9,
  levels: 5,
  levelY0: 0.15,
  levelH: 1.85,
  frontZ: -46,
  backZ: -63.6,
};
export const DJ_LANES = {
  qcZ: -33.1,
  laneZ: [-37, -35.6, -34.2],
  flZ: -40,
  pdZ: -42.9,
  rtZ: -44.9,
  holdX: 681.5,
};
export const rackX = (e) => DJ_RACKS.x0 + DJ_RACKS.pitch * e;
export const rackSideX = (e, t) => rackX(e) + (t ? DJ_RACKS.side : -DJ_RACKS.side);
export const rackBayZ = (e) => DJ_RACKS.bayZ0 - DJ_RACKS.bayPitch * e;
export const rackLevelY = (e) => DJ_RACKS.levelY0 + DJ_RACKS.levelH * e;
export const pad2 = (e) => String(e).padStart(2, "0");
export const DJ_QC_TEXTS = pick(
  [
    "랩 일부 찢어짐, 상자 2개 모서리 젖음",
    "송장 48박스인데 세어 보니 46박스",
    "파렛트 하단 받침 하나가 부러져 지게차로 들면 위험해 보임",
    "라벨이 번져서 바코드가 안 읽힘",
    "외관 이상 없음, 수량 일치",
    "상단 상자가 기울어 있음. 다시 쌓아야 할 듯",
    "박스 찌그러짐 1건, 내용물은 괜찮아 보임",
    "수량 맞음. 라벨만 살짝 구겨졌는데 스캔은 됨",
  ],
  [
    "Wrap partly torn, 2 boxes wet at the corners",
    "Waybill says 48 boxes but I counted 46",
    "One bottom deck board of the pallet is broken, looks dangerous to lift with a forklift",
    "Label is smudged so the barcode will not scan",
    "Exterior looks fine, quantity matches",
    "Top boxes are leaning. Probably needs restacking",
    "One box dented, contents look fine",
    "Quantity correct. Label is only slightly creased and still scans",
  ],
);
export function parseQcText(e) {
  let t = e.replace(/\s+/g, "");
  return {
    damaged: /찢|젖|파손|찌그러/.test(t) || /torn|tear|wet|crush|dent/i.test(e) ? 1 : 0,
    mismatch: /인데|부족|불일치|모자/.test(t) || /counted|short|mismatch|missing/i.test(e) ? 1 : 0,
    unsafe: /위험|부러|기울/.test(t) || /danger|unsafe|broken|lean|tilt/i.test(e) ? 1 : 0,
    label: /라벨|바코드/.test(t) || /label|barcode/i.test(e) ? 1 : 0,
  };
}
export const DJ_WORKER_NAMES = pick(
  ["민도윤", "서하린", "권태오", "임채원", "나승호", "오지민", "강유나"],
  ["Min Do-yun", "Seo Ha-rin", "Kwon Tae-o", "Lim Chae-won", "Na Seung-ho", "Oh Ji-min", "Kang Yu-na"],
);
export const IDLE_LABEL = tr("대기", "Idle", "ว่าง");
export const DaejeonWarehouseSim = class {
  sim: any;
  locs: any = [];
  pallets = new Map();
  equip: any = [];
  people: any = [];
  stats = {
    received: 0,
    putaway: 0,
    retrieved: 0,
    shipped: 0,
    direct: 0,
    inspected: 0,
    holds: 0,
    jev: 0,
  };
  onQc: any = null;
  outReq: any = [];
  seq = 0;
  lastCargo = new Map();
  pendingIn = [0, 0, 0];
  constructor(e) {
    this.sim = e;
    for (let e = 0; e < DJ_RACKS.aisles; e++)
      for (let t = 0; t < 2; t++)
        for (let n = 0; n < DJ_RACKS.bays; n++)
          for (let r = 0; r < DJ_RACKS.levels; r++)
            this.locs.push({
              k: e,
              side: t,
              j: n,
              l: r,
              code: `A${pad2(e + 1)}-${pad2(n * 2 + t + 1)}-${r + 1}`,
              pallet: null,
              reserved: false,
            });
    for (let e = 0; e < this.locs.length; e++) {
      let t = this.locs[e];
      if (rngDj() < 0.8 - t.l * 0.06) {
        let n = this.newPallet("rack", rackSideX(t.k, t.side), rackLevelY(t.l), rackBayZ(t.j));
        n.loc = e;
        n.qc = "ok";
        t.pallet = n.id;
      }
    }
    [
      [0, 1, 2, 3],
      [4, 5, 6, 7],
      [8, 9, 10, 11],
      [12, 13, 14],
    ].forEach((e, t) => {
      let n = rackX(e[0]) + DJ_RACKS.pitch / 2;
      this.equip.push({
        id: `RT-${t + 1}`,
        kind: "reach",
        operator: DJ_WORKER_NAMES[t],
        x: n,
        z: DJ_LANES.rtZ,
        heading: Math.PI,
        fork: 0.15,
        reach: 0,
        carrying: null,
        task: IDLE_LABEL,
        acts: [],
        kmh: 0,
        dist: 0,
        battery: 78 + rngDj() * 18,
        moves: 0,
        aisles: e,
        dock: -1,
        homeX: n,
      });
    });
    DJ_LAYOUT.docks.forEach((e, t) => {
      let n = Array.from(
        {
          length: DJ_RACKS.aisles,
        },
        (e, t) => t,
      ).filter((e) => this.dockOfAisle(e) === t);
      this.equip.push({
        id: `FL-D${t + 1}`,
        kind: "fl",
        operator: DJ_WORKER_NAMES[4 + t],
        x: e,
        z: DJ_LANES.flZ,
        heading: 0,
        fork: 0.15,
        reach: 0,
        carrying: null,
        task: IDLE_LABEL,
        acts: [],
        kmh: 0,
        dist: 0,
        battery: 70 + rngDj() * 25,
        moves: 0,
        aisles: n,
        dock: t,
        homeX: e,
      });
    });
    this.people.push(
      {
        id: "qc-1",
        name: tr("한지아", "Han Ji-a", "ฮัน จีอา"),
        role: tr("입고 검수원", "Inbound inspector", "ผู้ตรวจขาเข้า"),
        zone: tr("입고 검수(대전 1·2 도크)", "Inbound QC (Daejeon docks 1-2)", "QC ขาเข้า (ด็อกแทจอน 1-2)"),
        doing: IDLE_LABEL,
        done: 0,
        shift: "06:00 ~ 14:30",
      },
      {
        id: "qc-2",
        name: tr("문태준", "Moon Tae-jun", "มุน แทจุน"),
        role: tr("입고 검수원", "Inbound inspector", "ผู้ตรวจขาเข้า"),
        zone: tr("입고 검수(대전 3 도크)", "Inbound QC (Daejeon dock 3)", "QC ขาเข้า (ด็อกแทจอน 3)"),
        doing: IDLE_LABEL,
        done: 0,
        shift: "06:00 ~ 14:30",
      },
      ...DJ_LAYOUT.docks.map((e, t) => ({
        id: `dw-${t + 1}`,
        name: pick(["조민재", "윤서아", "백도현"], ["Jo Min-jae", "Yun Seo-a", "Baek Do-hyeon"])[t],
        role: tr("도크 작업자", "Dock worker", "พนักงานด็อก"),
        zone: tr(`대전 ${t + 1} 도크`, `Daejeon dock ${t + 1}`, `ด็อกแทจอน ${t + 1}`),
        doing: IDLE_LABEL,
        done: 0,
        shift: t === 1 ? "14:00 ~ 22:30" : "06:00 ~ 14:30",
      })),
    );
  }
  dockOfAisle(e) {
    let t = rackX(e);
    return t < 630 ? 0 : t < 652 ? 1 : 2;
  }
  newPallet(e, t, n, r) {
    let i = {
      id: `PL-${String(++this.seq).padStart(4, "0")}`,
      state: e,
      x: t,
      y: n,
      z: r,
      color: Math.floor(rngDj() * 4),
      loc: -1,
      dock: -1,
      qc: "wait",
      note: "",
      holdT: 0,
      decision: "",
      by: null,
      ai: null,
      t: 0,
    };
    this.pallets.set(i.id, i);
    return i;
  }
  get occupancy() {
    return this.locs.filter((e) => e.pallet).length / this.locs.length;
  }
  laneX(e, t) {
    return DJ_LAYOUT.docks[e] + (t ? 0.85 : -0.85);
  }
  laneOf(e, t) {
    let n = t ? "lane-out" : "lane-in";
    let r: any = [];
    for (let t of this.pallets.values()) t.dock === e && t.state === n && r.push(t);
    return r;
  }
  findPallet(e) {
    for (let t of this.pallets.values()) if (e(t)) return t;
  }
  freeLanePos(e, t) {
    let n = new Set(this.laneOf(e, t).map((e) => e.z));
    return (t ? [...DJ_LANES.laneZ].reverse() : DJ_LANES.laneZ).find((e) => !n.has(e));
  }
  inSlot(e) {
    return {
      x: rackX(e) - 1.25,
      z: DJ_LANES.pdZ,
    };
  }
  outSlot(e) {
    return {
      x: rackX(e) + 1.25,
      z: DJ_LANES.pdZ,
    };
  }
  slotBusy(e, t) {
    let n = t ? this.outSlot(e) : this.inSlot(e);
    for (let e of this.pallets.values())
      if (
        (e.state === "pd-in" || e.state === "pd-out") &&
        Math.abs(e.x - n.x) < 0.1 &&
        Math.abs(e.z - n.z) < 0.1
      )
        return true;
    return this.equip.some((n) =>
      n.task.includes(`${t ? tr("출고", "Out", "ออก") : tr("입고", "In", "เข้า")} P&D ${pad2(e + 1)}`),
    );
  }
  canUnload(e) {
    return e >= 0 && e < 3 && this.pendingIn[e] < 1;
  }
  loadWait = new Map();
  loadSeen = new Map();
  canLoad(e, t) {
    let n = e.res;
    if (n < 0 || n > 2) return true;
    let r = this.sim.elapsed;
    if (
      (r - (this.loadSeen.get(e.id) ?? -1 / 0) > 1 && this.loadWait.set(e.id, 0),
      this.loadSeen.set(e.id, r),
      this.laneOf(n, true).length)
    ) {
      this.loadWait.set(e.id, 0);
      return true;
    }
    let i = (this.loadWait.get(e.id) ?? 0) + t;
    this.loadWait.set(e.id, i);
    return i > 30;
  }
  stepTrucks() {
    this.sim.djDocks.forEach((e, t) => {
      let n = e.vehicle ? this.sim.vehicle(e.vehicle) : null;
      if (!n || n.site !== "DJ") return;
      let r = this.lastCargo.get(n.id);
      let i = {
        phase: n.phase,
        cargo: n.cargoDone,
      };
      if ((this.lastCargo.set(n.id, i), r && r.phase === n.phase)) {
        if (n.phase === "unloading") {
          let e = Math.floor(r.cargo / 200);
          let i = Math.floor(n.cargoDone / 200);
          i < e && (this.pendingIn[t] += e - i);
        } else if (n.phase === "loading") {
          let e = Math.floor(r.cargo / 200);
          let i = Math.floor(n.cargoDone / 200);
          for (let n = 0; n < i - e; n++) {
            let e = this.laneOf(t, true).sort((e, t) => t.z - e.z)[0];
            if (e) {
              e.state = "gone";
              this.stats.shipped++;
              let n = this.people.find((e) => e.id === `dw-${t + 1}`);
              n.done++;
            } else {
              this.stats.direct++;
              let e = this.occupiedLoc(Math.floor(rngDj() * DJ_RACKS.aisles));
              if (e >= 0) {
                let t = this.locs[e];
                let n = this.pallets.get(t.pallet);
                n && (n.state = "gone");
                t.pallet = null;
              }
            }
          }
        }
      }
    });
    this.pendingIn.forEach((e, t) => {
      if (e <= 0) return;
      let n = this.freeLanePos(t, false);
      if (n === undefined) return;
      let r = this.newPallet("lane-in", this.laneX(t, false), 0.1, n);
      r.dock = t;
      r.note = rngDj() < 0.35 ? pickDj(DJ_QC_TEXTS) : "";
      this.pendingIn[t]--;
      this.stats.received++;
      let i = this.people.find((e) => e.id === `dw-${t + 1}`);
      i.done++;
    });
  }
  inspectors = [
    {
      id: "qc-1",
      docks: [0, 1],
      target: null,
      t: 0,
    },
    {
      id: "qc-2",
      docks: [2],
      target: null,
      t: 0,
    },
  ];
  stepQc(e) {
    for (let t of this.inspectors) {
      let n = this.people.find((e) => e.id === t.id);
      let r = this.sim.life.movers.find((e) => e.id === t.id);
      if (!r) continue;
      if (!t.target) {
        let e: any;
        for (let n of this.pallets.values())
          n.state === "lane-in" &&
            n.qc === "wait" &&
            t.docks.includes(n.dock) &&
            (!e || n.z < e.z) &&
            (e = n);
        if (e) {
          t.target = e.id;
          n.doing = tr(`${e.id} 파렛트로 이동`, `Walking to pallet ${e.id}`, `กำลังเดินไปพาเลท ${e.id}`);
        } else {
          n.doing = tr("스캔 대기", "Waiting to scan", "รอสแกน");
          r.moving = false;
          continue;
        }
      }
      let i = this.pallets.get(t.target);
      if (!i || i.state !== "lane-in") {
        t.target = null;
        continue;
      }
      let a = i.x - 1.05;
      let o = i.z;
      if (i.qc === "wait") {
        let s = Math.abs(r.x - a) < 0.05;
        let c = Math.abs(r.z - DJ_LANES.qcZ) < 0.05;
        let l = s
          ? {
              x: a,
              z: o,
            }
          : c
            ? {
                x: a,
                z: DJ_LANES.qcZ,
              }
            : {
                x: r.x,
                z: DJ_LANES.qcZ,
              };
        this.walk(r, l.x, l.z, e) &&
          s &&
          Math.abs(r.z - o) < 0.06 &&
          ((i.qc = "scanning"),
          (t.t = 2),
          (n.doing = tr(`${i.id} 스캔 중`, `Scanning ${i.id}`, `กำลังสแกน ${i.id}`)),
          (r.heading = Math.PI / 2));
      } else
        i.qc === "scanning"
          ? ((r.moving = false),
            (t.t -= e),
            t.t <= 0 &&
              (this.stats.inspected++,
              n.done++,
              i.note
                ? ((i.qc = "reading"),
                  (n.doing = tr(
                    `${i.id} 검수 메모 판독`,
                    `Reading QC note on ${i.id}`,
                    `กำลังอ่านโน้ต QC ของ ${i.id}`,
                  )),
                  this.onQc ? this.onQc(i) : this.resolveQc(i, null),
                  (t.target = null))
                : ((i.qc = "ok"),
                  (i.decision = tr("이상 없음 → 적치", "No issues → put-away", "ไม่มีปัญหา → จัดเก็บ")),
                  (t.target = null))))
          : (t.target = null);
    }
  }
  resolveQc(e, t) {
    if (e.qc !== "reading") return;
    let n = t ?? parseQcText(e.note);
    e.ai = t;
    e.by = t ? "jev" : "rule";
    t && this.stats.jev++;
    n.unsafe > 0.6
      ? ((e.qc = "hold"),
        (e.holdT = 22),
        (e.decision = tr(
          "들기 위험 → 재작업(파렛트 교체·재적재) 후 적치",
          "Unsafe to lift → rework (new pallet · restack), then put-away",
          "ยกไม่ปลอดภัย → แก้ไข (พาเลทใหม่ · เรียงใหม่) แล้วจัดเก็บ",
        )))
      : n.damaged > 0.6
        ? ((e.qc = "hold"),
          (e.holdT = 16),
          (e.decision = tr(
            "파손 → 사진 촬영·화주 클레임 등록 후 보류 해제",
            "Damaged → photos · shipper claim filed, then hold released",
            "เสียหาย → ถ่ายรูป · ยื่นเคลมผู้ส่ง แล้วปล่อยการกัก",
          )))
        : n.mismatch > 0.6
          ? ((e.qc = "hold"),
            (e.holdT = 10),
            (e.decision = tr(
              "수량 불일치 → 재검수(다시 세기)",
              "Quantity mismatch → re-inspect (recount)",
              "จำนวนไม่ตรง → ตรวจใหม่ (นับใหม่)",
            )))
          : n.label > 0.6
            ? ((e.qc = "hold"),
              (e.holdT = 6),
              (e.decision = tr("라벨 불량 → 라벨 재부착", "Bad label → relabel", "ฉลากไม่ดี → ติดฉลากใหม่")))
            : ((e.qc = "ok"),
              (e.decision = tr(
                "메모 확인 · 이상 없음 → 적치",
                "Note checked · no issues → put-away",
                "ตรวจโน้ตแล้ว · ไม่มีปัญหา → จัดเก็บ",
              )));
    e.qc === "hold" && this.stats.holds++;
  }
  walk(e, t, n, r) {
    let i = t - e.x;
    let a = n - e.z;
    let o = Math.hypot(i, a);
    let s = 1.3 * r;
    return o <= s
      ? ((e.x = t), (e.z = n), (e.moving = false), true)
      : ((e.x += (i / o) * s),
        (e.z += (a / o) * s),
        (e.heading = Math.atan2(i, a)),
        (e.moving = true),
        (e.walkPhase += r * 4.2),
        false);
  }
  planFl(e) {
    let t = e.dock;
    let n = this.freeLanePos(t, true);
    if (n !== undefined)
      for (let r of e.aisles) {
        let i = this.outSlot(r);
        let a = this.findPallet((e) => e.state === "pd-out" && Math.abs(e.x - i.x) < 0.1);
        if (!a) continue;
        let o = this.laneX(t, true);
        e.task = tr(
          `출고 P&D ${pad2(r + 1)} → 출고 레인`,
          `Out P&D ${pad2(r + 1)} → outbound lane`,
          `P&D ขาออก ${pad2(r + 1)} → เลนขาออก`,
        );
        e.acts.push(
          {
            k: "move",
            pts: [
              {
                x: e.x,
                z: DJ_LANES.flZ,
              },
              {
                x: i.x,
                z: DJ_LANES.flZ,
              },
            ],
            speed: 2.4,
          },
          {
            k: "turn",
            h: Math.PI,
          },
          {
            k: "move",
            pts: [
              {
                x: i.x,
                z: i.z + 1.6,
              },
            ],
            speed: 1,
          },
          {
            k: "do",
            fn: () => {
              a.state = "fl";
              e.carrying = a.id;
            },
          },
          {
            k: "lift",
            y: 0.4,
          },
          {
            k: "move",
            pts: [
              {
                x: i.x,
                z: DJ_LANES.flZ,
              },
            ],
            speed: 1,
            rev: true,
          },
          {
            k: "move",
            pts: [
              {
                x: o,
                z: DJ_LANES.flZ,
              },
            ],
            speed: 2.4,
          },
          {
            k: "turn",
            h: 0,
          },
          {
            k: "move",
            pts: [
              {
                x: o,
                z: n - 1.6,
              },
            ],
            speed: 1,
          },
          {
            k: "lift",
            y: 0.12,
          },
          {
            k: "do",
            fn: () => {
              a.state = "lane-out";
              a.dock = t;
              a.x = o;
              a.z = n;
              a.y = 0.1;
              a.t = this.sim.elapsed;
              e.carrying = null;
              e.moves++;
            },
          },
          {
            k: "move",
            pts: [
              {
                x: o,
                z: DJ_LANES.flZ,
              },
            ],
            speed: 1,
            rev: true,
          },
        );
        return;
      }
    let r = this.laneOf(t, false).sort((e, t) => e.z - t.z)[0];
    if (r && r.qc === "ok") {
      let t = this.chooseAisle(e.aisles);
      if (t >= 0) {
        let n = this.freeLoc(t);
        if (n >= 0) {
          this.locs[n].reserved = true;
          r.loc = n;
          let i = this.inSlot(t);
          let a = r.x;
          e.task = tr(
            `입고 레인 → 입고 P&D ${pad2(t + 1)}`,
            `Inbound lane → In P&D ${pad2(t + 1)}`,
            `เลนขาเข้า → P&D ขาเข้า ${pad2(t + 1)}`,
          );
          e.acts.push(
            {
              k: "move",
              pts: [
                {
                  x: e.x,
                  z: DJ_LANES.flZ,
                },
                {
                  x: a,
                  z: DJ_LANES.flZ,
                },
              ],
              speed: 2.4,
            },
            {
              k: "turn",
              h: 0,
            },
            {
              k: "move",
              pts: [
                {
                  x: a,
                  z: r.z - 1.6,
                },
              ],
              speed: 1,
            },
            {
              k: "do",
              fn: () => {
                r.state = "fl";
                e.carrying = r.id;
              },
            },
            {
              k: "lift",
              y: 0.4,
            },
            {
              k: "move",
              pts: [
                {
                  x: a,
                  z: DJ_LANES.flZ,
                },
              ],
              speed: 1,
              rev: true,
            },
            {
              k: "move",
              pts: [
                {
                  x: i.x,
                  z: DJ_LANES.flZ,
                },
              ],
              speed: 2.4,
            },
            {
              k: "turn",
              h: Math.PI,
            },
            {
              k: "move",
              pts: [
                {
                  x: i.x,
                  z: i.z + 1.6,
                },
              ],
              speed: 1,
            },
            {
              k: "lift",
              y: 0.12,
            },
            {
              k: "do",
              fn: () => {
                r.state = "pd-in";
                r.x = i.x;
                r.z = i.z;
                r.y = 0.1;
                e.carrying = null;
                e.moves++;
              },
            },
            {
              k: "move",
              pts: [
                {
                  x: i.x,
                  z: DJ_LANES.flZ,
                },
              ],
              speed: 1,
              rev: true,
            },
          );
          return;
        }
      }
    }
    let i = this.laneOf(t, true).length;
    let a = this.occupancy;
    if (i + this.outReq.filter((e) => this.dockOfAisle(e) === t).length < 3 && a > 0.45) {
      let t = pickDj(e.aisles);
      this.occupiedLoc(t) >= 0 && this.outReq.push(t);
    }
    e.task = IDLE_LABEL;
    Math.abs(e.x - e.homeX) > 0.5
      ? e.acts.push({
          k: "move",
          pts: [
            {
              x: e.x,
              z: DJ_LANES.flZ,
            },
            {
              x: e.homeX,
              z: DJ_LANES.flZ,
            },
          ],
          speed: 2,
        })
      : e.acts.push({
          k: "wait",
          t: 1,
        });
  }
  chooseAisle(e) {
    let t = e.filter((e) => !this.slotBusy(e, false) && this.freeLoc(e) >= 0);
    return t.length ? t.reduce((e, t) => (this.countFree(t) > this.countFree(e) ? t : e)) : -1;
  }
  countFree(e) {
    return this.locs.filter((t) => t.k === e && !t.pallet && !t.reserved).length;
  }
  freeLoc(e) {
    let t = -1;
    let n = 1 / 0;
    this.locs.forEach((r, i) => {
      if (r.k !== e || r.pallet || r.reserved) return;
      let a = r.l * 3 + r.j + rngDj() * 2;
      a < n && ((n = a), (t = i));
    });
    return t;
  }
  occupiedLoc(e) {
    let t = this.locs
      .map((e, t) => ({
        L: e,
        i: t,
      }))
      .filter(({ L: t }: any) => t.k === e && t.pallet && !t.reserved);
    return t.length ? pickDj(t).i : -1;
  }
  planRt(e) {
    for (let t of e.aisles) {
      let n = this.inSlot(t);
      let r = this.findPallet((e) => e.state === "pd-in" && Math.abs(e.x - n.x) < 0.1);
      if (!r || r.loc < 0) continue;
      let i = this.locs[r.loc];
      e.task = tr(`적치 → ${i.code}`, `Put-away → ${i.code}`, `จัดเก็บ → ${i.code}`);
      this.rtCycle(
        e,
        t,
        n,
        i,
        () => {
          r.state = "rt";
          e.carrying = r.id;
        },
        () => {
          r.state = "rack";
          r.x = rackSideX(i.k, i.side);
          r.y = rackLevelY(i.l);
          r.z = rackBayZ(i.j);
          i.pallet = r.id;
          i.reserved = false;
          e.carrying = null;
          e.moves++;
          this.stats.putaway++;
        },
        false,
      );
      return;
    }
    let t = this.outReq.findIndex((t) => e.aisles.includes(t) && !this.slotBusy(t, true));
    if (t >= 0) {
      let n = this.outReq.splice(t, 1)[0];
      let r = this.occupiedLoc(n);
      if (r >= 0) {
        let t = this.locs[r];
        let i = this.pallets.get(t.pallet);
        t.reserved = true;
        let a = this.outSlot(n);
        e.task = tr(
          `반출 ${t.code} → 출고 P&D ${pad2(n + 1)}`,
          `Retrieve ${t.code} → Out P&D ${pad2(n + 1)}`,
          `เบิก ${t.code} → P&D ขาออก ${pad2(n + 1)}`,
        );
        this.rtCycle(
          e,
          n,
          a,
          t,
          null,
          null,
          true,
          () => {
            i.state = "rt";
            e.carrying = i.id;
            t.pallet = null;
            t.reserved = false;
          },
          () => {
            i.state = "pd-out";
            i.x = a.x;
            i.z = a.z;
            i.y = 0.1;
            i.loc = -1;
            e.carrying = null;
            e.moves++;
            this.stats.retrieved++;
          },
        );
        return;
      }
    }
    e.task = IDLE_LABEL;
    Math.abs(e.x - e.homeX) > 0.5 || Math.abs(e.z - DJ_LANES.rtZ) > 0.2
      ? e.acts.push({
          k: "move",
          pts: [
            {
              x: e.x,
              z: DJ_LANES.rtZ,
            },
            {
              x: e.homeX,
              z: DJ_LANES.rtZ,
            },
          ],
          speed: 2,
        })
      : e.acts.push({
          k: "wait",
          t: 1,
        });
  }
  rtCycle(e, t, n, r, i, a, o, s?, c?) {
    let l = rackX(t);
    let u = rackBayZ(r.j);
    let d = r.side ? Math.PI / 2 : -Math.PI / 2;
    let f = [
      {
        k: "move",
        pts: [
          {
            x: e.x,
            z: DJ_LANES.rtZ,
          },
          {
            x: n.x,
            z: DJ_LANES.rtZ,
          },
        ],
        speed: 2.2,
      },
      {
        k: "turn",
        h: 0,
      },
      {
        k: "reach",
        v: 1,
      },
    ];
    let p = [
      {
        k: "move",
        pts: [
          {
            x: l,
            z: DJ_LANES.rtZ,
          },
          {
            x: l,
            z: u,
          },
        ],
        speed: 1.8,
        rev: true,
      },
      {
        k: "turn",
        h: d,
      },
      {
        k: "lift",
        y: rackLevelY(r.l) + 0.2,
      },
      {
        k: "reach",
        v: 1,
      },
    ];
    let m = [
      {
        k: "reach",
        v: 0,
      },
      {
        k: "lift",
        y: 0.3,
      },
      {
        k: "turn",
        h: 0,
      },
      {
        k: "move",
        pts: [
          {
            x: l,
            z: DJ_LANES.rtZ,
          },
        ],
        speed: 1.8,
      },
    ];
    o
      ? e.acts.push(
          {
            k: "move",
            pts: [
              {
                x: e.x,
                z: DJ_LANES.rtZ,
              },
              {
                x: l,
                z: DJ_LANES.rtZ,
              },
            ],
            speed: 2.2,
          },
          ...p.slice(0, 1),
          {
            k: "turn",
            h: d,
          },
          {
            k: "lift",
            y: rackLevelY(r.l) + 0.05,
          },
          {
            k: "reach",
            v: 1,
          },
          {
            k: "lift",
            y: rackLevelY(r.l) + 0.2,
          },
          {
            k: "do",
            fn: s,
          },
          ...m,
          {
            k: "move",
            pts: [
              {
                x: n.x,
                z: DJ_LANES.rtZ,
              },
            ],
            speed: 1.6,
          },
          {
            k: "turn",
            h: 0,
          },
          {
            k: "lift",
            y: 0.12,
          },
          {
            k: "reach",
            v: 1,
          },
          {
            k: "do",
            fn: c,
          },
          {
            k: "reach",
            v: 0,
          },
        )
      : e.acts.push(
          ...f,
          {
            k: "do",
            fn: i,
          },
          {
            k: "reach",
            v: 0,
          },
          {
            k: "lift",
            y: 0.3,
          },
          {
            k: "move",
            pts: [
              {
                x: l,
                z: DJ_LANES.rtZ,
              },
            ],
            speed: 1.6,
          },
          ...p,
          {
            k: "lift",
            y: rackLevelY(r.l) + 0.05,
          },
          {
            k: "do",
            fn: a,
          },
          ...m,
        );
  }
  runActs(e, t) {
    let n = e.acts[0];
    if (n) {
      switch (((e.kmh = 0), n.k)) {
        case "move": {
          let r = n.pts[0];
          if (!r) {
            e.acts.shift();
            return;
          }
          let i = r.x - e.x;
          let a = r.z - e.z;
          let o = Math.hypot(i, a);
          let s = n.speed * t;
          if (o > 0.02) {
            let r = Math.atan2(i, a) + (n.rev ? Math.PI : 0);
            let o = ((r - e.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
            if (Math.abs(o) > 0.05) {
              e.heading += Math.sign(o) * Math.min(Math.abs(o), t * 2.4);
              return;
            }
            e.heading = r;
          }
          o <= s
            ? ((e.x = r.x), (e.z = r.z), (e.dist += o), n.pts.shift(), n.pts.length || e.acts.shift())
            : ((e.x += (i / o) * s), (e.z += (a / o) * s), (e.dist += s), (e.kmh = n.speed * 3.6));
          break;
        }
        case "turn": {
          let r = ((n.h - e.heading + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
          Math.abs(r) < 0.03
            ? ((e.heading = n.h), e.acts.shift())
            : (e.heading += Math.sign(r) * Math.min(Math.abs(r), t * 2));
          break;
        }
        case "lift": {
          let r = n.y - e.fork;
          let i = 1.2 * t;
          Math.abs(r) <= i ? ((e.fork = n.y), e.acts.shift()) : (e.fork += Math.sign(r) * i);
          break;
        }
        case "reach": {
          let r = n.v - e.reach;
          let i = 1.6 * t;
          Math.abs(r) <= i ? ((e.reach = n.v), e.acts.shift()) : (e.reach += Math.sign(r) * i);
          break;
        }
        case "wait":
          {
            n.t -= t;
            n.t <= 0 && e.acts.shift();
          }
          break;
        case "do": {
          e.acts.shift();
          n.fn();
        }
      }
      if (e.carrying) {
        let t = this.pallets.get(e.carrying);
        if (t) {
          let n = e.kind === "fl" ? 1.6 : 1 + e.reach * 1.1;
          t.x = e.x + Math.sin(e.heading) * n;
          t.z = e.z + Math.cos(e.heading) * n;
          t.y = e.fork;
        }
      }
      e.battery = Math.max(20, e.battery - t * 0.004);
    }
  }
  step(e) {
    this.stepTrucks();
    this.stepQc(e);
    for (let t of this.pallets.values()) {
      t.qc === "hold" &&
        ((t.holdT -= e),
        t.holdT <= 0 && ((t.qc = "ok"), (t.decision += tr(" · 완료", " · done", " · เสร็จ"))));
      t.state === "gone" && this.pallets.delete(t.id);
    }
    for (let t of this.equip) {
      t.acts.length || (t.kind === "fl" ? this.planFl(t) : this.planRt(t));
      this.runActs(t, e);
    }
    this.sim.djDocks.forEach((t, n) => {
      let r = this.sim.life.movers.find((e) => e.id === `dw-${n + 1}`);
      let i = this.people.find((e) => e.id === `dw-${n + 1}`);
      if (!r) return;
      let a = t.vehicle ? this.sim.vehicle(t.vehicle) : null;
      let o = a && a.site === "DJ" && (a.phase === "unloading" || a.phase === "loading");
      let s = DJ_LAYOUT.docks[n];
      if (o) {
        i.doing =
          a.phase === "unloading"
            ? tr(
                `${a.id} 하차 · 입고 레인 정리`,
                `${a.id} unloading · arranging inbound lane`,
                `${a.id} กำลังขนลง · จัดเลนขาเข้า`,
              )
            : tr(`${a.id} 상차`, `${a.id} loading`, `กำลังขนขึ้น ${a.id}`);
        let t = (this.sim.elapsed * 0.35 + n) % 2;
        let o = s + (a.phase === "unloading" ? -2.65 : 2.45);
        let c = t < 1 ? -32.9 : -36.2;
        this.walk(r, o, c, e);
      } else {
        i.doing = IDLE_LABEL;
        this.walk(r, s - 2.6, -33, e);
      }
    });
  }
  summary() {
    let e = [...this.pallets.values()];
    return {
      stored: this.locs.filter((e) => e.pallet).length,
      locations: this.locs.length,
      laneIn: e.filter((e) => e.state === "lane-in").length,
      qcWait: e.filter(
        (e) => e.state === "lane-in" && (e.qc === "wait" || e.qc === "scanning" || e.qc === "reading"),
      ).length,
      hold: e.filter((e) => e.qc === "hold").length,
      pd: e.filter((e) => e.state === "pd-in" || e.state === "pd-out").length,
      laneOut: e.filter((e) => e.state === "lane-out").length,
      rtBusy: this.equip.filter((e) => e.kind === "reach" && e.task !== IDLE_LABEL).length,
      flBusy: this.equip.filter((e) => e.kind === "fl" && e.task !== IDLE_LABEL).length,
      pending: this.pendingIn.reduce((e, t) => e + t, 0),
    };
  }
  rate(e) {
    let t = (this.sim.elapsed * 12) / 3600;
    return t > 0.05 ? Math.round(e / t) : 0;
  }
  equipById(e) {
    return this.equip.find((t) => t.id === e);
  }
  attachPeople() {
    let e = this.sim.life;
    e.addScripted(
      "qc-1",
      tr("입고 검수원", "Inbound inspector", "ผู้ตรวจขาเข้า"),
      DJ_LAYOUT.docks[0] - 1.9,
      DJ_LANES.qcZ,
      {
        top: "#2F55E6",
        vest: true,
        helmet: "#FFFFFF",
      },
    );
    e.addScripted(
      "qc-2",
      tr("입고 검수원", "Inbound inspector", "ผู้ตรวจขาเข้า"),
      DJ_LAYOUT.docks[2] - 1.9,
      DJ_LANES.qcZ,
      {
        top: "#2F55E6",
        vest: true,
        helmet: "#FFFFFF",
      },
    );
    DJ_LAYOUT.docks.forEach((t, n) =>
      e.addScripted(`dw-${n + 1}`, tr("도크 작업자", "Dock worker", "พนักงานด็อก"), t - 2.6, -33, {
        top: "#FF8A1F",
        vest: true,
        helmet: "#F2B92B",
      }),
    );
  }
  palletAt(e) {
    let t = this.locs.find((t) => t.code === e);
    return t?.pallet ? (this.pallets.get(t.pallet) ?? null) : null;
  }
};
