import { tr } from "@/lib/i18n";
export const SITES = {
  GJ: {
    id: "GJ",
    code: "GJ-01",
    name: tr("곤지암 메가허브", "Gonjiam Mega Hub", "เมกะฮับกนจีอัม"),
    type: tr("메가허브", "Mega hub", "เมกะฮับ"),
    address: tr(
      "경기 광주시 곤지암읍 누리로 120",
      "120 Nuri-ro, Gonjiam-eup, Gwangju-si, Gyeonggi",
      "120 นูรี-โร กนจีอัม-อึบ เมืองควังจู คยองกี",
    ),
    center: [8, -6],
    dist: 185,
  },
  IC: {
    id: "IC",
    code: "IC-03",
    name: tr("이천 풀필먼트센터", "Icheon Fulfillment Center", "ศูนย์ฟูลฟิลเมนต์อีชอน"),
    type: tr("풀필먼트 · 콜드체인", "Fulfillment · Cold chain", "ฟูลฟิลเมนต์ · โคลด์เชน"),
    address: tr(
      "경기 이천시 마장면 물류로 77",
      "77 Mullyu-ro, Majang-myeon, Icheon-si, Gyeonggi",
      "77 มุลลยู-โร มาจัง-มยอน เมืองอีชอน คยองกี",
    ),
    center: [446, -18],
    dist: 170,
  },
  IN: {
    id: "IN",
    code: "IN-05",
    name: tr("인천 서브터미널", "Incheon Sub-terminal", "ซับเทอร์มินัลอินชอน"),
    type: tr("서브터미널", "Sub-terminal", "ซับเทอร์มินัล"),
    address: tr("인천 서구 배송로 88", "88 Baesong-ro, Seo-gu, Incheon", "88 แพซง-โร เขตซอ อินชอน"),
    center: [-452, -16],
    dist: 150,
  },
  TW: {
    id: "TW",
    code: "TW-01",
    name: tr("누리마을 배송구역", "Nuri Village Delivery Zone", "เขตจัดส่งหมู่บ้านนูรี"),
    type: tr("라스트마일", "Last mile", "ลาสต์ไมล์"),
    address: tr(
      "인천 서구 누리마을로 일대",
      "Nurimaeul-ro area, Seo-gu, Incheon",
      "ย่านนูรีมาอึล-โร เขตซอ อินชอน",
    ),
    center: [-448, 150],
    dist: 215,
  },
  BS: {
    id: "BS",
    code: "BS-04",
    name: tr("부산신항 물류센터", "Busan New Port Logistics Center", "ศูนย์โลจิสติกส์ท่าเรือใหม่ปูซาน"),
    type: tr("항만 물류", "Port logistics", "โลจิสติกส์ท่าเรือ"),
    address: tr(
      "부산 강서구 신항배후로 220",
      "220 Sinhangbaehu-ro, Gangseo-gu, Busan",
      "220 ชินฮังแพฮู-โร เขตคังซอ ปูซาน",
    ),
    center: [258, 252],
    dist: 270,
    azimuth: Math.PI + 0.55,
  },
  AP: {
    id: "AP",
    code: "AP-06",
    name: tr("인천공항 화물터미널", "Incheon Airport Cargo Terminal", "อาคารคลังสินค้าสนามบินอินชอน"),
    type: tr("항공 화물", "Air cargo", "คาร์โกทางอากาศ"),
    address: tr(
      "인천 중구 공항화물로 160",
      "160 Gonghanghwamul-ro, Jung-gu, Incheon",
      "160 คงฮังฮวามุล-โร เขตจุง อินชอน",
    ),
    center: [-905, -150],
    dist: 330,
    azimuth: Math.PI - 0.5,
  },
  DJ: {
    id: "DJ",
    code: "DJ-07",
    name: tr("대전 중부허브", "Daejeon Central Hub", "ฮับกลางแทจอน"),
    type: tr("중부권 허브", "Central region hub", "ฮับภาคกลาง"),
    address: tr(
      "대전 대덕구 물류단지로 77",
      "77 Mullyudanji-ro, Daedeok-gu, Daejeon",
      "77 มุลลยูดันจี-โร เขตแทด็อก แทจอน",
    ),
    center: [648, -22],
    dist: 165,
  },
};
export const SITE_ORDER = ["IC", "GJ", "DJ", "IN", "TW", "BS", "AP"];
export const NETWORK_VIEW = {
  center: [-75, 10],
  dist: 2520,
};
