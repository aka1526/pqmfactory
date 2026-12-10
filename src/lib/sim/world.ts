import { DELIVERY_NOTES, DISTRICTS, DRIVER_NAMES, ITEMS, SHOP_NAMES, SITE_REPORTS } from "@/lib/data/content";
import { PolyPath, RouteFollower, angleDelta, makeLeg, pt } from "@/lib/geometry/path";
import { pick, plural, tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { INTERCHANGES, highwayRoute } from "@/lib/network/highway";
import { makeParcelNo, makePlate, pickOne, randInt, seededRandom } from "@/lib/random";
import { AddressFixSim } from "@/lib/sim/address-fix";
import { AirportSim } from "@/lib/sim/airport";
import { ApprovalsSim } from "@/lib/sim/approvals";
import { CarbonSim } from "@/lib/sim/carbon";
import { ColdChainSim } from "@/lib/sim/cold-chain";
import { CustomerServiceSim } from "@/lib/sim/customer-service";
import { CustomsSim } from "@/lib/sim/customs";
import { DaejeonWarehouseSim } from "@/lib/sim/daejeon-warehouse";
import { DockScheduleSim } from "@/lib/sim/dock-schedule";
import { DriverMessagesSim } from "@/lib/sim/driver-messages";
import { GateLogSim } from "@/lib/sim/gate-log";
import { HistorySim } from "@/lib/sim/history";
import { HubSorterSim } from "@/lib/sim/hub-sorter";
import { IC_LINES_LAYOUT, IcheonLinesSim } from "@/lib/sim/icheon-lines";
import {
  INCIDENT_FEED,
  INCIDENT_LINKS,
  LINK_NAMES,
  incidentSpeedFactor,
  linkOfLeg,
} from "@/lib/sim/incidents";
import { AirJourney, SeaJourney } from "@/lib/sim/journeys";
import { PORT_LAYOUT, PortSim } from "@/lib/sim/port";
import { PromisesSim } from "@/lib/sim/promises";
import { RailSim } from "@/lib/sim/rail";
import { REST_AREAS, restAreaAhead, restEntryRoute, restExitRoute } from "@/lib/sim/rest-areas";
import { SolarSim } from "@/lib/sim/solar";
import { TownLifeSim } from "@/lib/sim/town-life";
import { TownPilesSim } from "@/lib/sim/town-piles";
import {
  BackgroundTraffic,
  HIGHWAY_LANES,
  SpatialGrid,
  nearestAhead,
  overlaps,
  scanAhead,
  speedForGap,
} from "@/lib/sim/traffic";
import { VesselNoticesSim } from "@/lib/sim/vessel-notices";
import { ZonesSim } from "@/lib/sim/zones";
import { AP_LAYOUT, apDockExit, apDockInbound } from "@/lib/sites/airport-layout";
import { BS_LAYOUT, bsExit, bsInbound } from "@/lib/sites/busan-layout";
import {
  DJ_LAYOUT,
  djDockExit,
  djDockInbound,
  djYardInbound,
  djYardToDock,
} from "@/lib/sites/daejeon-layout";
import {
  GJ_BAY_XS,
  GJ_BELT,
  GJ_BELT_SPEED,
  GJ_BELT_Z,
  GJ_BELT_Z2,
  GJ_BUILDING,
  GJ_CHUTES,
  GJ_CHUTE_Z_N,
  GJ_CHUTE_Z_S,
  GJ_DOCK_XS,
  GJ_ENTRY,
  GJ_INDUCT_PTS,
  GJ_INDUCT_XS,
  GJ_LANE,
  GJ_LANE_N,
  GJ_LANE_S,
  GJ_SORT_XS,
  GJ_SORT_Z,
  GJ_SORT_Z2,
  GJ_YARD,
  HIGHWAY,
  VAN_BOX_SLOTS,
  VAN_DIMS,
  gjBayExit,
  gjBayInbound,
  gjChuteExit,
  gjChuteInbound,
  gjDockExit,
  gjDockInbound,
  gjYardExit,
  gjYardInbound,
  offsetPolar,
} from "@/lib/sites/gonjiam-layout";
import { IC_LAYOUT, icBayExit, icBayInbound, icReeferExit, icReeferInbound } from "@/lib/sites/icheon-layout";
import {
  IN_LAYOUT,
  IN_VAN_SLOTS,
  inDockApproachPts,
  inDockExit,
  inDockInbound,
  inVanExit,
  inVanInbound,
} from "@/lib/sites/incheon-layout";
import { TW_STOPS, TW_ZONE_PLANS, buildTownRoute } from "@/lib/sites/town-layout";
export const DEFAULT_CLOCK = 34800;
export function wallClockSec() {
  if (!("window" in globalThis)) return DEFAULT_CLOCK;
  let e = new Date();
  return e.getHours() * 3600 + e.getMinutes() * 60 + e.getSeconds();
}
export function vehicleHalfLen(e) {
  return e.kind === "van"
    ? 4.9
    : e.kind === "trailer"
      ? 16.5
      : e.kind === "reefer"
        ? 9.2
        : e.kind === "wing"
          ? 10.2
          : 11;
}
export function inRect(e, t, n) {
  return e > n.x0 && e < n.x1 && t > n.z0 && t < n.z1;
}
export function vehicleInRect(e, t) {
  return (
    inRect(e.x, e.z, t) ||
    inRect(e.x + e.dx * e.half, e.z + e.dz * e.half, t) ||
    inRect(e.x - e.dx * e.half, e.z - e.dz * e.half, t)
  );
}
export function inRectPad(e, t, n, r) {
  return e > n.x0 - r && e < n.x1 + r && t > n.z0 - r && t < n.z1 + r;
}
export const BLOCKER_SLOTS = 51;
export const blockerBuf = {
  n: 0,
  p: new Float64Array(),
};
export function packBlockers(e, t) {
  let n = new Float64Array(204);
  let r = 0;
  for (let i = 0; i < BLOCKER_SLOTS; i++) {
    let a = e.peek(t + i);
    if (!a) break;
    n[r * 4] = a.x;
    n[r * 4 + 1] = a.z;
    n[r * 4 + 2] = a.tx;
    n[r * 4 + 3] = a.tz;
    r++;
  }
  return {
    n: r,
    p: n,
  };
}
export function relaxPositions(e) {
  let t = e.map((e) => ({
    ...e,
  }));
  for (let e = true; e;) {
    e = false;
    for (let n = 0; n < t.length && !e; n++)
      for (let r = n + 1; r < t.length; r++) {
        let i = t[n];
        let a = t[r];
        if (i.x0 < a.x1 && a.x0 < i.x1 && i.z0 < a.z1 && a.z0 < i.z1) {
          t[n] = {
            x0: Math.min(i.x0, a.x0),
            x1: Math.max(i.x1, a.x1),
            z0: Math.min(i.z0, a.z0),
            z1: Math.max(i.z1, a.z1),
          };
          t.splice(r, 1);
          e = true;
          break;
        }
      }
  }
  return t;
}
export const rngWorld = seededRandom(77);
export const rngCargo = seededRandom(2027);
export const CARGO_ITEMS = ["water", "rice", "ramen", "tissue", "detergent", "petfood", "box"];
export const sim = new (class {
  clock = DEFAULT_CLOCK;
  elapsed = 0;
  vehicles: any = [];
  forklifts: any = [];
  pallets = new Map();
  bays = GJ_BAY_XS.map((e, t) => ({
    id: tr(`하차 ${t + 1}`, `Unloading ${t + 1}`, `ขนลง ${t + 1}`),
    x: e,
    vehicle: null,
    today: 9 + t * 3,
  }));
  docks = GJ_DOCK_XS.map((e, t) => ({
    id: tr(`출고 ${t + 1}`, `Outbound ${t + 1}`, `ขาออก ${t + 1}`),
    x: e,
    vehicle: null,
    open: 0,
    today: 6 + t * 2,
  }));
  slots = GJ_CHUTES.map((e, t) => ({
    id: `${e.side === "N" ? "A" : "B"}-${(t % 6) + 1}`,
    ...e,
    vehicle: null,
    today: 0,
  }));
  doors = GJ_SORT_XS.map((e, t) => ({
    id: tr(`입고 ${t + 1}`, `Inbound ${t + 1}`, `ขาเข้า ${t + 1}`),
    x: e,
    open: 0,
  }));
  cy = {
    count: 7,
    today: 11,
  };
  icBays = IC_LAYOUT.bays.map((e, t) => ({
    id: tr(`상차 ${t + 1}`, `Loading ${t + 1}`, `ขนขึ้น ${t + 1}`),
    x: e,
    vehicle: null,
    today: 7 + t * 2,
  }));
  icReefers = IC_LAYOUT.reeferDocks.map((e, t) => ({
    id: tr(`냉동 ${t + 1}`, `Reefer ${t + 1}`, `ห้องเย็น ${t + 1}`),
    x: e,
    vehicle: null,
    open: 0,
    today: 4 + t,
  }));
  icLines = IC_LAYOUT.lines.map((e, t) => ({
    id: tr(`출고 라인 ${t + 1}`, `Outbound line ${t + 1}`, `ไลน์ขาออก ${t + 1}`),
    x: e,
    pallets: [],
    wrapT: 0,
    spawnT: t * 1.5,
    wrapping: false,
  }));
  pods: any = [];
  robots: any = [];
  orders = 8412;
  stationPicks = [612, 588, 640, 571];
  icSort = new IcheonLinesSim();
  promises = new PromisesSim(this);
  approvals = new ApprovalsSim(this);
  extraStops: any = {};
  movedStops = new Map();
  driverOut = new Set();
  proofs = new Map();
  vessel = new VesselNoticesSim(this);
  driver = new DriverMessagesSim(this);
  inDo: any = null;
  town = new TownPilesSim();
  inDocks = IN_LAYOUT.docks.map((e, t) => ({
    id: tr(`간선 ${t + 1}`, `Linehaul ${t + 1}`, `สายหลัก ${t + 1}`),
    vehicle: null,
    today: 5 + t * 2,
    open: 0,
    spawnT: 0,
    feed: new PolyPath(inDockApproachPts(t), 1.5),
  }));
  inSlots = IN_VAN_SLOTS.map((e, t) => ({
    id: `${e.side}-${(t % 6) + 1}`,
    ...e,
    vehicle: null,
    held: 0,
    today: 0,
  }));
  inParcels: any = [];
  inBelt = 0;
  port = new PortSim();
  hub = new HubSorterSim(() => this.clock);
  airport = new AirportSim();
  life = new TownLifeSim();
  traffic = new BackgroundTraffic();
  avoidStats = {
    stopped: 0,
    passing: 0,
    ghosts: 0,
    yields: 0,
    releases: 0,
  };
  restAreas = REST_AREAS.map((e) => ({
    ...e,
    bays: e.bays.map((e) => ({
      ...e,
    })),
  }));
  restStats = {
    stops: 0,
    voluntary: 0,
    swaps: 0,
    maxDrive: 0,
  };
  debugWaits = false;
  lastWaits: any = [];
  avoidEnabled = true;
  avoidAcc = 0;
  rightOfWay = new Map();
  stuckCycles = new Map();
  apDocks = AP_LAYOUT.docks.map((e, t) => ({
    id: tr(`항공 ${t + 1}`, `Air ${t + 1}`, `ทางอากาศ ${t + 1}`),
    vehicle: null,
    today: 3 + t,
  }));
  djDocks = DJ_LAYOUT.docks.map((e, t) => ({
    id: tr(`대전 ${t + 1}`, `Daejeon ${t + 1}`, `แทจอน ${t + 1}`),
    vehicle: null,
    today: 2 + t,
  }));
  djYard = DJ_LAYOUT.yard.map((e, t) => ({
    id: tr(`야드 Y${t + 1}`, `Yard Y${t + 1}`, `ลาน Y${t + 1}`),
    vehicle: null,
    today: 0,
  }));
  schedule = new DockScheduleSim(this);
  gateLog = new GateLogSim(this);
  history = new HistorySim(this);
  rail = new RailSim();
  teuBase = 1284;
  get teu() {
    return this.teuBase + (this.port.stats.discharged + this.port.stats.loaded) * 2;
  }
  chargers = [
    ...GJ_INDUCT_XS.map((e, t) => ({
      id: `C${t + 1}`,
      site: "GJ",
      x: e,
      z: GJ_BELT_Z,
      spotZ: GJ_BELT_Z2,
      forklift: null,
      sessions: 5 + t * 2,
      kwh: 31.4 + t * 8.7,
    })),
    {
      id: "C3",
      site: "IC",
      x: IC_LAYOUT.charger.x,
      z: IC_LAYOUT.charger.z,
      spotZ: IC_LAYOUT.charger.spotZ,
      forklift: null,
      sessions: 4,
      kwh: 22.6,
    },
  ];
  gates = {
    GJ: {
      inOpen: 0,
      outOpen: 0,
      hold: 0,
    },
    IN: {
      inOpen: 0,
      outOpen: 0,
      hold: 0,
    },
    IC: {
      inOpen: 0,
      outOpen: 0,
      hold: 0,
    },
    BS: {
      inOpen: 0,
      outOpen: 0,
      hold: 0,
    },
    AP: {
      inOpen: 0,
      outOpen: 0,
      hold: 0,
    },
    DJ: {
      inOpen: 0,
      outOpen: 0,
      hold: 0,
    },
  };
  gate = this.gates.GJ;
  parcels: any = [];
  parcelTimer = 0;
  belt = 0;
  stats = {
    boxes: 182430,
    boxesBase: 182430,
    stock: 1412,
    stockBase: 1412,
    palletsIn: 128,
    trucksOut: 41,
    onTime: 97.8,
    delivered: 3126,
    deliveredBase: 3126,
    lockerBoxes: 46,
    icPallets: 214,
    icPalletsBase: 214,
  };
  story = {
    n: 0,
    no: "",
    item: "water",
    customer: "",
    stopId: "A101",
    unit: "",
    seller: "",
    stage: -1,
    times: [],
    timer: 0,
    pallet: null,
    vehicle: null,
    van: null,
    slot: 0,
    parcel: null,
    memo: "",
    memoPlan: null,
    memoStatus: "none",
    dropMode: null,
  };
  onVanDepart: any = null;
  onStory: any = null;
  onReport: any = null;
  onIncident: any = null;
  incidents: any = [];
  linkFactor = {
    hw_ic_gj: 1,
    hw_gj_in: 1,
    hw_gj_bs: 1,
    hw_gj_ap: 1,
    hw_gj_dj: 1,
    town_gate: 1,
    port_crane: 1,
  };
  incidentSeq = 1;
  incidentTimer = 70;
  memoLog: any = [];
  memoStats = {
    door: 0,
    guard: 0,
    locker: 0,
    handover: 0,
    reschedule: 0,
    confirm: 0,
    moved: 0,
  };
  reports: any = [];
  reportSeq = 1;
  reportTimer = 6;
  reported = new Set();
  storyCount = 0;
  palletSeq = 1020;
  cyTimer = 0;
  sea: any;
  air: any;
  cs: any;
  cold: any;
  customs: any;
  addr: any;
  zones: any;
  carbon: any;
  solar: any;
  djwh: any;
  constructor() {
    this.sea = new SeaJourney(this);
    this.air = new AirJourney(this);
    this.cs = new CustomerServiceSim(this);
    this.cold = new ColdChainSim(this);
    this.customs = new CustomsSim(this);
    this.addr = new AddressFixSim(this);
    this.zones = new ZonesSim(this);
    this.carbon = new CarbonSim(this);
    this.solar = new SolarSim(this);
    this.djwh = new DaejeonWarehouseSim(this);
    this.djwh.attachPeople();
    IC_LAYOUT.stations.forEach((e, t) =>
      this.life.addScripted(
        `pk-${t + 1}`,
        tr("피킹 작업자", "Picker", "พนักงานหยิบ"),
        e,
        IC_LAYOUT.stationZ + 1,
        {
          top: "#2F55E6",
          vest: true,
          helmet: "#FFFFFF",
        },
      ),
    );
    this.port.clock = () => this.clock;
    this.airport.clock = () => this.clock;
    this.init();
    let e = wallClockSec();
    this.clock = "window" in globalThis ? e - 1800 : DEFAULT_CLOCK;
    for (let e = 0; e < 1500; e++) this.step(0.1);
    this.clock = e;
    this.stats.boxesBase = this.stats.boxes;
    this.stats.stockBase = this.stats.stock;
    this.stats.deliveredBase = this.stats.delivered;
    this.stats.icPalletsBase = this.stats.icPallets;
    this.newStory();
  }
  init() {
    [
      ["TR-2205", "nuri"],
      ["TR-2229", "hangil"],
      ["TR-2481", "baro"],
      ["TR-2307", "donghae"],
    ].forEach(([e, t]: any, n) => {
      let r = this.makeVehicle(e, "wing", t, n < 2 ? "GJ" : "IC");
      n < 2 ? this.parkWingGJ(r, n, n === 0 ? 3 : 0) : this.parkWingIC(r, n - 2);
    });
    [
      ["TR-2051", "nuri"],
      ["TR-2104", "nuri"],
      ["TR-2658", "hangil"],
    ].forEach(([e, t]: any, n) => {
      let r = this.makeVehicle(e, "box", t, n === 1 ? "IN" : "GJ");
      n === 1 ? this.parkBoxIN(r, 0) : this.parkBoxGJ(r, n === 0 ? 0 : 1);
    });
    for (let e = 0; e < 14; e++) {
      let t = this.makeVehicle(`DV-${4401 + e * 7}`, "van", "nuri", "GJ");
      e < 10
        ? this.parkGjVan(t, [0, 1, 3, 4, 6, 7, 8, 10, 11, 2][e], randInt(20, 150, rngWorld))
        : t.tasks.push(
            {
              k: "hide",
              t: 6 + (e - 10) * 12,
            },
            {
              k: "do",
              fn: () => this.gjVanReturn(t),
            },
          );
    }
    let e = ["apt", "mix", "villa", "west"];
    for (let t = 0; t < 12; t++) {
      let n = this.makeVehicle(`DV-${5102 + t * 9}`, "van", "nuri", "IN");
      n.variant = e[t % e.length];
      this.inSlots[t].vehicle = n.id;
      n.res = t;
      this.parkInVan(n, t, randInt(40, 150, rngWorld));
    }
    ["AT-7301", "AT-7318", "AT-7335"].forEach((e, t) =>
      this.parkAirAP(this.makeVehicle(e, "box", "nuriair", "AP"), t, [120, 380, 600][t]),
    );
    ["RF-3301", "RF-3318"].forEach((e, t) => this.parkReefer(this.makeVehicle(e, "reefer", "baro", "IC"), t));
    ["CT-7701", "CT-7715", "CT-7742", "CT-7760"].forEach((e, t) => {
      let n = this.makeVehicle(e, "trailer", t === 1 ? "donghae" : "hangil", "BS");
      n.box = this.port.newBox("export");
      n.container = n.box.color;
      n.tasks.push(
        {
          k: "hide",
          t: 2 + t * 11,
        },
        this.drive(highwayRoute("E", "BS"), "enroute", {
          highway: "highway",
        }),
        {
          k: "gate",
          gate: "BS",
          t: 1.2,
        },
      );
    });
    [
      ["FL-01", tr("정하준", "Jeong Ha-jun", "ช็อง ฮาจุน"), "GJ"],
      ["FL-02", tr("이하은", "Lee Ha-eun", "อี ฮาอึน"), "GJ"],
      ["FL-03", tr("윤시우", "Yun Si-u", "ยุน ชีอู"), "GJ"],
      ["FL-04", tr("박서연", "Park Seo-yeon", "พัก ซอย็อน"), "GJ"],
      ["FL-05", tr("한승민", "Han Seung-min", "ฮัน ซึงมิน"), "GJ"],
      ["FL-11", tr("오태윤", "Oh Tae-yun", "โอ แทยุน"), "IC"],
      ["FL-12", tr("최지아", "Choi Ji-a", "ชเว จีอา"), "IC"],
      ["FL-13", tr("서준혁", "Seo Jun-hyeok", "ซอ จุนฮย็อก"), "IC"],
    ].forEach(([e, t, n]: any, r) => {
      let i =
        n === "GJ" ? (r < 3 ? GJ_INDUCT_PTS[r] : pt(GJ_SORT_XS[r - 3], GJ_SORT_Z2)) : IC_LAYOUT.park[r - 5];
      this.forklifts.push({
        id: e,
        site: n,
        driver: t,
        model: tr(
          `전동 2.5t · NF25-${180 + r * 7}`,
          `Electric 2.5 t · NF25-${180 + r * 7}`,
          `ไฟฟ้า 2.5 ตัน · NF25-${180 + r * 7}`,
        ),
        dist: 1800 + r * 420,
        x: i.x,
        z: i.z,
        heading: Math.PI,
        fork: 0.3,
        carrying: null,
        battery: [84, 31, 92, 68, 22, 77, 58, 90][r],
        status: "idle",
        queue: [],
        moving: false,
        kmh: 0,
        moves: [24, 31, 18, 27, 12, 19, 22, 15][r],
        charger: -1,
        park: n === "GJ" ? (r < 3 ? r : -1) : r - 5,
        idleFor: 0,
        job: null,
      });
    });
    this.seedStagedPallets();
    this.seedAmr();
    ["TR-2733", "TR-2759"].forEach((e, t) =>
      this.parkDJ(this.makeVehicle(e, "box", "nuri", "DJ"), t * 2, [760, 260][t]),
    );
    ["SP-5101", "SP-5127"].forEach((e, t) => {
      let n = this.makeVehicle(e, "box", t ? "donghae" : "hangil", "DJ");
      n.variant = "supplier";
      n.tasks.push({
        k: "hide",
        t: 20 + t * 70,
      });
    });
  }
  makeVehicle(e, t, n, r) {
    let i = {
      id: e,
      kind: t,
      carrier: n,
      plate: makePlate(t === "van" ? "van" : "truck"),
      driver: pickOne(DRIVER_NAMES, rngWorld),
      x: 0,
      z: 0,
      heading: 0,
      kmh: 0,
      wheel: 0,
      visible: false,
      phase: "offsite",
      site: r,
      dest: null,
      home: r,
      tasks: [],
      route: null,
      res: -1,
      odo: 0,
      cargoTotal: 0,
      cargoDone: 0,
      cargo: [],
      reserved: [],
      wing: 0,
      door: 0,
      trip: 0,
      shipment: {
        no: "",
        customer: "",
        origin: "",
        dest: "",
        times: [],
      },
      zone: "",
      variant: "",
      stops: [],
      stopIdx: 0,
      delivered: 0,
      walk: {
        on: false,
        stage: "out",
        t: 0,
        pause: 0,
        from: pt(0, 0),
        to: pt(0, 0),
        stop: "",
        done: true,
        mode: "door",
        note: "",
        flags: [],
      },
      crumbs: [],
      trailer: {
        x: 0,
        z: 0,
        heading: 0,
      },
      container: null,
      crane: 0,
      memos: {},
      box: null,
      cap: 1 / 0,
      blockedT: 0,
      swerve: 0,
      swerveT: 0,
      passing: null,
      ghostT: 0,
      room: 1 / 0,
      soft: 1 / 0,
      releaseT: 0,
      waitFor: null,
      driveT: rngCargo() * 360,
      idleT: 0,
      rest: null,
      promise: null,
      log: [],
      rests: 0,
      swaps: 0,
    };
    this.vehicles.push(i);
    return i;
  }
  newPallet(e, t, n) {
    let r = ITEMS[e];
    let i = Math.round(r.perPallet * (0.7 + rngWorld() * 0.3));
    let a: any = {
      id: `PLT-${this.palletSeq++}`,
      item: e,
      qty: i,
      kg: Math.round(i * r.unitKg + 22),
      lot: `L25${randInt(10, 12, rngWorld)}-${randInt(100, 999, rngWorld)}`,
      received: this.clock - randInt(600, 9e3, rngWorld),
      look: r.look,
      state: t,
      site: n,
      x: 0,
      z: 0,
      heading: 0,
    };
    this.pallets.set(a.id, a);
    return a;
  }
  seedStagedPallets() {
    let e = ["water", "rice", "tissue", "ramen", "detergent", "petfood", "box", "water", "helmet", "rice"];
    let t = 0;
    for (let n = 0; n < 2; n++)
      for (let r = 0; r < 9; r++) {
        if ((n === 1 && r % 4 == 3) || (n === 0 && r === 6)) continue;
        let i = this.newPallet(e[t++ % e.length], "staged", "GJ");
        i.x = -52 + r * 3.4 + (n ? 0.4 : 0);
        i.z = 28.3 + n * 2.6;
        i.pinned = (n === 0 && (r === 2 || r === 7)) || (n === 1 && r === 4);
      }
  }
  seedAmr() {
    let e = IC_LAYOUT.amr;
    let t = 0;
    for (let n = e.x0; n <= e.x1; n += e.step)
      if (Math.round((n - e.x0) / e.step) % 3 != 2)
        for (let r = e.z0; r <= e.z1; r += e.step)
          Math.round((r - e.z0) / e.step) % 4 != 3 &&
            this.pods.push({
              x: n,
              z: r,
              hx: n,
              hz: r,
              carried: false,
              color: t++ % 3,
            });
    for (let t = 0; t < 10; t++) {
      let n = this.pods[(t * 7) % this.pods.length];
      this.robots.push({
        id: `AMR-${String(t + 1).padStart(2, "0")}`,
        dist: 2400 + t * 310,
        battery: 74 + ((t * 7) % 22),
        x: n.hx + 1.5,
        z: e.z1 + 3,
        heading: 0,
        pod: -1,
        path: [],
        state: "idle",
        wait: t * 0.6,
        station: t % IC_LAYOUT.stations.length,
      });
    }
  }
  drive(e, t, n?, r?, i = 16) {
    return {
      k: "drive",
      legs: e,
      phase: t,
      tags: n,
      release: r,
      releaseAfter: i,
    };
  }
  idle(e, t) {
    e.idleT += t;
    e.idleT >= 75 && e.driveT > 0 && (e.driveT = 0);
  }
  legsTime(e) {
    return e.reduce((e, t) => e + t.path.length / Math.max(1, t.speed), 0);
  }
  planRest(e, t) {
    if (e.kind === "van") return false;
    let n = e.driveT + this.legsTime(t.legs) > 600;
    let r = !n && e.driveT > 400 && rngCargo() < 0.5;
    if (!n && !r) return false;
    for (let r = 0; r < t.legs.length; r++) {
      let i = t.legs[r];
      if (i.tag !== "highway") continue;
      let a = i.path.pts;
      let o = a[0].x;
      let s = a[a.length - 1].x;
      let c = a[0].z;
      let l = this.restAreas.find((e) => restAreaAhead(e, o, s));
      if (!l) continue;
      let u = l.bays
        .map((e, t) => ({
          b: e,
          k: t,
        }))
        .filter((e) => !e.b.vehicle)
        .sort((e, t) => (t.b.x - e.b.x) * l.dir)[0];
      if (!u) continue;
      u.b.vehicle = e.id;
      let d = [...t.legs.slice(0, r), ...restEntryRoute(l, u.b, o, c)];
      let f = [...restExitRoute(l, u.b, s, c), ...t.legs.slice(r + 1)];
      t.legs = d;
      t.tags = {
        ...t.tags,
        rest: "restArea",
      };
      let p = {
        area: l.id,
        bay: u.k,
        t: 0,
        dur: n ? 75 + rngCargo() * 8 : 79 + rngCargo() * 20,
        voluntary: !n,
        parked: false,
      };
      e.rest = p;
      let m = u.b;
      let h: any = this.drive(
        f,
        t.phase,
        {
          ...t.tags,
          rest: "restArea",
        },
        () => {
          m.vehicle === e.id && (m.vehicle = null);
          e.rest === p && (e.rest = null);
        },
        24,
      );
      h.restChecked = true;
      this.logV(
        e,
        "rest",
        `${p.voluntary ? tr("휴게 예정(피곤)", "Rest stop planned (tired)", "วางแผนแวะจุดพัก (เหนื่อยล้า)") : tr("의무 휴게 예정", "Mandatory rest stop planned", "วางแผนแวะพักตามข้อบังคับ")} · ${l.name}`,
      );
      e.tasks.splice(
        1,
        0,
        {
          k: "do",
          fn: () => {
            p.parked = true;
            this.logV(
              e,
              "rest",
              tr(
                `휴게 시작 · ${Math.round((p.dur * 12) / 60)}분`,
                `Rest started · ${Math.round((p.dur * 12) / 60)} min`,
                `เริ่มพัก · ${Math.round((p.dur * 12) / 60)} นาที`,
              ),
            );
          },
        },
        {
          k: "work",
          phase: "resting",
          tick: (e) => {
            p.t += e;
          },
          until: () => p.t >= p.dur,
        },
        {
          k: "do",
          fn: () => {
            e.driveT = 0;
            e.rests++;
            this.logV(
              e,
              "rest",
              tr("휴게 끝 · 다시 출발", "Rest over · back on the road", "พักเสร็จ · กลับขึ้นถนน"),
            );
            this.restStats.stops++;
            p.voluntary && this.restStats.voluntary++;
          },
        },
        h,
      );
      return false;
    }
    if (n && t.legs[0]?.tag !== "highway" && e.phase !== "gate" && e.phase !== "offsite") {
      let t = {
        area: null,
        bay: -1,
        t: 0,
        dur: 6,
        voluntary: false,
        parked: true,
      };
      e.rest = t;
      e.tasks.unshift(
        {
          k: "work",
          phase: "swap",
          tick: (e) => {
            t.t += e;
          },
          until: () => t.t >= t.dur,
        },
        {
          k: "do",
          fn: () => {
            e.driveT = 0;
            e.swaps++;
            this.restStats.swaps++;
            this.logV(e, "swap", tr("기사 교대", "Driver swap", "สลับคนขับ"));
            e.rest === t && (e.rest = null);
          },
        },
      );
      return true;
    }
    return false;
  }
  freeIdx(e) {
    let t = e.map((e, t) => (e.vehicle ? -1 : t)).filter((e) => e >= 0);
    return t.length ? t[Math.floor(rngWorld() * t.length)] : -1;
  }
  releaser(e, t, n) {
    return () => {
      e[t]?.vehicle === n && (e[t].vehicle = null);
    };
  }
  applyPose(e, t) {
    let n = t.pose();
    e.x = n.x;
    e.z = n.z;
    e.heading = n.heading;
    e.swerve && ((e.x += Math.cos(n.heading) * e.swerve), (e.z -= Math.sin(n.heading) * e.swerve));
  }
  placeAtEnd(e, t) {
    let n = t[t.length - 1];
    let r = new RouteFollower([n]);
    r.d = n.path.length;
    r.done = true;
    e.route = r;
    e.visible = true;
    this.applyPose(e, r);
  }
  resetCrumbs(e) {
    let t = offsetPolar(e.x, e.z, e.heading, 0, -1.6);
    let n = {
      x: -Math.sin(e.heading),
      z: -Math.cos(e.heading),
    };
    e.crumbs = Array.from(
      {
        length: 40,
      },
      (e, r) => pt(t.x + n.x * r * 0.4, t.z + n.z * r * 0.4),
    );
    this.updateTrailer(e);
  }
  updateTrailer(e) {
    let t = offsetPolar(e.x, e.z, e.heading, 0, -1.6);
    let n = e.crumbs;
    (!n.length || Math.hypot(n[0].x - t.x, n[0].z - t.z) > 0.4) &&
      (n.unshift(pt(t.x, t.z)), n.length > 80 && n.pop());
    let r = 10.5;
    let i = t;
    let a = n[n.length - 1];
    for (let e of n) {
      let t = Math.hypot(e.x - i.x, e.z - i.z);
      if (t >= r) {
        let n = r / t;
        a = pt(i.x + (e.x - i.x) * n, i.z + (e.z - i.z) * n);
        break;
      }
      r -= t;
      i = e;
    }
    let o = Math.atan2(t.x - a.x, t.z - a.z);
    e.trailer.heading = o;
    e.trailer.x = (t.x + a.x) / 2 - Math.sin(o) * 0.6;
    e.trailer.z = (t.z + a.z) / 2 - Math.cos(o) * 0.6;
  }
  stepVehicle(e, t) {
    e.tasks.length || this.plan(e);
    let n = e.tasks[0];
    if (n)
      switch (n.k) {
        case "drive": {
          if (!n.route && !n.restChecked && ((n.restChecked = true), this.planRest(e, n))) break;
          if (!n.route) {
            if (!e.visible && n.legs.length) {
              let t = n.legs[0].path.pts[0];
              if (
                this.vehicles.some(
                  (n) => n !== e && n.visible && Math.abs(n.x - t.x) < 9 && Math.abs(n.z - t.z) < 9,
                )
              )
                break;
            }
            n.route = new RouteFollower(n.legs);
            n.odo0 = e.odo;
            e.route = n.route;
            let t = !e.visible;
            e.visible = true;
            this.applyPose(e, n.route);
            e.kind === "trailer" && (t || !e.crumbs.length) && this.resetCrumbs(e);
          }
          let r = n.route;
          e.driveT += t;
          e.idleT = 0;
          e.kind !== "van" &&
            e.driveT > 630 &&
            !e.rest &&
            (this.restStats.maxDrive = Math.max(this.restStats.maxDrive, e.driveT));
          let i = this.legFactor(e, r.leg);
          let a = r.step(t * i, e.cap / Math.max(0.05, i));
          e.odo += a;
          e.wheel += (r.pose().reverse ? -a : a) / (e.kind === "van" ? 0.34 : 0.5);
          this.applyPose(e, r);
          e.kind === "trailer" && this.updateTrailer(e);
          e.kmh = r.speedKmh * i;
          e.phase = n.tags?.[r.leg.tag ?? ""] ?? n.phase;
          (r.leg.tag === "exit" || r.leg.tag === "town") &&
            !n.exitLogged &&
            ((n.exitLogged = true), this.gateLog.onLeave(e, r.leg));
          n.release &&
            !n.released &&
            e.odo - (n.odo0 ?? 0) > (n.releaseAfter ?? 16) &&
            ((n.released = true), n.release());
          r.done && (n.release && !n.released && n.release(), e.tasks.shift());
          break;
        }
        case "gate":
          {
            n.logged || ((n.logged = true), this.gateLog.onIn(e, n.gate));
            this.idle(e, t);
            e.kmh = 0;
            e.phase = "gate";
            this.gates[n.gate].hold = 0.8;
            n.t -= t;
            n.t <= 0 && e.tasks.shift();
          }
          break;
        case "work":
          {
            this.idle(e, t);
            e.kmh = 0;
            e.phase = n.phase;
            n.tick?.(t);
            n.until() && e.tasks.shift();
          }
          break;
        case "wait":
          {
            this.idle(e, t);
            e.kmh = 0;
            e.phase = n.phase;
            n.t -= t;
            n.t <= 0 && e.tasks.shift();
          }
          break;
        case "hide":
          {
            this.idle(e, t);
            e.visible = false;
            e.kmh = 0;
            e.phase = "offsite";
            e.route = null;
            n.t -= t;
            n.t <= 0 && e.tasks.shift();
          }
          break;
        case "do": {
          e.tasks.shift();
          this.inDo = e;
          n.fn();
          this.inDo = null;
        }
      }
  }
  plan(e) {
    e.kind === "wing"
      ? this.planWing(e)
      : e.kind === "box" && e.home === "AP"
        ? this.planAir(e)
        : e.kind === "box" && e.home === "DJ" && e.variant === "supplier"
          ? this.planSupplier(e)
          : e.kind === "box" && e.home === "DJ"
            ? this.planDJ(e)
            : e.kind === "box"
              ? this.planBox(e)
              : e.kind === "van"
                ? e.home === "IN"
                  ? this.planTownVan(e)
                  : this.planGjVan(e)
                : e.kind === "reefer"
                  ? this.planReefer(e)
                  : this.planTrailer(e);
  }
  airWork(e, t) {
    return [
      {
        k: "work",
        phase: "unloading",
        tick: (t) => {
          e.door = Math.min(1, e.door + t * 0.8);
          e.door > 0.9 && (e.cargoDone = Math.max(0, e.cargoDone - t * 32));
        },
        until: () => e.cargoDone <= 0,
      },
      {
        k: "do",
        fn: () => {
          e.shipment.customer =
            t === "GJ"
              ? tr("해외직구 수입 하차 완료", "Cross-border import unloaded", "ขนสินค้านำเข้าข้ามแดนลงแล้ว")
              : tr("역직구 수출 하차 완료", "Cross-border export unloaded", "ขนสินค้าส่งออกข้ามแดนลงแล้ว");
        },
      },
      {
        k: "work",
        phase: "loading",
        tick: (t) => {
          e.cargoDone = Math.min(e.cargoTotal, e.cargoDone + t * 32);
        },
        until: () => e.cargoDone >= e.cargoTotal,
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.door = Math.max(0, e.door - t * 0.8)),
        until: () => e.door <= 0,
      },
    ];
  }
  planAir(e) {
    let t = {
      highway: "highway",
      approach: "enroute",
      "exit-site": "departing",
      exit: "departing",
      docking: "docking",
    };
    let n = e.res;
    if (e.site === "AP") {
      let r = this.docks.length - 1;
      let i = this.docks[r].vehicle ? this.freeIdx(this.docks) : r;
      if (i < 0) {
        e.tasks.push({
          k: "wait",
          phase: "waiting",
          t: 2,
        });
        return;
      }
      this.docks[i].vehicle = e.id;
      e.tasks.push(
        {
          k: "do",
          fn: () => {
            e.dest = "GJ";
            this.shipment(
              e,
              tr(
                "AP-06 인천공항 화물터미널",
                "AP-06 Incheon Airport Cargo Terminal",
                "AP-06 อาคารคลังสินค้าสนามบินอินชอน",
              ),
              tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
              tr("해외직구 수입 화물", "Cross-border import cargo", "สินค้านำเข้าข้ามแดน"),
            );
          },
        },
        this.drive(
          [...apDockExit(n), ...highwayRoute("AP", "GJ")],
          "departing",
          t,
          this.releaser(this.apDocks, n, e.id),
        ),
        {
          k: "gate",
          gate: "GJ",
          t: 1.4,
        },
        {
          k: "do",
          fn: () => {
            e.site = "GJ";
            e.res = i;
            e.dest = null;
          },
        },
        this.drive(gjDockInbound(i), "inbound", t),
        {
          k: "do",
          fn: () => {
            this.docks[i].today++;
          },
        },
        ...this.airWork(e, "GJ"),
      );
    } else {
      let r = this.freeIdx(this.apDocks);
      if (r < 0) {
        e.tasks.push({
          k: "wait",
          phase: "waiting",
          t: 2,
        });
        return;
      }
      this.apDocks[r].vehicle = e.id;
      e.tasks.push(
        {
          k: "do",
          fn: () => {
            e.dest = "AP";
            this.shipment(
              e,
              tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
              tr(
                "AP-06 인천공항 화물터미널",
                "AP-06 Incheon Airport Cargo Terminal",
                "AP-06 อาคารคลังสินค้าสนามบินอินชอน",
              ),
              tr("역직구 수출 화물", "Cross-border export cargo", "สินค้าส่งออกข้ามแดน"),
            );
          },
        },
        this.drive(
          [...gjDockExit(n), ...highwayRoute("GJ", "AP")],
          "departing",
          t,
          this.releaser(this.docks, n, e.id),
        ),
        {
          k: "gate",
          gate: "AP",
          t: 1.4,
        },
        {
          k: "do",
          fn: () => {
            e.site = "AP";
            e.res = r;
            e.dest = null;
          },
        },
        this.drive(apDockInbound(r), "inbound", t),
        {
          k: "do",
          fn: () => {
            this.apDocks[r].today++;
            this.air.unloaded(e, this.airport.receiveExports(3));
          },
        },
        ...this.airWork(e, "AP"),
      );
    }
  }
  djWork(e, t) {
    let n = t === "DJ";
    return [
      {
        k: "work",
        phase: "unloading",
        tick: (t) => {
          e.door = Math.min(1, e.door + t * 0.8);
          e.door > 0.9 &&
            (!n || this.djwh.canUnload(e.res)) &&
            (e.cargoDone = Math.max(0, e.cargoDone - t * 36));
        },
        until: () => e.cargoDone <= 0,
      },
      {
        k: "do",
        fn: () => {
          e.shipment.customer =
            t === "GJ"
              ? tr("대전 집하 물량 하차 완료", "Daejeon pickup volume unloaded", "ขนสินค้ารับจากแทจอนลงแล้ว")
              : tr(
                  "대전·충청행 롤테이너 하차 완료",
                  "Daejeon · Chungcheong roll cages unloaded",
                  "ขนโรลเคจแทจอน · ชุงชองลงแล้ว",
                );
        },
      },
      {
        k: "work",
        phase: "loading",
        tick: (t) => {
          (!n || this.djwh.canLoad(e, t)) && (e.cargoDone = Math.min(e.cargoTotal, e.cargoDone + t * 36));
        },
        until: () => e.cargoDone >= e.cargoTotal,
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.door = Math.max(0, e.door - t * 0.8)),
        until: () => e.door <= 0,
      },
    ];
  }
  planDJ(e) {
    let t = {
      highway: "highway",
      approach: "enroute",
      "exit-site": "departing",
      exit: "departing",
      docking: "docking",
    };
    let n = e.res;
    if (e.site === "DJ") {
      let r = this.freeIdx(this.docks);
      if (r < 0) {
        e.tasks.push({
          k: "wait",
          phase: "waiting",
          t: 2,
        });
        return;
      }
      this.docks[r].vehicle = e.id;
      e.tasks.push(
        {
          k: "do",
          fn: () => {
            e.dest = "GJ";
            this.shipment(
              e,
              tr("DJ-07 대전 중부허브", "DJ-07 Daejeon Central Hub", "DJ-07 ฮับกลางแทจอน"),
              tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
              tr("대전 집하 물량", "Daejeon pickup volume", "สินค้ารับจากแทจอน"),
            );
          },
        },
        this.drive(
          [...djDockExit(n), ...highwayRoute("DJ", "GJ")],
          "departing",
          t,
          this.releaser(this.djDocks, n, e.id),
        ),
        {
          k: "gate",
          gate: "GJ",
          t: 1.4,
        },
        {
          k: "do",
          fn: () => {
            e.site = "GJ";
            e.res = r;
            e.dest = null;
          },
        },
        this.drive(gjDockInbound(r), "inbound", t),
        {
          k: "do",
          fn: () => {
            this.docks[r].today++;
          },
        },
        ...this.djWork(e, "GJ"),
      );
    } else {
      let r = this.djYard.some((e) => e.vehicle) ? -1 : this.freeIdx(this.djDocks);
      if (r < 0) {
        let r = this.freeIdx(this.djYard);
        if (r < 0) {
          e.tasks.push({
            k: "wait",
            phase: "waiting",
            t: 2,
          });
          return;
        }
        this.djYard[r].vehicle = e.id;
        e.tasks.push(
          {
            k: "do",
            fn: () => {
              e.dest = "DJ";
              this.stats.trucksOut++;
              this.shipment(
                e,
                tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
                tr("DJ-07 대전 중부허브", "DJ-07 Daejeon Central Hub", "DJ-07 ฮับกลางแทจอน"),
                tr(
                  "대전·충청행 롤테이너",
                  "Roll cages for Daejeon · Chungcheong",
                  "โรลเคจสำหรับแทจอน · ชุงชอง",
                ),
              );
            },
          },
          this.drive(
            [...gjDockExit(n), ...highwayRoute("GJ", "DJ")],
            "departing",
            t,
            this.releaser(this.docks, n, e.id),
          ),
          {
            k: "gate",
            gate: "DJ",
            t: 1.4,
          },
          {
            k: "do",
            fn: () => {
              e.site = "DJ";
              e.dest = null;
            },
          },
          ...this.djYardWait(e, r, () => this.djWork(e, "DJ")),
        );
        return;
      }
      this.djDocks[r].vehicle = e.id;
      e.tasks.push(
        {
          k: "do",
          fn: () => {
            e.dest = "DJ";
            this.stats.trucksOut++;
            this.shipment(
              e,
              tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
              tr("DJ-07 대전 중부허브", "DJ-07 Daejeon Central Hub", "DJ-07 ฮับกลางแทจอน"),
              tr(
                "대전·충청행 롤테이너",
                "Roll cages for Daejeon · Chungcheong",
                "โรลเคจสำหรับแทจอน · ชุงชอง",
              ),
            );
          },
        },
        this.drive(
          [...gjDockExit(n), ...highwayRoute("GJ", "DJ")],
          "departing",
          t,
          this.releaser(this.docks, n, e.id),
        ),
        {
          k: "gate",
          gate: "DJ",
          t: 1.4,
        },
        {
          k: "do",
          fn: () => {
            e.site = "DJ";
            e.res = r;
            e.dest = null;
          },
        },
        this.drive(djDockInbound(r), "inbound", t),
        {
          k: "do",
          fn: () => {
            this.djDocks[r].today++;
          },
        },
        ...this.djWork(e, "DJ"),
      );
    }
  }
  djYardWait(e, t, n) {
    let r = {
      docking: "docking",
    };
    return [
      this.drive(djYardInbound(t), "inbound", r),
      {
        k: "do",
        fn: () => {
          e.res = -1;
          this.logV(
            e,
            "yard",
            tr(`대전 야드 대기 Y${t + 1}`, `Waiting in Daejeon yard Y${t + 1}`, `รอที่ลานแทจอน Y${t + 1}`),
          );
        },
      },
      {
        k: "work",
        phase: "yard",
        until: () => {
          let i = this.freeIdx(this.djDocks);
          return i < 0
            ? false
            : ((this.djDocks[i].vehicle = e.id),
              (e.res = i),
              this.logV(
                e,
                "yard",
                tr(
                  `도크 배정 · 대전 ${i + 1}`,
                  `Dock assigned · Daejeon ${i + 1}`,
                  `ได้ด็อกแล้ว · แทจอน ${i + 1}`,
                ),
              ),
              e.tasks.splice(
                1,
                0,
                this.drive(djYardToDock(t, i), "inbound", r, this.releaser(this.djYard, t, e.id), 14),
                {
                  k: "do",
                  fn: () => {
                    this.djDocks[i].today++;
                  },
                },
                ...n(),
              ),
              true);
        },
      },
    ];
  }
  planSupplier(e) {
    let t = {
      highway: "highway",
      approach: "enroute",
      "exit-site": "departing",
      exit: "departing",
      docking: "docking",
    };
    let n = () => [
      {
        k: "work",
        phase: "unloading",
        tick: (t) => {
          e.door = Math.min(1, e.door + t * 0.8);
          e.door > 0.9 && this.djwh.canUnload(e.res) && (e.cargoDone = Math.max(0, e.cargoDone - t * 30));
        },
        until: () => e.cargoDone <= 0,
      },
      {
        k: "do",
        fn: () => {
          e.shipment.customer = tr(
            "대전·충청 거래처 출고 물량",
            "Outbound volume for Daejeon · Chungcheong clients",
            "สินค้าขาออกของลูกค้าแทจอน · ชุงชอง",
          );
        },
      },
      {
        k: "work",
        phase: "loading",
        tick: (t) => {
          this.djwh.canLoad(e, t) && (e.cargoDone = Math.min(e.cargoTotal, e.cargoDone + t * 30));
        },
        until: () => e.cargoDone >= e.cargoTotal,
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.door = Math.max(0, e.door - t * 0.8)),
        until: () => e.door <= 0,
      },
      {
        k: "do",
        fn: () => {
          let n = e.res;
          e.tasks.push(
            {
              k: "do",
              fn: () => {
                e.dest = "OFF";
                this.shipment(
                  e,
                  tr("DJ-07 대전 중부허브", "DJ-07 Daejeon Central Hub", "DJ-07 ฮับกลางแทจอน"),
                  tr("대전·충청 거래처", "Daejeon · Chungcheong clients", "ลูกค้าแทจอน · ชุงชอง"),
                  tr("거래처 출고 물량", "Client outbound volume", "สินค้าขาออกของลูกค้า"),
                );
              },
            },
            this.drive(
              [...djDockExit(n), ...highwayRoute("DJ", "E")],
              "departing",
              t,
              this.releaser(this.djDocks, n, e.id),
            ),
            {
              k: "hide",
              t: 30 + rngWorld() * 40,
            },
            {
              k: "do",
              fn: () => {
                e.res = -1;
              },
            },
          );
        },
      },
    ];
    let r = [
      {
        k: "do",
        fn: () => {
          e.dest = "DJ";
          e.cargoTotal = 1200;
          e.cargoDone = 1200;
          this.shipment(
            e,
            tr("협력사 물류센터", "Partner logistics center", "ศูนย์โลจิสติกส์พันธมิตร"),
            tr("DJ-07 대전 중부허브", "DJ-07 Daejeon Central Hub", "DJ-07 ฮับกลางแทจอน"),
            pickOne(
              pick(
                ["하루마켓", "온담푸드", "다솜리빙", "모아마트"],
                ["Haru Market", "Ondam Food", "Dasom Living", "Moa Mart"],
              ),
              rngWorld,
            ),
          );
        },
      },
      this.drive(highwayRoute("E", "DJ"), "enroute", {
        highway: "highway",
        approach: "enroute",
      }),
      {
        k: "gate",
        gate: "DJ",
        t: 1.4,
      },
      {
        k: "do",
        fn: () => {
          e.site = "DJ";
          e.dest = null;
        },
      },
    ];
    let i = this.djYard.some((e) => e.vehicle) ? -1 : this.freeIdx(this.djDocks);
    if (i >= 0) {
      this.djDocks[i].vehicle = e.id;
      e.res = i;
      e.tasks.push(
        ...r,
        this.drive(djDockInbound(i), "inbound", t),
        {
          k: "do",
          fn: () => {
            this.djDocks[i].today++;
          },
        },
        ...n(),
      );
      return;
    }
    let a = this.freeIdx(this.djYard);
    if (a < 0) {
      e.tasks.push({
        k: "hide",
        t: 8,
      });
      return;
    }
    this.djYard[a].vehicle = e.id;
    e.tasks.push(...r, ...this.djYardWait(e, a, n));
  }
  parkDJ(e, t, n) {
    this.djDocks[t].vehicle = e.id;
    e.res = t;
    e.site = "DJ";
    e.cargoTotal = 1200;
    e.cargoDone = n;
    e.door = 1;
    this.shipment(
      e,
      tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
      tr("DJ-07 대전 중부허브", "DJ-07 Daejeon Central Hub", "DJ-07 ฮับกลางแทจอน"),
      tr("대전·충청행 롤테이너", "Roll cages for Daejeon · Chungcheong", "โรลเคจสำหรับแทจอน · ชุงชอง"),
    );
    this.placeAtEnd(e, djDockInbound(t));
    e.tasks.push(...this.djWork(e, "DJ"));
  }
  parkAirAP(e, t, n) {
    this.apDocks[t].vehicle = e.id;
    e.res = t;
    e.site = "AP";
    e.cargoTotal = 640;
    e.cargoDone = n;
    e.door = 1;
    this.shipment(
      e,
      tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
      tr(
        "AP-06 인천공항 화물터미널",
        "AP-06 Incheon Airport Cargo Terminal",
        "AP-06 อาคารคลังสินค้าสนามบินอินชอน",
      ),
      tr("역직구 수출 화물", "Cross-border export cargo", "สินค้าส่งออกข้ามแดน"),
    );
    this.placeAtEnd(e, apDockInbound(t));
    e.tasks.push(...this.airWork(e, "AP").slice(2));
    this.airport.receiveExports(2);
  }
  shipment(e, t, n, r) {
    let i = this.clock;
    e.trip++;
    e.shipment = {
      no: e.kind === "van" ? makeParcelNo() : `LH-${randInt(78400, 79600, rngWorld)}`,
      customer: r,
      origin: t,
      dest: n,
      times: [
        i - randInt(60, 120, rngWorld) * 60,
        i - randInt(10, 40, rngWorld) * 60,
        i,
        i + randInt(12, 25, rngWorld) * 60,
        i + randInt(30, 60, rngWorld) * 60,
      ],
    };
    let a = /^([A-Z]{2})-\d\d/.exec(n)?.[1];
    this.inDo === e && a && e.kind !== "van"
      ? this.promises.plan(e, a)
      : this.inDo === e && (e.promise = null);
    this.inDo === e && e.kind === "van" && e.home === "IN" && this.promises.planVan(e);
    this.inDo === e && this.driver.clear(e.id);
  }
  logV(e, t, n) {
    e.log.unshift({
      t: this.clock,
      kind: t,
      text: n,
    });
    e.log.length > 12 && e.log.pop();
  }
  wingWork(e, t) {
    return [
      {
        k: "work",
        phase: t ? "loading" : "unloading",
        tick: (t) => (e.wing = Math.min(1, e.wing + t * 0.45)),
        until: () => (t ? e.cargo.every(Boolean) : e.cargo.every((e) => !e)) && !e.reserved.some(Boolean),
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.wing = Math.max(0, e.wing - t * 0.45)),
        until: () => e.wing <= 0,
      },
    ];
  }
  planWing(e) {
    let t = e.site === "IC";
    let n = t ? this.bays : this.icBays;
    let r = this.freeIdx(n);
    if (r < 0) {
      e.tasks.push({
        k: "wait",
        phase: "waiting",
        t: 2,
      });
      return;
    }
    n[r].vehicle = e.id;
    let i = e.res;
    let a = {
      highway: "highway",
      approach: "enroute",
      "exit-site": "departing",
      exit: "departing",
      reverse: "departing",
    };
    t
      ? e.tasks.push(
          {
            k: "do",
            fn: () => {
              e.dest = "GJ";
              this.shipment(
                e,
                tr("이천 풀필먼트센터", "Icheon Fulfillment Center", "ศูนย์ฟูลฟิลเมนต์อีชอน"),
                tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
                pickOne(SHOP_NAMES, rngWorld),
              );
              this.onDepart(e);
            },
          },
          this.drive(
            [...icBayExit(i), ...highwayRoute("IC", "GJ")],
            "departing",
            a,
            this.releaser(this.icBays, i, e.id),
          ),
          {
            k: "gate",
            gate: "GJ",
            t: 1.4,
          },
          {
            k: "do",
            fn: () => {
              e.site = "GJ";
              e.res = r;
              e.dest = null;
            },
          },
          this.drive(gjBayInbound(r), "inbound"),
          {
            k: "do",
            fn: () => {
              this.bays[r].today++;
              e.cargoDone = 0;
            },
          },
          ...this.wingWork(e, false),
        )
      : e.tasks.push(
          {
            k: "do",
            fn: () => {
              e.dest = "IC";
              this.shipment(
                e,
                tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
                tr("이천 풀필먼트센터", "Icheon Fulfillment Center", "ศูนย์ฟูลฟิลเมนต์อีชอน"),
                tr("공 파렛트 회수", "Empty pallet return", "คืนพาเลทเปล่า"),
              );
            },
          },
          this.drive(
            [...gjBayExit(i), ...highwayRoute("GJ", "IC")],
            "departing",
            a,
            this.releaser(this.bays, i, e.id),
          ),
          {
            k: "gate",
            gate: "IC",
            t: 1.4,
          },
          {
            k: "do",
            fn: () => {
              e.site = "IC";
              e.res = r;
              e.dest = null;
            },
          },
          this.drive(icBayInbound(r), "inbound"),
          {
            k: "do",
            fn: () => {
              this.icBays[r].today++;
              e.cargo = VAN_BOX_SLOTS.map(() => null);
              e.reserved = e.cargo.map(() => false);
              e.cargoDone = 0;
              e.cargoTotal = 8;
              e.trip++;
            },
          },
          ...this.wingWork(e, true),
        );
  }
  parkWingGJ(e, t, n) {
    this.bays[t].vehicle = e.id;
    e.res = t;
    e.site = "GJ";
    e.cargo = VAN_BOX_SLOTS.map(() => {
      let t: any = this.newPallet(pickOne(CARGO_ITEMS, rngWorld), "onTruck", "GJ");
      t.vehicleId = e.id;
      t.look = "stretch";
      t.wrapped = true;
      return t.id;
    });
    e.reserved = e.cargo.map(() => false);
    e.cargoTotal = 8;
    for (let t = 0; t < n; t++) {
      this.pallets.get(e.cargo[t]).state = "stored";
      e.cargo[t] = null;
      e.cargoDone++;
    }
    e.wing = 1;
    this.shipment(
      e,
      tr("이천 풀필먼트센터", "Icheon Fulfillment Center", "ศูนย์ฟูลฟิลเมนต์อีชอน"),
      tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
      pickOne(SHOP_NAMES, rngWorld),
    );
    this.placeAtEnd(e, gjBayInbound(t));
    e.tasks.push(...this.wingWork(e, false));
  }
  parkWingIC(e, t) {
    this.icBays[t].vehicle = e.id;
    e.res = t;
    e.site = "IC";
    e.cargo = VAN_BOX_SLOTS.map(() => null);
    e.reserved = e.cargo.map(() => false);
    e.cargoTotal = 8;
    e.wing = 1;
    this.shipment(
      e,
      tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
      tr("이천 풀필먼트센터", "Icheon Fulfillment Center", "ศูนย์ฟูลฟิลเมนต์อีชอน"),
      tr("공 파렛트 회수", "Empty pallet return", "คืนพาเลทเปล่า"),
    );
    this.placeAtEnd(e, icBayInbound(t));
    e.tasks.push(...this.wingWork(e, true));
  }
  boxUnload(e) {
    return [
      {
        k: "work",
        phase: "unloading",
        tick: (t) => (e.door = Math.min(1, e.door + t * 0.8)),
        until: () => e.cargoDone >= e.cargoTotal,
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.door = Math.max(0, e.door - t * 0.8)),
        until: () => e.door <= 0,
      },
    ];
  }
  boxLoad(e) {
    return [
      {
        k: "work",
        phase: "loading",
        tick: (t) => this.loadBoxGJ(e, t),
        until: () => e.cargoDone >= e.cargoTotal,
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.door = Math.max(0, e.door - t * 0.8)),
        until: () => e.door <= 0,
      },
    ];
  }
  planBox(e) {
    let t = e.site === "GJ";
    let n = t ? this.inDocks : this.docks;
    let r = this.freeIdx(n);
    if (r < 0) {
      e.tasks.push({
        k: "wait",
        phase: "waiting",
        t: 2,
      });
      return;
    }
    n[r].vehicle = e.id;
    let i = e.res;
    let a = {
      highway: "highway",
      approach: "enroute",
      "exit-site": "departing",
      exit: "departing",
      docking: "docking",
    };
    t
      ? e.tasks.push(
          {
            k: "do",
            fn: () => {
              e.dest = "IN";
              this.stats.trucksOut++;
              this.shipment(
                e,
                tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
                tr("IN-05 인천 서브터미널", "IN-05 Incheon Sub-terminal", "IN-05 ซับเทอร์มินัลอินชอน"),
                tr("누리택배 간선", "Nuri Parcel linehaul", "สายหลักนูรี พาร์เซล"),
              );
              this.onDepart(e);
            },
          },
          this.drive(
            [...gjDockExit(i), ...highwayRoute("GJ", "IN")],
            "departing",
            a,
            this.releaser(this.docks, i, e.id),
          ),
          {
            k: "gate",
            gate: "IN",
            t: 1.4,
          },
          {
            k: "do",
            fn: () => {
              e.site = "IN";
              e.res = r;
              e.dest = null;
            },
          },
          this.drive(inDockInbound(r), "inbound", a),
          {
            k: "do",
            fn: () => {
              this.inDocks[r].today++;
              e.cargoDone = 0;
            },
          },
          ...this.boxUnload(e),
        )
      : e.tasks.push(
          {
            k: "do",
            fn: () => {
              e.dest = "GJ";
              this.shipment(
                e,
                tr("IN-05 인천 서브터미널", "IN-05 Incheon Sub-terminal", "IN-05 ซับเทอร์มินัลอินชอน"),
                tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
                tr("빈 차 회송", "Empty return", "วิ่งเปล่ากลับ"),
              );
              this.cs.onTruckDepartIN(e);
            },
          },
          this.drive(
            [...inDockExit(i), ...highwayRoute("IN", "GJ")],
            "departing",
            a,
            this.releaser(this.inDocks, i, e.id),
          ),
          {
            k: "gate",
            gate: "GJ",
            t: 1.4,
          },
          {
            k: "do",
            fn: () => {
              e.site = "GJ";
              e.res = r;
              e.dest = null;
              this.cs.onTruckArriveGJ(e);
            },
          },
          this.drive(gjDockInbound(r), "inbound", a),
          {
            k: "do",
            fn: () => {
              this.docks[r].today++;
              e.cargoDone = 0;
            },
          },
          ...this.boxLoad(e),
        );
  }
  loadBoxGJ(e, t) {
    e.door = Math.min(1, e.door + t * 0.8);
    e.door > 0.9 && (e.cargoDone = Math.min(e.cargoTotal, e.cargoDone + t * 18));
    this.story.stage === 3 && this.story.timer <= 0 && !this.story.vehicle && (this.story.vehicle = e.id);
  }
  parkBoxGJ(e, t) {
    this.docks[t].vehicle = e.id;
    e.res = t;
    e.site = "GJ";
    e.cargoTotal = 1200;
    e.cargoDone = randInt(200, 800, rngWorld);
    e.door = 1;
    this.shipment(
      e,
      tr("IN-05 인천 서브터미널", "IN-05 Incheon Sub-terminal", "IN-05 ซับเทอร์มินัลอินชอน"),
      tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
      tr("빈 차 회송", "Empty return", "วิ่งเปล่ากลับ"),
    );
    this.placeAtEnd(e, gjDockInbound(t));
    e.tasks.push(...this.boxLoad(e));
  }
  parkBoxIN(e, t) {
    this.inDocks[t].vehicle = e.id;
    e.res = t;
    e.site = "IN";
    e.cargoTotal = 1200;
    e.cargoDone = 400;
    e.door = 1;
    this.shipment(
      e,
      tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
      tr("IN-05 인천 서브터미널", "IN-05 Incheon Sub-terminal", "IN-05 ซับเทอร์มินัลอินชอน"),
      tr("누리택배 간선", "Nuri Parcel linehaul", "สายหลักนูรี พาร์เซล"),
    );
    this.placeAtEnd(e, inDockInbound(t));
    e.tasks.push(...this.boxUnload(e));
  }
  vanLoad(e) {
    return [
      {
        k: "work",
        phase: "loading",
        tick: (t) => (e.door = Math.min(1, e.door + t * 0.8)),
        until: () => e.cargoDone >= e.cargoTotal,
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.door = Math.max(0, e.door - t * 0.8)),
        until: () => e.door <= 0,
      },
    ];
  }
  parkGjVan(e, t, n) {
    this.slots[t].vehicle = e.id;
    e.res = t;
    e.cargoTotal = 180;
    e.cargoDone = Math.min(n, 168);
    e.zone = pickOne(DISTRICTS, rngWorld);
    e.door = 1;
    this.shipment(
      e,
      tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
      tr(`광주시 ${e.zone}`, `Gwangju-si ${e.zone}`, `เมืองควังจู ${e.zone}`),
      pickOne(SHOP_NAMES, rngWorld),
    );
    this.placeAtEnd(e, gjChuteInbound(t));
    e.tasks.push(...this.vanLoad(e));
  }
  planGjVan(e) {
    let t = e.res;
    e.tasks.push(
      {
        k: "do",
        fn: () => {
          e.dest = "OFF";
          this.slots[t].today++;
        },
      },
      this.drive(
        [...gjChuteExit(t), ...highwayRoute("GJ", "S")],
        "departing",
        {
          highway: "highway",
          approach: "delivering",
          exit: "departing",
        },
        this.releaser(this.slots, t, e.id),
      ),
      {
        k: "hide",
        t: 14 + rngWorld() * 18,
      },
      {
        k: "do",
        fn: () => this.gjVanReturn(e),
      },
    );
  }
  gjVanReturn(e) {
    let t = this.freeIdx(this.slots);
    if (t < 0) {
      e.tasks.push(
        {
          k: "hide",
          t: 5,
        },
        {
          k: "do",
          fn: () => this.gjVanReturn(e),
        },
      );
      return;
    }
    this.slots[t].vehicle = e.id;
    e.tasks.push(
      {
        k: "do",
        fn: () => {
          e.dest = "GJ";
          e.cargoTotal = 180;
          e.cargoDone = 0;
          e.zone = pickOne(DISTRICTS, rngWorld);
          this.shipment(
            e,
            tr("GJ-01 곤지암 메가허브", "GJ-01 Gonjiam Mega Hub", "GJ-01 เมกะฮับกนจีอัม"),
            tr(`광주시 ${e.zone}`, `Gwangju-si ${e.zone}`, `เมืองควังจู ${e.zone}`),
            pickOne(SHOP_NAMES, rngWorld),
          );
        },
      },
      this.drive(highwayRoute("S", "GJ"), "returning", {
        highway: "highway",
        approach: "enroute",
      }),
      {
        k: "gate",
        gate: "GJ",
        t: 1.2,
      },
      {
        k: "do",
        fn: () => {
          e.site = "GJ";
          e.res = t;
          e.dest = null;
        },
      },
      this.drive(gjChuteInbound(t), "inbound", {
        docking: "docking",
      }),
      ...this.vanLoad(e),
    );
  }
  parkInVan(e, t, n) {
    e.site = "IN";
    e.cargoTotal = 160;
    e.cargoDone = Math.min(n, 150);
    e.door = 1;
    e.zone = tr("누리마을", "Nuri Village", "หมู่บ้านนูรี");
    this.shipment(
      e,
      tr("IN-05 인천 서브터미널", "IN-05 Incheon Sub-terminal", "IN-05 ซับเทอร์มินัลอินชอน"),
      tr("누리마을 배송구역", "Nuri Village Delivery Zone", "เขตจัดส่งหมู่บ้านนูรี"),
      tr("누리마을", "Nuri Village", "หมู่บ้านนูรี"),
    );
    this.placeAtEnd(e, inVanInbound(t));
    e.tasks.push(...this.vanLoad(e));
  }
  planTownVan(e) {
    let t = e.res;
    let n = [...(TW_ZONE_PLANS[e.variant] ?? TW_ZONE_PLANS.apt)];
    this.story.van === e.id && !n.includes(this.story.stopId) && n.push(this.story.stopId);
    for (let t of this.extraStops[e.id] ?? []) !n.includes(t) && n.length < 6 && n.push(t);
    delete this.extraStops[e.id];
    this.movedStops.delete(e.id);
    e.stops = n.map((e) => TW_STOPS[e]);
    e.stopIdx = 0;
    let r = 0;
    e.tasks.push({
      k: "do",
      fn: () => {
        r = e.odo;
        e.dest = "TW";
        e.delivered = 0;
        this.inSlots[t].today++;
        this.shipment(
          e,
          tr("IN-05 인천 서브터미널", "IN-05 Incheon Sub-terminal", "IN-05 ซับเทอร์มินัลอินชอน"),
          tr("누리마을 배송구역", "Nuri Village Delivery Zone", "เขตจัดส่งหมู่บ้านนูรี"),
          tr(
            `${e.stops.length}곳 배송`,
            `${e.stops.length} ${plural(e.stops.length, "stop")}`,
            `${e.stops.length} พัสดุ`,
          ),
        );
        this.onDepart(e);
        e.memos = {};
        for (let t of e.stops) {
          let n =
            this.story.van === e.id && this.story.stopId === t.id
              ? this.story.memo
              : pickOne(DELIVERY_NOTES, rngWorld);
          e.memos[t.id] = {
            text: n,
            plan: null,
            status: n ? "pending" : "none",
          };
        }
        if (this.story.van === e.id && this.story.memoPlan) {
          let t = e.memos[this.story.stopId];
          t && ((t.plan = this.story.memoPlan), (t.status = "ready"));
        }
        this.onVanDepart?.(e);
        this.cs.onVanDepart(e);
      },
    });
    e.tasks.push(this.drive(inVanExit(t), "departing"));
    e.tasks.push({
      k: "do",
      fn: () => {
        e.site = "TW";
      },
    });
    for (let t of buildTownRoute(n))
      if ((e.tasks.push(this.drive(t.legs, "delivering")), t.stop)) {
        let n = t.stop;
        e.tasks.push(
          {
            k: "do",
            fn: () => this.startWalk(e, n),
          },
          {
            k: "work",
            phase: "delivering",
            tick: (t) => this.walkTick(e, t, n),
            until: () => e.walk.done,
          },
          {
            k: "do",
            fn: () => {
              e.stopIdx++;
            },
          },
        );
      }
    e.tasks.push(
      {
        k: "gate",
        gate: "IN",
        t: 1.2,
      },
      {
        k: "do",
        fn: () => {
          e.site = "IN";
          e.dest = null;
          e.cargoDone = 0;
          this.cs.onVanBack(e);
          this.zones.logTrip(e, e.odo - r, e.stops.length);
        },
      },
      this.drive(inVanInbound(t), "returning", {
        docking: "docking",
      }),
      ...this.vanLoad(e),
    );
  }
  startWalk(e, t) {
    let n = offsetPolar(e.x, e.z, e.heading, -1.25, -1.2);
    if (this.movedStops.get(e.id)?.has(t.id)) {
      e.walk = {
        on: false,
        stage: "out",
        t: 0,
        pause: 0,
        from: n,
        to: t.door,
        stop: t.id,
        done: true,
        mode: "moved",
        note: tr("다음 배송차로 이관", "Moved to the next delivery van", "ย้ายไปรถส่งของคันถัดไปแล้ว"),
        flags: [],
      };
      this.memoStats.moved++;
      return;
    }
    let r = e.memos[t.id];
    let i = r?.plan ?? null;
    let a = t.door;
    let o = "door";
    let s = 1.2;
    let c = "";
    let l: any = [];
    if (i) {
      let e = i.dropConfidence >= 0.6 ? i.drop : "confirm";
      if (
        (e === "confirm" &&
          ((s += 2.4),
          (c = tr(
            "해석 불확실 → 고객 확인 통화 후 문 앞",
            "Unclear note → call the customer, then doorstep",
            "โน้ตไม่ชัดเจน → โทรหาลูกค้า แล้ววางหน้าประตู",
          ))),
        e === "locker" && t.locker && rngWorld() < 0.18)
      ) {
        let t = i.fallback !== "unspecified" && i.fallback !== "locker" ? i.fallback : "door";
        c = `${tr("택배함 만석", "Parcel locker full", "ตู้รับพัสดุเต็ม")} → ${t === "guard" ? tr("경비실", "security office", "ป้อมยาม") : tr("문 앞", "doorstep", "หน้าประตู")}`;
        e = t;
      }
      e === "guard"
        ? t.guard
          ? ((a = t.guard), (o = "guard"))
          : (c = tr(
              "경비실 없는 건물 → 문 앞",
              "No security office in this building → doorstep",
              "อาคารนี้ไม่มีป้อมยาม → หน้าประตู",
            ))
        : e === "locker"
          ? t.locker
            ? ((a = t.locker), (o = "locker"))
            : (c = tr(
                "택배함 없는 건물 → 문 앞",
                "No parcel locker in this building → doorstep",
                "อาคารนี้ไม่มีตู้รับพัสดุ → หน้าประตู",
              ))
          : e === "handover"
            ? ((o = "handover"), (s += 2.2))
            : e === "reschedule"
              ? ((o = "reschedule"),
                (c = tr(
                  "고객 요청으로 재배송 예약",
                  "Redelivery booked at customer request",
                  "นัดส่งใหม่ตามคำขอของลูกค้า",
                )))
              : e === "confirm" && (o = "confirm");
      i.noBell > 0.5 && l.push(tr("벨·노크 금지", "No bell or knock", "ห้ามกดกริ่งหรือเคาะ"));
      i.fragile > 0.5 && l.push(tr("취급주의", "Fragile", "ระวังแตก"));
      i.callFirst > 0.5 && (l.push(tr("연락 요청", "Call first", "โทรก่อน")), (s += 1));
    }
    e.walk = {
      on: o !== "reschedule",
      stage: "out",
      t: 0,
      pause: s,
      from: n,
      to: a,
      stop: t.id,
      done: o === "reschedule",
      mode: o,
      note: c,
      flags: l,
    };
    (r?.text || i) &&
      (this.memoStats[o]++,
      this.memoLog.unshift({
        time: this.clock,
        vehicle: e.id,
        stop: t.label,
        text: r?.text ?? "",
        mode: o,
        confidence: i?.dropConfidence ?? null,
        flags: l,
        note: c,
      }),
      this.memoLog.length > 12 && this.memoLog.pop());
    this.story.van === e.id && this.story.stopId === t.id && (this.story.dropMode = o);
  }
  walkTick(e, t, n) {
    let r = e.walk;
    let i = Math.max(1, Math.hypot(r.to.x - r.from.x, r.to.z - r.from.z));
    if (r.stage === "out") {
      if (
        ((r.t = Math.min(
          1,
          r.t + (t * (r.flags.includes(tr("취급주의", "Fragile", "ระวังแตก")) ? 1.6 : 2.1)) / i,
        )),
        r.t >= 1)
      ) {
        r.stage = "door";
        this.cs.onStopVisit(e, n.id);
        let t = Math.min(e.cargoDone, n.boxes);
        e.cargoDone -= t;
        e.delivered++;
        this.stats.delivered += t;
        n.id === "LOCK" && (this.stats.lockerBoxes += 2);
        this.town.onDrop(n.id, r.mode);
        this.proofs.set(`${e.id}:${n.id}`, {
          time: this.clock,
          mode: r.mode,
          van: e.id,
        });
        this.story.van === e.id &&
          this.story.stage === 6 &&
          this.story.stopId === n.id &&
          (this.storyStage(7), (this.story.timer = 26));
      }
    } else
      r.stage === "door"
        ? ((r.pause -= t), r.pause <= 0 && (r.stage = "back"))
        : (r.flags.includes(tr("취급주의", "Fragile", "ระวังแตก")) && (t *= 0.8),
          (r.t = Math.max(0, r.t - (t * 1.9) / i)),
          r.t <= 0 && ((r.on = false), (r.done = true)));
  }
  reeferWork(e) {
    return [
      {
        k: "work",
        phase: "loading",
        until: () => e.cargoDone >= e.cargoTotal,
        tick: (t) => {
          e.door = Math.min(1, e.door + t * 0.8);
          e.door > 0.9 && (e.cargoDone = Math.min(e.cargoTotal, e.cargoDone + t * 0.4));
        },
      },
      {
        k: "work",
        phase: "closing",
        tick: (t) => (e.door = Math.max(0, e.door - t * 0.8)),
        until: () => e.door <= 0,
      },
    ];
  }
  parkReefer(e, t) {
    this.icReefers[t].vehicle = e.id;
    e.res = t;
    e.site = "IC";
    e.cargoTotal = 14;
    e.cargoDone = randInt(2, 10, rngWorld);
    e.door = 1;
    this.shipment(
      e,
      tr("이천 콜드체인", "Icheon Cold Chain", "อีชอน โคลด์เชน"),
      tr("서울 새벽배송 거점", "Seoul dawn delivery base", "ฐานส่งเช้ามืดโซล"),
      tr("새벽팜", "Dawn Farm", "ดอว์นฟาร์ม"),
    );
    this.placeAtEnd(e, icReeferInbound(t));
    e.tasks.push(...this.reeferWork(e));
  }
  planReefer(e) {
    let t = e.res;
    e.tasks.push(
      {
        k: "do",
        fn: () => {
          e.dest = "OFF";
          this.shipment(
            e,
            tr("이천 콜드체인", "Icheon Cold Chain", "อีชอน โคลด์เชน"),
            tr("서울 새벽배송 거점", "Seoul dawn delivery base", "ฐานส่งเช้ามืดโซล"),
            tr("새벽팜", "Dawn Farm", "ดอว์นฟาร์ม"),
          );
          this.cold.onDepart(e);
        },
      },
      this.drive(
        [...icReeferExit(t), ...highwayRoute("IC", "W")],
        "departing",
        {
          highway: "highway",
          exit: "departing",
        },
        this.releaser(this.icReefers, t, e.id),
      ),
      {
        k: "do",
        fn: () => this.cold.onArrive(e),
      },
      {
        k: "hide",
        t: 18 + rngWorld() * 20,
      },
      {
        k: "do",
        fn: () => this.reeferReturn(e),
      },
    );
  }
  reeferReturn(e) {
    let t = this.freeIdx(this.icReefers);
    if (t < 0) {
      e.tasks.push(
        {
          k: "hide",
          t: 5,
        },
        {
          k: "do",
          fn: () => this.reeferReturn(e),
        },
      );
      return;
    }
    this.icReefers[t].vehicle = e.id;
    e.tasks.push(
      {
        k: "do",
        fn: () => {
          e.dest = "IC";
          e.cargoDone = 0;
        },
      },
      this.drive(highwayRoute("W", "IC"), "returning", {
        highway: "highway",
        approach: "enroute",
      }),
      {
        k: "gate",
        gate: "IC",
        t: 1.2,
      },
      {
        k: "do",
        fn: () => {
          e.site = "IC";
          e.res = t;
          e.dest = null;
          this.icReefers[t].today++;
          this.cold.onDock(e);
        },
      },
      this.drive(icReeferInbound(t), "inbound", {
        docking: "docking",
      }),
      ...this.reeferWork(e),
    );
  }
  planTrailer(e) {
    let t = 1 + Math.floor(rngWorld() * 2);
    let n = this.port.focusBlock();
    let r = n >= 0 ? n : t;
    let i = PORT_LAYOUT.blocks[r];
    e.crane = r;
    e.site = "BS";
    let a = {
      highway: "highway",
      approach: "enroute",
      "exit-site": "departing",
      exit: "departing",
    };
    let o = 3;
    e.tasks.push(
      {
        k: "do",
        fn: () => {
          e.dest = "BS";
          e.cargoTotal = 1;
          e.cargoDone = +!!e.box;
        },
      },
      this.drive(bsInbound(i), "inbound"),
      {
        k: "do",
        fn: () => this.port.requestLandside(e.id, r, e.box),
      },
      {
        k: "work",
        phase: "craning",
        until: () => this.port.trailerDone(e.id),
        tick: () => {
          let t = this.port.trailerBox(e.id);
          e.box = t;
          e.container = t?.color ?? null;
        },
      },
      {
        k: "work",
        phase: "craning",
        until: () => e.box?.manifest?.status !== "pending",
        tick: (t) => {
          o -= t;
          o <= 0 && e.box?.manifest && (e.box.manifest.status = "error");
        },
      },
      {
        k: "do",
        fn: () => {
          e.box = this.port.release(e.id);
          e.container = e.box?.color ?? null;
          e.cargoDone = 1;
          let t = e.box?.manifest;
          let n = !!t?.flags && t.flags.mismatch > 0.6;
          n && (this.port.stats.xray++, this.gateLog.markXray(e.id));
          this.shipment(
            e,
            tr("BS-04 부산신항", "BS-04 Busan New Port", "BS-04 ท่าเรือใหม่ปูซาน"),
            tr("GJ-01 곤지암 CY", "GJ-01 Gonjiam CY", "GJ-01 กนจีอัม CY"),
            t?.shipper ?? tr("수입 화주", "Import shipper", "ผู้นำเข้า"),
          );
          let r = bsExit(i, n);
          e.dest = "GJ";
          n
            ? e.tasks.push(
                this.drive([r[0]], "departing", a),
                {
                  k: "wait",
                  phase: "inspecting",
                  t: 6,
                },
                this.drive([r[1], ...highwayRoute("BS", "GJ")], "departing", a),
              )
            : e.tasks.push(this.drive([...r, ...highwayRoute("BS", "GJ")], "departing", a));
          e.tasks.push(
            {
              k: "gate",
              gate: "GJ",
              t: 1.4,
            },
            {
              k: "do",
              fn: () => {
                e.site = "GJ";
                e.dest = null;
              },
            },
            this.drive(gjYardInbound(), "inbound"),
            {
              k: "wait",
              phase: "unloading",
              t: 7,
            },
            {
              k: "do",
              fn: () => {
                this.cy.today++;
                e.box = this.port.newBox("export");
                e.container = e.box.color;
                e.dest = "BS";
                this.shipment(
                  e,
                  tr("GJ-01 곤지암 CY", "GJ-01 Gonjiam CY", "GJ-01 กนจีอัม CY"),
                  tr("BS-04 부산신항", "BS-04 Busan New Port", "BS-04 ท่าเรือใหม่ปูซาน"),
                  tr("수출 화주", "Export shipper", "ผู้ส่งออก"),
                );
              },
            },
            this.drive([...gjYardExit(), ...highwayRoute("GJ", "BS")], "departing", a),
            {
              k: "gate",
              gate: "BS",
              t: 1.2,
            },
            {
              k: "do",
              fn: () => {
                e.site = "BS";
              },
            },
          );
        },
      },
    );
  }
  slotWorld(e, t) {
    let n = VAN_BOX_SLOTS[t];
    let r = offsetPolar(e.x, e.z, e.heading, n.lx, n.lz);
    let i = Math.sign(n.lx);
    return {
      p: r,
      sd: {
        x: Math.cos(e.heading) * i,
        z: -Math.sin(e.heading) * i,
      },
    };
  }
  move(e, t = false, n = 3.4) {
    return {
      k: "move",
      route: new RouteFollower([
        makeLeg(e, {
          reverse: t,
          speed: t ? 1.7 : n,
          kmh: t ? 4 : 11,
          r: 1.6,
        }),
      ]),
    };
  }
  assignUnload(e, t, n) {
    t.reserved[n] = true;
    e.job = {
      vehicleId: t.id,
      slot: n,
    };
    e.park = -1;
    let { p: r, sd: i }: any = this.slotWorld(t, n);
    let a = pt(r.x + i.x * 1.6, r.z + i.z * 1.6);
    let o = pt(r.x + i.x * 4.6, r.z + i.z * 4.6);
    let s = this.doors[t.res].x;
    let c = GJ_BELT_SPEED;
    e.status = "toJob";
    e.queue = [
      this.move([pt(e.x, e.z), pt(e.x, c), pt(o.x, c), o, a]),
      {
        k: "fork",
        to: VAN_DIMS.bedY + 0.02,
      },
      {
        k: "do",
        fn: () => {
          e.status = "unloading";
          let r = t.cargo[n];
          if (((t.cargo[n] = null), (t.reserved[n] = false), t.cargoDone++, r)) {
            let t = this.pallets.get(r);
            t.state = "onFork";
            t.forkliftId = e.id;
            t.vehicleId = undefined;
            e.carrying = r;
          }
        },
      },
      {
        k: "fork",
        to: VAN_DIMS.bedY + 0.2,
      },
      this.move([a, o], true),
      {
        k: "fork",
        to: 0.35,
      },
      {
        k: "do",
        fn: () => (e.status = "putaway"),
      },
      this.move([o, pt(o.x, c), pt(s, c), pt(s, GJ_SORT_Z)]),
      {
        k: "do",
        fn: () => {
          if (e.carrying) {
            let t = this.pallets.get(e.carrying);
            t.state = "stored";
            t.forkliftId = undefined;
            this.stats.stock++;
            this.stats.palletsIn++;
            t.story &&
              this.story.stage === 2 &&
              (this.storyStage(3), (this.story.timer = 14), (this.story.vehicle = null));
          }
          e.carrying = null;
          e.status = "returning";
        },
      },
      {
        k: "wait",
        t: 0.5,
      },
      this.move([pt(s, GJ_SORT_Z), pt(s, GJ_SORT_Z2)], true),
      {
        k: "do",
        fn: () => {
          e.job = null;
          e.status = "idle";
          e.moves++;
          e.idleFor = 0;
        },
      },
    ];
  }
  assignLoad(e, t, n, r) {
    let i = this.icLines[t];
    let a = i.pallets[0];
    let o = this.pallets.get(a);
    o.reserved = true;
    n.reserved[r] = true;
    e.job = {
      vehicleId: n.id,
      slot: r,
    };
    e.park = -1;
    let { p: s, sd: c }: any = this.slotWorld(n, r);
    let l = pt(s.x + c.x * 1.6, s.z + c.z * 1.6);
    let u = pt(s.x + c.x * 4.6, s.z + c.z * 4.6);
    let d = IC_LAYOUT.corridorZ;
    let f = pt(i.x, IC_LAYOUT.pickZ + 1.55);
    e.status = "toJob";
    e.queue = [
      this.move([pt(e.x, e.z), pt(e.x, d), pt(i.x, d), f]),
      {
        k: "fork",
        to: IC_LAYOUT.rollerY + 0.05,
      },
      {
        k: "do",
        fn: () => {
          e.status = "loading";
          i.pallets.shift();
          o.state = "onFork";
          o.forkliftId = e.id;
          o.reserved = false;
          e.carrying = a;
        },
      },
      {
        k: "fork",
        to: IC_LAYOUT.rollerY + 0.25,
      },
      this.move([f, pt(i.x, d)], true),
      {
        k: "fork",
        to: VAN_DIMS.bedY + 0.2,
      },
      this.move([pt(i.x, d), pt(u.x, d), u, l]),
      {
        k: "fork",
        to: VAN_DIMS.bedY + 0.02,
      },
      {
        k: "do",
        fn: () => {
          n.cargo[r] = a;
          n.reserved[r] = false;
          n.cargoDone++;
          o.state = "onTruck";
          o.vehicleId = n.id;
          o.forkliftId = undefined;
          o.site = "GJ";
          e.carrying = null;
          e.status = "returning";
          this.stats.icPallets++;
        },
      },
      {
        k: "fork",
        to: VAN_DIMS.bedY - 0.1,
      },
      this.move([l, u], true),
      {
        k: "fork",
        to: 0.35,
      },
      {
        k: "do",
        fn: () => {
          e.job = null;
          e.status = "idle";
          e.moves++;
          e.idleFor = 0;
        },
      },
    ];
  }
  goCharge(e, t) {
    let n = this.chargers[t];
    n.forklift = e.id;
    e.charger = t;
    e.park = -1;
    e.status = "toCharge";
    let r = e.site === "GJ" ? GJ_BELT_SPEED : -4.5;
    e.queue = [
      this.move([pt(e.x, e.z), pt(e.x, r), pt(n.x, r), pt(n.x, n.spotZ)]),
      {
        k: "do",
        fn: () => {
          e.status = "charging";
          n.sessions++;
        },
      },
      {
        k: "charge",
      },
      this.move([pt(n.x, n.spotZ), pt(n.x, n.spotZ + 3.2)], true),
      {
        k: "do",
        fn: () => {
          n.forklift = null;
          e.charger = -1;
          e.status = "idle";
          e.idleFor = 0;
        },
      },
    ];
  }
  goPark(e, t) {
    let n = (e.site === "GJ" ? GJ_INDUCT_PTS : IC_LAYOUT.park)[t];
    let r = e.site === "GJ" ? GJ_BELT_SPEED : IC_LAYOUT.corridorZ;
    e.park = t;
    e.status = "parking";
    e.queue = [
      this.move([pt(e.x, e.z), pt(e.x, r), pt(n.x, r), n]),
      {
        k: "do",
        fn: () => {
          e.status = "idle";
        },
      },
    ];
  }
  dispatch() {
    let e = (e) => this.forklifts.filter((t) => t.site === e && t.status === "idle" && !t.queue.length);
    for (let t of ["GJ", "IC"])
      for (let n of e(t))
        if (n.battery < 30) {
          let e = this.chargers.findIndex((e) => e.site === t && !e.forklift);
          e >= 0 && this.goCharge(n, e);
        }
    for (let t of this.vehicles)
      if (!(t.kind !== "wing" || t.site !== "GJ" || t.phase !== "unloading" || t.wing < 0.95))
        for (let n = 0; n < t.cargo.length; n++) {
          if (!t.cargo[n] || t.reserved[n]) continue;
          let r = Math.sign(VAN_BOX_SLOTS[n].lx);
          if (
            this.forklifts.some(
              (e) => e.job?.vehicleId === t.id && Math.sign(VAN_BOX_SLOTS[e.job.slot].lx) === r,
            )
          )
            continue;
          let { p: i }: any = this.slotWorld(t, n);
          let a = e("GJ").filter((e) => e.battery >= 30);
          if (!a.length) break;
          a.sort((e, t) => Math.hypot(e.x - i.x, e.z - i.z) - Math.hypot(t.x - i.x, t.z - i.z));
          this.assignUnload(a[0], t, n);
        }
    for (let t of this.vehicles)
      if (!(t.kind !== "wing" || t.site !== "IC" || t.phase !== "loading" || t.wing < 0.95))
        for (let n = 0; n < t.cargo.length; n++) {
          if (t.cargo[n] || t.reserved[n]) continue;
          let r = Math.sign(VAN_BOX_SLOTS[n].lx);
          if (
            this.forklifts.some(
              (e) => e.job?.vehicleId === t.id && Math.sign(VAN_BOX_SLOTS[e.job.slot].lx) === r,
            )
          )
            continue;
          let i = this.icLines
            .map((e, n) => ({
              k: n,
              ln: e,
              d: Math.abs(e.x - t.x),
            }))
            .filter(({ ln: e }: any) => {
              let t = e.pallets[0] ? this.pallets.get(e.pallets[0]) : null;
              return !!t && !!t.wrapped && !t.reserved && Math.abs(t.z - IC_LAYOUT.pickZ) < 0.06;
            })
            .sort((e, t) => e.d - t.d)[0];
          if (!i) break;
          let a = e("IC").filter((e) => e.battery >= 30);
          if (!a.length) break;
          a.sort(
            (e, t) =>
              Math.hypot(e.x - i.ln.x, e.z - IC_LAYOUT.pickZ) -
              Math.hypot(t.x - i.ln.x, t.z - IC_LAYOUT.pickZ),
          );
          this.assignLoad(a[0], i.k, t, n);
        }
    for (let t of ["GJ", "IC"]) {
      let n = t === "GJ" ? GJ_INDUCT_PTS : IC_LAYOUT.park;
      for (let r of e(t)) {
        if (r.park >= 0 || r.idleFor < 2.5) continue;
        let e = new Set(this.forklifts.filter((e) => e.site === t).map((e) => e.park));
        let i = n.findIndex((t, n) => !e.has(n));
        i >= 0 && this.goPark(r, i);
      }
    }
  }
  stepForklift(e, t) {
    let n = e.queue[0];
    if (((e.moving = false), (e.kmh = 0), !n)) {
      e.idleFor += t;
      return;
    }
    switch (n.k) {
      case "move": {
        let r = n.route.step(t);
        e.dist += r;
        let i = n.route.pose();
        e.x = i.x;
        e.z = i.z;
        e.heading = angleDelta(e.heading, i.heading, Math.min(1, t * 7));
        e.moving = r > 0;
        e.kmh = n.route.speedKmh;
        e.battery = Math.max(3, e.battery - t * (e.carrying ? 0.32 : 0.22));
        n.route.done && e.queue.shift();
        break;
      }
      case "fork": {
        let r = n.to - e.fork;
        e.fork += Math.sign(r) * Math.min(Math.abs(r), t * 0.9);
        Math.abs(n.to - e.fork) < 0.005 && ((e.fork = n.to), e.queue.shift());
        break;
      }
      case "wait":
        {
          n.t -= t;
          n.t <= 0 && e.queue.shift();
        }
        break;
      case "charge": {
        e.battery = Math.min(100, e.battery + t * 2.4);
        let n = this.chargers[e.charger];
        n && (n.kwh += t * 0.05);
        e.battery >= 96 && e.queue.shift();
        break;
      }
      case "do": {
        e.queue.shift();
        n.fn();
      }
    }
  }
  stepIcLines(e) {
    let t = this.vehicles
      .filter((e) => e.kind === "wing" && e.site === "IC" && (e.phase === "loading" || e.phase === "inbound"))
      .reduce((e, t) => e + (t.phase === "inbound" ? 8 : t.cargo.filter((e) => !e).length), 0);
    let n =
      this.icLines.reduce((e, t) => e + t.pallets.length, 0) +
      this.forklifts.filter((e) => e.site === "IC" && e.carrying).length;
    let r = [IC_LAYOUT.pickZ, IC_LAYOUT.wrapZ, -12.6];
    let i =
      t + this.vehicles.filter((e) => e.kind === "wing" && e.dest === "IC" && e.site !== "IC").length * 8;
    this.icSort.step(e, {
      busy: this.robots.filter((e) => e.state === "atStation").length,
      deficit: i + 2 - n,
      pallets: this.icLines.map((e) => e.pallets.length),
      headClear: this.icLines.map((e) =>
        e.pallets.every((e) => this.pallets.get(e).z > IC_LINES_LAYOUT.headZ + 1.3),
      ),
    });
    this.icLines.forEach((t, a) => {
      if (((t.spawnT -= e), t.spawnT <= 0 && t.pallets.length < 3 && n < i + 2 && this.icSort.ready(a))) {
        t.spawnT = 2;
        this.icSort.take(a);
        let e = this.newPallet(pickOne(CARGO_ITEMS, rngWorld), "line", "IC");
        e.x = t.x;
        e.z = IC_LINES_LAYOUT.headZ;
        this.story.stage === 1 &&
          !this.story.pallet &&
          (((e as any).story = true), (this.story.pallet = e.id));
        t.pallets.push(e.id);
      }
      t.wrapping = false;
      t.pallets.forEach((n, i) => {
        let a = this.pallets.get(n);
        let o = r[i] ?? -12.6;
        i === 0 && !a.wrapped && (o = IC_LAYOUT.wrapZ);
        let s = i > 0 ? this.pallets.get(t.pallets[i - 1]) : null;
        s && (o = Math.min(o, s.z - 1.6));
        a.z < o && (a.z = Math.min(o, a.z + e * 1.3));
        !a.wrapped &&
          Math.abs(a.z - IC_LAYOUT.wrapZ) < 0.05 &&
          ((t.wrapping = true),
          (t.wrapT += e),
          t.wrapT > 3.2 && ((a.wrapped = true), (a.look = "stretch"), (t.wrapT = 0)));
      });
    });
  }
  stepAmr(e) {
    let t = IC_LAYOUT.amr;
    let n = (e) => Math.round((e - t.z0) / t.step) % 4 == 3;
    let r = (e) => {
      let r = t.z1 + 3;
      for (let i = t.z0; i <= t.z1 + 0.01; i += t.step) n(i) && Math.abs(i - e) < Math.abs(r - e) && (r = i);
      return r;
    };
    for (let t of this.robots) {
      if (t.wait > 0) {
        t.wait -= e;
        continue;
      }
      if (t.path.length) {
        let n = t.path[0];
        let r = n.x - t.x;
        let i = n.z - t.z;
        let a = Math.hypot(r, i);
        let o = 2.4 * e;
        if (
          (a > 0.01 && (t.heading = angleDelta(t.heading, Math.atan2(r, i), Math.min(1, e * 10))),
          a <= o
            ? ((t.x = n.x), (t.z = n.z), (t.dist += a), t.path.shift())
            : ((t.x += (r / a) * o), (t.z += (i / a) * o), (t.dist += o)),
          (t.battery = Math.max(25, t.battery - e * 0.003)),
          t.pod >= 0 && (t.state === "toStation" || t.state === "return"))
        ) {
          let e = this.pods[t.pod];
          e.x = t.x;
          e.z = t.z;
        }
        continue;
      }
      if (t.state === "idle") {
        let e = this.pods.filter((e) => !e.carried);
        let n = e[Math.floor(rngWorld() * e.length)];
        t.pod = this.pods.indexOf(n);
        n.carried = true;
        t.state = "toPod";
        t.path = [pt(t.x, r(t.z)), pt(n.hx, r(t.z)), pt(n.hx, n.hz)];
      } else if (t.state === "toPod") {
        t.state = "toStation";
        t.station = Math.floor(rngWorld() * IC_LAYOUT.stations.length);
        let e = IC_LAYOUT.stations[t.station];
        let n = this.pods[t.pod];
        t.path = [pt(n.hx, r(n.hz)), pt(e, r(n.hz)), pt(e, IC_LAYOUT.stationZ - 3)];
        t.wait = 0.6;
      } else if (t.state === "toStation") {
        t.state = "atStation";
        t.wait = 2.2;
        this.stationPicks[t.station] += 3;
        rngWorld() < 0.3 && this.orders++;
      } else if (t.state === "atStation") {
        t.state = "return";
        let e = this.pods[t.pod];
        t.path = [pt(t.x, r(e.hz)), pt(e.hx, r(e.hz)), pt(e.hx, e.hz)];
      } else if (t.state === "return") {
        let e = this.pods[t.pod];
        e.x = e.hx;
        e.z = e.hz;
        e.carried = false;
        t.pod = -1;
        t.state = "idle";
        t.wait = 0.6;
        t.path = [pt(t.x, r(t.z))];
      }
    }
  }
  stepParcels(e) {
    this.belt += e * 2.4;
    let t = this.vehicles.filter(
      (e) => e.kind === "van" && e.home === "GJ" && e.site === "GJ" && e.phase === "loading" && e.door > 0.9,
    );
    if (((this.parcelTimer -= e), this.parcelTimer <= 0 && t.length && this.parcels.length < 260)) {
      this.parcelTimer = 0.24 + rngWorld() * 0.12;
      let e = t.map((e) =>
        Math.max(0, e.cargoTotal - e.cargoDone - this.parcels.filter((t) => t.slot === e.res).length * 6),
      );
      let n = e.reduce((e, t) => e + t, 0);
      let r = -1;
      if (n > 0) {
        let i = rngWorld() * n;
        for (let n = 0; n < t.length; n++)
          if (((i -= e[n]), i <= 0)) {
            r = t[n].res;
            break;
          }
      }
      this.parcels.push({
        x: GJ_BELT.x0 + 0.3,
        y: GJ_BELT.y + 0.22,
        z: GJ_BELT.z + (rngWorld() - 0.5) * 0.45,
        slot: r,
        phase: 0,
        t: 0,
        s: 0,
        feed: 0,
        size: 0.7 + rngWorld() * 0.6,
        tint: rngWorld(),
        spin: (rngWorld() - 0.5) * 0.5,
      });
    }
    let n: any = [];
    for (let t of this.parcels) {
      if (t.phase === 0) {
        t.x += e * 2.4;
        let n = t.slot >= 0 ? this.slots[t.slot] : null;
        let r = n?.vehicle ? this.vehicle(n.vehicle) : null;
        if (n && r && r.phase === "loading" && t.x >= n.x) {
          t.phase = 1;
          t.t = 0;
          t.x = n.x;
        } else if (t.x > GJ_BELT.x1 - 0.4) continue;
      } else {
        t.t += e / 0.9;
        let n = this.slots[t.slot];
        let r = n.side === "N" ? -32.4 : -27.6;
        if (
          ((t.z = GJ_BELT.z + (r - GJ_BELT.z) * Math.min(1, t.t)),
          (t.y = GJ_BELT.y + 0.22 - 0.35 * Math.min(1, t.t)),
          t.t >= 1)
        ) {
          let e = n.vehicle ? this.vehicle(n.vehicle) : null;
          e && e.kind === "van" && (e.cargoDone = Math.min(e.cargoTotal, e.cargoDone + 6));
          this.stats.boxes += 6;
          continue;
        }
      }
      n.push(t);
    }
    this.parcels = n;
  }
  slotCapacity(e, t) {
    let n = this.inSlots[e];
    let r = n.vehicle ? this.vehicle(n.vehicle) : null;
    return (
      160 -
      (r && r.site === "IN" && (r.phase === "loading" || r.phase === "docking" || r.phase === "closing")
        ? r.cargoDone
        : 0) -
      (n.held + t[e]) * 8
    );
  }
  stepInParcels(e) {
    this.inBelt += e * 2.4;
    let t = IN_LAYOUT.conv.x1;
    let n = this.inSlots.map(() => 0);
    let r = 0;
    for (let e of this.inParcels) {
      e.phase < 2 && r++;
      e.phase < 2 && e.slot >= 0 && n[e.slot]++;
    }
    for (let t = 0; t < this.inDocks.length; t++) {
      let i = this.inDocks[t];
      let a = i.vehicle ? this.vehicle(i.vehicle) : null;
      let o = !!a && a.site === "IN" && a.phase === "unloading" && a.door > 0.9;
      if (
        ((i.open +=
          ((a && a.site === "IN" && (a.phase === "unloading" || a.phase === "closing") ? a.door : 0) -
            i.open) *
          Math.min(1, e * 3)),
        !o || !a || ((i.spawnT -= e), i.spawnT > 0 || r > 150))
      )
        continue;
      let s = this.inSlots.map((e, t) => Math.max(0, this.slotCapacity(t, n)));
      let c = s.reduce((e, t) => e + t, 0);
      if (c <= 0) continue;
      i.spawnT = 0.26 + rngWorld() * 0.1;
      let l = this.story.stage === 4 && this.story.vehicle === a.id;
      let u = -1;
      if (l) {
        u = this.pickStorySlot();
        n[u]++;
      } else {
        let e = rngWorld() * c;
        for (let t = 0; t < s.length; t++)
          if (((e -= s[t]), e <= 0)) {
            u = t;
            break;
          }
      }
      u >= 0 && !l && n[u]++;
      a.cargoDone = Math.min(a.cargoTotal, a.cargoDone + 8);
      let d = i.feed.at(0);
      let f = {
        x: d.x,
        y: IN_LAYOUT.conv.y + 0.22,
        z: d.z,
        slot: u,
        phase: 0,
        t: 0,
        s: 0,
        feed: t,
        size: 0.7 + rngWorld() * 0.6,
        tint: rngWorld(),
        spin: (rngWorld() - 0.5) * 0.5,
        story: l,
      };
      this.inParcels.push(f);
      l && ((this.story.parcel = f), (this.story.vehicle = null), this.storyStage(5));
    }
    for (let t = 0; t < this.inSlots.length; t++) {
      let n = this.inSlots[t];
      let r = n.vehicle ? this.vehicle(n.vehicle) : null;
      if (n.held <= 0 || !r || r.site !== "IN" || r.phase !== "loading" || r.door < 0.9 || rngWorld() > e * 6)
        continue;
      let i = this.inParcels.findIndex((e) => e.slot === t && e.phase === 2);
      if ((n.held--, (r.cargoDone = Math.min(r.cargoTotal, r.cargoDone + 8)), i >= 0)) {
        let [e]: any = this.inParcels.splice(i, 1);
        e.story && ((this.story.van = r.id), (this.story.parcel = null));
      }
    }
    let i: any = [];
    for (let n of this.inParcels) {
      let r = n.slot >= 0 ? this.inSlots[n.slot] : null;
      if (n.phase === 0) {
        let i = this.inDocks[n.feed].feed;
        n.s += e * 2.4;
        let a = i.at(n.s);
        if (((n.x = a.x), (n.z = a.z), r && n.x <= r.x && n.x < t - 1)) {
          n.phase = 1;
          n.t = 0;
          n.x = r.x;
        } else if (n.s >= i.length - 0.2) continue;
      } else if (n.phase === 1 && r) {
        n.t += e / 0.9;
        let t = r.side === "N" ? IN_LAYOUT.vanNRear - 0.35 : IN_LAYOUT.vanSRear + 0.35;
        let i = Math.min(1, n.t);
        if (
          ((n.z = IN_LAYOUT.conv.z + (t - IN_LAYOUT.conv.z) * i),
          (n.y = IN_LAYOUT.conv.y + 0.22 - 0.4 * i),
          n.t >= 1)
        ) {
          let e = r.vehicle ? this.vehicle(r.vehicle) : null;
          if (e && e.site === "IN" && e.phase === "loading" && e.door > 0.9) {
            e.cargoDone = Math.min(e.cargoTotal, e.cargoDone + 8);
            n.story && ((this.story.van = e.id), (this.story.parcel = null));
            continue;
          }
          n.phase = 2;
          r.held++;
          let t = r.held - 1;
          n.x = r.x + ((t % 3) - 1) * 0.42;
          n.y = IN_LAYOUT.conv.y - 0.12 + (Math.floor(t / 3) % 3) * 0.32;
        }
      }
      i.push(n);
    }
    this.inParcels = i;
  }
  newStory() {
    let e = this.inSlots
      .map((e, t) => ({
        i: t,
        v: e.vehicle ? this.vehicle(e.vehicle) : null,
      }))
      .filter((e) => e.v && (TW_ZONE_PLANS[e.v.variant] ?? []).some((e) => e.startsWith("A")));
    let t = e[this.storyCount % e.length];
    let n = TW_ZONE_PLANS[t.v.variant];
    let r = n.find((e) => e.startsWith("A")) ?? n[0];
    this.storyCount++;
    this.story = {
      n: this.storyCount,
      no: makeParcelNo(),
      item: pickOne(["water", "rice", "ramen", "detergent", "petfood"], rngWorld),
      customer: pickOne(
        pick(
          ["김지은", "박민준", "이서윤", "최도현", "정하윤", "강예준"],
          ["Kim Ji-eun", "Park Min-jun", "Lee Seo-yun", "Choi Do-hyeon", "Jeong Ha-yun", "Kang Ye-jun"],
        ),
        rngWorld,
      ),
      stopId: r,
      unit: `${tr("", "Unit ", "ห้อง ")}${randInt(3, 18, rngWorld)}${pickOne(["01", "02", "03", "04"], rngWorld)}${tr("호", "", "")}`,
      seller: pickOne(
        pick(
          ["하루마켓", "온담푸드", "바른생활몰", "모아마트"],
          ["Haru Market", "Ondam Food", "Bareun Life Mall", "Moa Mart"],
        ),
        rngWorld,
      ),
      stage: 0,
      times: [this.clock, 0, 0, 0, 0, 0, 0, 0],
      timer: 10,
      pallet: null,
      vehicle: null,
      van: null,
      slot: t.i,
      parcel: null,
      memo: pickOne(
        DELIVERY_NOTES.filter((e, t) => e && t !== 6),
        rngWorld,
      ),
      memoPlan: null,
      memoStatus: "pending",
      dropMode: null,
    };
    this.onStory?.(this.story);
  }
  pickStorySlot() {
    let e = this.inSlots
      .map((e, t) => ({
        i: t,
        v: e.vehicle ? this.vehicle(e.vehicle) : null,
      }))
      .filter((e) => e.v && (TW_ZONE_PLANS[e.v.variant] ?? []).some((e) => e.startsWith("A")));
    let t =
      e
        .filter((e) => e.v.site === "IN" && e.v.phase === "loading")
        .sort((e, t) => t.v.cargoDone - e.v.cargoDone)[0] ?? e[0];
    let n = TW_ZONE_PLANS[t.v.variant];
    this.story.slot = t.i;
    this.story.stopId = n.find((e) => e.startsWith("A")) ?? n[0];
    return t.i;
  }
  storyStage(e) {
    this.story.stage = e;
    this.story.times[e] = this.clock;
  }
  onDepart(e) {
    let t = this.story;
    e.kind === "wing" && t.stage === 1 && t.pallet && e.cargo.includes(t.pallet)
      ? ((t.vehicle = e.id), this.storyStage(2))
      : e.kind === "box" && t.stage === 3 && t.vehicle === e.id
        ? this.storyStage(4)
        : e.kind === "van" &&
          e.home === "IN" &&
          t.stage === 5 &&
          t.van === e.id &&
          (e.stops.some((e) => e.id === t.stopId) || (t.stopId = e.stops[0].id), this.storyStage(6));
  }
  stepStory(e) {
    let t = this.story;
    if (t.stage === 0) {
      t.timer -= e;
      t.timer <= 0 && this.storyStage(1);
    } else if (t.stage === 3) {
      if (((t.timer -= e), t.vehicle)) {
        let e = this.vehicle(t.vehicle);
        (!e ||
          e.site !== "GJ" ||
          (e.phase !== "loading" && e.phase !== "closing" && e.phase !== "waiting")) &&
          (t.vehicle = null);
      }
    } else t.stage === 7 && ((t.timer -= e), t.timer <= 0 && this.newStory());
  }
  journeyPos(e) {
    return e === "ret"
      ? (this.cs.focusPos() ?? this.storyPos())
      : e === "sea"
        ? this.sea.pos()
        : e === "air"
          ? this.air.pos()
          : this.storyPos();
  }
  storyPos() {
    let e = this.story;
    let t = e.pallet ? this.pallets.get(e.pallet) : null;
    if (e.stage <= 1) {
      if (t && t.state === "line")
        return {
          x: t.x,
          y: 1.6,
          z: t.z,
          label: t.wrapped
            ? tr("출고 라인 대기", "Waiting on outbound line", "รอบนไลน์ขาออก")
            : tr("랩핑 · 출고 라인", "Wrapping · outbound line", "พันฟิล์ม · ไลน์ขาออก"),
          site: "IC",
        };
      if (t && t.state === "onFork" && t.forkliftId) {
        let e = this.forklift(t.forkliftId);
        return {
          x: e.x,
          y: 2,
          z: e.z,
          label: tr(`지게차 ${e.id} 상차 중`, `Forklift ${e.id} loading`, `โฟล์คลิฟต์ ${e.id} กำลังขนขึ้น`),
          site: "IC",
        };
      }
      if (t && t.state === "onTruck" && t.vehicleId) {
        let e = this.vehicle(t.vehicleId);
        return {
          x: e.x,
          y: 3.5,
          z: e.z,
          label: tr(`${e.id} 윙바디 적재`, `${e.id} wing-body loading`, `${e.id} ขนขึ้นวิงบอดี้`),
          site: "IC",
        };
      }
      return {
        x: IC_LAYOUT.stations[e.n % IC_LAYOUT.stations.length],
        y: 1.5,
        z: IC_LAYOUT.stationZ,
        label:
          e.stage === 0
            ? tr("AMR 피킹 · 포장", "AMR picking · packing", "AMR หยิบ · แพ็ก")
            : tr("파렛트 적재 대기", "Waiting to be palletized", "รอจัดเรียงบนพาเลท"),
        site: "IC",
      };
    }
    if (e.stage === 2) {
      if (t?.state === "onFork" && t.forkliftId) {
        let e = this.forklift(t.forkliftId);
        return {
          x: e.x,
          y: 2,
          z: e.z,
          label: tr(
            `지게차 ${e.id} 입고 운반`,
            `Forklift ${e.id} carrying inbound`,
            `โฟล์คลิฟต์ ${e.id} ขนขาเข้า`,
          ),
          site: "GJ",
        };
      }
      let n = this.vehicle(e.vehicle ?? "") ?? (t?.vehicleId ? this.vehicle(t.vehicleId) : undefined);
      if (n) {
        let e =
          n.phase === "departing"
            ? tr("이천 FC 출차", "leaving Icheon FC", "ออกจากอีชอน FC")
            : n.phase === "highway"
              ? tr("이천→곤지암 간선 주행", "linehaul Icheon → Gonjiam", "สายหลัก อีชอน → กนจีอัม")
              : n.phase === "unloading"
                ? tr(
                    "곤지암 측면 하차 대기",
                    "waiting for side unloading at Gonjiam",
                    "รอขนลงด้านข้างที่กนจีอัม",
                  )
                : tr("곤지암 허브 진입", "entering Gonjiam Hub", "เข้าฮับกนจีอัม");
        return {
          x: n.x,
          y: 3.5,
          z: n.z,
          label: `${n.id} ${e}`,
          site: n.phase === "departing" ? "IC" : "GJ",
        };
      }
    }
    if (e.stage === 3) {
      let t = e.vehicle ? this.vehicle(e.vehicle) : null;
      return t && e.timer <= 0
        ? {
            x: t.x,
            y: 3.5,
            z: t.z,
            label: tr(`${t.id} 상차 중`, `${t.id} loading`, `กำลังขนขึ้น ${t.id}`),
            site: "GJ",
          }
        : {
            x: -22,
            y: 6,
            z: -27,
            label: tr(
              "허브 휠소터 분류 중",
              "Sorting on the hub wheel sorter",
              "กำลังคัดแยกบนเครื่องคัดแยกของฮับ",
            ),
            site: "GJ",
          };
    }
    if (e.stage === 4) {
      let t = this.vehicle(e.vehicle ?? "");
      if (t) {
        let e =
          t.phase === "departing"
            ? tr("곤지암 출고 도크 출차", "leaving Gonjiam outbound dock", "ออกจากด็อกขาออกกนจีอัม")
            : t.phase === "highway"
              ? tr("곤지암→인천 간선 주행", "linehaul Gonjiam → Incheon", "สายหลัก กนจีอัม → อินชอน")
              : t.phase === "unloading"
                ? tr(
                    "인천 신축 컨베이어 하차",
                    "unloading on Incheon telescopic conveyor",
                    "ขนลงบนสายพานยืดหดที่อินชอน",
                  )
                : tr(
                    "인천 서브터미널 도킹",
                    "docking at Incheon Sub-terminal",
                    "เทียบด็อกที่ซับเทอร์มินัลอินชอน",
                  );
        return {
          x: t.x,
          y: 3.6,
          z: t.z,
          label: `${t.id} ${e}`,
          site: t.phase === "departing" ? "GJ" : "IN",
        };
      }
    }
    if (e.stage === 5) {
      if (e.parcel) {
        let t = e.parcel.phase === 2;
        return {
          x: e.parcel.x,
          y: e.parcel.y + 0.5,
          z: e.parcel.z,
          label: t
            ? tr(
                "슈트 대기 · 기사 복귀 전",
                "Waiting in chute · driver not back yet",
                "รอในชูต · คนขับยังไม่กลับ",
              )
            : tr("휠소터 분류 중", "Sorting on the wheel sorter", "กำลังคัดแยกบนเครื่องคัดแยกแบบล้อ"),
          site: "IN",
        };
      }
      let t = this.vehicle(e.van ?? "");
      if (t)
        return {
          x: t.x,
          y: 2.6,
          z: t.z,
          label: tr(`${t.id} 상차 완료`, `${t.id} loaded`, `ขนขึ้น ${t.id} แล้ว`),
          site: "IN",
        };
    }
    if (e.stage >= 6) {
      let t = this.vehicle(e.van ?? "");
      if (t && t.walk.on && t.walk.stop === e.stopId) {
        let n = t.walk;
        return {
          x: n.from.x + (n.to.x - n.from.x) * n.t,
          y: 1.4,
          z: n.from.z + (n.to.z - n.from.z) * n.t,
          label:
            e.stage === 7
              ? tr("배송 완료", "Delivered", "ส่งแล้ว")
              : tr("문 앞까지 운반 중", "Carrying to the door", "กำลังนำไปส่งที่ประตู"),
          site: "TW",
        };
      }
      if (e.stage === 7) {
        let t = TW_STOPS[e.stopId];
        return {
          x: t.door.x,
          y: 1.2,
          z: t.door.z,
          label: tr("배송 완료", "Delivered", "ส่งแล้ว"),
          site: "TW",
        };
      }
      if (t) {
        let e = t.stops[t.stopIdx];
        let n =
          t.site === "IN"
            ? tr("서브터미널 출차", "leaving sub-terminal", "ออกจากซับเทอร์มินัล")
            : e
              ? tr(`${e.label} 배송 이동`, `heading to ${e.label}`, `มุ่งหน้าไป ${e.label}`)
              : tr("배송 중", "delivering", "กำลังจัดส่ง");
        return {
          x: t.x,
          y: 2.6,
          z: t.z,
          label: `${t.id} ${n}`,
          site: t.site === "IN" ? "IN" : "TW",
        };
      }
    }
    return {
      x: -22,
      y: 6,
      z: -27,
      label: tr("처리 중", "Processing", "กำลังดำเนินการ"),
      site: "GJ",
    };
  }
  step(e) {
    this.elapsed += e;
    this.clock += e * 12;
    this.avoidAcc += e;
    this.avoidEnabled && this.avoidAcc >= 0.08 && (this.stepAvoid(this.avoidAcc), (this.avoidAcc = 0));
    for (let t of this.vehicles) this.stepVehicle(t, e);
    this.traffic.step(e);
    this.dispatch();
    for (let t of this.forklifts) this.stepForklift(t, e);
    this.stepParcels(e);
    this.stepInParcels(e);
    this.stepIcLines(e);
    this.stepAmr(e);
    this.port.step(e);
    this.hub.step(e);
    this.airport.step(e);
    this.life.step(e);
    this.sea.step(e);
    this.cs.step(e);
    this.cold.step(e);
    this.customs.step(e);
    this.addr.step(e);
    this.djwh.step(e);
    this.town.step(e);
    this.promises.step();
    this.approvals.step(e);
    this.driver.step(e);
    this.vessel.step(e);
    this.schedule.step(e);
    this.gateLog.step(e);
    this.rail.step(e);
    this.history.step(e);
    this.carbon.step();
    this.solar.step();
    this.air.step(e);
    this.story.stage >= 0 && this.stepStory(e);
    this.stepReports(e);
    this.stepIncidents(e);
    this.cyTimer += e;
    this.cyTimer > 26 && ((this.cyTimer = 0), this.cy.count > 9 && this.cy.count--);
    for (let t of this.doors) {
      let n = this.forklifts.some(
        (e) => e.site === "GJ" && Math.abs(e.x - t.x) < 2.2 && e.z < 3 && e.z > -14,
      );
      t.open = Math.max(0, Math.min(1, t.open + (n ? e * 1.6 : -e * 0.8)));
    }
    for (let t of this.docks) {
      let n = t.vehicle ? this.vehicle(t.vehicle) : null;
      let r = n && n.site === "GJ" && (n.phase === "loading" || n.phase === "closing") ? n.door : 0;
      t.open += (r - t.open) * Math.min(1, e * 3);
    }
    for (let t of this.icReefers) {
      let n = t.vehicle ? this.vehicle(t.vehicle) : null;
      let r = n && n.site === "IC" && (n.phase === "loading" || n.phase === "closing") ? n.door : 0;
      t.open += (r - t.open) * Math.min(1, e * 3);
    }
    for (let t of Object.keys(this.gates)) {
      let n = this.gates[t];
      let r = INTERCHANGES[t];
      n.hold = Math.max(0, n.hold - e);
      let i = (e, t) =>
        this.vehicles.some((n) => n.visible && Math.abs(n.x - e) < 2 && Math.abs(n.z - r.gateZ) < t);
      let a = n.hold > 0 || i(r.inX, 6);
      let o = i(r.outX, 7);
      n.inOpen = Math.max(0, Math.min(1, n.inOpen + (a ? e * 1.6 : -e)));
      n.outOpen = Math.max(0, Math.min(1, n.outOpen + (o ? e * 1.6 : -e)));
    }
  }
  addReport(e, t, n) {
    let r = {
      id: this.reportSeq++,
      time: this.clock,
      site: e,
      source: t,
      text: n,
      status: "pending",
      triage: null,
    };
    this.reports.unshift(r);
    this.reports.length > 30 && this.reports.pop();
    this.onReport?.(r);
    return r;
  }
  overlapCount() {
    let e = this.bodies();
    let t = e.filter(
      (e) =>
        !e.id.startsWith("p-") &&
        !e.id.startsWith("w-") &&
        !e.id.startsWith("FL-") &&
        !e.id.startsWith("r-") &&
        !e.id.startsWith("m-"),
    );
    let n = e.filter((e) => e.id.startsWith("p-") || e.id.startsWith("w-"));
    let r = 0;
    let i = 0;
    for (let e = 0; e < t.length; e++)
      for (let n = e + 1; n < t.length; n++) t[e].group !== t[n].group && overlaps(t[e], t[n]) && r++;
    for (let e of t) for (let t of n) overlaps(e, t, 0.05) && i++;
    return {
      vv: r,
      vp: i,
    };
  }
  bodies() {
    let e: any = [];
    let t = {
      van: [2.45, 0.9],
      box: [5.5, 1.25],
      wing: [5.1, 1.25],
      reefer: [4.6, 1.2],
      trailer: [3.1, 1.25],
    };
    for (let n of this.vehicles) {
      if (!n.visible) continue;
      let [r, i]: any = t[n.kind];
      let a = n.tasks[0];
      let o = a?.k === "drive" ? a.route : null;
      let s = !!o && !o.done;
      let c = s && o ? o.vel : 0;
      let l = !s && (a?.k === "work" || n.walk.on);
      e.push({
        id: n.id,
        x: n.x,
        z: n.z,
        dx: Math.sin(n.heading),
        dz: Math.cos(n.heading),
        half: r,
        w: i,
        speed: c,
        parked: l,
        group: n.id,
      });
      n.kind === "trailer" &&
        e.push({
          id: `${n.id}:t`,
          x: n.trailer.x,
          z: n.trailer.z,
          dx: Math.sin(n.trailer.heading),
          dz: Math.cos(n.trailer.heading),
          half: 6.2,
          w: 1.25,
          speed: c,
          parked: l,
          group: n.id,
        });
    }
    for (let t of this.traffic.cars) {
      let n = HIGHWAY_LANES[t.lane];
      e.push({
        id: t.id,
        x: t.x,
        z: n.z + t.zOff,
        dx: n.dir,
        dz: 0,
        half: t.half,
        w: t.kind === "truck" ? 1.25 : 0.95,
        speed: t.v,
        parked: false,
        group: t.id,
      });
    }
    for (let t of this.forklifts)
      e.push({
        id: t.id,
        x: t.x,
        z: t.z,
        dx: Math.sin(t.heading),
        dz: Math.cos(t.heading),
        half: 1.7,
        w: 0.7,
        speed: t.kmh / 3.6,
        parked: false,
        group: t.id,
      });
    for (let t of this.life.movers) {
      if (t.kind === "drone") continue;
      let n = t.kind === "moto" ? 1 : t.kind === "robot" ? 0.45 : 0.25;
      let r = t.kind === "moto" ? 0.45 : t.kind === "robot" ? 0.35 : 0.3;
      e.push({
        id: t.id,
        x: t.x,
        z: t.z,
        dx: Math.sin(t.heading),
        dz: Math.cos(t.heading),
        half: n,
        w: r,
        speed: t.moving ? t.speed : 0,
        parked: t.kind !== "person" && t.pause > 1,
        group: t.id,
      });
    }
    return e;
  }
  mergeGap(e, t, n) {
    let r = t.leg.tag;
    if (r !== "exit" && r !== "approach") return 1 / 0;
    let i = t.leg.path.pts;
    let a = i[0];
    let o = i[i.length - 1];
    let s = r === "exit" ? o.z : a.z;
    let c = r === "exit" ? a.z : o.z;
    let l = r === "exit" ? a.x : o.x;
    if (Math.abs(c - HIGHWAY.z) < 8) return 1 / 0;
    let u = c < HIGHWAY.z;
    let d = e.kind === "van" ? 2.45 : e.kind === "trailer" ? 3.1 : e.kind === "reefer" ? 4.6 : 5.3;
    let f = e.z + Math.cos(e.heading) * d;
    if (
      !(r === "exit"
        ? u
          ? f < HIGHWAY.z0 - 0.3
          : f > HIGHWAY.z1 + 0.3
        : Math.abs(e.x - l) > 6 && (l - e.x) * Math.sin(e.heading) > 0)
    )
      return 1 / 0;
    let p = HIGHWAY_LANES.filter(
      (e) =>
        (u ? e.z < s + 0.1 && e.z > c : e.z > s - 0.1 && e.z < c) &&
        (r === "exit" || Math.abs(e.z - s) > 0.5),
    );
    for (let t of p)
      for (let i of n) {
        if (i.group === e.id || Math.abs(i.z - t.z) > 1.6 || i.speed < 0.3 || i.dx * t.dir < 0.7) continue;
        let n = (l - i.x) * t.dir;
        if (n > -(i.half + 4) && n < i.speed * 3.2 + 14) {
          this.mergeBlocker = i.group;
          let t = r === "exit" ? Math.abs((u ? HIGHWAY.z0 : HIGHWAY.z1) - f) : Math.abs(l - e.x) - 8;
          return Math.max(0, t);
        }
      }
    return 1 / 0;
  }
  crossGap(e, t, n, r) {
    if (!t.n || r === "exit" || r === "approach" || r === "highway") return 1 / 0;
    let i = HIGHWAY.z0;
    let a = HIGHWAY.z1;
    if (e.z > i - 0.3 && e.z < a + 0.3) return 1 / 0;
    let o = -1;
    let s = false;
    let c = e.z < i;
    for (let e = 0; e < t.n; e++) {
      let n = t.p[e * 4 + 1];
      if (o < 0) {
        if (n > i && n < a) o = e;
        else if (e > 30) break;
      } else if (n <= i || n >= a) {
        s = c ? n >= a : n <= i;
        break;
      }
    }
    if (o < 0 || !s || Math.abs(t.p[o * 4 + 3]) < 0.7) return 1 / 0;
    let l = t.p[o * 4];
    for (let t of n.near(l, HIGHWAY.z, 90, [])) {
      if (t.group === e.id || t.z < i - 1 || t.z > a + 1 || Math.abs(t.dx) < 0.7) continue;
      let n = (l - t.x) * Math.sign(t.dx);
      if (n > -(t.half + 4) && n < t.speed * 3.2 + 14) {
        this.mergeBlocker = t.group;
        return o;
      }
    }
    return 1 / 0;
  }
  nearZones(e, t) {
    return this.junctions.some((n) => inRectPad(e, t, n, 52));
  }
  junctions = relaxPositions(
    [
      ...[GJ_LANE_N.z, GJ_LANE_S.z, GJ_LANE.z, GJ_YARD.backZ, GJ_YARD.laneZ].map((e) => ({
        x: GJ_ENTRY.x,
        z: e,
      })),
      ...[
        (IN_LAYOUT.laneN.wb + IN_LAYOUT.laneN.eb) / 2,
        (IN_LAYOUT.laneS.wb + IN_LAYOUT.laneS.eb) / 2,
        ...IN_LAYOUT.docks,
      ].map((e) => ({
        x: IN_LAYOUT.entry.x,
        z: e,
      })),
      {
        x: IC_LAYOUT.entry.x,
        z: IC_LAYOUT.yard.z,
      },
      {
        x: INTERCHANGES.AP.x,
        z: (AP_LAYOUT.landIn + AP_LAYOUT.landOut) / 2,
      },
      {
        x: INTERCHANGES.DJ.x,
        z: (DJ_LAYOUT.landIn + DJ_LAYOUT.landOut) / 2,
      },
      {
        x: INTERCHANGES.BS.x,
        z: BS_LAYOUT.exitLane,
      },
      {
        x: INTERCHANGES.BS.x,
        z: BS_LAYOUT.truckLane,
      },
    ]
      .map((e) => ({
        x0: e.x - 7,
        x1: e.x + 7,
        z0: e.z - 4.5,
        z1: e.z + 4.5,
      }))
      .concat(
        ["GJ", "IC", "IN", "AP", "BS", "DJ"].map((e) => ({
          x0: INTERCHANGES[e].x - 12,
          x1: INTERCHANGES[e].x + 12,
          z0: HIGHWAY.z0 - 0.5,
          z1: HIGHWAY.z1 + 0.5,
        })),
      ),
  ).map((e) => ({
    ...e,
    res: new Map(),
  }));
  claimOf(e, t, n) {
    let r = (e, n) => inRect(e, n, t);
    let i: any = [];
    for (let e of n)
      for (let t of [-1, 0, 1]) i.push(e.x + e.dx * e.half * t, e.z + e.dz * e.half * t, e.dx, e.dz, e.w);
    let a = e.tasks[0];
    let o = a?.k === "drive" && a.route && !a.route.done ? a.route : null;
    if (o) {
      let e = n[0]?.w ?? 1;
      let t = false;
      for (let n = 0; n <= 40; n += 1) {
        let a = o.peek(n);
        if (!a) break;
        if (r(a.x, a.z)) {
          t = true;
          i.push(a.x, a.z, a.tx, a.tz, e);
        } else if (t) break;
      }
    }
    return i;
  }
  junctionRes(e, t, n, r, i, a) {
    let o = this.junctions;
    if (!o.some((e) => inRectPad(n.x, n.z, e, 34))) return 1 / 0;
    let s = i.get(e.id) ?? [n];
    let c = -1;
    let l = -1;
    let u: any = [];
    for (let n = 0; n <= 30 && n < t.n; n++) {
      let r = t.p[n * 4];
      let i = t.p[n * 4 + 1];
      if (c < 0) {
        let t = o.findIndex((e) => inRect(r, i, e));
        if (t < 0) continue;
        let a = o[t];
        if (a.res.has(e.id) || s.some((e) => vehicleInRect(e, a))) continue;
        c = t;
        l = n;
      }
      if (!inRect(r, i, o[c])) break;
      u.push(r, i, t.p[n * 4 + 2], t.p[n * 4 + 3]);
    }
    if (c < 0) return 1 / 0;
    let d = o[c];
    for (let t of this.vehicles) {
      if (t === e || !t.visible) continue;
      let r = i.get(t.id);
      if (!r || (!d.res.has(t.id) && !r.some((e) => vehicleInRect(e, d)))) continue;
      let o = `${t.id}#${c}`;
      let s = a.get(o);
      s || ((s = this.claimOf(t, d, r)), a.set(o, s));
      for (let e = 0; e < u.length; e += 4)
        for (let r = 0; r < s.length; r += 5) {
          let i = s[r] - u[e];
          let a = s[r + 1] - u[e + 1];
          let o = n.w + s[r + 4] + 0.3;
          if (!(i * i + a * a > o * o) && !(s[r + 2] * u[e + 2] + s[r + 3] * u[e + 3] > 0.82)) {
            this.resBlocker = t.id;
            return Math.max(0, l - 1);
          }
        }
    }
    l <= 4 && r > l + 2
      ? d.res.set(e.id, this.elapsed)
      : (this.softGap = Math.min(this.softGap, Math.max(0, l - 1)));
    return 1 / 0;
  }
  cleanJunctionRes(e) {
    let t = this.elapsed;
    for (let n of this.junctions) {
      let r = (e, t) => e > n.x0 && e < n.x1 && t > n.z0 && t < n.z1;
      for (let [i, a] of n.res) {
        let o = this.vehicles.find((e) => e.id === i);
        let s = e.get(i);
        let c = false;
        if (o && o.visible && s) {
          if (s.some((e) => vehicleInRect(e, n))) c = true;
          else {
            let e = o.tasks[0];
            let n = e?.k === "drive" && e.route && !e.route.done ? e.route : null;
            if (n && (o.cap >= 0.3 || t - a < 5))
              for (let e = 0; e <= 8; e += 1) {
                let t = n.peek(s[0].half + e);
                if (!t) break;
                if (r(t.x, t.z)) {
                  c = true;
                  break;
                }
              }
          }
        }
        c || n.res.delete(i);
      }
    }
  }
  junctionGap(e, t, n, r = t.half * 2) {
    if (!Number.isFinite(n)) return 1 / 0;
    for (let i of this.junctions) {
      if (!inRectPad(t.x, t.z, i, 52) || inRect(t.x, t.z, i)) continue;
      let a = -1;
      let o = -1;
      for (let t = 0; t < e.n; t++) {
        let n = inRect(e.p[t * 4], e.p[t * 4 + 1], i);
        if ((n && a < 0 && (a = t), !n && a >= 0)) {
          o = t;
          break;
        }
      }
      if (!(a < 0 || o < 0) && n < o + r + 1.5) return Math.max(0, a - 1);
    }
    return 1 / 0;
  }
  softGap = 1 / 0;
  resBlocker: any = null;
  mergeBlocker: any = null;
  stepAvoid(e) {
    let t = this.bodies();
    let n = new SpatialGrid(t);
    let r = new Map();
    for (let e of t) r.has(e.group) || r.set(e.group, e);
    let i = new Map(this.vehicles.map((e) => [e.id, e]));
    let a = new Map();
    for (let e of t) {
      let t = a.get(e.group);
      t ? t.push(e) : a.set(e.group, [e]);
    }
    this.cleanJunctionRes(a);
    let o = new Map();
    let s: any = [];
    let c = (e) => Math.min(40, 8 + e * 3);
    for (let l of this.vehicles) {
      let u = l.tasks[0];
      let d = u?.k === "drive" ? u.route : null;
      let f = r.get(l.id);
      if (!f || !d || d.done) {
        l.cap = 1 / 0;
        l.blockedT = 0;
        l.room = 0;
        l.waitFor = null;
        continue;
      }
      l.ghostT > 0 && (l.ghostT -= e);
      let p = (e) =>
        (l.passing !== null && e.group === l.passing && Math.abs(l.swerve) >= 1.75) ||
        (l.ghostT > 0 && e.speed < 0.2);
      let m = this.nearZones(l.x, l.z);
      let h = scanAhead(
        f,
        (e) => d.peek(e),
        n,
        m ? Math.max(c(d.vel), Math.min(40, vehicleHalfLen(l) + 20)) : c(d.vel),
        {
          front: f.half,
          lateral: l.swerve,
          ignore: p,
        },
      );
      let ee = Math.sin(l.heading);
      let g = Math.cos(l.heading);
      {
        let e: any = h.hit ? i.get(h.hit.group) : undefined;
        e &&
          Math.abs(e.swerve) > 1 &&
          Math.sin(e.heading) * ee + Math.cos(e.heading) * g < -0.5 &&
          (h.gap = Math.max(0, h.gap - 10));
      }
      let _ = m ? packBlockers(d, f.half) : blockerBuf;
      this.softGap = 1 / 0;
      this.mergeBlocker = null;
      let te = Math.min(this.mergeGap(l, d, t), this.crossGap(l, _, n, d.leg.tag ?? ""));
      let ne = this.mergeBlocker;
      if (
        h.hit &&
        h.hit.parked &&
        l.passing === null &&
        h.gap < 8 &&
        d.vel < 0.5 &&
        d.remaining() < h.gap + h.hit.half * 2 + 10
      ) {
        d.done = true;
        l.cap = 1 / 0;
        l.blockedT = 0;
        continue;
      }
      if (
        h.hit &&
        h.hit.parked &&
        l.passing === null &&
        l.blockedT > 1.2 &&
        h.gap < 16 &&
        d.leg.tag === "town"
      ) {
        let e = h.hit.group;
        scanAhead(f, (e) => d.peek(e), n, 70, {
          front: f.half,
          lateral: 3.3,
          ignore: (t) => t.group === e,
        }).gap > 65 && ((l.passing = e), (l.swerveT = 3.3), this.avoidStats.passing++);
      }
      if (l.passing) {
        let e = r.get(l.passing);
        let t = e ? (e.x - l.x) * ee + (e.z - l.z) * g : -1 / 0;
        (!e ||
          t < -(e.half + f.half + 1.5) ||
          (t > e.half + f.half - 0.5 &&
            (e.speed > 1.5 || (h.hit && h.hit.group !== l.passing && h.gap < 20)))) &&
          ((l.passing = null), (l.swerveT = 0));
      }
      let re: any = h.hit ? i.get(h.hit.group) : undefined;
      let ie = h.hit ? (re ? re.room : h.hit.speed > 2 ? 1 / 0 : 0) : 1 / 0;
      let ae = Math.min(h.gap + ie, te);
      let oe = this.junctionGap(_, f, ae, vehicleHalfLen(l));
      let se = Math.min(
        e * 1.6 * 3.3,
        Math.max(Math.abs(d.vel) * e * 0.55, l.passing !== null || l.swerve > 0.02 ? e * 0.8 : 0),
      );
      if (!l.swerveT && l.swerve > 0.02) {
        let e = scanAhead(f, (e) => d.peek(e), n, 10, {
          front: f.half,
          lateral: 0,
        });
        e.hit && e.hit.parked && ((l.passing = e.hit.group), (l.swerveT = 3.3));
      }
      l.swerve += Math.max(-se, Math.min(se, l.swerveT - l.swerve));
      !l.swerveT && Math.abs(l.swerve) < 0.02 && (l.swerve = 0);
      this.resBlocker = null;
      let ce = this.junctionRes(l, _, f, Math.min(h.gap, te, oe), a, o);
      let le = Math.min(h.gap, te, oe, ce);
      let ue =
        le === h.gap
          ? (h.hit?.group ?? null)
          : le === te && ne
            ? ne
            : le === ce
              ? this.resBlocker
              : le === oe
                ? (h.hit?.group ?? null)
                : null;
      l.releaseT > 0 && ((l.releaseT -= e), (le = h.gap), (ue = h.hit?.group ?? null));
      l.soft = this.softGap;
      l.waitFor = ue;
      s.push({
        key: l.id,
        body: f,
        gap: le,
        hit: h.gap <= le ? h.hit : null,
        graze: h.graze,
        v: l,
        set: (e) => {
          l.cap = e;
        },
        ahead: (e) => d.peek(f.half + e),
        phys: h.gap,
        wait: ue,
      });
    }
    for (let e of this.traffic.cars) {
      let t = HIGHWAY_LANES[e.lane];
      let i = r.get(e.id);
      if (!i) continue;
      let a = nearestAhead(i, t.z, t.dir, e.half, c(e.v), n);
      if (a.hit && a.gap < 30 && a.hit.speed < 2 && !e.zOff) {
        let r = HIGHWAY_LANES.findIndex((n, r) => r !== e.lane && n.dir === t.dir);
        let o = HIGHWAY_LANES[r];
        n
          .near(e.x, o.z, 40, [])
          .some(
            (t) =>
              t.group !== e.id &&
              Math.abs(t.z - o.z) < 2.6 &&
              (t.x - e.x) * o.dir > -(t.half + e.half + 12) &&
              (t.x - e.x) * o.dir < t.half + e.half + 22,
          ) || (this.traffic.changeLane(e, r), (a = nearestAhead(i, o.z, o.dir, e.half, c(e.v), n)));
      }
      let o = HIGHWAY_LANES[e.lane];
      s.push({
        key: e.id,
        body: i,
        gap: a.gap,
        hit: a.hit,
        graze: a.graze,
        v: null,
        phys: a.gap,
        wait: a.hit?.group ?? null,
        set: (t) => {
          e.cap = t;
        },
        ahead: (t) => ({
          x: e.x + o.dir * (e.half + t),
          z: o.z,
          tx: o.dir,
          tz: 0,
        }),
      });
    }
    for (let t of this.life.movers) {
      if (t.kind !== "moto" && t.kind !== "robot") continue;
      let i = r.get(t.id);
      if (!i) continue;
      t.ghostT > 0 && (t.ghostT -= e);
      let a = scanAhead(i, (e) => this.life.ahead(t, e), n, c(t.speed), {
        front: i.half,
        ignore: t.ghostT > 0 ? (e) => e.speed < 0.2 : undefined,
      });
      s.push({
        key: t.id,
        body: i,
        gap: a.gap,
        hit: a.hit,
        graze: a.graze,
        v: null,
        mover: t,
        phys: a.gap,
        wait: a.hit?.group ?? null,
        set: (e) => {
          t.cap = t.ghostT > 0 ? Math.min(e, 2) : e;
        },
        ahead: (e) => this.life.ahead(t, i.half + e),
      });
    }
    let l = new Map(s.map((e) => [e.key, e]));
    let u = (e) => {
      if (e.path) return e.path;
      let t: any = [];
      for (let n = 0; n <= 24; n += 2) {
        let r = e.ahead(n);
        if (!r) break;
        t.push(r.x, r.z, r.tx, r.tz);
      }
      e.path = t;
      return t;
    };
    for (let e of s) {
      if (!e.hit || e.gap > 30) continue;
      let t: any = l.get(e.hit.group);
      if (!((t && t.body.speed < 0.5) || (!t && e.hit.speed < 0.2))) continue;
      let n = s.filter(
        (t) =>
          t !== e &&
          t.key !== e.hit.group &&
          Math.abs(t.body.x - e.body.x) < 45 &&
          Math.abs(t.body.z - e.body.z) < 45,
      );
      if (!n.length) continue;
      let r = 1 / 0;
      for (let t = 0; t <= Math.min(e.gap, 24) && r === 1 / 0; t += 1.5) {
        let i = e.ahead(t);
        if (!i) break;
        for (let a of n) {
          let n = u(a);
          let o = e.body.w + a.body.w + 0.2;
          for (let e = 0; e < n.length; e += 4) {
            let a = n[e] - i.x;
            let s = n[e + 1] - i.z;
            if (!(a * a + s * s > o * o) && !(Math.abs(n[e + 2] * i.tx + n[e + 3] * i.tz) > 0.82)) {
              r = t;
              break;
            }
          }
          if (r !== 1 / 0) break;
        }
      }
      r > 1.5 && r < e.gap && (e.gap = Math.max(0, r - 1.5 + 1.6));
    }
    let d = new Map(s.map((e) => [e.key, e]));
    let f = new Set();
    for (let e of s) {
      if (!e.hit || f.has(e.key)) continue;
      let t = [e];
      let n: any = d.get(e.hit.group);
      for (; n && n.hit && t.length < 12 && !t.includes(n);) {
        t.push(n);
        n = d.get(n.hit.group);
      }
      if (!n || n !== e) continue;
      for (let e of t) f.add(e.key);
      let r = t.filter((e) => e.graze);
      if (!r.length) continue;
      let i = this.elapsed;
      let a = (e) => (e.v?.passing ? 2 : 0) + +((this.rightOfWay.get(e.key) ?? 0) > i);
      let o = r[0];
      for (let e of r) {
        let t = a(e);
        let n = a(o);
        (t > n ||
          (t === n &&
            (e.gap > o.gap + 0.5 ||
              (Math.abs(e.gap - o.gap) <= 0.5 &&
                (e.body.speed > o.body.speed || (e.body.speed === o.body.speed && e.key < o.key)))))) &&
          (o = e);
      }
      this.rightOfWay.set(o.key, i + 4);
      o.gap = 1 / 0;
      o.hit = null;
      this.avoidStats.yields++;
    }
    {
      let t = new Map(s.map((e) => [e.key, e]));
      let n = new Set();
      for (let r of s) {
        if (!r.wait || n.has(r.key)) continue;
        let i = [r];
        let a: any = t.get(r.wait);
        for (; a && a.wait && i.length < 16 && !i.includes(a);) {
          i.push(a);
          a = t.get(a.wait);
        }
        if (a !== r) continue;
        for (let e of i) n.add(e.key);
        let o = `w:${i
          .map((e) => e.key)
          .sort()
          .join("|")}`;
        if (!i.some((e) => e.v || e.mover)) {
          if (i.every((e) => e.body.speed < 0.3)) {
            let e = (e) => {
              let t = e.ahead(0);
              return t ? e.body.x * t.tx + e.body.z * t.tz : 0;
            };
            let t = i.reduce((t, n) => (e(n) > e(t) ? n : t));
            t.gap = 1 / 0;
            t.hit = null;
            this.avoidStats.yields++;
          }
          continue;
        }
        if (!i.every((e) => e.gap < 3 && e.body.speed < 0.3)) {
          this.stuckCycles.delete(o);
          continue;
        }
        let s = (this.stuckCycles.get(o) ?? 0) + e;
        if ((this.stuckCycles.set(o, s), s < 12)) continue;
        this.stuckCycles.delete(o);
        let c = i.filter((e) => e.v && (e.phys ?? 0) > 3 && e.gap < (e.phys ?? 0) - 0.5);
        if (c.length) {
          let e = c.reduce((e, t) => ((t.phys ?? 0) > (e.phys ?? 0) ? t : e));
          e.v.releaseT = 6;
          e.gap = e.phys ?? 1 / 0;
          this.avoidStats.releases++;
          continue;
        }
        let l = i.filter((e) => e.mover);
        let u = (l.length ? l : i.filter((e) => e.v)).reduce((e, t) => (t.key < e.key ? t : e));
        u.v && ((u.v.ghostT = 6), (u.v.releaseT = 6));
        u.mover && (u.mover.ghostT = 6);
        u.gap = -1;
        this.avoidStats.ghosts++;
      }
    }
    this.debugWaits &&
      (this.lastWaits = s.map((e) => ({
        key: e.key,
        wait: e.wait ?? null,
        gap: e.gap,
        phys: e.phys ?? 0,
        speed: e.body.speed,
        x: e.body.x,
        z: e.body.z,
      })));
    let p = 0;
    for (let t of s) {
      let n = t.gap === -1 ? 2 : speedForGap(t.gap, t.hit && t.hit.w < 0.5 ? 2.2 : 1.6);
      t.set(n);
      n < 0.3 && p++;
      let r = t.v;
      if (!r) continue;
      r.ghostT > 0 && n > 3 && t.set(3);
      r.room = t.gap === -1 ? 1 / 0 : Math.max(0, Math.min(t.gap, r.soft) - 1.6);
      r.blockedT = n < 0.3 ? r.blockedT + e : 0;
      let i = t.hit ? d.has(t.hit.group) : false;
      r.blockedT > 18 &&
        r.ghostT <= 0 &&
        t.hit &&
        t.hit.speed < 0.2 &&
        !i &&
        ((r.ghostT = 6), (r.blockedT = 0), this.avoidStats.ghosts++);
    }
    this.avoidStats.stopped = p;
  }
  legFactor(e, t) {
    if (!t) return 1;
    if (e.kind === "van" && e.site === "TW") return this.linkFactor.town_gate;
    let n = linkOfLeg(t);
    return n ? this.linkFactor[n] : 1;
  }
  addIncident(e, t, n: any = null, r = 150) {
    let i = {
      id: this.incidentSeq++,
      time: this.clock,
      text: e,
      source: t,
      truth: n,
      ai: null,
      status: "pending",
      state: "reading",
      applied: null,
      decision: JEV.on
        ? tr("Jev 판독 중", "Jev reading", "Jev กำลังอ่าน")
        : tr("기본 규칙 확인 중", "Checking default rules", "กำลังตรวจกฎเริ่มต้น"),
      until: 0,
      duration: r,
    };
    this.incidents.unshift(i);
    this.incidents.length > 16 && this.incidents.pop();
    this.onIncident ? this.onIncident(i) : this.resolveIncident(i, null);
    return i;
  }
  resolveIncident(e, t) {
    if (((e.ai = t), (e.status = t ? "ready" : "error"), !t)) {
      e.state = "confirm";
      e.decision = JEV.on
        ? tr(
            "판독 실패 → 관제사 확인 대기",
            "Reading failed → awaiting controller check",
            "อ่านไม่สำเร็จ → รอผู้ควบคุมตรวจสอบ",
          )
        : tr(
            "Jev 꺼짐 → 관제사 확인 대기",
            "Jev off → awaiting controller check",
            "Jev ปิด → รอผู้ควบคุมตรวจสอบ",
          );
      return;
    }
    if (t.link === "none" || !INCIDENT_LINKS.includes(t.link)) {
      e.state = "ignored";
      e.decision = tr(
        "우리 운행 구간 밖 → 조치 없음",
        "Outside our routes → no action",
        "นอกเส้นทางของเรา → ไม่ต้องดำเนินการ",
      );
      return;
    }
    let n = t.link;
    if (t.impact < 0.5) {
      let t = this.incidents.filter((t) => t !== e && t.state === "active" && t.applied?.link === n);
      t.forEach((e) => {
        e.state = "cleared";
        e.decision += tr(" · 해제됨", " · cleared", " · คลี่คลายแล้ว");
      });
      e.state = "info";
      e.decision = t.length
        ? tr(
            `${LINK_NAMES[n]} 정상화 → 제한 해제`,
            `${LINK_NAMES[n]} back to normal → limits lifted`,
            `${LINK_NAMES[n]} กลับสู่ปกติ → ยกเลิกข้อจำกัด`,
          )
        : tr(`${LINK_NAMES[n]} 영향 없음`, `${LINK_NAMES[n]} no impact`, `${LINK_NAMES[n]} ไม่มีผลกระทบ`);
      this.recomputeLinks();
      return;
    }
    if (t.linkConfidence < 0.6 || t.impactConfidence < 0.4) {
      e.state = "confirm";
      e.decision = tr(
        `${LINK_NAMES[n]}?(신뢰도 낮음) → 관제사 확인 대기`,
        `${LINK_NAMES[n]}? (low confidence) → awaiting controller check`,
        `${LINK_NAMES[n]}? (ความมั่นใจต่ำ) → รอผู้ควบคุมตรวจสอบ`,
      );
      return;
    }
    this.activateIncident(e, n, t.impact);
  }
  confirmIncident(e, t) {
    let n = this.incidents.find((t) => t.id === e);
    if (!n || n.state !== "confirm") return;
    let r =
      n.ai && INCIDENT_LINKS.includes(n.ai.link)
        ? n.ai.link
        : n.truth && n.truth.link !== "none"
          ? n.truth.link
          : null;
    if (!t || !r) {
      n.state = "ignored";
      n.decision = tr(
        "관제사 판단 → 조치 없음",
        "Controller decision → no action",
        "ผู้ควบคุมตัดสิน → ไม่ต้องดำเนินการ",
      );
      return;
    }
    this.activateIncident(n, r, Math.max(1, n.ai?.impact ?? 2));
  }
  activateIncident(e, t, n) {
    e.state = "active";
    e.applied = {
      link: t,
      impact: n,
    };
    e.until = this.elapsed + (e.duration || 150);
    let r = incidentSpeedFactor(n);
    let i = this.vehicles.filter((e) => e.visible && e.route && !e.route.done && this.routeHits(e, t)).length;
    e.decision =
      t === "town_gate"
        ? n >= 2.5
          ? tr(
              "정문 진입 불가 → 후문 진입 · 단지 안 서행",
              "Main gate blocked → use back gate · slow inside the complex",
              "ประตูหลักถูกปิดกั้น → ใช้ประตูหลัง · วิ่งช้าในโครงการ",
            )
          : tr(
              `단지 안 서행 ${Math.round(r * 100)}%`,
              `Slow inside the complex ${Math.round(r * 100)}%`,
              `วิ่งช้าในโครงการ ${Math.round(r * 100)}%`,
            )
        : t === "port_crane"
          ? n >= 2.5
            ? tr(
                "크레인 최저 속도(30%) 운전 · 선석 계획 지연",
                "Cranes at minimum speed (30%) · berth plan delayed",
                "เครนทำงานที่ความเร็วต่ำสุด (30%) · แผนท่าเทียบล่าช้า",
              )
            : tr(
                `안벽·야드 크레인 속도 ${Math.round(Math.max(0.3, r) * 100)}%로 제한`,
                `Quay and yard cranes limited to ${Math.round(Math.max(0.3, r) * 100)}% speed`,
                `จำกัดเครนหน้าท่าและเครนลานที่ความเร็ว ${Math.round(Math.max(0.3, r) * 100)}%`,
              )
          : tr(
              `${LINK_NAMES[t]} 속도 ${Math.round(r * 100)}%${n >= 2.5 ? " · 통제 구간은 남은 차로로 서행" : ""} · 운행 중 ${i}대 도착 예정 다시 계산`,
              `${LINK_NAMES[t]} speed ${Math.round(r * 100)}%${n >= 2.5 ? " · closed section: slow in remaining lanes" : ""} · ETA recalculated for ${i} moving ${plural(i, "vehicle")}`,
              `${LINK_NAMES[t]} ความเร็ว ${Math.round(r * 100)}%${n >= 2.5 ? " · ช่วงปิดถนน: วิ่งช้าในเลนที่เหลือ" : ""} · คำนวณเวลาถึงใหม่ให้รถที่กำลังวิ่ง ${i} คัน`,
            );
    this.recomputeLinks();
  }
  routeHits(e, t) {
    if (t === "town_gate") return e.kind === "van" && e.site === "TW";
    let n = e.tasks.find((e) => e.k === "drive");
    return !!n && n.k === "drive" && n.legs.some((e) => linkOfLeg(e) === t);
  }
  recomputeLinks() {
    for (let e of INCIDENT_LINKS) this.linkFactor[e] = 1;
    for (let e of this.incidents)
      e.state === "active" &&
        e.applied &&
        (this.linkFactor[e.applied.link] = Math.min(
          this.linkFactor[e.applied.link],
          incidentSpeedFactor(e.applied.impact),
        ));
    this.port.windFactor = Math.max(0.3, this.linkFactor.port_crane);
  }
  stepIncidents(e) {
    let t = false;
    for (let e of this.incidents)
      e.state === "active" &&
        this.elapsed > e.until &&
        ((e.state = "cleared"), (e.decision += tr(" · 해제됨", " · cleared", " · คลี่คลายแล้ว")), (t = true));
    if (t) this.recomputeLinks();
    // the canned incident feed was mock data: incidents now only come from controller input
    return;
    if ((this.incidentTimer -= e), this.incidentTimer <= 0) {
      this.incidentTimer = 150 + rngWorld() * 110;
      let e = new Set(this.incidents.slice(0, 5).map((e) => e.text));
      let t = INCIDENT_FEED.filter((t) => !e.has(t.text));
      let n = pickOne(t.length ? t : INCIDENT_FEED, rngWorld);
      this.addIncident(
        n.text,
        n.source,
        {
          link: n.link,
          impact: n.impact,
        },
        n.dur,
      );
    }
  }
  once(e, t) {
    this.reported.has(e) || (this.reported.add(e), t());
  }
  reportScan = 0;
  stepReports(e) {
    if (((this.reportScan += e), this.reportScan < 0.5)) return;
    e = this.reportScan;
    this.reportScan = 0;
    for (let e of this.forklifts)
      e.battery < 24 &&
        e.status !== "charging" &&
        this.once(`bat-${e.id}-${Math.floor(this.clock / 3600)}`, () =>
          this.addReport(
            e.site,
            tr(`지게차 ${e.id}`, `Forklift ${e.id}`, `โฟล์คลิฟต์ ${e.id}`),
            tr(
              `${e.id} 배터리 ${Math.round(e.battery)}% 경고등 깜빡여요. 충전기 비면 바로 충전할게요`,
              `${e.id} battery at ${Math.round(e.battery)}%, warning light is blinking. I'll charge it as soon as a charger is free`,
              `แบตเตอรี่ของ ${e.id} เหลือ ${Math.round(e.battery)}% ไฟเตือนกะพริบอยู่ จะนำไปชาร์จทันทีที่แท่นชาร์จว่าง`,
            ),
          ),
        );
    for (let e of this.vehicles)
      e.visible &&
        e.phase === "waiting" &&
        this.once(`wait-${e.id}-${e.trip}`, () =>
          this.addReport(
            e.site,
            tr(`간선 기사 ${e.driver}`, `Linehaul driver ${e.driver}`, `คนขับสายหลัก ${e.driver}`),
            tr(
              `${e.id} ${e.site === "GJ" ? "곤지암" : e.site === "IN" ? "인천" : "이천"} 도크 빈자리 없어서 대기 중입니다`,
              `${e.id} is waiting, no free dock at ${e.site === "GJ" ? "Gonjiam" : e.site === "IN" ? "Incheon" : "Icheon"}`,
              `${e.id} กำลังรอ ไม่มีด็อกว่างที่${e.site === "GJ" ? "กนจีอัม" : e.site === "IN" ? "อินชอน" : "อีชอน"}`,
            ),
          ),
        );
    let t = this.inSlots.reduce((e, t) => e + t.held, 0);
    if (
      (t > 200 &&
        this.once(`held-${Math.floor(this.clock / 1800)}`, () =>
          this.addReport(
            "IN",
            tr("휠소터", "Wheel sorter", "เครื่องคัดแยกแบบล้อ"),
            tr(
              `인천 슈트 대기 물량이 ${t * 8}박스까지 쌓였어요. 기사님 복귀가 늦어지고 있습니다`,
              `Up to ${t * 8} boxes are now waiting in the Incheon chutes. Drivers are late getting back`,
              `ตอนนี้มีกล่องรออยู่ในชูตอินชอนถึง ${t * 8} กล่อง คนขับกลับมาช้า`,
            ),
          ),
        ),
      (this.reportTimer -= e),
      this.reportTimer <= 0)
    ) {
      this.reportTimer = 26 + rngWorld() * 22;
      let e = new Set(this.reports.slice(0, 10).map((e) => e.text));
      let t = SITE_REPORTS.filter((t) => !e.has(t.text));
      let n = pickOne(t.length ? t : SITE_REPORTS, rngWorld);
      this.addReport(n.site, n.source, n.text);
    }
  }
  vehicle(e) {
    return this.vehicles.find((t) => t.id === e);
  }
  forklift(e) {
    return this.forklifts.find((t) => t.id === e);
  }
  locate(e, t) {
    if (e === "mover") {
      let e = this.life.movers.find((e) => e.id === t);
      return e
        ? {
            x: e.x,
            y: e.kind === "drone" ? e.y : 1,
            z: e.z,
          }
        : null;
    }
    if (e === "robot") {
      let e = this.robots.find((e) => e.id === t);
      return e
        ? {
            x: e.x,
            y: 0.8,
            z: e.z,
          }
        : null;
    }
    if (e === "equip") {
      let e = this.djwh.equipById(t);
      return e
        ? {
            x: e.x,
            y: 1.6,
            z: e.z,
          }
        : null;
    }
    if (e === "vehicle") {
      let e = this.vehicle(t);
      return !e || !e.visible
        ? null
        : e.kind === "trailer"
          ? {
              x: (e.x + e.trailer.x) / 2,
              y: 4.2,
              z: (e.z + e.trailer.z) / 2,
            }
          : {
              x: e.x,
              y: e.kind === "van" ? 2.6 : 3.9,
              z: e.z,
            };
    }
    if (e === "forklift") {
      let e = this.forklift(t);
      return e
        ? {
            x: e.x,
            y: 2.3,
            z: e.z,
          }
        : null;
    }
    if (e === "pallet") {
      let e = this.pallets.get(t);
      return e
        ? e.state === "staged" || e.state === "line"
          ? {
              x: e.x,
              y: 1.4,
              z: e.z,
            }
          : e.state === "onFork" && e.forkliftId
            ? this.locate("forklift", e.forkliftId)
            : e.state === "onTruck" && e.vehicleId
              ? this.locate("vehicle", e.vehicleId)
              : null
        : null;
    }
    if (e === "charger") {
      let e = this.chargers.find((e) => e.id === t);
      return e
        ? {
            x: e.x,
            y: 1.6,
            z: e.z,
          }
        : null;
    }
    if (e === "dock") {
      let e = this.docks.find((e) => e.id === t);
      if (e)
        return {
          x: e.x,
          y: 5,
          z: GJ_BUILDING.z1,
        };
      let n = this.bays.find((e) => e.id === t);
      if (n)
        return {
          x: n.x,
          y: 1,
          z: 9,
        };
      let r = this.slots.find((e) => e.id === t);
      if (r)
        return {
          x: r.x,
          y: 1,
          z: r.side === "N" ? GJ_CHUTE_Z_N : GJ_CHUTE_Z_S,
        };
      let i = this.icBays.find((e) => e.id === t);
      if (i)
        return {
          x: i.x,
          y: 1,
          z: IC_LAYOUT.bayZ,
        };
      let a = this.icReefers.find((e) => e.id === t);
      if (a)
        return {
          x: a.x,
          y: 1,
          z: IC_LAYOUT.reeferZ,
        };
      let o = this.inDocks.findIndex((e) => e.id === t);
      if (o >= 0)
        return {
          x: IN_LAYOUT.boxX,
          y: 1,
          z: IN_LAYOUT.docks[o],
        };
      let s = this.inSlots.find((e) => e.id === t);
      return s
        ? {
            x: s.x,
            y: 1,
            z: s.side === "N" ? IN_LAYOUT.vanNZ : IN_LAYOUT.vanSZ,
          }
        : null;
    }
    if (e === "sorter")
      return t === "S2"
        ? {
            x: -470,
            y: 2,
            z: IN_LAYOUT.conv.z,
          }
        : t === "X1"
          ? {
              x: -8,
              y: 2,
              z: -26,
            }
          : {
              x: 34,
              y: 2,
              z: GJ_BELT.z,
            };
    if (e === "story") {
      let e = this.journeyPos(t);
      return {
        x: e.x,
        y: e.y,
        z: e.z,
      };
    }
    if (e === "aircraft") {
      let e = this.airport.aircraft.find((e) => e.id === t);
      return e
        ? {
            x: e.x,
            y: e.y + 6,
            z: e.z,
          }
        : null;
    }
    if (e === "crane") {
      let [e, n]: any = t.split("-");
      let r = Number(n);
      return e === "sts"
        ? this.port.sts[r]
          ? {
              x: this.port.sts[r].x,
              y: 2,
              z: PORT_LAYOUT.handZ + 6,
            }
          : null
        : e === "armg"
          ? this.port.armgs[r]
            ? {
                x: PORT_LAYOUT.blocks[r >> 1],
                y: 2,
                z: this.port.armgs[r].z,
              }
            : null
          : e === "agv" && this.port.agvs[r]
            ? {
                x: this.port.agvs[r].x,
                y: 2,
                z: this.port.agvs[r].z,
              }
            : null;
    }
    return null;
  }
})();
