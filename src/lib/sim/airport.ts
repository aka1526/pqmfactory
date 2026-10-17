import { MANIFEST_CASES } from "@/lib/data/content";
import { RouteFollower, makeLeg, pt } from "@/lib/geometry/path";
import { tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { seededRandom } from "@/lib/random";
import {
  AP_LAYOUT,
  AP_ULD_OFFSET,
  PUSHBACK_DRIVE,
  TAXI_DRIVE,
  taxiLoopPath,
} from "@/lib/sites/airport-layout";
export const AP_STAND_PITCH = 19;
export const AP_STAND_Z = 58;
export const AP_ULD_PITCH = 3.4;
export const AirportSim = class {
  aircraft: any;
  ulds: any = [];
  stands: any;
  loops: any;
  shipments: any = [];
  log: any = [];
  stats = {
    landed: 0,
    departed: 0,
    uldIn: 0,
    uldOut: 0,
    tons: 0,
    screened: 0,
    held: 0,
    cold: 0,
    xray: 0,
  };
  runwayBusy: any = null;
  onScreen: any = null;
  onExportUld: any = null;
  clock = () => 0;
  seq = 1;
  shipSeq = 1;
  r = seededRandom(737);
  constructor() {
    this.loops = AP_LAYOUT.stands.map((e) => taxiLoopPath(e.x));
    this.stands = AP_LAYOUT.stands.map((e, t) => ({
      k: t,
      ac: -1,
      lift: 0.9,
      steps: [],
      cur: null,
      t: 0,
      tugD: AP_STAND_Z,
      tugMoving: false,
      dolly: [null, null, null],
      marshal: false,
      label: tr("비어 있음", "Empty", "ว่างเปล่า"),
    }));
    this.aircraft = [
      this.makeAc(
        "ac-0",
        "NA8401",
        "nuri",
        "747-8F",
        tr(
          "인천 → 앵커리지 → 로스앤젤레스",
          "Incheon → Anchorage → Los Angeles",
          "อินชอน → แองเคอเรจ → ลอสแอนเจลิส",
        ),
      ),
      this.makeAc(
        "ac-1",
        "HB2731",
        "hanbit",
        "777F",
        tr("인천 → 프랑크푸르트", "Incheon → Frankfurt", "อินชอน → แฟรงก์เฟิร์ต"),
      ),
    ];
    let e = this.aircraft[0];
    this.parkAt(e, 0);
    e.onboard = 6;
    this.beginTurnaround(0);
    let t = this.aircraft[1];
    this.startApproach(t);
    t.x = -1600;
    this.placeAir(t);
    this.runwayBusy = t.id;
  }
  makeAc(e, t, n, r, i) {
    return {
      id: e,
      flight: t,
      airline: n,
      type: r,
      route: i,
      x: -2e3,
      y: 120,
      z: AP_LAYOUT.runway.z,
      heading: Math.PI / 2,
      pitch: 0,
      speed: 0,
      gear: 1,
      door: 0,
      phase: "away",
      t: 30,
      stand: -1,
      path: null,
      onboard: 0,
      tons: 0,
    };
  }
  newUld() {
    let e = this.r();
    let t = e < 0.55 ? "AKE" : e < 0.85 ? "PMC" : "RKN";
    return {
      id: this.seq++,
      kind: t,
      color:
        t === "PMC"
          ? ["#D7A86E", "#E2BC88", "#B9CBF2", "#F1F3F8"][Math.floor(this.r() * 4)]
          : ["#C9CED8", "#B8BFCC", "#D6DAE2"][Math.floor(this.r() * 3)],
      x: 0,
      y: -10,
      z: 0,
      heading: 0,
      vis: false,
    };
  }
  parkAt(e, t) {
    let n = AP_LAYOUT.stands[t];
    e.phase = "parked";
    e.stand = t;
    e.x = n.x;
    e.z = n.z;
    e.y = 0;
    e.heading = 0;
    e.speed = 0;
    e.gear = 1;
    e.pitch = 0;
    this.stands[t].ac = this.aircraft.indexOf(e);
  }
  startApproach(e) {
    e.phase = "approach";
    e.x = -1900;
    e.z = AP_LAYOUT.runway.z;
    e.heading = Math.PI / 2;
    e.speed = 45;
    e.gear = 1;
    e.door = 0;
    e.onboard = 6;
    e.tons = Math.round(60 + this.r() * 40);
    this.placeAir(e);
  }
  placeAir(e) {
    let t = AP_LAYOUT.touchdownX - e.x;
    e.y = Math.max(0, t * 0.13);
    e.pitch = e.y > 0.5 ? 0.05 : 0.03;
  }
  freeStand() {
    return this.stands.findIndex((e) => e.ac < 0);
  }
  step(e) {
    this.aircraft.forEach((t) => this.stepAc(t, e));
    this.stands.forEach((t) => this.stepStand(t, e));
  }
  stepAc(e, t) {
    e.t -= t;
    let n = AP_LAYOUT.runway;
    switch (e.phase) {
      case "away":
        e.t <= 0 &&
          !this.runwayBusy &&
          this.freeStand() >= 0 &&
          (this.startApproach(e), (this.runwayBusy = e.id));
        break;
      case "approach":
        {
          e.x += e.speed * t;
          this.placeAir(e);
          e.x >= AP_LAYOUT.touchdownX &&
            ((e.phase = "rollout"), (e.y = 0), (e.pitch = 0.02), this.stats.landed++);
        }
        break;
      case "rollout":
        if (
          ((e.speed = Math.max(10, e.speed - 2.6 * t)),
          (e.x += e.speed * t),
          (e.pitch = Math.max(0, e.pitch - t * 0.03)),
          e.x >= AP_LAYOUT.links[2] - 30)
        ) {
          let t = this.freeStand();
          let r = AP_LAYOUT.stands[Math.max(0, t)].x;
          e.stand = t;
          t >= 0 &&
            ((this.stands[t].ac = this.aircraft.indexOf(e)),
            (this.stands[t].marshal = true),
            (this.stands[t].label = tr(
              `${e.flight} 진입 중`,
              `${e.flight} taxiing in`,
              `${e.flight} กำลังขับเข้า`,
            )));
          e.phase = "taxiIn";
          e.path = new RouteFollower([
            makeLeg(
              [
                pt(e.x, n.z),
                pt(AP_LAYOUT.links[2], n.z),
                pt(AP_LAYOUT.links[2], AP_LAYOUT.taxiZ),
                pt(r, AP_LAYOUT.taxiZ),
                pt(r, AP_LAYOUT.stands[0].z),
              ],
              TAXI_DRIVE,
            ),
          ]);
          e.path.vel = e.speed;
        }
        break;
      case "taxiIn":
      case "taxiOut":
      case "lineup":
      case "pushback": {
        let r = e.path;
        r.step(t);
        let i = r.pose();
        if (
          ((e.x = i.x),
          (e.z = i.z),
          (e.heading = i.heading),
          (e.speed = r.vel),
          e.phase === "taxiIn" && this.runwayBusy === e.id && e.z > n.z + 30 && (this.runwayBusy = null),
          !r.done)
        )
          break;
        if (((e.path = null), e.phase === "taxiIn")) {
          e.phase = "parked";
          e.speed = 0;
          this.beginTurnaround(e.stand);
        } else if (e.phase === "pushback") {
          let t = this.stands[e.stand];
          t && ((t.ac = -1), (t.label = tr("비어 있음", "Empty", "ว่างเปล่า")));
          e.stand = -1;
          e.phase = "taxiOut";
          e.path = new RouteFollower([
            makeLeg(
              [pt(e.x, e.z), pt(AP_LAYOUT.links[0], AP_LAYOUT.taxiZ), pt(AP_LAYOUT.links[0], n.z + 36)],
              TAXI_DRIVE,
            ),
          ]);
        } else e.phase === "taxiOut" ? (e.phase = "hold") : ((e.phase = "takeoff"), (e.speed = 3));
        break;
      }
      case "hold":
        {
          e.speed = 0;
          (!this.runwayBusy || this.runwayBusy === e.id) &&
            ((this.runwayBusy = e.id),
            (e.phase = "lineup"),
            (e.path = new RouteFollower([
              makeLeg([pt(e.x, e.z), pt(AP_LAYOUT.links[0], n.z), pt(AP_LAYOUT.links[0] + 30, n.z)], {
                ...TAXI_DRIVE,
                speed: 6,
                r: 14,
              }),
            ])));
        }
        break;
      case "takeoff":
        {
          e.heading = Math.PI / 2;
          e.z = n.z;
          e.speed += 3.2 * t;
          e.x += e.speed * t;
          e.speed > 38 && ((e.phase = "climb"), this.stats.departed++, (this.stats.tons += e.tons));
        }
        break;
      case "climb": {
        e.speed = Math.min(70, e.speed + 2 * t);
        e.x += e.speed * t;
        e.y += e.speed * 0.22 * t;
        e.pitch = Math.min(0.2, e.pitch + t * 0.12);
        e.gear = Math.max(0, e.gear - t * 0.35);
        e.x > n.x1 + 80 && this.runwayBusy === e.id && (this.runwayBusy = null);
        e.y > 260 && ((e.phase = "away"), (e.t = 50 + this.r() * 40), (e.y = 300));
      }
    }
  }
  pushback(e) {
    e.phase = "pushback";
    let t = AP_LAYOUT.stands[e.stand];
    e.path = new RouteFollower([
      makeLeg([pt(t.x, t.z), pt(t.x, AP_LAYOUT.taxiZ + 6), pt(t.x + 40, AP_LAYOUT.taxiZ)], PUSHBACK_DRIVE),
    ]);
    this.stands[e.stand].label = tr(`${e.flight} 푸시백`, `${e.flight} pushback`, `${e.flight} ดันถอย`);
  }
  doorWorld(e) {
    let t = AP_LAYOUT.stands[e];
    return {
      x: t.x + AP_ULD_OFFSET.x,
      y: AP_ULD_OFFSET.y,
      z: t.z + AP_ULD_OFFSET.z,
    };
  }
  loaderPos(e) {
    let t = AP_LAYOUT.stands[e];
    return {
      x: t.x + 6.4,
      z: t.z + AP_ULD_OFFSET.z,
    };
  }
  trainPose(e, t) {
    let n = this.loops[e];
    let r = n.length;
    let i = n.at(((t % r) + r) % r);
    return {
      x: i.x,
      z: i.z,
      heading: Math.atan2(i.tx, i.tz),
    };
  }
  dollyPose(e, t) {
    return this.trainPose(e, this.stands[e].tugD - 4 - t * AP_ULD_PITCH);
  }
  beginTurnaround(e) {
    let t = this.stands[e];
    let n = this.aircraft[t.ac];
    if (!n) return;
    t.marshal = false;
    t.steps = [];
    let r = (e) => t.steps.push(e);
    let i = this.doorWorld(e);
    let a = this.loaderPos(e);
    let o = (e) => ({
      x: a.x,
      y: e + 0.95,
      z: a.z,
    });
    let s = (e, t, n, r) => ({
      dur: r,
      start: () => {
        e.vis = true;
      },
      tick: (r) => {
        let i = n();
        e.x = t.x + (i.x - t.x) * r;
        e.y = t.y + (i.y - t.y) * r;
        e.z = t.z + (i.z - t.z) * r;
      },
    });
    let c = (e, n) => {
      let r = 0;
      return {
        dur: n,
        start: () => {
          r = t.lift;
        },
        tick: (n) => {
          t.lift = r + (e - r) * n;
        },
      };
    };
    let l = (n, r) => {
      let i = 0;
      return {
        dur: 0,
        start: () => {
          let a = this.loops[e].length;
          i = Math.floor(t.tugD / a) * a + n;
          i < t.tugD - 0.01 && (i += a);
          t.tugMoving = i > t.tugD + 0.01;
          t.label = r;
        },
        until: () => t.tugD >= i - 0.01,
        end: () => {
          t.tugD = i;
          t.tugMoving = false;
        },
      };
    };
    r({
      dur: 3,
      start: () => {
        t.label = tr(
          `${n.flight} 도착 · 화물문 개방`,
          `${n.flight} arrived · cargo door opening`,
          `${n.flight} ถึงแล้ว · กำลังเปิดประตูคาร์โก`,
        );
      },
      tick: (e) => {
        n.door = e;
      },
    });
    r(c(AP_ULD_OFFSET.y - 0.95, 2.5));
    r(l(AP_STAND_PITCH, tr("돌리 열차 주기장으로", "Dolly train to stand", "ขบวนดอลลีไปหลุมจอด")));
    for (let a = 0; a < 2; a++) {
      for (let l = 0; l < 3; l++) {
        let u = this.newUld();
        this.ulds.push(u);
        r({
          dur: 0.01,
          start: () => {
            t.label = tr(
              `${n.flight} 하역 ${a * 3 + l + 1}/6`,
              `${n.flight} unloading ${a * 3 + l + 1}/6`,
              `${n.flight} กำลังขนลง ${a * 3 + l + 1}/6`,
            );
            n.onboard = Math.max(0, n.onboard - 1);
            u.x = i.x - 1.5;
            u.y = i.y;
            u.z = i.z;
            u.vis = true;
          },
        });
        r(
          s(
            u,
            {
              x: i.x - 1.5,
              y: i.y,
              z: i.z,
            },
            () => o(t.lift),
            1.4,
          ),
        );
        r({
          dur: 2.2,
          start: () => {},
          tick: (e) => {
            t.lift = AP_ULD_OFFSET.y - 0.95 + (0.9 - (AP_ULD_OFFSET.y - 0.95)) * e;
            let n = o(t.lift);
            u.y = n.y;
          },
        });
        r(
          s(
            u,
            o(0.9),
            () => {
              let t = this.dollyPose(e, l);
              return {
                x: t.x,
                y: 1.25,
                z: t.z,
              };
            },
            1.4,
          ),
        );
        r({
          dur: 0.01,
          start: () => {
            t.dolly[l] = u;
          },
        });
        r(c(AP_ULD_OFFSET.y - 0.95, 1.8));
      }
      r(l(AP_STAND_Z, tr("돌리 열차 터미널로", "Dolly train to terminal", "ขบวนดอลลีไปอาคารคลังสินค้า")));
      r({
        dur: 1.6,
        end: () => {
          if (
            (t.dolly.forEach((e) => {
              e && ((e.vis = false), this.stats.uldIn++);
            }),
            (t.dolly = [null, null, null]),
            a === 1)
          )
            for (let e = 0; e < 3; e++) t.dolly[e] = this.newUld();
          t.dolly.forEach((e) => {
            e && (this.ulds.push(e), (e.vis = true));
          });
          a === 1 &&
            t.dolly.forEach((t) => {
              t && this.onExportUld?.(t, e);
            });
        },
      });
      r(
        l(
          AP_STAND_PITCH,
          a === 1
            ? tr("수출 ULD 싣고 복귀", "Returning with export ULDs", "กลับพร้อม ULD ส่งออก")
            : tr("빈 돌리 복귀", "Empty dollies returning", "ดอลลีเปล่ากำลังกลับ"),
        ),
      );
    }
    for (let a = 0; a < 2; a++) {
      for (let s = 0; s < 3; s++) {
        let l: any = null;
        r(c(0.9, 1.8));
        r({
          dur: 0.01,
          start: () => {
            l = t.dolly[s];
            t.dolly[s] = null;
            t.label = tr(
              `${n.flight} 적재 ${a * 3 + s + 1}/6`,
              `${n.flight} loading ${a * 3 + s + 1}/6`,
              `${n.flight} กำลังขนขึ้น ${a * 3 + s + 1}/6`,
            );
          },
        });
        r({
          dur: 1.4,
          tick: (n) => {
            if (!l) return;
            let r = this.dollyPose(e, s);
            let i = o(t.lift);
            l.x = r.x + (i.x - r.x) * n;
            l.y = 1.25 + (i.y - 1.25) * n;
            l.z = r.z + (i.z - r.z) * n;
          },
        });
        r({
          dur: 2.2,
          tick: (e) => {
            t.lift = 0.9 + (AP_ULD_OFFSET.y - 0.95 - 0.9) * e;
            l && (l.y = o(t.lift).y);
          },
        });
        r({
          dur: 1.4,
          tick: (e) => {
            if (l) {
              let n = o(t.lift);
              l.x = n.x + (i.x - 1.5 - n.x) * e;
              l.z = n.z + (i.z - n.z) * e;
            }
          },
          end: () => {
            l && ((l.vis = false), this.stats.uldOut++, n.onboard++);
          },
        });
      }
      a === 0 &&
        (r(
          l(
            AP_STAND_Z,
            tr("돌리 열차 수출 ULD 받으러", "Dolly train fetching export ULDs", "ขบวนดอลลีไปรับ ULD ส่งออก"),
          ),
        ),
        r({
          dur: 1.6,
          end: () => {
            for (let n = 0; n < 3; n++) {
              let r = this.newUld();
              this.ulds.push(r);
              r.vis = true;
              t.dolly[n] = r;
              this.onExportUld?.(r, e);
            }
          },
        }),
        r(l(AP_STAND_PITCH, tr("수출 ULD 싣고 복귀", "Returning with export ULDs", "กลับพร้อม ULD ส่งออก"))));
    }
    r(c(0.9, 2));
    r({
      dur: 3,
      start: () => {
        t.label = tr(
          `${n.flight} 화물문 폐쇄 · 출발 준비`,
          `${n.flight} cargo door closing · preparing departure`,
          `${n.flight} กำลังปิดประตูคาร์โก · เตรียมออกเดินทาง`,
        );
      },
      tick: (e) => {
        n.door = 1 - e;
      },
    });
    r(l(AP_STAND_Z, tr("돌리 열차 대기 위치로", "Dolly train to holding spot", "ขบวนดอลลีไปจุดรอ")));
    r({
      dur: 0.01,
      start: () => {
        this.pushback(n);
        this.ulds = this.ulds.filter((e) => e.vis);
      },
    });
  }
  stepStand(e, t) {
    if (
      (e.tugMoving && (e.tugD += t * 7),
      e.dolly.forEach((t, n) => {
        if (!t) return;
        let r = this.dollyPose(e.k, n);
        t.x = r.x;
        t.y = 1.25;
        t.z = r.z;
        t.heading = r.heading;
      }),
      !e.cur)
    ) {
      if (((e.cur = e.steps.shift() ?? null), !e.cur)) return;
      e.t = 0;
      e.cur.start?.();
    }
    let n = e.cur;
    if (((e.t += t), n.until)) {
      if (!n.until()) return;
    } else if ((n.tick?.(Math.min(1, e.t / Math.max(0.001, n.dur))), e.t < n.dur)) return;
    n.end?.();
    e.cur = null;
  }
  receiveExports(e) {
    let t: any = [];
    for (let n = 0; n < e; n++) {
      let e = MANIFEST_CASES[Math.floor(this.r() * MANIFEST_CASES.length)];
      let n = {
        id: this.shipSeq++,
        awb: `180-${String(41e6 + Math.floor(this.r() * 8999999))}`,
        ...e,
        flags: null,
        status: "pending",
        sent: false,
      };
      this.shipments.push(n);
      this.shipments.length > 40 && this.shipments.shift();
      t.push(n);
      this.screen(n);
    }
    return t;
  }
  screen(e) {
    !e.sent && this.onScreen && ((e.sent = true), this.onScreen(e));
  }
  resolve(e, t) {
    e.flags = t;
    e.status = t ? "ready" : "error";
    this.stats.screened++;
    let n: any;
    let r: any;
    t
      ? t.dangerous > 0.5
        ? (this.stats.held++,
          (n = tr(
            "미신고 위험물 의심 → 항공 탑재 보류 · 해상 운송 전환",
            "Suspected undeclared dangerous goods → air loading held · switched to sea freight",
            "สงสัยสินค้าอันตรายไม่สำแดง → ระงับการขนขึ้นเครื่อง · เปลี่ยนเป็นขนส่งทางเรือ",
          )),
          (r = "red"))
        : t.mismatch > 0.6
          ? (this.stats.xray++,
            (n = tr(
              "신고 품목 불일치 → 세관 X-ray 정밀 검사",
              "Declared item mismatch → detailed customs X-ray inspection",
              "รายการสำแดงไม่ตรง → ตรวจเอกซเรย์ศุลกากรอย่างละเอียด",
            )),
            (r = "amber"))
          : t.reefer > 0.5
            ? (this.stats.cold++,
              (n = tr(
                "온도 관리 화물 → 냉장 ULD(RKN)에 적재",
                "Temperature-controlled cargo → loaded into reefer ULD (RKN)",
                "สินค้าควบคุมอุณหภูมิ → ขนเข้า ULD ห้องเย็น (RKN)",
              )),
              (r = "blue"))
            : ((n = tr("일반 ULD에 적재", "Loaded into general ULD", "ขนเข้า ULD ทั่วไป")), (r = "gray"))
      : ((n = JEV.on
          ? tr(
              "판독 실패 → 보안검색대 수작업 확인",
              "Reading failed → manual check at security screening",
              "อ่านไม่สำเร็จ → ตรวจด้วยมือที่จุดตรวจความปลอดภัย",
            )
          : tr(
              "Jev 꺼짐 · 기본 규칙 → 보안검색대 수작업 확인",
              "Jev off · default rule → manual check at security screening",
              "Jev ปิด · กฎเริ่มต้น → ตรวจด้วยมือที่จุดตรวจความปลอดภัย",
            )),
        (r = "gray"));
    this.log.unshift({
      time: this.clock(),
      awb: e.awb,
      declared: e.declared,
      description: e.description,
      dest: e.dest,
      decision: n,
      tone: r,
      flags: t,
    });
    this.log.length > 12 && this.log.pop();
  }
};
