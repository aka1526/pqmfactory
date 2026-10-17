import { tr } from "@/lib/i18n";
import { INTERCHANGES } from "@/lib/network/highway";
import { seededRandom } from "@/lib/random";
import { AP_LAYOUT } from "@/lib/sites/airport-layout";
import { HIGHWAY } from "@/lib/sites/gonjiam-layout";
import { TW_LAYOUT } from "@/lib/sites/town-layout";
export const MOVER_COLORS = [
  "#2F55E6",
  "#E45B4B",
  "#F2B92B",
  "#3E9A5A",
  "#7A4CC2",
  "#F4F6FA",
  "#2D3445",
  "#E88A3A",
  "#5FAFAA",
  "#C9472B",
];
export const MOTO_COLORS = ["#2D3445", "#3B4458", "#5B6478", "#1F2633", "#7B828D"];
export const HAIR_COLORS = ["#1A1A1A", "#2B211B", "#3A2A20", "#5A4632", "#D9D9D9"];
export const TW_ROAD_W_X = TW_LAYOUT.road.x - 4.6;
export const TW_ROAD_E_X = TW_LAYOUT.road.x + 4.6;
export const TW_APT_ROAD_N_Z = TW_LAYOUT.apt.roadZ - 4.2;
export const TW_APT_ROAD_S_Z = TW_LAYOUT.apt.roadZ + 4.2;
export const TW_STORE_PT = [TW_LAYOUT.store.x - 5.4, TW_LAYOUT.store.z];
export const TownLifeSim = class {
  movers: any = [];
  stats = {
    robot: 0,
    drone: 0,
    moto: 0,
    post: 0,
    pickup: 0,
  };
  r = seededRandom(2026);
  constructor() {
    let e = this.r;
    let t = (t: any = {}) => ({
      top: MOVER_COLORS[Math.floor(e() * MOVER_COLORS.length)],
      bottom: MOTO_COLORS[Math.floor(e() * MOTO_COLORS.length)],
      hair: HAIR_COLORS[Math.floor(e() * HAIR_COLORS.length)],
      ...t,
    });
    let n = (n) => {
      let r = {
        stops: {},
        loop: true,
        i: 0,
        t: 0,
        pause: 0,
        x: n.pts[0][0],
        y: 0,
        z: n.pts[0][1],
        heading: 0,
        moving: true,
        walkPhase: e() * 6,
        look: t(),
        carry: "none",
        carryAt: {},
        winch: 0,
        label: "",
        cap: 1 / 0,
        ghostT: 0,
        ...n,
      };
      r.i = Math.floor(e() * (r.pts.length - 1));
      r.t = e();
      this.movers.push(r);
      return r;
    };
    let r = [-440, TW_LAYOUT.northZ + 6.3];
    let i = [-440, TW_LAYOUT.southZ - 6.3];
    let a = [TW_LAYOUT.locker.x, TW_LAYOUT.locker.z - 1.6];
    n({
      id: "p-locker",
      kind: "person",
      role: tr("주민 · 택배함에서 찾기", "Resident · locker pickup", "ผู้พักอาศัย · รับที่ตู้พัสดุ"),
      speed: 1.3,
      pts: [
        r,
        [-440, TW_APT_ROAD_N_Z],
        [-416, TW_APT_ROAD_N_Z],
        a,
        [-416, TW_APT_ROAD_N_Z],
        [-440, TW_APT_ROAD_N_Z],
      ],
      stops: {
        3: 5,
        0: 8,
      },
      carryAt: {
        3: "box",
        0: "none",
      },
      label: tr("무인택배함 수령", "Parcel locker pickup", "รับที่ตู้รับพัสดุ"),
    });
    n({
      id: "p-store",
      kind: "person",
      role: tr("주민 · 편의점 택배 찾기", "Resident · store pickup", "ผู้พักอาศัย · รับที่ร้าน"),
      speed: 1.25,
      pts: [
        i,
        [-440, TW_APT_ROAD_S_Z],
        [-404, TW_APT_ROAD_S_Z],
        [TW_ROAD_W_X, TW_APT_ROAD_S_Z],
        [TW_ROAD_W_X, 80],
        [TW_ROAD_E_X, 80],
        TW_STORE_PT,
        [TW_ROAD_E_X, 72],
        [TW_ROAD_W_X, 72],
        [TW_ROAD_W_X, TW_APT_ROAD_S_Z],
        [-404, TW_APT_ROAD_S_Z],
        [-440, TW_APT_ROAD_S_Z],
      ],
      stops: {
        6: 7,
        0: 9,
      },
      carryAt: {
        6: "bag",
        0: "none",
      },
      label: tr("편의점 픽업", "Store pickup", "รับที่ร้าน"),
    });
    n({
      id: "p-jog",
      kind: "person",
      role: tr("주민 · 산책", "Resident · walk", "ผู้พักอาศัย · เดินเล่น"),
      speed: 1.6,
      pts: [
        [TW_ROAD_E_X, 62],
        [TW_ROAD_E_X, 255],
        [TW_ROAD_W_X, 255],
        [TW_ROAD_W_X, 62],
      ],
    });
    n({
      id: "p-walk2",
      kind: "person",
      role: tr("주민 · 산책", "Resident · walk", "ผู้พักอาศัย · เดินเล่น"),
      speed: 1.1,
      pts: [
        [TW_ROAD_W_X, 240],
        [TW_ROAD_W_X, 66],
        [TW_ROAD_E_X, 66],
        [TW_ROAD_E_X, 240],
      ],
    });
    n({
      id: "p-walk3",
      kind: "person",
      role: tr("주민 · 장보기", "Resident · shopping", "ผู้พักอาศัย · ซื้อของ"),
      speed: 1.15,
      pts: [
        [-470, TW_APT_ROAD_N_Z],
        [-540, TW_APT_ROAD_N_Z],
        [-540, TW_APT_ROAD_S_Z],
        [-404, TW_APT_ROAD_S_Z],
        [-404, TW_APT_ROAD_N_Z],
      ],
      carryAt: {
        2: "bag",
      },
    });
    n({
      id: "p-walk4",
      kind: "person",
      role: tr("주민 · 산책", "Resident · walk", "ผู้พักอาศัย · เดินเล่น"),
      speed: 1,
      pts: [
        [-548, 84],
        [-410, 84],
        [-410, 120],
        [-548, 120],
      ],
    });
    n({
      id: "p-walk5",
      kind: "person",
      role: tr("주민 · 귀가", "Resident · heading home", "ผู้พักอาศัย · กลับบ้าน"),
      speed: 1.2,
      pts: [
        [-548, 222],
        [-410, 222],
        [-410, 196],
        [-548, 196],
      ],
    });
    n({
      id: "p-parent",
      kind: "person",
      role: tr("보호자", "Parent", "ผู้ปกครอง"),
      speed: 0.7,
      pts: [
        [-476, 183],
        [-464, 183],
        [-464, 191],
        [-476, 191],
      ],
      stops: {
        1: 6,
        3: 6,
      },
    });
    for (let e = 0; e < 3; e++)
      n({
        id: `p-kid${e}`,
        kind: "person",
        role: tr("어린이", "Child", "เด็ก"),
        speed: 2.1,
        pts: [
          [-478 + e, 181],
          [-462, 184 + e],
          [-466, 193],
          [-478, 190 - e],
        ],
        stops: {
          2: 1 + e,
        },
        look: t({
          kid: true,
        }),
      });
    let o = 67.6;
    n({
      id: "p-stroller1",
      kind: "person",
      role: tr("주민 · 유모차 산책", "Resident · stroller walk", "ผู้พักอาศัย · เข็นรถเข็นเด็ก"),
      speed: 0.75,
      pts: [
        [-480, 181.5],
        [-462, 181.5],
        [-462, 192.5],
        [-480, 192.5],
      ],
      stops: {
        1: 8,
      },
      look: t({
        acc: "stroller",
      }),
    });
    n({
      id: "p-stroller2",
      kind: "person",
      role: tr("주민 · 유모차 산책", "Resident · stroller walk", "ผู้พักอาศัย · เข็นรถเข็นเด็ก"),
      speed: 0.8,
      pts: [
        [-548, o],
        [-426, o],
      ],
      stops: {
        0: 6,
        1: 10,
      },
      loop: true,
      look: t({
        acc: "stroller",
      }),
    });
    n({
      id: "p-dog1",
      kind: "person",
      role: tr("주민 · 강아지 산책", "Resident · dog walk", "ผู้พักอาศัย · พาสุนัขเดิน"),
      speed: 0.95,
      pts: [
        [TW_ROAD_W_X, 92],
        [TW_ROAD_W_X, 140],
        [TW_ROAD_W_X, 92],
      ],
      stops: {
        1: 4,
      },
      look: t({
        acc: "dog",
      }),
    });
    n({
      id: "p-dog2",
      kind: "person",
      role: tr("주민 · 강아지 산책", "Resident · dog walk", "ผู้พักอาศัย · พาสุนัขเดิน"),
      speed: 1,
      pts: [
        [-550, 86.5],
        [-410, 86.5],
      ],
      stops: {
        0: 5,
        1: 5,
      },
      look: t({
        acc: "dog",
      }),
    });
    n({
      id: "p-cart",
      kind: "person",
      role: tr("주민 · 장보고 귀가", "Resident · home from shopping", "ผู้พักอาศัย · กลับจากซื้อของ"),
      speed: 0.7,
      pts: [
        [-488, o],
        [-404, o],
        [-404, 139],
        [-440, 139],
        [-404, 139],
        [-404, o],
      ],
      stops: {
        0: 12,
        3: 10,
      },
      look: t({
        acc: "cart",
        hair: "#D9D9D9",
      }),
      label: tr("누리마트 → 101동", "Nuri Mart → Bldg 101", "นูรีมาร์ต → อาคาร 101"),
    });
    for (let e = 0; e < 3; e++)
      n({
        id: `p-student${e}`,
        kind: "person",
        role: tr("학생 · 학원", "Student · after-school class", "นักเรียน · เรียนพิเศษหลังเลิกเรียน"),
        speed: 1.3 + e * 0.1,
        pts: [
          [-421 - e, HIGHWAY.z1 + 3.6],
          [-424 - e, 67.19999999999999],
          [-436 - e * 1.2, 67.19999999999999],
          [-424 - e, 67.19999999999999],
        ],
        stops: {
          2: 14 + e * 4,
          0: 10,
        },
        look: t({
          kid: true,
        }),
        carryAt: {
          0: "bag",
        },
      });
    n({
      id: "p-recycle",
      kind: "person",
      role: tr("주민 · 분리수거", "Resident · recycling", "ผู้พักอาศัย · ทิ้งรีไซเคิล"),
      speed: 1,
      pts: [
        [-440, 139],
        [-460, 139],
        [-460, 119.4],
        [-460, 139],
      ],
      stops: {
        2: 6,
        0: 14,
      },
      carryAt: {
        0: "box",
        2: "none",
      },
      label: tr("택배 상자 분리수거", "Recycling parcel boxes", "รีไซเคิลกล่องพัสดุ"),
    });
    n({
      id: "p-send",
      kind: "person",
      role: tr("주민 · 편의점 택배 맡기기", "Resident · drop-off at store", "ผู้พักอาศัย · ฝากส่งที่ร้าน"),
      speed: 1.1,
      pts: [
        [-472, o],
        [-404, o],
        [TW_ROAD_W_X, o],
        [TW_ROAD_W_X, 82],
        [TW_ROAD_E_X, 82],
        TW_STORE_PT,
        [TW_ROAD_E_X, 82],
        [TW_ROAD_W_X, 82],
        [TW_ROAD_W_X, o],
        [-404, o],
      ],
      stops: {
        5: 6,
        0: 16,
      },
      carryAt: {
        0: "box",
        5: "none",
      },
      label: tr("편의점 택배 접수", "Parcel drop-off at store", "ฝากส่งพัสดุที่ร้าน"),
    });
    n({
      id: "p-bus",
      kind: "person",
      role: tr("버스 기다리는 주민", "Resident at bus stop", "ผู้พักอาศัยที่ป้ายรถเมล์"),
      speed: 1,
      pts: [
        [-421, HIGHWAY.z1 + 3.2],
        [-417, HIGHWAY.z1 + 3.2],
      ],
      stops: {
        0: 20,
        1: 14,
      },
    });
    n({
      id: "p-bus2",
      kind: "person",
      role: tr("버스 기다리는 주민", "Resident at bus stop", "ผู้พักอาศัยที่ป้ายรถเมล์"),
      speed: 1,
      pts: [
        [-424, HIGHWAY.z1 + 3.4],
        [-424, HIGHWAY.z1 + 4.4],
      ],
      stops: {
        0: 30,
        1: 20,
      },
      carryAt: {
        0: "bag",
      },
    });
    n({
      id: "p-guard",
      kind: "person",
      role: tr("경비원", "Security guard", "ยาม"),
      speed: 0.9,
      pts: [
        [TW_LAYOUT.guard.x - 1, TW_LAYOUT.guard.z + 2.4],
        [TW_LAYOUT.locker.x + 2, TW_LAYOUT.locker.z - 2],
        [TW_LAYOUT.guard.x - 1, TW_LAYOUT.guard.z + 2.4],
      ],
      stops: {
        0: 25,
        1: 6,
      },
      look: t({
        top: "#3B4A6B",
        bottom: "#2D3445",
        helmet: "#2D3445",
      }),
    });
    n({
      id: "p-clerk",
      kind: "person",
      role: tr("편의점 직원", "Store clerk", "พนักงานร้าน"),
      speed: 0.8,
      pts: [
        [TW_STORE_PT[0] + 0.4, TW_STORE_PT[1] - 1.5],
        [TW_STORE_PT[0] + 0.4, TW_STORE_PT[1] + 1.5],
      ],
      stops: {
        0: 18,
        1: 12,
      },
      look: t({
        top: "#1FA35B",
      }),
    });
    n({
      id: "p-robot",
      kind: "person",
      role: tr(
        "주민 · 로봇 배송 수령",
        "Resident · robot delivery pickup",
        "ผู้พักอาศัย · รับของจากหุ่นยนต์",
      ),
      speed: 1.1,
      pts: [
        [-480, TW_LAYOUT.northZ + 6.3],
        [-480, TW_LAYOUT.northZ + 8.6],
      ],
      stops: {
        0: 30,
        1: 14,
      },
      carryAt: {
        1: "bag",
        0: "none",
      },
    });
    n({
      id: "p-drone",
      kind: "person",
      role: tr("주민 · 드론 배송 수령", "Resident · drone delivery pickup", "ผู้พักอาศัย · รับของจากโดรน"),
      speed: 1.2,
      pts: [
        [-520, TW_LAYOUT.southZ - 6.3],
        [-520, TW_APT_ROAD_S_Z + 5.5],
        [-500, TW_APT_ROAD_S_Z + 5.5],
        [-500, 183.5],
        [-500, TW_APT_ROAD_S_Z + 5.5],
        [-520, TW_APT_ROAD_S_Z + 5.5],
      ],
      stops: {
        3: 6,
        0: 20,
      },
      carryAt: {
        3: "box",
        0: "none",
      },
    });
    n({
      id: "w-gj1",
      kind: "person",
      role: tr("허브 작업자", "Hub worker", "พนักงานฮับ"),
      speed: 1.3,
      pts: [
        [34, 1.5],
        [24, 1.5],
        [24, -14],
        [34, -14],
      ],
      stops: {
        2: 6,
      },
      look: t({
        vest: true,
        helmet: "#FFFFFF",
      }),
    });
    n({
      id: "w-gj2",
      kind: "person",
      role: tr("야드 작업자", "Yard worker", "พนักงานลาน"),
      speed: 1.2,
      pts: [
        [-14, 26],
        [8, 26],
      ],
      stops: {
        0: 5,
        1: 5,
      },
      look: t({
        vest: true,
        helmet: "#F2B92B",
      }),
    });
    n({
      id: "w-gate",
      kind: "person",
      role: tr("정문 보안요원", "Gate security officer", "เจ้าหน้าที่รักษาความปลอดภัยประตู"),
      speed: 0.8,
      pts: [
        [INTERCHANGES.GJ.x + 4.2, 33],
        [INTERCHANGES.GJ.x + 4.2, 37],
      ],
      stops: {
        0: 15,
        1: 15,
      },
      look: t({
        top: "#2D3445",
        helmet: "#2D3445",
        vest: true,
      }),
    });
    n({
      id: "w-in1",
      kind: "person",
      role: tr("분류 작업자", "Sorting worker", "พนักงานคัดแยก"),
      speed: 1.1,
      pts: [
        [-505, -24.6],
        [-470, -24.6],
      ],
      stops: {
        0: 4,
        1: 4,
      },
      look: t({
        vest: true,
        helmet: "#FFFFFF",
      }),
    });
    n({
      id: "w-in2",
      kind: "person",
      role: tr("분류 작업자", "Sorting worker", "พนักงานคัดแยก"),
      speed: 1.1,
      pts: [
        [-470, -27.4],
        [-505, -27.4],
      ],
      stops: {
        0: 6,
        1: 6,
      },
      look: t({
        vest: true,
        helmet: "#FFFFFF",
      }),
    });
    n({
      id: "w-bs1",
      kind: "person",
      role: tr("래싱 작업자", "Lashing worker", "พนักงานผูกรัดสินค้า"),
      speed: 1,
      pts: [
        [200, 297],
        [310, 297],
      ],
      stops: {
        0: 8,
        1: 8,
      },
      look: t({
        vest: true,
        helmet: "#FF8A1F",
      }),
    });
    n({
      id: "w-bs2",
      kind: "person",
      role: tr("래싱 작업자", "Lashing worker", "พนักงานผูกรัดสินค้า"),
      speed: 1,
      pts: [
        [300, 299],
        [210, 299],
      ],
      stops: {
        0: 6,
        1: 6,
      },
      look: t({
        vest: true,
        helmet: "#FF8A1F",
      }),
    });
    n({
      id: "w-bs3",
      kind: "person",
      role: tr("게이트 검수원", "Gate inspector", "ผู้ตรวจที่ประตู"),
      speed: 0.8,
      pts: [
        [176, 70],
        [176, 75],
      ],
      stops: {
        0: 12,
        1: 12,
      },
      look: t({
        vest: true,
        helmet: "#FFFFFF",
      }),
    });
    for (let [e, r] of AP_LAYOUT.stands.entries())
      n({
        id: `w-ap${e}`,
        kind: "person",
        role: tr("램프 조업원", "Ramp crew", "ทีมลานจอด"),
        speed: 1.3,
        pts: [
          [r.x + 12, r.z + 30],
          [r.x + 12, r.z - 22],
          [r.x - 12, r.z - 22],
          [r.x - 12, r.z + 30],
        ],
        stops: {
          1: 5,
          3: 5,
        },
        look: t({
          vest: true,
          helmet: "#FFFFFF",
          top: "#F2B92B",
        }),
      });
    n({
      id: "w-pilot",
      kind: "person",
      role: tr("운항 승무원", "Flight crew", "ลูกเรือ"),
      speed: 1.2,
      pts: [
        [-900, AP_LAYOUT.terminal.z0 - 3],
        [-955, AP_LAYOUT.terminal.z0 - 3],
        [-958, -110],
        [-955, AP_LAYOUT.terminal.z0 - 3],
      ],
      stops: {
        2: 10,
        0: 20,
      },
      look: t({
        top: "#1A2340",
        bottom: "#1A2340",
        helmet: "#1A2340",
      }),
    });
    n({
      id: "p-cross",
      kind: "person",
      role: tr("보행자", "Pedestrian", "คนเดินเท้า"),
      speed: 1.3,
      pts: [
        [INTERCHANGES.GJ.x + 15, HIGHWAY.z0 - 1.5],
        [INTERCHANGES.GJ.x + 15, HIGHWAY.z1 + 1.5],
      ],
      stops: {
        0: 18,
        1: 18,
      },
    });
    n({
      id: "m-food",
      kind: "moto",
      role: tr("음식 배달 오토바이", "Food delivery rider", "ไรเดอร์ส่งอาหาร"),
      speed: 8,
      pts: [
        [TW_LAYOUT.road.sb, 65],
        [TW_LAYOUT.road.sb, TW_LAYOUT.apt.wb],
        [-478, TW_LAYOUT.apt.wb],
        [-478, TW_LAYOUT.apt.eb],
        [TW_LAYOUT.road.nb, TW_LAYOUT.apt.eb],
        [TW_LAYOUT.road.nb, 65],
      ],
      stops: {
        3: 9,
        0: 7,
      },
      look: t({
        top: "#FF6B3D",
        helmet: "#FF6B3D",
      }),
      label: tr("누리치킨 → 102동", "Nuri Chicken → Bldg 102", "นูรีชิกเกน → อาคาร 102"),
    });
    n({
      id: "m-post",
      kind: "moto",
      role: tr("우체국 집배원", "Postal carrier", "บุรุษไปรษณีย์"),
      speed: 6,
      pts: [
        [TW_LAYOUT.road.nb, 250],
        [TW_LAYOUT.road.nb, 215],
        [TW_LAYOUT.road.nb, 180],
        [TW_LAYOUT.road.nb, 145],
        [TW_LAYOUT.road.nb, 110],
        [TW_LAYOUT.road.nb, 100],
        [TW_LAYOUT.road.sb, 100],
        [TW_LAYOUT.road.sb, 250],
      ],
      stops: {
        1: 6,
        2: 6,
        3: 6,
        4: 6,
      },
      look: t({
        top: "#E2463C",
        helmet: "#E2463C",
      }),
      label: tr("우체국 등기 배달", "Registered mail delivery", "นำจ่ายไปรษณีย์ลงทะเบียน"),
    });
    n({
      id: "m-quick",
      kind: "moto",
      role: tr("퀵서비스", "Quick courier", "แมสเซนเจอร์ด่วน"),
      speed: 15,
      pts: [
        [-380, HIGHWAY.ebOut],
        [360, HIGHWAY.ebOut],
        [360, HIGHWAY.wbOut],
        [-380, HIGHWAY.wbOut],
      ],
      look: t({
        top: "#2D3445",
        helmet: "#F2B92B",
      }),
      label: tr("퀵 서류 배송", "Courier documents", "เอกสารด่วน"),
    });
    n({
      id: "r-bot",
      kind: "robot",
      role: tr("실외 배송 로봇", "Outdoor delivery robot", "หุ่นยนต์ส่งของกลางแจ้ง"),
      speed: 1.5,
      pts: [
        [TW_STORE_PT[0] - 1, TW_STORE_PT[1] + 3],
        [TW_ROAD_E_X, TW_STORE_PT[1] + 3],
        [TW_ROAD_E_X, 84],
        [TW_ROAD_W_X, 84],
        [TW_ROAD_W_X, TW_APT_ROAD_N_Z],
        [-480, TW_APT_ROAD_N_Z],
        [-480, TW_LAYOUT.northZ + 9.5],
        [-480, TW_APT_ROAD_N_Z],
        [TW_ROAD_W_X, TW_APT_ROAD_N_Z],
        [TW_ROAD_W_X, 82],
        [TW_ROAD_E_X, 82],
        [TW_ROAD_E_X, TW_STORE_PT[1] + 3],
      ],
      stops: {
        6: 14,
        0: 12,
      },
      label: tr("편의점 → 102동", "Store → Bldg 102", "ร้าน → อาคาร 102"),
    });
    let s = [-548, 205];
    let c = [-500, 186];
    n({
      id: "d-1",
      kind: "drone",
      role: tr("드론 배송", "Drone delivery", "ส่งด้วยโดรน"),
      speed: 9,
      loop: true,
      pts: [s, s, c, c, c, s],
      alt: [3.2, 38, 38, 9, 38, 38],
      stops: {
        0: 10,
        3: 7,
      },
      label: tr(
        "드론 거점 → 104·109동 사이 드롭존",
        "Drone hub → drop zone between Bldg 104 & 109",
        "ฮับโดรน → จุดวางระหว่างอาคาร 104 และ 109",
      ),
    });
    n({
      id: "d-2",
      kind: "drone",
      role: tr("드론 배송", "Drone delivery", "ส่งด้วยโดรน"),
      speed: 9,
      loop: true,
      pts: [s, s, [-430, 112], [-430, 112], [-430, 112], s],
      alt: [3.2, 44, 44, 9, 44, 44],
      stops: {
        0: 16,
        3: 7,
      },
      label: tr("드론 거점 → 110동 앞", "Drone hub → front of Bldg 110", "ฮับโดรน → หน้าอาคาร 110"),
    });
    for (let e of this.movers) this.place(e);
  }
  addScripted(e, t, n, r, i) {
    let a = this.r;
    let o = {
      id: e,
      kind: "person",
      role: t,
      pts: [
        [n, r],
        [n, r],
      ],
      stops: {},
      speed: 1.3,
      loop: true,
      i: 0,
      t: 0,
      pause: 0,
      x: n,
      y: 0,
      z: r,
      heading: Math.PI,
      moving: false,
      walkPhase: a() * 6,
      look: {
        top: "#2F55E6",
        bottom: MOTO_COLORS[0],
        hair: HAIR_COLORS[0],
        ...i,
      },
      carry: "none",
      carryAt: {},
      winch: 0,
      label: "",
      cap: 1 / 0,
      ghostT: 0,
      scripted: true,
    };
    this.movers.push(o);
    return o;
  }
  place(e) {
    let t = e.pts[e.i];
    let n = e.pts[(e.i + 1) % e.pts.length];
    e.x = t[0] + (n[0] - t[0]) * e.t;
    e.z = t[1] + (n[1] - t[1]) * e.t;
    e.alt && (e.y = e.alt[e.i] + (e.alt[(e.i + 1) % e.alt.length] - e.alt[e.i]) * e.t);
    let r = n[0] - t[0];
    let i = n[1] - t[1];
    Math.abs(r) + Math.abs(i) > 0.01 && (e.heading = Math.atan2(r, i));
  }
  ahead(e, t) {
    let n = e.i;
    let r = e.t;
    let i = t;
    for (let t = 0; t < e.pts.length; t++) {
      let t = e.pts[n];
      let a = e.pts[(n + 1) % e.pts.length];
      let o = Math.hypot(a[0] - t[0], a[1] - t[1]);
      let s = o * (1 - r);
      if (i <= s && o > 0.01) {
        let e = r + i / o;
        return {
          x: t[0] + (a[0] - t[0]) * e,
          z: t[1] + (a[1] - t[1]) * e,
          tx: (a[0] - t[0]) / o,
          tz: (a[1] - t[1]) / o,
        };
      }
      if (((i -= s), e.stops[(n + 1) % e.pts.length])) return null;
      n = (n + 1) % e.pts.length;
      r = 0;
    }
    return null;
  }
  step(e) {
    for (let t of this.movers) {
      if (t.scripted) continue;
      if (t.pause > 0) {
        t.pause -= e;
        t.moving = false;
        t.kind === "drone" &&
          (t.winch = t.i === 3 ? Math.min(1, Math.sin(Math.PI * Math.min(1, 1 - t.pause / 7)) * 1.2) : 0);
        continue;
      }
      t.winch = 0;
      let n = t.pts[t.i];
      let r = t.pts[(t.i + 1) % t.pts.length];
      let i = t.alt ? t.alt[t.i] : 0;
      let a = t.alt ? t.alt[(t.i + 1) % t.alt.length] : 0;
      let o = Math.max(0.01, Math.hypot(r[0] - n[0], r[1] - n[1], a - i));
      let s = Math.min(t.speed, t.cap);
      if (((t.t += (s * e) / o), (t.moving = s > 0.05), t.moving)) {
        if (((t.walkPhase += e * s * 3.2), t.t >= 1)) {
          t.t = 0;
          t.i = (t.i + 1) % t.pts.length;
          let e = t.stops[t.i];
          e && (t.pause = e);
          let n = t.carryAt[t.i];
          n !== undefined &&
            (n !== "none" &&
              t.carry === "none" &&
              (t.id === "p-locker" || t.id === "p-store" || t.id === "p-drone" || t.id === "p-robot") &&
              this.stats.pickup++,
            (t.carry = n));
          t.kind === "robot" && t.i === 6 && this.stats.robot++;
          t.kind === "drone" && t.i === 3 && this.stats.drone++;
          t.id === "m-food" && t.i === 3 && this.stats.moto++;
          t.id === "m-post" && t.stops[t.i] && this.stats.post++;
        }
        this.place(t);
      }
    }
  }
};
