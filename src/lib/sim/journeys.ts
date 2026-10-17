import { pick, tr } from "@/lib/i18n";
import { seededRandom } from "@/lib/random";
import { PORT_LAYOUT } from "@/lib/sim/port";
import { AP_DOCK_STOP_Z, AP_LAYOUT } from "@/lib/sites/airport-layout";
export const SEA_STAGES = [
  {
    label: tr("선박 입항", "Vessel arrival", "เรือเข้าเทียบท่า"),
    sub: tr("누리오션호 · 부산신항", "NURI OCEAN · Busan New Port", "NURI OCEAN · ท่าเรือใหม่ปูซาน"),
    desc: tr(
      "중국 상하이항에서 해외 직구 상품을 실은 컨테이너가 컨테이너선에 실려 부산신항 안벽에 접안했습니다. 입항 전에 적하목록(무엇이 들었는지 신고한 목록)이 미리 제출됩니다.",
      "A container ship carrying overseas e-commerce goods from the port of Shanghai, China, has berthed at the Busan New Port quay. The manifest (the declared list of what is inside) is filed before arrival.",
      "เรือคอนเทนเนอร์บรรทุกสินค้าอีคอมเมิร์ซต่างประเทศจากท่าเรือเซี่ยงไฮ้ ประเทศจีน เข้าเทียบหน้าท่าของท่าเรือใหม่ปูซานแล้ว บัญชีสินค้า (รายการสำแดงสิ่งที่อยู่ข้างใน) ถูกยื่นก่อนเรือถึง",
    ),
  },
  {
    label: tr("안벽 크레인 양하", "Quay crane discharge", "เครนหน้าท่าขนลง"),
    sub: tr("STS 크레인", "STS crane", "เครน STS"),
    desc: tr(
      "안벽 크레인(STS)이 배 위 컨테이너를 들어 올려 부두에 대기한 무인 운반차(AGV)에 내려놓습니다. 같은 크레인이 내리는 길에 수출 컨테이너도 함께 싣습니다(듀얼 사이클링).",
      "The quay crane (STS) lifts a container off the ship and sets it on an automated guided vehicle (AGV) waiting on the quay. On the way back, the same crane also loads export containers (dual cycling).",
      "เครนหน้าท่า (STS) ยกตู้ลงจากเรือแล้ววางบนรถนำทางอัตโนมัติ (AGV) ที่รออยู่หน้าท่า ขากลับเครนตัวเดียวกันจะขนตู้ส่งออกขึ้นเรือด้วย (ดูอัลไซคลิง)",
    ),
  },
  {
    label: tr("적하목록 심사", "Manifest review", "ตรวจบัญชีสินค้า"),
    sub: tr("Jev · 세관", "Jev · Customs", "Jev · ศุลกากร"),
    desc: tr(
      "AGV 위에서 적하목록의 신고 품명과 상세 설명을 대조합니다. 위험물이면 격리 블록, 냉동·냉장이면 전원이 있는 블록, 신고와 내용이 다르면 X-ray 검사 대상으로 표시합니다. Jev를 끄면 일반 블록으로 보냅니다.",
      "On the AGV, the declared item name in the manifest is checked against the detailed description. Dangerous goods go to the segregation block, frozen or chilled cargo to a block with power, and a container whose contents differ from its declaration is flagged for X-ray inspection. With Jev off, it goes to a general block.",
      "ขณะอยู่บน AGV ชื่อสินค้าที่สำแดงในบัญชีสินค้าจะถูกตรวจเทียบกับรายละเอียด สินค้าอันตรายไปบล็อกแยกเก็บ สินค้าแช่แข็งหรือแช่เย็นไปบล็อกที่มีไฟฟ้า และตู้ที่ของข้างในไม่ตรงกับที่สำแดงจะถูกติดธงให้ตรวจเอกซเรย์ เมื่อ Jev ปิด ตู้จะไปบล็อกทั่วไป",
    ),
  },
  {
    label: tr("AGV 이송 · 장치", "AGV transfer · Stacking", "ขนย้ายด้วย AGV · วางซ้อน"),
    sub: tr("무인 운반차 → 야드", "AGV → Yard", "AGV → ลาน"),
    desc: tr(
      "AGV가 정해진 장치장 블록의 바다 쪽 끝까지 운반하고, 해측 자동화 야드 크레인(ARMG)이 받아 블록에 쌓습니다.",
      "The AGV carries the container to the sea-side end of its assigned yard block, where the sea-side automated yard crane (ARMG) takes it and stacks it in the block.",
      "AGV ขนตู้ไปยังปลายฝั่งทะเลของบล็อกลานที่กำหนด จากนั้นเครนลานอัตโนมัติ (ARMG) ฝั่งทะเลรับตู้ไปวางซ้อนในบล็อก",
    ),
  },
  {
    label: tr("장치 · 반출 대기", "Stacked · Awaiting release", "วางซ้อนแล้ว · รอปล่อย"),
    sub: tr("수입 신고 수리", "Import declaration accepted", "รับใบขนสินค้าขาเข้าแล้ว"),
    desc: tr(
      "세관 수입 신고가 수리되면 반출할 수 있습니다. 운송사가 트레일러를 배차하고, 블록 육측(게이트 쪽)으로 들어올 시각을 예약합니다.",
      "Once customs accepts the import declaration, the container can leave. The carrier dispatches a trailer and books a time to come to the land side (gate side) of the block.",
      "เมื่อศุลกากรรับใบขนสินค้าขาเข้า ตู้จึงออกได้ ผู้ขนส่งจัดเทรลเลอร์และจองเวลาเข้ามาที่ฝั่งบก (ฝั่งประตู) ของบล็อก",
    ),
  },
  {
    label: tr("트레일러 상차", "Trailer loading", "ขนขึ้นเทรลเลอร์"),
    sub: tr("육측 ARMG · 게이트", "Land-side ARMG · Gate", "ARMG ฝั่งบก · ประตู"),
    desc: tr(
      "육측 야드 크레인이 블록에서 컨테이너를 꺼내 트레일러 섀시에 올립니다. 신고 불일치로 표시된 컨테이너는 나가는 길에 세관 X-ray 검색대를 거칩니다.",
      "The land-side yard crane takes the container out of the block and sets it on the trailer chassis. Containers flagged for a declaration mismatch pass through the customs X-ray on the way out.",
      "เครนลานฝั่งบกนำตู้ออกจากบล็อกแล้ววางบนแชสซีของเทรลเลอร์ ตู้ที่ถูกติดธงว่าสำแดงไม่ตรงจะผ่านเอกซเรย์ศุลกากรระหว่างทางออก",
    ),
  },
  {
    label: tr("간선 운송", "Linehaul", "สายหลัก"),
    sub: tr("부산신항 → 곤지암", "Busan New Port → Gonjiam", "ท่าเรือใหม่ปูซาน → กนจีอัม"),
    desc: tr(
      "트랙터가 컨테이너를 끌고 게이트를 나와 고속도로 간선으로 곤지암 메가허브 컨테이너 야드(CY)까지 갑니다.",
      "The tractor pulls the container out of the gate and takes the highway linehaul to the container yard (CY) at Gonjiam Mega Hub.",
      "หัวลากดึงตู้ออกจากประตู แล้ววิ่งสายหลักบนทางด่วนไปยังลานตู้คอนเทนเนอร์ (CY) ที่เมกะฮับกนจีอัม",
    ),
  },
  {
    label: tr("CY 하역 · 적출", "CY unloading · Devanning", "ขนลงที่ CY · เปิดตู้"),
    sub: tr("곤지암 허브", "Gonjiam Hub", "ฮับกนจีอัม"),
    desc: tr(
      "곤지암 CY에서 컨테이너를 내리고 문을 열어 상자를 꺼냅니다(적출). 꺼낸 상자는 허브 분류동에 투입되어, 육로 택배 여정처럼 서브터미널과 1톤 배송차를 거쳐 고객 문 앞에 도착합니다.",
      "At the Gonjiam CY the container is unloaded and opened, and the boxes are taken out (devanning). They go into the hub sorting building and, like the road parcel journey, pass through the sub-terminal and a 1-ton delivery van to the customer's doorstep.",
      "ที่ CY กนจีอัม ตู้ถูกขนลงและเปิด แล้วนำกล่องออก (เปิดตู้) กล่องเข้าสู่อาคารคัดแยกของฮับ และเช่นเดียวกับเส้นทางพัสดุทางถนน จะผ่านซับเทอร์มินัลและรถส่งของ 1 ตันไปถึงหน้าประตูลูกค้า",
    ),
  },
];
export const AIR_STAGES = [
  {
    label: tr("항공 출고 상차", "Air outbound loading", "ขนขึ้นขาออกทางอากาศ"),
    sub: tr("곤지암 항공 우선 도크", "Gonjiam air priority dock", "ด็อกเร่งด่วนทางอากาศกนจีอัม"),
    desc: tr(
      "해외 고객이 주문한 상자를 곤지암 메가허브 항공 우선 출고 도크에서 항공 화물 트럭(누리항공 카고)에 싣습니다.",
      "Boxes ordered by overseas customers are loaded onto an air cargo truck (Nuri Air Cargo) at the air priority outbound dock of Gonjiam Mega Hub.",
      "กล่องที่ลูกค้าต่างประเทศสั่งถูกขนขึ้นรถคาร์โกทางอากาศ (นูรี แอร์คาร์โก) ที่ด็อกขาออกเร่งด่วนทางอากาศของเมกะฮับกนจีอัม",
    ),
  },
  {
    label: tr("간선 운송", "Linehaul", "สายหลัก"),
    sub: tr("곤지암 → 인천공항", "Gonjiam → Incheon Airport", "กนจีอัม → สนามบินอินชอน"),
    desc: tr(
      "트럭이 고속도로 간선으로 인천공항 화물터미널 육측 도크까지 갑니다.",
      "The truck takes the highway linehaul to the land-side dock of the Incheon Airport Cargo Terminal.",
      "รถวิ่งสายหลักบนทางด่วนไปยังด็อกฝั่งบกของอาคารคลังสินค้าสนามบินอินชอน",
    ),
  },
  {
    label: tr("화물터미널 반입", "Cargo terminal intake", "รับเข้าอาคารคลังสินค้า"),
    sub: tr("육측 도크 하차", "Land-side dock unloading", "ขนลงที่ด็อกฝั่งบก"),
    desc: tr(
      "화물터미널 도크에 화물을 내리고, 항공 화물 운송장 번호(AWB)를 붙여 수출 신고를 올립니다.",
      "The cargo is unloaded at the cargo terminal dock, given an air waybill (AWB) number and filed for export declaration.",
      "สินค้าถูกขนลงที่ด็อกของอาคารคลังสินค้า ได้รับหมายเลขใบตราส่งทางอากาศ (AWB) และยื่นใบขนสินค้าขาออก",
    ),
  },
  {
    label: tr("위험물 사전 검사", "Dangerous goods pre-screening", "คัดกรองสินค้าอันตรายล่วงหน้า"),
    sub: tr("Jev · 보안검색", "Jev · Security screening", "Jev · ตรวจความปลอดภัย"),
    desc: tr(
      "신고 품명과 상세 설명을 대조해 신고하지 않은 위험물(리튬 배터리·스프레이 등)과 냉장 화물을 가려냅니다. 위험물이 의심되면 항공 탑재를 보류하고 해상 운송으로 돌립니다. Jev를 끄면 보안검색대에서 사람이 확인합니다.",
      "The declared item name is checked against the detailed description to catch undeclared dangerous goods (lithium batteries, sprays, etc.) and chilled cargo. If dangerous goods are suspected, air loading is held and the cargo is switched to sea freight. With Jev off, staff check it at security screening.",
      "ชื่อสินค้าที่สำแดงถูกตรวจเทียบกับรายละเอียด เพื่อจับสินค้าอันตรายที่ไม่ได้สำแดง (แบตเตอรี่ลิเทียม สเปรย์ ฯลฯ) และสินค้าแช่เย็น หากสงสัยว่าเป็นสินค้าอันตราย จะระงับการขนขึ้นเครื่องและเปลี่ยนเป็นขนส่งทางเรือ เมื่อ Jev ปิด เจ้าหน้าที่จะตรวจที่จุดตรวจความปลอดภัย",
    ),
  },
  {
    label: tr("ULD 빌드업", "ULD build-up", "จัดเรียง ULD"),
    sub: tr("항공 탑재 단위", "Air loading unit", "หน่วยบรรทุกทางอากาศ"),
    desc: tr(
      "검사를 마친 화물을 항공기에 싣는 단위(ULD) 팔레트에 쌓고 망을 씌워 고정한 뒤, 돌리에 올려 견인차 열차로 주기장까지 끌고 갑니다.",
      "Screened cargo is stacked on a ULD pallet (the unit loaded onto aircraft), netted and secured, then put on a dolly and towed to the stand by the tug train.",
      "สินค้าที่ผ่านการคัดกรองถูกเรียงบนพาเลท ULD (หน่วยที่ขนขึ้นเครื่องบิน) คลุมตาข่ายและยึดให้แน่น แล้ววางบนดอลลีและลากไปหลุมจอดด้วยขบวนรถลาก",
    ),
  },
  {
    label: tr("화물기 탑재", "Freighter loading", "ขนขึ้นเครื่องบินขนส่ง"),
    sub: tr("메인덱 로더", "Main deck loader", "โหลดเดอร์ชั้นหลัก"),
    desc: tr(
      "메인덱 로더가 ULD를 화물문 높이까지 들어 올려 기내로 밀어 넣습니다. 모두 실으면 화물문을 닫고 출발을 준비합니다.",
      "The main deck loader lifts the ULD to cargo door height and pushes it into the aircraft. When everything is loaded, the cargo door closes and the aircraft prepares to depart.",
      "โหลดเดอร์ชั้นหลักยก ULD ขึ้นถึงระดับประตูคาร์โกแล้วดันเข้าเครื่องบิน เมื่อขนครบ ประตูคาร์โกจะปิดและเครื่องบินเตรียมออกเดินทาง",
    ),
  },
  {
    label: tr("푸시백 · 지상 이동", "Pushback · Taxi", "ดันถอย · ขับเคลื่อนบนพื้น"),
    sub: tr("유도로 → 활주로", "Taxiway → Runway", "แท็กซี่เวย์ → รันเวย์"),
    desc: tr(
      "견인차가 기체를 뒤로 밀어낸 뒤(푸시백) 화물기가 유도로를 따라 활주로 대기점까지 가고, 관제탑 허가를 받아 활주로에 들어섭니다.",
      "A tug pushes the aircraft back (pushback), then the freighter taxis along the taxiway to the runway holding point and enters the runway with tower clearance.",
      "รถลากดันเครื่องบินถอยหลัง (ดันถอย) จากนั้นเครื่องบินขนส่งขับไปตามแท็กซี่เวย์ถึงจุดรอก่อนเข้ารันเวย์ แล้วเข้ารันเวย์เมื่อหอบังคับการอนุญาต",
    ),
  },
  {
    label: tr("이륙 · 해외 운송", "Takeoff · Overseas transport", "ขึ้นบิน · ขนส่งต่างประเทศ"),
    sub: tr("화물기 출발", "Freighter departure", "เครื่องบินขนส่งออกเดินทาง"),
    desc: tr(
      "활주로를 달려 이륙합니다. 도착 공항에서 통관을 마치면 현지 택배사가 고객에게 배달합니다.",
      "It rolls down the runway and takes off. After customs clearance at the destination airport, a local courier delivers to the customer.",
      "เครื่องวิ่งไปตามรันเวย์แล้วขึ้นบิน หลังผ่านพิธีการศุลกากรที่สนามบินปลายทาง ผู้ให้บริการขนส่งท้องถิ่นจะนำส่งถึงลูกค้า",
    ),
  },
];
export const rngJourney = seededRandom(4242);
export const pickJourney = (e) => e[Math.floor(rngJourney() * e.length)];
export const JOURNEY_STAGE_SEC = 900;
export const SeaJourney = class {
  sim: any;
  n = 0;
  no = "";
  stage = 0;
  times: any = [];
  status = "running";
  box: any = null;
  truck: any = null;
  decision = "";
  timer = 0;
  stay = 0;
  last = {
    x: PORT_LAYOUT.bays[3],
    y: 6,
    z: PORT_LAYOUT.rowsZ[4],
    label: "",
    site: "BS",
  };
  constructor(e) {
    this.sim = e;
  }
  get steps() {
    return SEA_STAGES;
  }
  start() {
    let e = this.sim.port;
    let t = new Set();
    e.sts.forEach((e) =>
      PORT_LAYOUT.bays.forEach((n, r) => {
        Math.abs(n - e.home) < 26 && t.add(r);
      }),
    );
    let n = ([...t] as any[])
      .filter((t) => e.ship[t].length > 0)
      .sort((t, n) => e.ship[n].length - e.ship[t].length)[0];
    let r = n === undefined ? null : e.ship[n][e.ship[n].length - 1];
    r &&
      (e.screen(r),
      this.n++,
      (this.no = r.id),
      (this.box = r),
      (e.focus = r),
      (this.stage = 0),
      (this.times = [this.sim.clock, 0, 0, 0, 0, 0, 0, 0]),
      (this.status = "running"),
      (this.truck = null),
      (this.decision = ""),
      (this.timer = 0),
      (this.stay = 0));
  }
  to(e) {
    if (!(e <= this.stage)) {
      for (let t = this.stage + 1; t <= e; t++) this.times[t] = this.sim.clock;
      this.stage = e;
      this.stay = 0;
    }
  }
  step(e) {
    if (!this.box) {
      this.start();
      return;
    }
    if (this.status !== "running") {
      this.timer -= e;
      this.timer <= 0 && this.start();
      return;
    }
    if (((this.stay += e), this.stay > JOURNEY_STAGE_SEC)) {
      this.start();
      return;
    }
    let t = this.sim.port;
    let n = this.box;
    this.stage >= 3 && !this.decision && (this.decision = t.log.find((e) => e.id === n.id)?.decision ?? "");
    let r = this.sim.vehicles.find((e) => e.box === n);
    if ((r && (this.truck = r.id), t.ship.some((e) => e.includes(n)))) return;
    if (t.sts.some((e) => e.box === n)) return this.to(1);
    let i = t.agvs.find((e) => e.box === n);
    if (i) return this.to(i.state === "review" ? 2 : 3);
    let a = t.armgs.find((e) => e.box === n);
    if (a) return this.to(a.side === "sea" ? 3 : 5);
    if (t.blocks.some((e) => e.some((e) => e.includes(n)))) return this.to(4);
    if ([...t.trailers.values()].some((e) => e.box === n)) return this.to(5);
    if (r)
      return r.site === "GJ" && (r.phase === "unloading" || r.phase === "inbound")
        ? this.to(7)
        : r.dest === "GJ" && r.phase !== "craning" && r.phase !== "inspecting"
          ? this.to(6)
          : this.to(5);
    this.stage >= 6
      ? (this.to(7), (this.status = "done"), (this.timer = 14), t.focus === n && (t.focus = null))
      : this.start();
  }
  pos() {
    let e = this.sim.port;
    let t = this.box;
    let n = (e, t, n, r, i = "BS") =>
      (this.last = {
        x: e,
        y: t,
        z: n,
        label: r,
        site: i,
      });
    if (!t) return this.last;
    for (let r = 0; r < e.ship.length; r++) {
      let i = e.ship[r].indexOf(t);
      if (i >= 0)
        return n(
          PORT_LAYOUT.bays[r],
          PORT_LAYOUT.deckY + Math.floor(i / PORT_LAYOUT.rowsZ.length) * 2.6 + 1.3,
          PORT_LAYOUT.rowsZ[i % PORT_LAYOUT.rowsZ.length],
          tr(
            `컨테이너선 ${r + 1}번 칸 · 양하 대기`,
            `Container ship bay ${r + 1} · awaiting discharge`,
            `เบย์ ${r + 1} ของเรือคอนเทนเนอร์ · รอขนลง`,
          ),
        );
    }
    let r = e.sts.findIndex((e) => e.box === t);
    if (r >= 0)
      return n(
        e.sts[r].x,
        e.sts[r].spreaderY,
        e.sts[r].trolleyZ,
        tr(
          `안벽 크레인 ${r + 1} 양하 중`,
          `Quay crane ${r + 1} discharging`,
          `เครนหน้าท่า ${r + 1} กำลังขนลง`,
        ),
      );
    let i = e.agvs.find((e) => e.box === t);
    if (i)
      return n(
        i.x,
        3,
        i.z,
        i.state === "review"
          ? tr(
              `${i.id} 위 · 적하목록 심사 중`,
              `On ${i.id} · manifest review`,
              `อยู่บน ${i.id} · ตรวจบัญชีสินค้า`,
            )
          : tr(
              `${i.id} → ${"ABCD"[i.block]} 블록`,
              `${i.id} → block ${"ABCD"[i.block]}`,
              `${i.id} → บล็อก ${"ABCD"[i.block]}`,
            ),
      );
    let a = e.armgs.find((e) => e.box === t);
    if (a)
      return n(
        PORT_LAYOUT.blocks[a.block],
        a.spreaderY,
        a.z,
        a.side === "sea"
          ? tr(
              `${"ABCD"[a.block]} 블록 해측 크레인 반입`,
              `Block ${"ABCD"[a.block]} sea-side crane intake`,
              `เครนฝั่งทะเลรับเข้าบล็อก ${"ABCD"[a.block]}`,
            )
          : tr(
              `${"ABCD"[a.block]} 블록 육측 크레인 반출`,
              `Block ${"ABCD"[a.block]} land-side crane release`,
              `เครนฝั่งบกปล่อยออกจากบล็อก ${"ABCD"[a.block]}`,
            ),
      );
    for (let r = 0; r < e.blocks.length; r++)
      for (let i = 0; i < e.blocks[r].length; i++) {
        let a = e.blocks[r][i].indexOf(t);
        if (a >= 0)
          return n(
            PORT_LAYOUT.blocks[r] + PORT_LAYOUT.blockRows[a % PORT_LAYOUT.blockRows.length],
            Math.floor(a / PORT_LAYOUT.blockRows.length) * 2.6 + 1.3,
            PORT_LAYOUT.blockBays[i],
            tr(
              `${"ABCD"[r]} 블록 장치 · 트레일러 배차 대기`,
              `Stacked in block ${"ABCD"[r]} · awaiting trailer`,
              `วางซ้อนในบล็อก ${"ABCD"[r]} · รอเทรลเลอร์`,
            ),
          );
      }
    let o =
      this.sim.vehicles.find((e) => e.box === t) ?? (this.truck ? this.sim.vehicle(this.truck) : undefined);
    if (o) {
      let e = this.sim.locate("vehicle", o.id);
      if (e) {
        let t =
          o.phase === "craning"
            ? tr(`${o.id} 트레일러 상차`, `${o.id} trailer loading`, `${o.id} ขนขึ้นเทรลเลอร์`)
            : o.phase === "inspecting"
              ? tr(`${o.id} 세관 X-ray 검사`, `${o.id} customs X-ray`, `${o.id} เอกซเรย์ศุลกากร`)
              : o.site === "GJ"
                ? tr(
                    `${o.id} 곤지암 CY 하역`,
                    `${o.id} unloading at Gonjiam CY`,
                    `${o.id} กำลังขนลงที่ CY กนจีอัม`,
                  )
                : tr(`${o.id} 간선 운송`, `${o.id} linehaul`, `${o.id} สายหลัก`);
        return n(e.x, e.y, e.z, t, o.site === "GJ" ? "GJ" : "BS");
      }
    }
    return this.status === "done"
      ? n(
          this.last.x,
          this.last.y,
          this.last.z,
          tr(
            "곤지암 CY 적출 · 허브 분류 투입",
            "Devanned at Gonjiam CY · into hub sorting",
            "เปิดตู้ที่ CY กนจีอัม · เข้าคัดแยกที่ฮับ",
          ),
          "GJ",
        )
      : this.last;
  }
};
export const AIR_ITEMS = pick(
  ["K-뷰티 화장품 세트", "한방 홍삼 선물 세트", "아이돌 앨범·굿즈", "김·과자 간식 꾸러미", "아웃도어 의류"],
  [
    "K-beauty cosmetics set",
    "Red ginseng gift set",
    "K-pop albums & merch",
    "Laver & snack bundle",
    "Outdoor apparel",
  ],
  [
    "ชุดเครื่องสำอางเค-บิวตี้",
    "ชุดของขวัญโสมแดง",
    "อัลบั้มและสินค้าเคป็อป",
    "ชุดสาหร่ายและขนม",
    "เสื้อผ้าเอาต์ดอร์",
  ],
);
export const AIR_DESTS = pick(
  ["미국 LA", "일본 도쿄", "독일 프랑크푸르트", "베트남 호찌민", "호주 시드니"],
  [
    "Los Angeles, USA",
    "Tokyo, Japan",
    "Frankfurt, Germany",
    "Ho Chi Minh City, Vietnam",
    "Sydney, Australia",
  ],
);
export const AirJourney = class {
  sim: any;
  n = 0;
  no = "";
  stage = 0;
  times: any = [];
  status = "running";
  item = "";
  dest = "";
  truck: any = null;
  shipment: any = null;
  decision = "";
  uld: any = null;
  stand = -1;
  ac: any = null;
  timer = 0;
  dock = 0;
  stay = 0;
  last = {
    x: 11.5,
    y: 3,
    z: -6,
    label: "",
    site: "GJ",
  };
  constructor(e) {
    this.sim = e;
  }
  get steps() {
    return AIR_STAGES;
  }
  start() {
    let e = this.sim.vehicles.filter((e) => e.home === "AP");
    let t = e.filter((e) => e.site === "GJ" && e.dest !== "AP");
    let n = e.filter((e) => e.dest === "GJ");
    let r = t[0] ?? n[0];
    r &&
      (this.n++,
      (this.no = ""),
      (this.item = pickJourney(AIR_ITEMS)),
      (this.dest = pickJourney(AIR_DESTS)),
      (this.truck = r.id),
      (this.shipment = null),
      (this.decision = ""),
      (this.uld = null),
      (this.stand = -1),
      (this.ac = null),
      (this.stage = 0),
      (this.times = [this.sim.clock, 0, 0, 0, 0, 0, 0, 0]),
      (this.status = "running"),
      (this.timer = 0),
      (this.stay = 0),
      (this.sim.airport.onExportUld = null));
  }
  to(e) {
    if (!(e <= this.stage)) {
      for (let t = this.stage + 1; t <= e; t++) this.times[t] = this.sim.clock;
      this.stage = e;
      this.stay = 0;
    }
  }
  unloaded(e, t) {
    this.status === "running" &&
      e.id === this.truck &&
      !this.shipment &&
      t.length &&
      ((this.shipment = t[0]), (this.no = t[0].awb), (this.dock = e.res), this.to(3));
  }
  step(e) {
    if (!this.truck) {
      this.start();
      return;
    }
    if (this.status !== "running") {
      this.timer -= e;
      this.timer <= 0 && this.start();
      return;
    }
    if (((this.stay += e), this.stay > JOURNEY_STAGE_SEC)) {
      this.start();
      return;
    }
    let t = this.sim.airport;
    if (this.stage <= 2) {
      let e = this.sim.vehicle(this.truck);
      if (!e) return this.start();
      this.stage === 0 &&
      e.dest === "AP" &&
      e.phase !== "loading" &&
      e.phase !== "closing" &&
      e.phase !== "unloading"
        ? this.to(1)
        : this.stage === 1 && e.site === "AP" && this.to(2);
      return;
    }
    if (this.stage === 3) {
      let e = this.shipment;
      if (e.status === "pending" && t.onScreen) return;
      let n = t.log.find((t) => t.awb === e.awb);
      if (
        ((this.decision =
          n?.decision ??
          tr(
            "기본 규칙 → 보안검색대 수작업 확인",
            "Default rule → manual check at security screening",
            "กฎเริ่มต้น → ตรวจด้วยมือที่จุดตรวจความปลอดภัย",
          )),
        e.flags && e.flags.dangerous > 0.5)
      ) {
        this.status = "held";
        this.timer = 16;
        return;
      }
      this.to(4);
      t.onExportUld = (e, n) => {
        this.uld ||
          this.stage !== 4 ||
          ((this.uld = e),
          (this.stand = n),
          (this.ac = t.aircraft[t.stands[n].ac] ?? null),
          (t.onExportUld = null));
      };
      return;
    }
    if (this.stage === 4) {
      let e = this.uld;
      e && (!e.vis || !t.stands[this.stand].dolly.includes(e)) && this.to(5);
      return;
    }
    let n = this.ac;
    if (!n) return this.start();
    this.stage === 5 &&
      (n.phase === "pushback" || n.phase === "taxiOut" || n.phase === "hold" || n.phase === "lineup") &&
      this.to(6);
    this.stage <= 6 && (n.phase === "takeoff" || n.phase === "climb") && this.to(7);
    this.stage === 7 && n.phase === "away" && ((this.status = "done"), (this.timer = 14));
  }
  pos() {
    let e = (e, t, n, r, i = "AP") =>
      (this.last = {
        x: e,
        y: t,
        z: n,
        label: r,
        site: i,
      });
    if (this.stage <= 2) {
      let t = this.truck ? this.sim.vehicle(this.truck) : undefined;
      let n = t ? this.sim.locate("vehicle", t.id) : null;
      if (t && n) {
        let r =
          this.stage === 0
            ? t.site === "GJ"
              ? tr(
                  `${t.id} 곤지암 항공 도크 상차`,
                  `${t.id} loading at Gonjiam air dock`,
                  `${t.id} กำลังขนขึ้นที่ด็อกทางอากาศกนจีอัม`,
                )
              : tr(
                  `${t.id} 곤지암으로 이동 · 상차 대기`,
                  `${t.id} heading to Gonjiam · awaiting loading`,
                  `${t.id} กำลังไปกนจีอัม · รอขนขึ้น`,
                )
            : this.stage === 1
              ? tr(
                  `${t.id} 간선 운송 → 인천공항`,
                  `${t.id} linehaul → Incheon Airport`,
                  `${t.id} สายหลัก → สนามบินอินชอน`,
                )
              : tr(
                  `${t.id} 화물터미널 도크 하차`,
                  `${t.id} unloading at cargo terminal dock`,
                  `${t.id} กำลังขนลงที่ด็อกอาคารคลังสินค้า`,
                );
        return e(
          n.x,
          n.y,
          n.z,
          r,
          t.site === "AP" ? "AP" : t.site === "GJ" || this.stage === 0 ? "GJ" : "AP",
        );
      }
      return this.last;
    }
    let t = AP_LAYOUT.docks[this.dock] ?? AP_LAYOUT.docks[0];
    if (this.stage === 3)
      return e(
        t,
        2,
        AP_DOCK_STOP_Z - 8,
        this.shipment?.status === "pending"
          ? tr(
              "화물터미널 · 위험물 사전 검사 중",
              "Cargo terminal · DG pre-screening",
              "อาคารคลังสินค้า · คัดกรองสินค้าอันตรายล่วงหน้า",
            )
          : tr("화물터미널 · 검사 완료", "Cargo terminal · screening done", "อาคารคลังสินค้า · คัดกรองเสร็จ"),
      );
    let n = this.uld;
    if (this.stage === 4)
      return n && n.vis
        ? e(
            n.x,
            n.y,
            n.z,
            `${tr("ULD 돌리 열차", "ULD dolly train", "ขบวนดอลลี ULD")} → ${this.ac?.flight ?? tr("화물기", "freighter", "เครื่องบินขนส่ง")}`,
          )
        : e(
            t,
            2,
            AP_DOCK_STOP_Z - 8,
            tr(
              "ULD 빌드업 · 다음 화물기 대기",
              "ULD build-up · awaiting next freighter",
              "จัดเรียง ULD · รอเครื่องบินขนส่งลำถัดไป",
            ),
          );
    let r = this.ac;
    if (!r) return this.last;
    if (this.stage === 5 && n && n.vis)
      return e(
        n.x,
        n.y,
        n.z,
        tr(
          `${r.flight} 메인덱 로더 탑재 중`,
          `${r.flight} main deck loader loading`,
          `${r.flight} โหลดเดอร์ชั้นหลักกำลังขนขึ้น`,
        ),
      );
    let i =
      this.stage === 5
        ? tr(
            `${r.flight} 기내 탑재 · 출발 준비`,
            `${r.flight} loaded · preparing departure`,
            `${r.flight} ขนขึ้นแล้ว · เตรียมออกเดินทาง`,
          )
        : this.stage === 6
          ? `${r.flight} ${r.phase === "pushback" ? tr("푸시백", "pushback", "ดันถอย") : r.phase === "hold" ? tr("활주로 대기", "holding for runway", "รอเข้ารันเวย์") : tr("유도로 이동", "taxiing", "กำลังขับเคลื่อนบนพื้น")}`
          : this.status === "done"
            ? tr(
                `${r.flight} 이륙 · ${this.dest}행`,
                `${r.flight} took off · to ${this.dest}`,
                `${r.flight} ขึ้นบินแล้ว · ไป${this.dest}`,
              )
            : tr(`${r.flight} 이륙 중`, `${r.flight} taking off`, `${r.flight} กำลังขึ้นบิน`);
    return e(r.x, r.y + 6, r.z, i);
  }
};
