import { RouteFollower, angleDelta, makeLeg, pt } from "@/lib/geometry/path";
import { tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { seededRandom } from "@/lib/random";
export const PORT_LAYOUT = {
  cranes: [215, 255, 295],
  handZ: 293,
  bays: Array.from(
    {
      length: 10,
    },
    (e, t) => 186 + t * 12.6,
  ),
  rowsZ: Array.from(
    {
      length: 9,
    },
    (e, t) => 307.6 + t * 2.6,
  ),
  deckY: 4,
  shipTiers: 3,
  blocks: [205, 240, 275, 310],
  blockBays: Array.from(
    {
      length: 10,
    },
    (e, t) => 124.6 + t * 13.2,
  ),
  blockRows: [-5.2, -2.6, 0, 2.6, 5.2],
  blockTiers: 4,
  seaZ: 262,
  landZ: 101.5,
  laneIn: 272,
  laneOut: 279,
  truckLane: 98,
  exitLane: 84,
  xrayX: 300,
  loopX: 352,
  blockKind: ["reefer", "general", "general", "dg"],
};
export const PORT_BLOCK_SLOTS = PORT_LAYOUT.blockRows.length * PORT_LAYOUT.blockTiers;
export const SHIP_SLOTS = PORT_LAYOUT.rowsZ.length * PORT_LAYOUT.shipTiers;
export const CONTAINER_COLORS = ["#5FAFAA", "#E59B6B", "#6585E8", "#A3ACBE", "#D47A74", "#76B08A", "#E2BF6E"];
export const CONTAINER_WHITE = "#EEF2F8";
export const CONTAINER_ACCENT = "#E8763F";
export const PORT_MANIFESTS = [
  {
    declared: tr("자동차 부품", "Auto parts", "ชิ้นส่วนรถยนต์"),
    description: "AUTO PARTS - BRAKE PADS AND ROTORS",
    shipper: "Hanwoo Motors (VN)",
  },
  {
    declared: tr("자동차 부품", "Auto parts", "ชิ้นส่วนรถยนต์"),
    description: "LITHIUM ION BATTERIES UN3480 PACKED WITH EQUIPMENT",
    shipper: "Delta Auto (CN)",
  },
  {
    declared: tr("냉동 새우", "Frozen shrimp", "กุ้งแช่แข็ง"),
    description: "FROZEN SHRIMP -18C, 24 PALLETS",
    shipper: "Mekong Seafood (VN)",
  },
  {
    declared: tr("의류", "Clothing", "เสื้อผ้า"),
    description: "USED CLOTHING IN BALES",
    shipper: "Eastern Textile (MY)",
  },
  {
    declared: tr("완구", "Toys", "ของเล่น"),
    description: "PERFUME 100ML, FLAMMABLE LIQUID UN1266",
    shipper: "Lucky Trade (HK)",
  },
  {
    declared: tr("화장품", "Cosmetics", "เครื่องสำอาง"),
    description: "COSMETICS: LIPSTICK, FACE CREAM",
    shipper: "Bella Lab (FR)",
  },
  {
    declared: tr("신선 과일", "Fresh fruit", "ผลไม้สด"),
    description: "FRESH BANANAS 13C",
    shipper: "Davao Fruits (PH)",
  },
  {
    declared: tr("가구", "Furniture", "เฟอร์นิเจอร์"),
    description: "WOODEN FURNITURE - DINING CHAIRS",
    shipper: "Oak & Co (ID)",
  },
  {
    declared: tr("기계 부품", "Machine parts", "ชิ้นส่วนเครื่องจักร"),
    description: "COMPRESSED NITROGEN GAS CYLINDERS UN1066",
    shipper: "Sino Gas (CN)",
  },
  {
    declared: tr("식료품", "Foodstuffs", "อาหาร"),
    description: "FROZEN PORK BELLY -20C",
    shipper: "Iberia Meats (ES)",
  },
  {
    declared: tr("전자제품", "Electronics", "อิเล็กทรอนิกส์"),
    description: "LED TV 55 INCH, 120 UNITS",
    shipper: "Pearl Electronics (CN)",
  },
  {
    declared: tr("잡화", "General goods", "สินค้าทั่วไป"),
    description: "CIGARETTES 50 CARTONS HIDDEN IN TOWELS",
    shipper: "Golden Gate Trading (TH)",
  },
  {
    declared: tr("냉장 육류", "Chilled meat", "เนื้อแช่เย็น"),
    description: "CHILLED BEEF CHUCK 0-2C",
    shipper: "Southern Plains (AU)",
  },
  {
    declared: tr("페인트", "Paint", "สี"),
    description: "PAINT, FLAMMABLE UN1263 CLASS 3",
    shipper: "Color World (JP)",
  },
  {
    declared: tr("타이어", "Tires", "ยางรถ"),
    description: "NEW CAR TIRES 205/55R16",
    shipper: "Road King (TH)",
  },
  {
    declared: tr("생활용품", "Household goods", "ของใช้ในบ้าน"),
    description: "AEROSOL SPRAY CANS UN1950",
    shipper: "Clean Home (CN)",
  },
  {
    declared: tr("건강식품", "Health supplements", "อาหารเสริม"),
    description: "VITAMIN SUPPLEMENTS IN BOTTLES",
    shipper: "Nature Lab (US)",
  },
  {
    declared: tr("커피 원두", "Coffee beans", "เมล็ดกาแฟ"),
    description: "GREEN COFFEE BEANS 60KG BAGS",
    shipper: "Huila Coffee (CO)",
  },
  {
    declared: tr("의약품", "Pharmaceuticals", "เวชภัณฑ์"),
    description: "VACCINES, KEEP AT 2-8C",
    shipper: "BioPharm (DE)",
  },
  {
    declared: tr("주방용품", "Kitchenware", "เครื่องครัว"),
    description: "STAINLESS STEEL COOKWARE SETS",
    shipper: "Steel Home (IN)",
  },
  {
    declared: tr("해외 직구 특송", "Overseas e-commerce express", "อีคอมเมิร์ซต่างประเทศแบบด่วน"),
    description: "E-COMMERCE PARCELS: PHONE CASES, T-SHIRTS, SNEAKERS (1,240 PCS)",
    shipper: "Yiwu Express (CN)",
  },
  {
    declared: tr("해외 직구 특송", "Overseas e-commerce express", "อีคอมเมิร์ซต่างประเทศแบบด่วน"),
    description: "E-COMMERCE PARCELS: PROTEIN POWDER, VITAMINS (860 PCS)",
    shipper: "Shop US Direct (US)",
  },
  {
    declared: tr("의류", "Clothing", "เสื้อผ้า"),
    description: "E-COMMERCE PARCELS: WOMEN DRESSES AND HANDBAGS (930 PCS)",
    shipper: "Guangzhou Fashion (CN)",
  },
];
export const SHIPS = [
  {
    name: "NURI OCEAN",
    hull: "#1F2D4A",
  },
  {
    name: "HANBIT STAR",
    hull: "#8A2E2E",
  },
  {
    name: "SEOHAE PIONEER",
    hull: "#1F5A3A",
  },
  {
    name: "KORI BRIDGE",
    hull: "#3B4458",
  },
];
export const PORT_WORK_PERIOD = 70;
export const PORT_CRANE_COUNT = 3;
export const PortSim = class {
  r = seededRandom(905);
  berth = {
    phase: "working",
    t: 0,
    offset: 0,
    moves: 0,
    target: 110,
    vessel: 0,
    since: 0,
    history: [],
    extraAway: 0,
    skip: false,
  };
  vr = seededRandom(4242);
  ship = PORT_LAYOUT.bays.map(() => []);
  blocks = PORT_LAYOUT.blocks.map(() => PORT_LAYOUT.blockBays.map(() => []));
  sts: any;
  agvs: any = [];
  armgs: any;
  trailers = new Map();
  version = 1;
  seq = 3100;
  stats = {
    discharged: 0,
    loaded: 0,
    dg: 0,
    reefer: 0,
    xray: 0,
    cycles: 0,
  };
  log: any = [];
  windFactor = 1;
  onManifest: any = null;
  clock = () => 0;
  focus: any = null;
  focusBlock() {
    let e = this.focus;
    return e ? this.blocks.findIndex((t) => t.some((t) => t.includes(e))) : -1;
  }
  constructor() {
    let e = this.r;
    this.ship.forEach((t, n) => {
      let r = n < 6 ? 14 + Math.floor(e() * 10) : 6 + Math.floor(e() * 8);
      for (let e = 0; e < r; e++) t.push(this.newBox("import"));
    });
    this.blocks.forEach((t, n) =>
      t.forEach((t) => {
        let r = 6 + Math.floor(e() * 10);
        for (let i = 0; i < r; i++)
          t.push(
            this.newBox((n === 1 || n === 2) && e() < 0.5 ? "export" : "import", PORT_LAYOUT.blockKind[n]),
          );
      }),
    );
    this.sts = PORT_LAYOUT.cranes.map((e) => ({
      home: e,
      x: e,
      trolleyZ: PORT_LAYOUT.handZ,
      spreaderY: 26,
      box: null,
      agv: null,
      acts: [],
      moves: 0,
    }));
    this.armgs = PORT_LAYOUT.blocks.flatMap((e, t) => [
      {
        block: t,
        side: "sea",
        z: 236 - (t % 2) * 20,
        trolley: 0,
        spreaderY: 20,
        box: null,
        tasks: [],
        acts: [],
        busy: false,
      },
      {
        block: t,
        side: "land",
        z: 128 + (t % 2) * 20,
        trolley: 0,
        spreaderY: 20,
        box: null,
        tasks: [],
        acts: [],
        busy: false,
      },
    ]);
    for (let e = 0; e < 6; e++) {
      let t = 1 + (e % 2);
      let n = PORT_LAYOUT.blocks[t] + (e < 2 ? 0 : (e % 3) * 4 - 4);
      let r = {
        id: `AGV-${String(e + 1).padStart(2, "0")}`,
        x: n,
        z: PORT_LAYOUT.laneIn + (e % 2) * 7,
        heading: Math.PI,
        route: null,
        state: "toBlock",
        box: null,
        block: t,
        crane: e % 3,
        wait: e * 1.2,
        seaOutPending: false,
        seaInPending: false,
        reviewT: 0,
      };
      this.agvs.push(r);
    }
    this.agvs.forEach((e, t) => this.agvToBlock(t, e.block));
  }
  newBox(e, t = "general") {
    let n =
      t === "reefer"
        ? CONTAINER_WHITE
        : t === "dg"
          ? CONTAINER_ACCENT
          : CONTAINER_COLORS[Math.floor(this.r() * CONTAINER_COLORS.length)];
    return {
      id: `${["NURU", "HNMU", "SEOU", "KORU"][Math.floor(this.r() * 4)]}${String(((this.seq++ * 7919) % 9e6) + 1e6)}`,
      color: n,
      kind: e,
      manifest: null,
    };
  }
  dirty() {
    this.version++;
  }
  agvToBlock(e, t) {
    let n = this.agvs[e];
    n.block = t;
    n.state = "toBlock";
    let r = PORT_LAYOUT.blocks[t] + (e % 2 ? 1.2 : -1.2);
    n.route = new RouteFollower([
      makeLeg(
        [pt(n.x, n.z), pt(n.x, PORT_LAYOUT.laneIn), pt(r, PORT_LAYOUT.laneIn), pt(r, PORT_LAYOUT.seaZ)],
        {
          speed: 8 * this.windFactor,
          kmh: 28,
          r: 4,
        },
      ),
    ]);
  }
  agvToCrane(e) {
    let t = this.agvs[e];
    let n = this.sts.map(
      (e, t) =>
        this.agvs.filter(
          (e) => e.crane === t && (e.state === "toCrane" || e.state === "queue" || e.state === "atCrane"),
        ).length + (e.agv === null ? 0 : 1),
    );
    let r = 0;
    for (let e = 1; e < n.length; e++) n[e] < n[r] && (r = e);
    t.crane = r;
    t.state = "toCrane";
    let i = this.sts[r].home;
    t.route = new RouteFollower([
      makeLeg(
        [
          pt(t.x, t.z),
          pt(t.x, PORT_LAYOUT.laneOut),
          pt(i + 15, PORT_LAYOUT.laneOut),
          pt(i + 15, PORT_LAYOUT.handZ),
        ],
        {
          speed: 8 * this.windFactor,
          kmh: 28,
          r: 4,
        },
      ),
    ]);
  }
  stepAgvs(e) {
    this.agvs.forEach((t, n) => {
      if (t.wait > 0) {
        t.wait -= e;
        return;
      }
      if (t.route && !t.route.done) {
        t.route.step(e);
        let n = t.route.pose();
        if (
          ((t.x = n.x),
          (t.z = n.z),
          (t.heading = angleDelta(t.heading, n.heading, Math.min(1, e * 6))),
          !t.route.done)
        )
          return;
      }
      if (t.state === "toBlock") {
        t.state = "atBlock";
        let e = this.armgs[t.block * 2];
        t.box &&
          ((t.seaInPending = true),
          e.tasks.push({
            kind: "seaIn",
            agv: n,
          }));
        t.seaOutPending = true;
        e.tasks.push({
          kind: "seaOut",
          agv: n,
        });
      } else if (t.state === "atBlock") !t.seaInPending && !t.seaOutPending && this.agvToCrane(n);
      else if (t.state === "toCrane") t.state = "queue";
      else if (t.state === "queue") {
        let e = this.sts[t.crane];
        e.agv === null &&
          this.acceptingWork &&
          ((e.agv = n),
          (t.route = new RouteFollower([
            makeLeg([pt(t.x, t.z), pt(e.home, PORT_LAYOUT.handZ)], {
              speed: 3,
              kmh: 10,
              r: 0,
            }),
          ])),
          (t.state = "atCrane"),
          (t.heading = -Math.PI / 2),
          this.planSts(t.crane));
      } else if (t.state === "review") {
        t.wait = 0;
        t.box && this.screen(t.box);
        let r = t.box?.manifest;
        if (!r || r.status !== "pending" || t.reviewT <= 0) {
          let e = r?.flags;
          let i = [1, 2, 1, 2, 0, 3];
          let a = e && e.dangerous > 0.5 ? 3 : e && e.reefer > 0.5 ? 0 : i[Math.floor(this.r() * i.length)];
          e && e.dangerous > 0.5 && this.stats.dg++;
          e && e.reefer > 0.5 && this.stats.reefer++;
          t.box &&
            this.log.unshift({
              time: this.clock(),
              id: t.box.id,
              manifest: r
                ? {
                    ...r,
                  }
                : null,
              decision: e
                ? (e.dangerous > 0.5
                    ? tr("위험물 격리구역(D)", "DG segregation area (D)", "พื้นที่แยกเก็บสินค้าอันตราย (D)")
                    : e.reefer > 0.5
                      ? tr("냉동 블록 A(전원)", "Reefer block A (power)", "บล็อกห้องเย็น A (มีไฟฟ้า)")
                      : tr(
                          `일반 블록 ${"ABCD"[a]}`,
                          `General block ${"ABCD"[a]}`,
                          `บล็อกทั่วไป ${"ABCD"[a]}`,
                        )) +
                  (e.mismatch > 0.6 ? tr(" · 신고 불일치", " · declaration mismatch", " · สำแดงไม่ตรง") : "")
                : `${JEV.on ? tr("검토 지연", "Review delayed", "ตรวจล่าช้า") : tr("Jev 꺼짐 · 기본 규칙", "Jev off · default rule", "Jev ปิด · กฎเริ่มต้น")} → ${tr(`일반 블록 ${"ABCD"[a]}`, `General block ${"ABCD"[a]}`, `บล็อกทั่วไป ${"ABCD"[a]}`)}`,
            });
          this.log.length > 10 && this.log.pop();
          this.agvToBlock(n, a);
        } else t.reviewT -= e;
      }
    });
  }
  stackTopY(e) {
    let t = Math.floor(e / PORT_LAYOUT.rowsZ.length);
    return PORT_LAYOUT.deckY + t * 2.6;
  }
  planSts(e) {
    let t = this.sts[e];
    let n = t.agv;
    let r = this.agvs[n];
    let i = PORT_LAYOUT.bays
      .map((e, n) => ({
        i: n,
        d: Math.abs(e - t.home),
      }))
      .filter((e) => e.d < 26)
      .map((e) => e.i);
    let a = this.focus ? i.find((e) => this.ship[e][this.ship[e].length - 1] === this.focus) : undefined;
    let o =
      i
        .filter((e) => e !== a && this.ship[e].length < SHIP_SLOTS)
        .sort((e, t) => this.ship[e].length - this.ship[t].length)[0] ?? i[0];
    let s =
      a ??
      i.filter((e) => this.ship[e].length > 0).sort((e, t) => this.ship[t].length - this.ship[e].length)[0] ??
      i[0];
    let c = 3.95;
    this.prescreen(s);
    let l: any[] = [
      {
        k: "gantry",
        x: t.home,
      },
      {
        k: "trolley",
        z: PORT_LAYOUT.handZ,
      },
    ];
    if (r.box) {
      l.push(
        {
          k: "hoist",
          y: c,
        },
        {
          k: "do",
          fn: () => {
            t.box = r.box;
            r.box = null;
          },
        },
        {
          k: "hoist",
          y: 26,
        },
        {
          k: "gantry",
          x: PORT_LAYOUT.bays[o],
        },
      );
      let e = this.ship[o].length;
      l.push(
        {
          k: "trolley",
          z: PORT_LAYOUT.rowsZ[e % PORT_LAYOUT.rowsZ.length],
        },
        {
          k: "hoist",
          y: this.stackTopY(e) + 2.6 + 0.2,
        },
        {
          k: "do",
          fn: () => {
            t.box && ((t.box.kind = "export"), (t.box.manifest = null), this.ship[o].push(t.box));
            t.box = null;
            this.stats.loaded++;
            this.berth.moves++;
            this.dirty();
          },
        },
        {
          k: "hoist",
          y: 26,
        },
      );
    }
    l.push({
      k: "gantry",
      x: PORT_LAYOUT.bays[s],
    });
    let u = Math.max(0, this.ship[s].length - 1);
    l.push(
      {
        k: "trolley",
        z: PORT_LAYOUT.rowsZ[u % PORT_LAYOUT.rowsZ.length],
      },
      {
        k: "hoist",
        y: this.stackTopY(u) + 2.6 + 0.2,
      },
      {
        k: "do",
        fn: () => {
          let e = this.ship[s].pop() ?? this.newBox("import");
          e.kind = "import";
          this.screen(e);
          t.box = e;
          this.stats.discharged++;
          this.berth.moves++;
          this.dirty();
          this.prescreen(s);
        },
      },
      {
        k: "hoist",
        y: 26,
      },
      {
        k: "gantry",
        x: t.home,
      },
      {
        k: "trolley",
        z: PORT_LAYOUT.handZ,
      },
      {
        k: "hoist",
        y: c,
      },
      {
        k: "do",
        fn: () => {
          r.box = t.box;
          t.box = null;
          t.agv = null;
          t.moves++;
          this.stats.cycles++;
          r.state = "review";
          r.reviewT = 5;
        },
      },
      {
        k: "hoist",
        y: 26,
      },
    );
    t.acts = l;
  }
  prescreen(e) {
    for (let t of this.ship[e].slice(-2)) this.screen(t);
  }
  screen(e) {
    e.manifest ||= this.makeManifest();
    let t = e.manifest;
    t.status === "pending" && !t.sent && this.onManifest && ((t.sent = true), this.onManifest(e));
  }
  makeManifest() {
    let e = PORT_MANIFESTS[Math.floor(this.r() * PORT_MANIFESTS.length)];
    return {
      no: `MF-${2600 + Math.floor(this.r() * 900)}`,
      declared: e.declared,
      description: e.description,
      shipper: e.shipper,
      flags: null,
      status: "pending",
      sent: false,
    };
  }
  runActs(e, t, n, r) {
    let i = e.acts[0];
    if (!i) return;
    let a = (e, n, r) => {
      let i = n - e;
      let a = Math.sign(i) * Math.min(Math.abs(i), r * t);
      return {
        v: e + a,
        done: Math.abs(n - (e + a)) < 0.02,
      };
    };
    if (i.k === "gantry") {
      let t = r === "sts" ? "x" : "z";
      let o = a(e[t], i.x, n.gantry * this.windFactor);
      e[t] = o.v;
      o.done && e.acts.shift();
    } else if (i.k === "trolley") {
      let t = r === "sts" ? "trolleyZ" : "trolley";
      let o = a(e[t], i.z, n.trolley * this.windFactor);
      e[t] = o.v;
      o.done && e.acts.shift();
    } else if (i.k === "hoist") {
      let t = a(e.spreaderY, i.y, n.hoist * this.windFactor);
      e.spreaderY = t.v;
      t.done && e.acts.shift();
    } else i.k === "waitFor" ? i.until() && e.acts.shift() : (e.acts.shift(), i.fn());
  }
  planArmg(e, t) {
    let n = this.blocks[e.block];
    let r = t.kind === "seaIn" || t.kind === "seaOut";
    let i = n.map((e, t) => t).filter((e) => (r ? e >= 5 : e <= 4));
    let a = () => {
      let e = i
        .map((e) => ({
          i: e,
          n: n[e].length,
        }))
        .filter((e) => e.n > 0 && (t.kind !== "seaOut" || n[e.i][e.n - 1] !== this.focus))
        .sort((e, t) => t.n - e.n);
      return e[Math.floor(this.r() * Math.min(3, e.length))]?.i ?? i[0];
    };
    let o = () => {
      let e = i
        .map((e) => ({
          i: e,
          n: n[e].length,
        }))
        .filter((e) => e.n < PORT_BLOCK_SLOTS)
        .sort((e, t) => e.n - t.n);
      return e[Math.floor(this.r() * Math.min(3, e.length))]?.i ?? i[0];
    };
    let s = (e) => PORT_LAYOUT.blockRows[e % PORT_LAYOUT.blockRows.length];
    let c = (e) => Math.floor(e / PORT_LAYOUT.blockRows.length) * 2.6 + 2.6 + 0.2;
    let l = (t) => {
      let r = n[t].length;
      return [
        {
          k: "gantry",
          x: PORT_LAYOUT.blockBays[t],
        },
        {
          k: "trolley",
          z: s(r),
        },
        {
          k: "hoist",
          y: c(r),
        },
        {
          k: "do",
          fn: () => {
            e.box && n[t].push(e.box);
            e.box = null;
            this.dirty();
          },
        },
        {
          k: "hoist",
          y: 20,
        },
      ];
    };
    let u = (t, r) => {
      let i = Math.max(0, n[t].length - 1);
      return [
        {
          k: "gantry",
          x: PORT_LAYOUT.blockBays[t],
        },
        {
          k: "trolley",
          z: s(i),
        },
        {
          k: "hoist",
          y: c(i),
        },
        {
          k: "do",
          fn: () => {
            e.box = n[t].pop() ?? this.newBox(r, PORT_LAYOUT.blockKind[e.block]);
            e.box.kind = r;
            this.dirty();
          },
        },
        {
          k: "hoist",
          y: 20,
        },
      ];
    };
    let d = (t) => {
      let r = Math.max(0, n[t].indexOf(this.focus));
      return [
        {
          k: "gantry",
          x: PORT_LAYOUT.blockBays[t],
        },
        {
          k: "trolley",
          z: s(r),
        },
        {
          k: "hoist",
          y: c(r),
        },
        {
          k: "do",
          fn: () => {
            let r = this.focus ? n[t].indexOf(this.focus) : -1;
            e.box =
              r >= 0
                ? n[t].splice(r, 1)[0]
                : (n[t].pop() ?? this.newBox("import", PORT_LAYOUT.blockKind[e.block]));
            e.box.kind = "import";
            this.dirty();
          },
        },
        {
          k: "hoist",
          y: 20,
        },
      ];
    };
    let f = t.kind === "landOut" && this.focus ? n.findIndex((e) => e.includes(this.focus)) : -1;
    let p = [
      {
        k: "gantry",
        x: t.kind === "seaIn" || t.kind === "seaOut" ? PORT_LAYOUT.seaZ : PORT_LAYOUT.landZ,
      },
      {
        k: "trolley",
        z: 0,
      },
      {
        k: "hoist",
        y: 3.95,
      },
    ];
    e.acts =
      t.kind === "seaIn" || t.kind === "landIn"
        ? [
            ...p,
            {
              k: "do",
              fn: () => {
                if (t.kind === "seaIn") {
                  let n = this.agvs[t.agv];
                  e.box = n.box;
                  n.box = null;
                  n.seaInPending = false;
                } else {
                  let n = this.trailers.get(t.trailer);
                  e.box = n?.box ?? null;
                  n && (n.box = null);
                }
              },
            },
            {
              k: "hoist",
              y: 20,
            },
            ...l(o()),
          ]
        : [
            ...(f >= 0 ? d(f) : u(a(), t.kind === "seaOut" ? "export" : "import")),
            ...p,
            {
              k: "do",
              fn: () => {
                if (t.kind === "seaOut") {
                  let n = this.agvs[t.agv];
                  n.box = e.box;
                  n.seaOutPending = false;
                } else {
                  let n = this.trailers.get(t.trailer);
                  n && e.box && (this.screen(e.box), (n.box = e.box), (n.stage = "done"));
                }
                e.box = null;
              },
            },
            {
              k: "hoist",
              y: 20,
            },
          ];
  }
  stepArmgs(e) {
    for (let t of this.armgs) {
      if (!t.acts.length) {
        let e = t.tasks.findIndex((e) => e.kind === "landIn" || e.kind === "landOut");
        let n = t.tasks.splice(e >= 0 ? e : 0, 1)[0];
        n && this.planArmg(t, n);
      }
      this.runActs(
        t,
        e,
        {
          gantry: 9,
          trolley: 4,
          hoist: 9,
        },
        "armg",
      );
    }
  }
  requestLandside(e, t, n) {
    this.trailers.set(e, {
      block: t,
      stage: "waiting",
      box: n,
      takeExport: !!n,
    });
    let r = this.armgs[t * 2 + 1];
    n &&
      r.tasks.push({
        kind: "landIn",
        trailer: e,
      });
    r.tasks.push({
      kind: "landOut",
      trailer: e,
    });
  }
  trailerBox(e) {
    return this.trailers.get(e)?.box ?? null;
  }
  trailerDone(e) {
    return this.trailers.get(e)?.stage === "done";
  }
  release(e) {
    let t = this.trailers.get(e);
    this.trailers.delete(e);
    return t?.box ?? null;
  }
  occupancy() {
    return this.blocks.map((e) => e.reduce((e, t) => e + t.length, 0) / (e.length * PORT_BLOCK_SLOTS));
  }
  get acceptingWork() {
    let e = this.berth;
    return e.phase === "working"
      ? e.moves < e.target || (!!this.focus && this.ship.some((e) => e.includes(this.focus)))
      : false;
  }
  stepBerth(e) {
    let t = this.berth;
    let n = this.clock();
    let r = (e) => {
      let r = t.history[t.history.length - 1];
      for (
        r && r.end === null && (r.end = n),
          t.phase = e,
          t.t = 0,
          t.history.push({
            phase: e,
            vessel: t.vessel,
            start: n,
            end: null,
          });
        t.history.length > 12;
      )
        t.history.shift();
    };
    if (
      (t.history.length ||
        t.history.push({
          phase: t.phase,
          vessel: t.vessel,
          start: n - 1800,
          end: null,
        }),
      (t.t += e),
      t.phase === "working")
    ) {
      let e = !!this.focus && this.ship.some((e) => e.includes(this.focus));
      let n = this.sts.every((e) => !e.box && !e.acts.length && e.agv === null);
      t.moves >= t.target && !e && n && r("departing");
    } else if (t.phase === "departing") {
      t.offset = Math.min(PORT_WORK_PERIOD, t.offset + e * PORT_CRANE_COUNT);
      t.offset >= PORT_WORK_PERIOD && r("away");
    } else if (t.phase === "away") {
      if (t.t > 12 + t.extraAway) {
        t.vessel = (t.vessel + (t.skip ? 2 : 1)) % SHIPS.length;
        t.extraAway = 0;
        t.skip = false;
        let e = this.focus && this.ship.some((e) => e.includes(this.focus)) ? this.focus : null;
        this.ship.forEach((e, t) => {
          e.length = 0;
          let n = t < 6 ? 14 + Math.floor(this.vr() * 10) : 6 + Math.floor(this.vr() * 8);
          for (let t = 0; t < n; t++) e.push(this.newBox("import"));
        });
        e && this.ship[2].push(e);
        t.moves = 0;
        t.target = 96 + Math.floor(this.vr() * 30);
        this.dirty();
        r("arriving");
      }
    } else
      t.phase === "arriving" &&
        ((t.offset = Math.max(0, t.offset - e * PORT_CRANE_COUNT)),
        t.offset <= 0 && ((t.since = n), r("working")));
  }
  step(e) {
    this.stepBerth(e);
    this.stepAgvs(e);
    this.sts.forEach((t) =>
      this.runActs(
        t,
        e,
        {
          gantry: 3.5,
          trolley: 5.5,
          hoist: 9,
        },
        "sts",
      ),
    );
    this.stepArmgs(e);
  }
  agvPos(e) {
    let t = this.agvs[e];
    return pt(t.x, t.z);
  }
};
