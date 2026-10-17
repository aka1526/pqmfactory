import { tr } from "@/lib/i18n";

/** CNC machine families on the shop floor. */
export type MachineKind =
  | "lathe"
  | "drill"
  | "planer"
  | "facing"
  | "boring"
  | "welding"
  | "cutting"
  | "grinding"
  | "polishing";

/** Buildings and site areas that machines stand in or next to. */
export type StructureKind =
  | "hall"
  | "room"
  | "office"
  | "building"
  | "parking"
  // site objects
  | "road"
  | "tree"
  | "guard"
  | "car"
  | "forklift"
  | "stairs"
  | "fence"
  | "shelf"
  | "shelfMulti"
  | "barfeed"
  | "walkway"
  | "companysign"
  // people and office furniture
  | "workerM"
  | "workerF"
  | "mechanic"
  | "technician"
  | "supervisor"
  | "deskworker"
  | "pcdesk"
  | "workdesk"
  | "copier";

export type ItemKind = MachineKind | StructureKind;

export type MachineSpec = {
  kind: MachineKind;
  label: string;
  /** Footprint in metres (x by z) before rotation. */
  w: number;
  d: number;
  /** Height of the status lamp above the floor. */
  top: number;
  color: string;
  /** How many of this family the plant has by default. The nine defaults add up to 339. */
  count: number;
};

export const MACHINES: Record<MachineKind, MachineSpec> = {
  lathe: {
    kind: "lathe",
    label: tr("선반", "Lathe (turning)", "เครื่องกลึง"),
    w: 3.2,
    d: 1.6,
    top: 2.1,
    color: "#2F55E6",
    count: 85,
  },
  facing: {
    kind: "facing",
    label: tr("면삭 밀링", "Facing mill", "เครื่องปาดหน้า"),
    w: 2.6,
    d: 2.2,
    top: 2.6,
    color: "#13A39A",
    count: 40,
  },
  drill: {
    kind: "drill",
    label: tr("드릴링", "Drilling", "เครื่องเจาะ"),
    w: 1.6,
    d: 1.6,
    top: 2.7,
    color: "#7A5CFF",
    count: 45,
  },
  boring: {
    kind: "boring",
    label: tr("보링", "Boring", "เครื่องคว้าน"),
    w: 3,
    d: 2.4,
    top: 3,
    color: "#D97706",
    count: 35,
  },
  planer: {
    kind: "planer",
    label: tr("평삭기", "Planer", "เครื่องไส"),
    w: 4,
    d: 2,
    top: 2.5,
    color: "#5B6B90",
    count: 22,
  },
  welding: {
    kind: "welding",
    label: tr("용접", "Welding cell", "เครื่องเชื่อม"),
    w: 2.4,
    d: 2,
    top: 2.4,
    color: "#F2B92B",
    count: 24,
  },
  cutting: {
    kind: "cutting",
    label: tr("절단", "Cutting", "เครื่องตัด"),
    w: 4,
    d: 2.2,
    top: 1.7,
    color: "#E2463C",
    count: 32,
  },
  grinding: {
    kind: "grinding",
    label: tr("연삭", "Grinding", "เครื่องเจียร"),
    w: 2.2,
    d: 1.6,
    top: 1.9,
    color: "#3E9A5A",
    count: 38,
  },
  polishing: {
    kind: "polishing",
    label: tr("연마 버핑", "Polishing / buffing", "เครื่องขัดเงา"),
    w: 2.4,
    d: 1.6,
    top: 2,
    color: "#C2418C",
    count: 18,
  },
};

export const MACHINE_KINDS = Object.keys(MACHINES) as MachineKind[];
export const TARGET_MACHINES = MACHINE_KINDS.reduce((n, k) => n + MACHINES[k].count, 0);

export type StructureSpec = {
  kind: StructureKind;
  label: string;
  /** Default footprint and wall height in metres. */
  w: number;
  d: number;
  h: number;
  color: string;
  roof: string;
  /** Default number of storeys for multi-storey blocks (office, building). */
  floors?: number;
  /** "site" marks small objects placed around the plant (road, tree, car ...). */
  group?: "site";
  /** Which sides the user may resize: both (default), only the length, or none. */
  resize?: "both" | "length" | "none";
  /** Catalog section for site objects that are people or office furniture. */
  section?: "people" | "furniture";
};

export const STRUCTURES: Record<StructureKind, StructureSpec> = {
  hall: {
    kind: "hall",
    label: tr("단층 공장동", "Single-storey factory hall", "อาคารโรงงานชั้นเดียว"),
    w: 60,
    d: 40,
    h: 8,
    color: "#E3E8F2",
    roof: "#3A60EE",
  },
  room: {
    kind: "room",
    label: tr("실내 구역 · 방", "Room / indoor area", "ห้อง / พื้นที่ภายใน"),
    w: 16,
    d: 8,
    h: 1.4,
    color: "#C9D6F2",
    roof: "#8FA6E0",
  },
  office: {
    kind: "office",
    label: tr("사무동", "Office", "สำนักงาน"),
    w: 30,
    d: 14,
    h: 7,
    color: "#F1F3F9",
    roof: "#1F45E0",
    floors: 3,
  },
  building: {
    kind: "building",
    label: tr("부속 건물", "Building", "ตึก / อาคารประกอบ"),
    w: 24,
    d: 18,
    h: 9,
    color: "#EDE6DC",
    roof: "#5B6B90",
    floors: 2,
  },
  parking: {
    kind: "parking",
    label: tr("주차장", "Parking lot", "ลานจอดรถ"),
    w: 30,
    d: 30,
    h: 0,
    color: "#C3CBDD",
    roof: "#C3CBDD",
  },
  road: {
    kind: "road",
    label: tr("아스팔트 도로", "Asphalt road", "ถนนลาดยาง"),
    w: 30,
    d: 7,
    h: 0.1,
    color: "#C5CBDA",
    roof: "#C5CBDA",
    group: "site",
  },
  tree: {
    kind: "tree",
    label: tr("나무", "Tree", "ต้นไม้"),
    w: 2.4,
    d: 2.4,
    h: 4.2,
    color: "#4FA35C",
    roof: "#4FA35C",
    group: "site",
    resize: "none",
  },
  guard: {
    kind: "guard",
    label: tr("경비 초소", "Security guard post", "ป้อม รปภ."),
    w: 5,
    d: 3,
    h: 2.8,
    color: "#F4F6FB",
    roof: "#1F45E0",
    group: "site",
    resize: "none",
  },
  car: {
    kind: "car",
    label: tr("승용차", "Car", "รถยนต์"),
    w: 4.4,
    d: 1.9,
    h: 1.5,
    color: "#5D79E8",
    roof: "#5D79E8",
    group: "site",
    resize: "none",
  },
  forklift: {
    kind: "forklift",
    label: tr("지게차", "Forklift", "รถโฟล์คลิฟต์"),
    w: 2.9,
    d: 1.2,
    h: 2.3,
    color: "#F2B92B",
    roof: "#F2B92B",
    group: "site",
    resize: "none",
  },
  stairs: {
    kind: "stairs",
    label: tr("계단", "Stairs", "บันไดทางขึ้น"),
    w: 5,
    d: 1.6,
    h: 4.6,
    color: "#C3CAD8",
    roof: "#C3CAD8",
    group: "site",
  },
  fence: {
    kind: "fence",
    label: tr("철망 울타리", "Chain-link fence", "รั้วตาข่าย"),
    w: 20,
    d: 0.3,
    h: 2.1,
    color: "#AEB7C8",
    roof: "#7E889B",
    group: "site",
    resize: "length",
  },
  shelf: {
    kind: "shelf",
    label: tr("선반 랙", "Storage shelf", "ชั้นวางของ"),
    w: 6,
    d: 1.2,
    h: 3.2,
    color: "#2F55E6",
    roof: "#F08A24",
    group: "site",
    resize: "length",
  },
  shelfMulti: {
    kind: "shelfMulti",
    label: tr("다단 랙", "Shelf-Multi-Level", "ชั้นวางหลายชั้น"),
    w: 12,
    d: 2.4,
    h: 2.4,
    color: "#F08A24",
    roof: "#DCE2EE",
    group: "site",
    resize: "length",
  },
  barfeed: {
    kind: "barfeed",
    label: tr("CNC 바 피더", "CNC bar feeder", "บาร์ฟีดเดอร์ CNC"),
    w: 4.2,
    d: 0.8,
    h: 1.8,
    color: "#EEF1F6",
    roof: "#4A5361",
    group: "site",
    resize: "none",
  },
  walkway: {
    kind: "walkway",
    label: tr("녹색 보행로", "Green walkway", "ทางเดินสีเขียว"),
    w: 20,
    d: 2,
    h: 0.2,
    color: "#2FA35A",
    roof: "#2FA35A",
    group: "site",
  },
  companysign: {
    kind: "companysign",
    label: tr("회사 간판 (PQM)", "Company sign (PQM)", "ป้ายบริษัท (PQM)"),
    w: 14,
    d: 2.4,
    h: 4,
    color: "#8E2F23",
    roof: "#8E2F23",
    group: "site",
    resize: "length",
  },
  workerM: {
    kind: "workerM",
    label: tr("남자 직원", "Worker (male)", "พนักงานชาย"),
    w: 0.7,
    d: 0.6,
    h: 1.8,
    color: "#2F55E6",
    roof: "#2F55E6",
    group: "site",
    resize: "none",
    section: "people",
  },
  workerF: {
    kind: "workerF",
    label: tr("여자 직원", "Worker (female)", "พนักงานหญิง"),
    w: 0.7,
    d: 0.6,
    h: 1.7,
    color: "#13A39A",
    roof: "#13A39A",
    group: "site",
    resize: "none",
    section: "people",
  },
  mechanic: {
    kind: "mechanic",
    label: tr("정비공", "Maintenance mechanic", "ช่างซ่อม"),
    w: 0.9,
    d: 0.6,
    h: 1.8,
    color: "#F08A24",
    roof: "#F08A24",
    group: "site",
    resize: "none",
    section: "people",
  },
  technician: {
    kind: "technician",
    label: tr("기술자", "Technician", "ช่างเทคนิค"),
    w: 0.8,
    d: 0.6,
    h: 1.8,
    color: "#7E889B",
    roof: "#7E889B",
    group: "site",
    resize: "none",
    section: "people",
  },
  supervisor: {
    kind: "supervisor",
    label: tr("작업 반장", "Supervisor", "หัวหน้างาน"),
    w: 0.8,
    d: 0.6,
    h: 1.8,
    color: "#35D07F",
    roof: "#35D07F",
    group: "site",
    resize: "none",
    section: "people",
  },
  deskworker: {
    kind: "deskworker",
    label: tr("책상 근무 직원", "Office worker at desk", "พนักงานนั่งโต๊ะคอม"),
    w: 1.4,
    d: 1.3,
    h: 1.6,
    color: "#F4F6FB",
    roof: "#F4F6FB",
    group: "site",
    resize: "none",
    section: "people",
  },
  pcdesk: {
    kind: "pcdesk",
    label: tr("컴퓨터 책상", "Computer desk", "โต๊ะคอม"),
    w: 1.4,
    d: 1.3,
    h: 1.2,
    color: "#C9A26B",
    roof: "#C9A26B",
    group: "site",
    resize: "none",
    section: "furniture",
  },
  workdesk: {
    kind: "workdesk",
    label: tr("사무 책상", "Work desk", "โต๊ะทำงาน"),
    w: 1.6,
    d: 1.4,
    h: 1.0,
    color: "#B98A55",
    roof: "#B98A55",
    group: "site",
    resize: "none",
    section: "furniture",
  },
  copier: {
    kind: "copier",
    label: tr("복사기", "Photocopier", "เครื่องถ่ายเอกสาร"),
    w: 0.9,
    d: 0.7,
    h: 1.2,
    color: "#DCE2EE",
    roof: "#DCE2EE",
    group: "site",
    resize: "none",
    section: "furniture",
  },
};

export const STRUCTURE_KINDS = Object.keys(STRUCTURES) as StructureKind[];
export const BUILDING_KINDS = STRUCTURE_KINDS.filter((k) => STRUCTURES[k].group !== "site");
export const SITE_KINDS = STRUCTURE_KINDS.filter(
  (k) => STRUCTURES[k].group === "site" && !STRUCTURES[k].section,
);
export const PEOPLE_KINDS = STRUCTURE_KINDS.filter((k) => STRUCTURES[k].section === "people");
export const FURNITURE_KINDS = STRUCTURE_KINDS.filter((k) => STRUCTURES[k].section === "furniture");
/** Small site object (road, tree, car ...), as opposed to a building or area. */
export const isSiteProp = (k: string) => (STRUCTURES as Record<string, StructureSpec>)[k]?.group === "site";
export const resizeOf = (k: StructureKind) => STRUCTURES[k].resize ?? "both";

/** Kinds drawn as a glazed multi-storey block with a rooftop sign. */
export const isMultiStorey = (k: string) => k === "office" || k === "building";
export const MAX_FLOORS = 30;

export const isMachineKind = (k: string): k is MachineKind => k in MACHINES;
export const isStructureKind = (k: string): k is StructureKind => k in STRUCTURES;

/** Site (land) size in metres. */
export const LAND = { w: 190, d: 130 };

/** Default head count per shift. */
export const DEFAULT_STAFF = { day: 175, night: 57 };
