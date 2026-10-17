import { fmtClockCold } from "@/lib/format";
import { pick, plural, tr } from "@/lib/i18n";
import { seededRandom } from "@/lib/random";
import { TW_STOPS, TW_ZONE_PLANS } from "@/lib/sites/town-layout";
export const rngCs = seededRandom(5150);
export const pickCs = (e) => e[Math.floor(rngCs() * e.length)];
export const INQUIRY_TYPES = {
  where_is: tr("배송 조회", "Tracking", "ติดตามพัสดุ"),
  change_drop: tr("수령 장소 변경", "Change drop-off", "เปลี่ยนจุดวาง"),
  reschedule: tr("배송일 변경", "Reschedule", "เลื่อนวันส่ง"),
  return: tr("반품·교환", "Return · exchange", "คืน · เปลี่ยนสินค้า"),
  complaint: tr("민원", "Complaint", "ร้องเรียน"),
  contact_driver: tr("기사 연락", "Contact driver", "ติดต่อคนขับ"),
  other: tr("기타", "Other", "อื่น ๆ"),
};
export const RETURN_REASONS = {
  changed_mind: tr("단순 변심", "Changed mind", "เปลี่ยนใจ"),
  size: tr("사이즈·착용감", "Size · fit", "ขนาด · ความพอดี"),
  damaged: tr("파손", "Damaged", "เสียหาย"),
  wrong_item: tr("오배송·다른 상품", "Wrong item", "สินค้าผิด"),
  defective: tr("불량·하자", "Defective", "ชำรุด"),
  late: tr("배송 지연", "Late delivery", "ส่งช้า"),
  other: tr("기타", "Other", "อื่น ๆ"),
};
export const RETURN_DISPOSITIONS = {
  restock: tr("재입고(A급)", "Restock (grade A)", "นำกลับเข้าสต็อก (เกรด A)"),
  refurb: tr("리퍼(B급) 판매", "Sell as refurb (grade B)", "ขายเป็นสินค้ารีเฟิร์บ (เกรด B)"),
  seller: tr("판매자 반송", "Return to seller", "ส่งคืนผู้ขาย"),
  dispose: tr("폐기", "Dispose", "ทำลาย"),
};
export const DROP_PLACES = {
  door: tr("문 앞", "Doorstep", "หน้าประตู"),
  guard: tr("경비실", "Security office", "ป้อมยาม"),
  locker: tr("무인택배함", "Parcel locker", "ตู้รับพัสดุ"),
  handover: tr("직접 전달", "Hand-over", "ส่งมอบกับมือ"),
};
export const RESCHEDULE_WHEN = {
  tonight: tr("오늘 저녁", "this evening", "เย็นนี้"),
  tomorrow: tr("내일", "tomorrow", "พรุ่งนี้"),
  weekend: tr("이번 주말", "this weekend", "สุดสัปดาห์นี้"),
  unspecified: tr("다음 배송일", "on the next delivery day", "ในวันจัดส่งถัดไป"),
};
export const RETURN_ITEMS = [
  {
    name: tr("니트 원피스", "Knit dress", "เดรสไหมพรม"),
    cat: "apparel",
  },
  {
    name: tr("러닝화 270mm", "Running shoes 270mm", "รองเท้าวิ่ง 270 มม."),
    cat: "shoes",
  },
  {
    name: tr("무선 이어폰", "Wireless earbuds", "หูฟังไร้สาย"),
    cat: "electronics",
  },
  {
    name: tr("전기포트", "Electric kettle", "กาต้มน้ำไฟฟ้า"),
    cat: "electronics",
  },
  {
    name: tr("수분 크림 세트", "Moisturizing cream set", "ชุดครีมบำรุงผิว"),
    cat: "beauty",
  },
  {
    name: tr("그릭요거트 6입", "Greek yogurt × 6", "กรีกโยเกิร์ต × 6"),
    cat: "chilled",
  },
  {
    name: tr("냉동 만두 2kg", "Frozen dumplings 2kg", "เกี๊ยวแช่แข็ง 2 กก."),
    cat: "chilled",
  },
  {
    name: tr("생수 2L × 6입", "Bottled water 2L × 6", "น้ำดื่ม 2 ลิตร × 6"),
    cat: "food",
  },
  {
    name: tr("견과 선물세트", "Nut gift set", "ชุดของขวัญถั่ว"),
    cat: "food",
  },
  {
    name: tr("극세사 이불", "Microfiber comforter", "ผ้านวมไมโครไฟเบอร์"),
    cat: "living",
  },
  {
    name: tr("주방 수납장", "Kitchen cabinet", "ตู้ครัว"),
    cat: "living",
  },
  {
    name: tr("어린이 운동화", "Kids' sneakers", "รองเท้าผ้าใบเด็ก"),
    cat: "shoes",
  },
];
export const CUSTOMER_NAMES = pick(
  [
    "김*진",
    "이*우",
    "박*현",
    "최*나",
    "정*호",
    "한*율",
    "윤*서",
    "오*민",
    "서*아",
    "장*혁",
    "조*린",
    "임*준",
  ],
  [
    "Kim *-jin",
    "Lee *-u",
    "Park *-hyeon",
    "Choi *-na",
    "Jeong *-ho",
    "Han *-yul",
    "Yun *-seo",
    "Oh *-min",
    "Seo *-a",
    "Jang *-hyeok",
    "Jo *-rin",
    "Lim *-jun",
  ],
);
export const INQUIRY_TEXTS = pick(
  [
    {
      text: "제 택배 지금 어디쯤 왔어요?",
      hint: "where_is",
    },
    {
      text: "오늘 온다던 택배 몇 시쯤 도착하나요",
      hint: "where_is",
    },
    {
      text: "배송 출발 문자 받았는데 언제 와요? 나갔다 와도 될지 궁금해서요",
      hint: "where_is",
    },
    {
      text: "아직도 안 왔네요.. 오늘 받을 수 있는 거 맞죠?",
      hint: "where_is",
    },
    {
      text: "오늘 집에 아무도 없어서 경비실에 맡겨 주세요",
      hint: "change_drop",
    },
    {
      text: "문 앞 말고 택배함에 넣어 주실 수 있을까요?",
      hint: "change_drop",
    },
    {
      text: "경비실 말고 그냥 문 앞에 두고 가 주세요",
      hint: "change_drop",
    },
    {
      text: "직접 받을게요. 도착하기 전에 전화 한 통만 주세요",
      hint: "change_drop",
    },
    {
      text: "이번 주 내내 출장이라 주말에 받을 수 있을까요?",
      hint: "reschedule",
    },
    {
      text: "오늘 말고 내일 배송해 주세요",
      hint: "reschedule",
    },
    {
      text: "지금 집에 없는데 저녁에 다시 와 주실 수 있나요?",
      hint: "reschedule",
    },
    {
      text: "사이즈가 안 맞아서 반품하고 싶어요. 포장도 안 뜯었어요",
      hint: "return",
    },
    {
      text: "주문 잘못해서 환불 받고 싶은데 회수는 언제 오나요? 박스 그대로예요",
      hint: "return",
    },
    {
      text: "받아 보니 다른 색상이 왔어요. 교환해 주세요",
      hint: "return",
    },
    {
      text: "전원이 안 켜져요. 불량 같은데 반품 접수해 주세요",
      hint: "return",
    },
    {
      text: "상자가 찌그러져서 왔고 안에 병이 깨져 있어요. 어떻게 하실 거예요?",
      hint: "complaint",
    },
    {
      text: "배송 완료라고 떴는데 문 앞에 아무것도 없어요",
      hint: "complaint",
    },
    {
      text: "기사님이 너무 불친절하셨어요. 확인 부탁드립니다",
      hint: "complaint",
    },
    {
      text: "기사님 연락처 좀 알려 주세요",
      hint: "contact_driver",
    },
    {
      text: "기사님께 공동현관에서 1203 호출하시면 열어 드린다고 전해 주세요",
      hint: "contact_driver",
    },
    {
      text: "안녕하세요~ 고객센터 운영 시간이 어떻게 되나요?",
      hint: "other",
    },
  ],
  [
    {
      text: "Where's my package right now?",
      hint: "where_is",
    },
    {
      text: "What time will the package that's due today get here?",
      hint: "where_is",
    },
    {
      text: "Got the out-for-delivery text. When will it come? Wondering if it's OK to step out for a bit",
      hint: "where_is",
    },
    {
      text: "Still hasn't arrived.. I'll get it today, right?",
      hint: "where_is",
    },
    {
      text: "Nobody's home today, so please leave it at the security office",
      hint: "change_drop",
    },
    {
      text: "Instead of the doorstep, could you put it in the parcel locker?",
      hint: "change_drop",
    },
    {
      text: "Not the security office, just leave it at my door please",
      hint: "change_drop",
    },
    {
      text: "I'll take it in person. Just give me a call before you get here",
      hint: "change_drop",
    },
    {
      text: "I'm on a business trip all week. Could I get it on the weekend?",
      hint: "reschedule",
    },
    {
      text: "Not today, please deliver it tomorrow",
      hint: "reschedule",
    },
    {
      text: "I'm not home right now. Could you come back in the evening?",
      hint: "reschedule",
    },
    {
      text: "The size doesn't fit, so I'd like to return it. I haven't even opened the packaging",
      hint: "return",
    },
    {
      text: "I ordered the wrong thing and want a refund. When does the pickup come? It's still sealed",
      hint: "return",
    },
    {
      text: "Opened it and a different color came. Please exchange it",
      hint: "return",
    },
    {
      text: "It won't turn on. Looks defective, please register a return",
      hint: "return",
    },
    {
      text: "The box arrived crushed and the bottle inside is broken. What are you going to do about it?",
      hint: "complaint",
    },
    {
      text: "It says delivered, but there's nothing at my door",
      hint: "complaint",
    },
    {
      text: "The driver was really rude. Please look into it",
      hint: "complaint",
    },
    {
      text: "Can I have the driver's phone number?",
      hint: "contact_driver",
    },
    {
      text: "Please tell the driver to buzz 1203 at the building's shared entrance and I'll let them in",
      hint: "contact_driver",
    },
    {
      text: "Hi~ What are your customer center's opening hours?",
      hint: "other",
    },
  ],
);
export const RETURN_TEXTS = pick(
  [
    "단순 변심이에요. 한 번도 안 입었고 택도 그대로 있어요",
    "두 번 신어 봤는데 발이 아파서 반품합니다",
    "택배 받았을 때부터 상자가 젖어 있었고 제품이 망가져 있었어요",
    "주문한 거랑 다른 모델이 왔어요. 뜯어 보고 알았어요",
    "배송이 너무 늦어서 필요 없어졌어요. 미개봉입니다",
    "충전이 안 되고 한쪽 소리가 안 나요",
    "생각보다 색이 어두워서요. 비닐도 안 뜯었습니다",
    "유통기한이 얼마 안 남은 제품이 왔어요",
  ],
  [
    "Just changed my mind. Never worn it once and the tags are still on",
    "Tried them on twice but they hurt my feet, so I'm returning them",
    "The box was already wet when the parcel came, and the product was wrecked",
    "A different model from the one I ordered came. Only found out after opening it",
    "Delivery was so late I don't need it anymore. It's unopened",
    "It won't charge and one side has no sound",
    "The color is darker than I expected. I haven't even torn the plastic wrap",
    "The product I got is close to its expiration date",
  ],
);
export const RETURN_STAGES = [
  {
    label: tr("반품 접수", "Return requested", "ขอคืนสินค้าแล้ว"),
    sub: tr("고객 앱·문의", "Customer app · inquiry", "แอปลูกค้า · สอบถาม"),
    desc: tr(
      "고객이 앱이나 문의로 반품을 신청했습니다. Jev가 사유 문장을 읽어 반품 사유(단순 변심·파손·오배송 등)와 미개봉 여부를 고릅니다(끄면 낱말 규칙).",
      "The customer requested a return in the app or via an inquiry. Jev reads the reason text and picks the return reason (changed mind, damaged, wrong item, etc.) and whether it is unopened (keyword rules when Jev is off).",
      "ลูกค้าขอคืนสินค้าในแอปหรือผ่านการสอบถาม Jev อ่านข้อความเหตุผลแล้วเลือกเหตุผลการคืน (เปลี่ยนใจ เสียหาย สินค้าผิด ฯลฯ) และดูว่ายังไม่แกะหรือไม่ (ใช้กฎคำสำคัญเมื่อ Jev ปิด)",
    ),
  },
  {
    label: tr("회수 배정", "Pickup assigned", "มอบหมายการรับคืนแล้ว"),
    sub: tr("1톤 배송차", "1-ton delivery van", "รถส่งของ 1 ตัน"),
    desc: tr(
      "그 동을 도는 다음 1톤 배송차에 회수를 붙였습니다. 기사님은 배송하면서 같은 동에서 반품 상자를 함께 가져옵니다.",
      "The pickup was added to the next 1-ton delivery van covering that building. The driver collects the return box from the same building while delivering.",
      "เพิ่มการรับคืนให้รถส่งของ 1 ตันคันถัดไปที่รับผิดชอบอาคารนั้น คนขับจะรับกล่องคืนจากอาคารเดียวกันระหว่างจัดส่ง",
    ),
  },
  {
    label: tr("회수 완료", "Picked up", "รับคืนแล้ว"),
    sub: tr("고객 문 앞", "Customer's doorstep", "หน้าประตูลูกค้า"),
    desc: tr(
      "기사님이 고객 문 앞에서 반품 상자를 받아 차에 실었습니다. 회수 송장이 붙어 이제부터 반대 방향으로 이동합니다.",
      "The driver took the return box at the customer's door and loaded it. With a return label on, it now travels in the reverse direction.",
      "คนขับรับกล่องคืนที่หน้าประตูลูกค้าแล้วขนขึ้นรถ เมื่อติดฉลากคืนสินค้าแล้ว กล่องจะเดินทางย้อนกลับ",
    ),
  },
  {
    label: tr("서브 입고", "Into sub-terminal", "เข้าซับเทอร์มินัล"),
    sub: tr("인천 서브터미널", "Incheon Sub-terminal", "ซับเทอร์มินัลอินชอน"),
    desc: tr(
      "배송차가 터미널로 돌아와 반품 상자를 내립니다. 반품은 정방향 택배와 섞이지 않게 반품 전용 롤테이너에 모읍니다.",
      "The van returns to the terminal and unloads the return box. Returns go into a dedicated roll cage so they don't mix with outbound parcels.",
      "รถกลับถึงเทอร์มินัลและขนกล่องคืนลง สินค้าคืนจะเข้าโรลเคจเฉพาะ เพื่อไม่ให้ปนกับพัสดุขาออก",
    ),
  },
  {
    label: tr("간선 회송", "Linehaul back", "สายหลักขากลับ"),
    sub: tr("인천 → 곤지암", "Incheon → Gonjiam", "อินชอน → กนจีอัม"),
    desc: tr(
      "곤지암으로 돌아가는 11톤 간선 차가 반품 롤테이너를 싣고 출발합니다(빈 차 회송을 활용).",
      "An 11-ton linehaul truck heading back to Gonjiam leaves with the return roll cages (using the empty backhaul).",
      "รถสายหลัก 11 ตันที่กลับกนจีอัมออกเดินทางพร้อมโรลเคจสินค้าคืน (ใช้เที่ยวเปล่าขากลับ)",
    ),
  },
  {
    label: tr("반품 검수", "Return inspection", "ตรวจสินค้าคืน"),
    sub: tr("곤지암 반품 검수대", "Gonjiam return desk", "โต๊ะรับคืนกนจีอัม"),
    desc: tr(
      "곤지암 반품 검수대에서 상자를 열어 상태를 확인합니다. 처리 방법은 코드가 정합니다: 미개봉이면 재입고, 개봉한 단순 변심은 리퍼, 불량·파손은 판매자 반송, 신선식품은 폐기.",
      "At the Gonjiam return desk the box is opened and checked. Code decides what happens: unopened → restock, opened change of mind → refurb, defective or damaged → back to the seller, fresh food → disposal.",
      "ที่โต๊ะรับคืนกนจีอัม กล่องจะถูกเปิดและตรวจ โค้ดตัดสินขั้นต่อไป: ยังไม่แกะ → กลับเข้าสต็อก แกะแล้วเพราะเปลี่ยนใจ → รีเฟิร์บ ชำรุดหรือเสียหาย → ส่งคืนผู้ขาย อาหารสด → ทำลาย",
    ),
  },
  {
    label: tr("처리 완료", "Done", "เสร็จ"),
    sub: tr("재입고·반송·폐기", "Restock · to seller · dispose", "เข้าสต็อก · คืนผู้ขาย · ทำลาย"),
    desc: tr(
      "검수 결과대로 처리하고 고객에게 환불을 승인했습니다. 재입고 상품은 다음 윙바디로 이천 FC에 돌아가 다시 팔립니다.",
      "Handled per the inspection result and the refund was approved. Restocked items go back to Icheon FC on the next wing-body truck to be sold again.",
      "ดำเนินการตามผลตรวจและอนุมัติการคืนเงินแล้ว สินค้าที่กลับเข้าสต็อกจะกลับไปอีชอน FC กับรถวิงบอดี้คันถัดไปเพื่อขายอีกครั้ง",
    ),
  },
];
export function parseReturnText(e) {
  let t = e.replace(/\s+/g, "");
  let n = e.toLowerCase().replace(/[‘’]/g, "'");
  let r = (...e: any[]) => e.some((e) => (typeof e == "string" ? t.includes(e) : e.test(n)));
  let i = "other";
  r("반품", "환불", "교환", "회수", "취소", /\b(return|refund|exchange|pick-?\s?up|cancel)/)
    ? (i = "return")
    : r(
          "파손",
          "깨져",
          "깨졌",
          "찌그러",
          "없어요",
          "분실",
          "불친절",
          "잘못왔",
          "다른상품",
          /\b(damaged|broken|crushed|dented|lost|missing|rude)\b|nothing (is |was )?(at|in front|here|there)|wrong item came|different product/,
        )
      ? (i = "complaint")
      : r(
            "내일",
            "주말",
            "저녁에",
            "다음에",
            "출장",
            /\b(tomorrow|weekend|tonight)\b|(in the|this) evening|another day|next time|business trip/,
          )
        ? (i = "reschedule")
        : r("경비실", "택배함", "문앞", "직접받", /security office|\bguard|locker|\bdoor|in person/)
          ? (i = "change_drop")
          : r(
                "연락처",
                "전해",
                "전달",
                "기사님께",
                /driver's (phone|number|contact)|phone number|contact (number|info)|(tell|let) the driver|pass (it|this) on/,
              )
            ? (i = "contact_driver")
            : r(
                "어디",
                "언제",
                "몇시",
                "도착",
                "조회",
                "안왔",
                /\b(where|when)\b|what time|arriv|\btrack|hasn't come|not here yet/,
              ) && (i = "where_is");
  let a = r("경비실", /security office|\bguard/)
    ? "guard"
    : r("택배함", "무인함", /locker/)
      ? "locker"
      : r("직접", /in person|hand it|hand-?over/)
        ? "handover"
        : r("문앞", /\bdoor/)
          ? "door"
          : "unspecified";
  let o = r("주말", /weekend/)
    ? "weekend"
    : r("내일", /tomorrow/)
      ? "tomorrow"
      : r("저녁", /evening|tonight/)
        ? "tonight"
        : "unspecified";
  let s = r(
    "사이즈",
    "안맞",
    "발이",
    /\bsize\b|(doesn't|don't|didn't) fit|hurts? my feet|too (small|big|tight)/,
  )
    ? "size"
    : r("파손", "깨", "망가", "젖어", /\b(damaged|broken|crushed|cracked|smashed|wrecked|wet|soaked)\b/)
      ? "damaged"
      : r("다른", "잘못", /\b(different|wrong)\b/)
        ? "wrong_item"
        : r(
              "불량",
              "안켜",
              "고장",
              "안되",
              /defective|faulty|won't (turn on|charge|work)|doesn't (turn on|charge|work)|not working/,
            )
          ? "defective"
          : r("늦어", "지연", /\b(late|delayed?)\b|took (so|too) long/)
            ? "late"
            : r("변심", "마음", /changed my mind|change of mind|don't like/)
              ? "changed_mind"
              : "other";
  return {
    intent: i,
    intentConfidence: 1,
    drop: a,
    dropConfidence: 1,
    when: o,
    reason: s,
    reasonConfidence: 1,
    unopened: +!!r(
      "안뜯",
      "미개봉",
      "그대로",
      "안입",
      "포장도",
      /unopened|(haven't|never|not) (even )?(opened|torn|unwrapped|worn)|still sealed|tags are still on/,
    ),
    upset: +!!r(
      "어떻게하실",
      "너무",
      "!!",
      /what are you going to do|how are you going to|really rude|so rude|unacceptable/,
    ),
  };
}
export function triageReturn(e) {
  let t = parseReturnText(e);
  let n = e.replace(/\s+/g, "");
  return {
    reason: t.reason,
    reasonConfidence: 1,
    unopened: t.unopened,
    carrierDamage:
      /젖어|찌그러|박스가|상자가/.test(n) ||
      /\b(wet|soaked|crushed|dented)\b|\bbox (was|came|arrived)/i.test(e)
        ? 1
        : 0,
  };
}
export const CustomerServiceSim = class {
  sim: any;
  inquiries: any = [];
  returns: any = [];
  focus: any = null;
  stats = {
    inquiries: 0,
    auto: 0,
    human: 0,
    byIntent: {},
    returns: 0,
    done: 0,
    byDisp: {
      restock: 0,
      refurb: 0,
      seller: 0,
      dispose: 0,
    },
  };
  onInquiry: any = null;
  onReturn: any = null;
  nextInquiry = 6;
  nextReturn = 40;
  seq = 0;
  retSeq = 0;
  constructor(e) {
    this.sim = e;
  }
  liveParcels() {
    let e: any = [];
    for (let t of this.sim.vehicles)
      t.kind === "van" &&
        t.home === "IN" &&
        t.dest === "TW" &&
        t.stops.forEach((n, r) => {
          r >= t.stopIdx &&
            e.push({
              v: t,
              stopId: n.id,
              idx: r,
            });
        });
    return e;
  }
  tracking() {
    let e = () => String(Math.floor(rngCs() * 1e4)).padStart(4, "0");
    return `${e()}-${e()}-${e()}`;
  }
  ask(e, t?, n = "auto") {
    let r = t?.van;
    let i = t?.stopId;
    if (!r || !i) {
      let e = this.liveParcels();
      if (!e.length) return null;
      let t = pickCs(e);
      r = t.v.id;
      i = t.stopId;
    }
    let a = {
      id: ++this.seq,
      time: this.sim.clock,
      customer: t?.customer ?? pickCs(CUSTOMER_NAMES),
      van: r,
      stopId: i,
      parcelNo: t?.parcelNo ?? this.tracking(),
      item: t?.item ?? pickCs(RETURN_ITEMS),
      text: e.slice(0, 200),
      source: n,
      status: "pending",
      ai: null,
      by: "rule",
      intent: "other",
      action: "",
      reply: "",
      human: false,
    };
    this.inquiries.unshift(a);
    this.inquiries.length > 40 && this.inquiries.pop();
    this.stats.inquiries++;
    this.onInquiry ? this.onInquiry(a) : this.resolveInquiry(a, null);
    return a;
  }
  resolveInquiry(e, t) {
    let n = t ?? parseReturnText(e.text);
    e.ai = t;
    e.by = t ? "jev" : "rule";
    e.status = "ready";
    let r = Object.keys(INQUIRY_TYPES).includes(n.intent) ? n.intent : "other";
    e.intent = r;
    this.stats.byIntent[r] = (this.stats.byIntent[r] ?? 0) + 1;
    let i = this.sim.vehicle(e.van);
    let a = TW_STOPS[e.stopId];
    let o = i ? i.stops.findIndex((t) => t.id === e.stopId) : -1;
    let s = !i || i.dest !== "TW" || o < 0 || o < i.stopIdx;
    if (t && t.intentConfidence < 0.55) {
      e.human = true;
      e.action = tr(
        `의도 불확실(${INQUIRY_TYPES[r]} ${t.intentConfidence.toFixed(2)}) → 상담원 연결`,
        `Intent unclear (${INQUIRY_TYPES[r]} ${t.intentConfidence.toFixed(2)}) → human agent`,
        `เจตนาไม่ชัดเจน (${INQUIRY_TYPES[r]} ${t.intentConfidence.toFixed(2)}) → ส่งต่อเจ้าหน้าที่`,
      );
      e.reply = tr(
        "문의 내용을 상담원이 직접 확인해 바로 연락드릴게요.",
        "An agent will review your inquiry and contact you shortly.",
        "เจ้าหน้าที่จะตรวจสอบคำถามของคุณและติดต่อกลับโดยเร็ว",
      );
      this.stats.human++;
      return;
    }
    let c = i && !s ? this.eta(i, e.stopId) : null;
    switch (r) {
      case "where_is":
        if (s) {
          e.action = tr("배송 완료 확인", "Delivery already completed", "จัดส่งเสร็จแล้ว");
          e.reply = tr(
            `${a?.label ?? ""} 배송을 마쳤어요. 문 앞·경비실·택배함을 확인해 주세요.`,
            `Delivery to ${a?.label ?? ""} is done. Please check your doorstep, the security office and the parcel locker.`,
            `จัดส่งไปที่ ${a?.label ?? ""} เรียบร้อยแล้ว โปรดตรวจที่หน้าประตู ป้อมยาม และตู้รับพัสดุ`,
          );
        } else {
          e.action = tr(
            `위치 조회 → ${i.id} · 앞에 ${o - i.stopIdx}곳 남음`,
            `Location lookup → ${i.id} · ${o - i.stopIdx} ${plural(o - i.stopIdx, "stop")} ahead`,
            `ค้นหาตำแหน่ง → ${i.id} · อีก ${o - i.stopIdx} จุด`,
          );
          let t = o - i.stopIdx;
          e.reply = tr(
            `${i.driver} 기사님이 배송 중이에요. ${t ? `앞에 ${t}곳을 들른 뒤` : "다음 정차지가 고객님 동이에요."} 약 ${c?.min ?? "-"}분 후(${fmtClockCold(c?.clock ?? this.sim.clock)}쯤) 도착 예정입니다.`,
            `Driver ${i.driver} is out delivering. ${t ? `After ${t} more ${plural(t, "stop")}, it` : "Your building is the next stop. It"} should arrive in about ${c?.min ?? "-"} min (around ${fmtClockCold(c?.clock ?? this.sim.clock)}).`,
            `คนขับ ${i.driver} กำลังออกจัดส่ง ${t ? `อีก ${t} จุดจะถึงคุณ` : "อาคารของคุณเป็นจุดถัดไป"} คาดว่าถึงในราว ${c?.min ?? "-"} นาที (ประมาณ ${fmtClockCold(c?.clock ?? this.sim.clock)})`,
          );
        }
        break;
      case "change_drop": {
        let r = n.drop in DROP_PLACES ? n.drop : "unspecified";
        if (s) {
          e.action = tr(
            "이미 배송 완료 → 변경 불가",
            "Already delivered → can't change",
            "ส่งแล้ว → เปลี่ยนไม่ได้",
          );
          e.reply = tr(
            "이미 배송을 마쳐 장소를 바꿀 수 없어요. 불편하시면 다시 말씀해 주세요.",
            "It's already been delivered, so the drop-off spot can't be changed. Let us know if that's a problem.",
            "พัสดุถูกจัดส่งแล้ว จึงเปลี่ยนจุดวางไม่ได้ หากมีปัญหาโปรดแจ้งเรา",
          );
        } else if (r === "unspecified" || (t && t.dropConfidence < 0.6)) {
          e.human = true;
          e.action = tr(
            "맡길 곳 불확실 → 기사에게 고객 통화 요청",
            "Drop-off spot unclear → driver to call the customer",
            "จุดวางไม่ชัดเจน → ให้คนขับโทรหาลูกค้า",
          );
          e.reply = tr(
            "어디에 두면 좋을지 기사님이 도착 전에 전화로 여쭤볼게요.",
            "The driver will call you before arriving to ask where to leave it.",
            "คนขับจะโทรหาคุณก่อนถึง เพื่อถามว่าจะให้วางไว้ที่ไหน",
          );
        } else {
          let t = i.memos[e.stopId];
          let n = {
            drop: r,
            dropConfidence: 1,
            fallback: "unspecified",
            noBell: 0,
            fragile: 0,
            callFirst: +(r === "handover"),
          };
          t
            ? ((t.text = e.text), (t.plan = n), (t.status = "ready"))
            : (i.memos[e.stopId] = {
                text: e.text,
                plan: n,
                status: "ready",
              });
          e.action = tr(
            `${i.id} 정차지 메모 변경 → ${DROP_PLACES[r]}`,
            `${i.id} stop note changed → ${DROP_PLACES[r]}`,
            `เปลี่ยนโน้ตจุดส่ง ${i.id} → ${DROP_PLACES[r]}`,
          );
          e.reply = tr(
            `${DROP_PLACES[r]}${r === "handover" ? "로 바꾸고 도착 전에 연락드리도록" : "에 두도록"} 기사님께 전달했어요.`,
            `We've told the driver: ${DROP_PLACES[r]}${r === "handover" ? ", with a call before arriving" : ""}.`,
            `เราแจ้งคนขับแล้ว: ${DROP_PLACES[r]}${r === "handover" ? " โดยจะโทรก่อนถึง" : ""}`,
          );
        }
        break;
      }
      case "reschedule":
        if (s) {
          e.action = tr("이미 배송 완료", "Already delivered", "ส่งแล้ว");
          e.reply = tr(
            "이미 배송을 마쳤어요. 받으셨는지 확인 부탁드려요.",
            "It's already been delivered. Please check that you received it.",
            "พัสดุถูกจัดส่งแล้ว โปรดตรวจสอบว่าได้รับแล้ว",
          );
        } else {
          let t = {
            drop: "reschedule",
            dropConfidence: 1,
            fallback: "unspecified",
            noBell: 0,
            fragile: 0,
            callFirst: 0,
          };
          i.memos[e.stopId] = {
            text: e.text,
            plan: t,
            status: "ready",
          };
          let r = RESCHEDULE_WHEN[n.when] ?? RESCHEDULE_WHEN.unspecified;
          e.action = tr(
            `${i.id} 이번 배송에서 빼고 재배송 예약(${r})`,
            `${i.id} dropped from this run · redelivery booked (${r})`,
            `ตัด ${i.id} ออกจากรอบนี้ · นัดส่งใหม่แล้ว (${r})`,
          );
          e.reply = tr(
            `오늘은 배송하지 않고 ${r}에 다시 보내 드릴게요.`,
            `We won't deliver it today and will send it again ${r}.`,
            `วันนี้เราจะยังไม่จัดส่ง และจะส่งให้อีกครั้ง${r}`,
          );
        }
        break;
      case "return": {
        let r = this.openReturn(
          e.text,
          e.stopId,
          e.item,
          e.customer,
          t
            ? {
                reason: n.reason,
                reasonConfidence: n.reasonConfidence,
                unopened: n.unopened,
                carrierDamage: 0,
              }
            : null,
        );
        (r as any).inquiry = e.id;
        e.ret = r.id;
        e.action = tr(
          `반품 접수 ${r.no} · 사유 ${RETURN_REASONS[r.reason]}${r.unopened ? " · 미개봉" : ""}`,
          `Return ${r.no} registered · reason ${RETURN_REASONS[r.reason]}${r.unopened ? " · unopened" : ""}`,
          `ลงทะเบียนคืนสินค้า ${r.no} แล้ว · เหตุผล ${RETURN_REASONS[r.reason]}${r.unopened ? " · ยังไม่แกะ" : ""}`,
        );
        e.reply = tr(
          `반품을 접수했어요(회수 송장 ${r.no}). 그 동을 도는 배송 기사님이 다음 배송 때 상자를 가져갑니다.`,
          `Your return is registered (pickup label ${r.no}). The driver covering your building will collect the box on the next delivery.`,
          `ลงทะเบียนการคืนสินค้าแล้ว (ฉลากรับคืน ${r.no}) คนขับที่รับผิดชอบอาคารของคุณจะมารับกล่องในการจัดส่งรอบถัดไป`,
        );
        break;
      }
      case "complaint":
        {
          e.human = n.upset > 0.5;
          e.action = e.human
            ? tr(
                "민원 접수 · 화난 고객 → 상담원 즉시 연결",
                "Complaint logged · upset customer → agent right away",
                "บันทึกข้อร้องเรียนแล้ว · ลูกค้าไม่พอใจ → ส่งเจ้าหน้าที่ทันที",
              )
            : tr(
                "민원 접수 → 담당 부서 전달",
                "Complaint logged → sent to the team in charge",
                "บันทึกข้อร้องเรียนแล้ว → ส่งให้ทีมที่รับผิดชอบ",
              );
          e.reply = e.human
            ? tr(
                "불편을 드려 정말 죄송합니다. 상담원이 지금 바로 전화드리겠습니다.",
                "We're truly sorry for the trouble. An agent will call you right away.",
                "เราขออภัยอย่างยิ่งในความไม่สะดวก เจ้าหน้าที่จะโทรหาคุณทันที",
              )
            : tr(
                "불편을 드려 죄송합니다. 확인 후 오늘 안에 연락드릴게요.",
                "Sorry for the trouble. We'll look into it and get back to you today.",
                "ขออภัยในความไม่สะดวก เราจะตรวจสอบและติดต่อกลับภายในวันนี้",
              );
          e.human && this.stats.human++;
        }
        break;
      case "contact_driver":
        {
          e.action =
            i && !s
              ? tr(
                  `${i.id} 기사 앱으로 메시지 전달`,
                  `Message sent to ${i.id} driver app`,
                  `ส่งข้อความไปยังแอปคนขับ ${i.id} แล้ว`,
                )
              : tr(
                  "담당 기사에게 메시지 전달",
                  "Message sent to the assigned driver",
                  "ส่งข้อความถึงคนขับที่รับผิดชอบแล้ว",
                );
          e.reply = tr(
            "기사님께 메시지를 전달했어요. 통화가 필요하면 안심번호 0507-1234-5678로 연결됩니다.",
            "We've passed your message to the driver. If you need to talk, you'll be connected through the safe number 0507-1234-5678.",
            "เราได้ส่งข้อความของคุณถึงคนขับแล้ว หากต้องการพูดคุย ระบบจะเชื่อมต่อให้ผ่านหมายเลขปลอดภัย 0507-1234-5678",
          );
        }
        break;
      default: {
        e.action = tr("일반 안내", "General info", "ข้อมูลทั่วไป");
        e.reply = tr(
          "고객센터는 평일 9시~18시에 운영해요. 택배 조회는 언제든 이 화면에서 하실 수 있어요.",
          "The customer center is open weekdays 9:00–18:00. You can track your parcel on this screen anytime.",
          "ศูนย์บริการลูกค้าเปิดวันธรรมดา 9:00–18:00 คุณติดตามพัสดุได้ที่หน้านี้ตลอดเวลา",
        );
      }
    }
    e.human || this.stats.auto++;
  }
  openReturn(e, t, n, r, i: any = null) {
    let a = {
      id: ++this.retSeq,
      no: `R-${String(7e4 + this.retSeq * 37).slice(-5)}`,
      time: this.sim.clock,
      customer: r,
      stopId: t,
      item: n,
      text: e,
      status: "pending",
      ai: null,
      by: "rule",
      reason: "other",
      unopened: false,
      carrierDamage: false,
      stage: 0,
      times: [this.sim.clock, null, null, null, null, null, null],
      van: null,
      truck: null,
      disposition: null,
      note: "",
      timer: 0,
    };
    if ((this.returns.unshift(a), this.returns.length > 40)) {
      let e = this.returns.pop();
      e && e === this.focus && (this.focus = null);
    }
    this.stats.returns++;
    (!this.focus || this.focus.stage >= 6) && (this.focus = a);
    i ? this.resolveReturn(a, i, true) : this.onReturn ? this.onReturn(a) : this.resolveReturn(a, null);
    return a;
  }
  resolveReturn(e, t, n = false) {
    let r = t ?? triageReturn(e.text);
    e.ai = t;
    e.by = t ? "jev" : "rule";
    e.status = "ready";
    e.reason = Object.keys(RETURN_REASONS).includes(r.reason) ? r.reason : "other";
    t && t.reasonConfidence < 0.5 && (e.reason = "other");
    e.unopened = r.unopened > 0.5;
    e.carrierDamage = !n && r.carrierDamage > 0.5;
  }
  stage(e, t) {
    t <= e.stage || ((e.stage = t), (e.times[t] = this.sim.clock));
  }
  onVanDepart(e) {
    let t = new Set(e.stops.map((e) => e.id));
    for (let n of this.returns)
      n.stage === 0 && n.status === "ready" && t.has(n.stopId) && ((n.van = e.id), this.stage(n, 1));
  }
  onStopVisit(e, t) {
    for (let n of this.returns) n.stage === 1 && n.van === e.id && n.stopId === t && this.stage(n, 2);
  }
  onVanBack(e) {
    for (let t of this.returns)
      t.van === e.id && (t.stage === 2 ? this.stage(t, 3) : t.stage === 1 && ((t.stage = 0), (t.van = null)));
  }
  onTruckDepartIN(e) {
    for (let t of this.returns) t.stage === 3 && ((t.truck = e.id), this.stage(t, 4));
  }
  onTruckArriveGJ(e) {
    for (let t of this.returns)
      t.stage === 4 && t.truck === e.id && (this.stage(t, 5), this.inspect(t), (t.timer = 18 + rngCs() * 14));
  }
  inspect(e) {
    let t = e.item.cat === "food" || e.item.cat === "chilled";
    let n = !e.unopened || rngCs() < 0.1;
    let r = e.unopened && n;
    let i: any;
    let a: any;
    t
      ? ((i = "dispose"),
        (a = tr(
          "신선·식품은 재판매하지 않음 → 폐기",
          "Fresh food is not resold → disposed",
          "อาหารสดไม่นำกลับมาขาย → ทำลาย",
        )))
      : e.reason === "damaged"
        ? ((i = e.carrierDamage ? "dispose" : "seller"),
          (a = e.carrierDamage
            ? tr(
                "운송 중 파손 → 폐기 · 택배사 배상 접수",
                "Damaged in transit → disposed · carrier compensation claim filed",
                "เสียหายระหว่างขนส่ง → ทำลาย · ยื่นเรียกค่าชดเชยจากผู้ขนส่งแล้ว",
              )
            : tr(
                "상품 파손 → 판매자 반송",
                "Product damaged → returned to seller",
                "สินค้าเสียหาย → ส่งคืนผู้ขาย",
              )))
        : e.reason === "defective"
          ? ((i = "seller"),
            (a = tr(
              "불량 → 판매자 반송(제조사 검사)",
              "Defective → returned to seller (manufacturer check)",
              "ชำรุด → ส่งคืนผู้ขาย (ผู้ผลิตตรวจสอบ)",
            )))
          : e.reason === "wrong_item"
            ? ((i = "restock"),
              (a = tr(
                "오발송 상품은 이상 없음 → 재입고 · 맞는 상품 재발송",
                "Wrongly shipped item is fine → restocked · correct item reshipped",
                "สินค้าที่ส่งผิดอยู่ในสภาพดี → กลับเข้าสต็อก · ส่งสินค้าที่ถูกต้องใหม่",
              )))
            : n
              ? ((i = "refurb"),
                (a = r
                  ? tr(
                      "고객은 미개봉이라 했으나 개봉 흔적 → 리퍼(B급)",
                      "Customer said unopened but it was opened → refurb (grade B)",
                      "ลูกค้าแจ้งว่ายังไม่แกะแต่แกะแล้ว → รีเฟิร์บ (เกรด B)",
                    )
                  : tr(
                      "개봉 상품 → 리퍼(B급) 판매",
                      "Opened item → sold as refurb (grade B)",
                      "สินค้าแกะแล้ว → ขายเป็นรีเฟิร์บ (เกรด B)",
                    )))
              : ((i = "restock"),
                (a = tr(
                  "미개봉 확인 → 재입고(A급)",
                  "Confirmed unopened → restocked (grade A)",
                  "ยืนยันว่ายังไม่แกะ → กลับเข้าสต็อก (เกรด A)",
                )));
    e.disposition = i;
    e.note = a;
  }
  eta(e, t) {
    let n = e.stops.findIndex((e) => e.id === t);
    if (n < e.stopIdx || e.dest !== "TW") return null;
    let r = n - e.stopIdx;
    let i = 0;
    for (let t of e.tasks)
      if (t.k === "drive")
        i += t.route
          ? t.route.remainingTime()
          : t.legs.reduce((e, t) => e + t.path.length / Math.max(1, t.speed), 0);
      else if (t.k === "work" && t.phase === "delivering") {
        if (r === 0) break;
        r--;
        i += 14;
      } else t.k === "wait" && (i += t.t);
    return {
      clock: this.sim.clock + i * 12,
      min: Math.max(1, Math.round((i * 12) / 60)),
      ahead: n - e.stopIdx,
    };
  }
  step(e) {
    if (((this.nextInquiry -= e), this.nextInquiry <= 0)) {
      this.nextInquiry = 24 + rngCs() * 22;
      let e = pickCs(INQUIRY_TEXTS);
      this.ask(e.text);
    }
    if (((this.nextReturn -= e), this.nextReturn <= 0)) {
      this.nextReturn = 55 + rngCs() * 40;
      let e = [...new Set(Object.values(TW_ZONE_PLANS).flat())];
      this.openReturn(
        pickCs(RETURN_TEXTS),
        pickCs(e),
        pickCs(RETURN_ITEMS.filter((e) => e.cat !== "food")),
        pickCs(CUSTOMER_NAMES),
      );
    }
    for (let t of this.returns)
      t.stage === 5 &&
        ((t.timer -= e),
        t.timer <= 0 &&
          (this.stage(t, 6), this.stats.done++, t.disposition && this.stats.byDisp[t.disposition]++));
    let t = this.focus;
    t &&
      t.stage >= 6 &&
      this.sim.clock - (t.times[6] ?? this.sim.clock) > 360 &&
      (this.focus = this.returns.find((e) => e.stage < 3) ?? t);
  }
  focusPos() {
    let e = this.focus;
    if (!e) return null;
    let t = TW_STOPS[e.stopId];
    if (e.stage <= 1) {
      let n = e.van ? this.sim.vehicle(e.van) : null;
      return e.stage === 1 && n && n.visible
        ? {
            x: n.x,
            y: 4,
            z: n.z,
            label: tr(`${n.id} 회수 가는 중`, `${n.id} heading to pickup`, `${n.id} กำลังไปรับคืน`),
            site: n.site === "TW" ? "TW" : "IN",
          }
        : {
            x: t.door.x,
            y: 3,
            z: t.door.z,
            label: tr(`${t.label} 회수 대기`, `${t.label} awaiting pickup`, `${t.label} รอรับคืน`),
            site: "TW",
          };
    }
    if (e.stage === 2 || (e.stage === 3 && e.van)) {
      let t = e.van ? this.sim.vehicle(e.van) : null;
      if (t && t.visible && e.stage === 2)
        return {
          x: t.x,
          y: 4,
          z: t.z,
          label: tr(
            `${t.id} 반품 싣고 복귀`,
            `${t.id} heading back with the return`,
            `${t.id} กำลังกลับพร้อมสินค้าคืน`,
          ),
          site: t.site === "TW" ? "TW" : "IN",
        };
    }
    if (e.stage === 3)
      return {
        x: -440,
        y: 3,
        z: -26,
        label: tr(
          "인천 서브 반품 롤테이너",
          "Incheon Sub-terminal return roll cage",
          "โรลเคจสินค้าคืน ซับเทอร์มินัลอินชอน",
        ),
        site: "IN",
      };
    if (e.stage === 4) {
      let t = e.truck ? this.sim.vehicle(e.truck) : null;
      if (t && t.visible)
        return {
          x: t.x,
          y: 5,
          z: t.z,
          label: tr(`${t.id} 간선 회송`, `${t.id} linehaul back to Gonjiam`, `${t.id} สายหลักกลับกนจีอัม`),
          site: t.site === "IN" ? "IN" : "GJ",
        };
    }
    return {
      x: -36,
      y: 3,
      z: 12,
      label:
        e.stage >= 6
          ? tr(
              `처리 완료 · ${e.disposition ? RETURN_DISPOSITIONS[e.disposition] : ""}`,
              `Done · ${e.disposition ? RETURN_DISPOSITIONS[e.disposition] : ""}`,
              `เสร็จ · ${e.disposition ? RETURN_DISPOSITIONS[e.disposition] : ""}`,
            )
          : tr("곤지암 반품 검수대", "Gonjiam return desk", "โต๊ะรับคืนกนจีอัม"),
      site: "GJ",
    };
  }
};
