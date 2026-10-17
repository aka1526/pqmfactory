import { pick, tr } from "@/lib/i18n";
export const INCIDENT_LINKS = [
  "hw_ic_gj",
  "hw_gj_in",
  "hw_gj_bs",
  "hw_gj_ap",
  "hw_gj_dj",
  "town_gate",
  "port_crane",
];
export const LINK_NAMES = {
  hw_ic_gj: tr("이천↔곤지암 간선", "Icheon↔Gonjiam linehaul", "สายหลัก อีชอน↔กนจีอัม"),
  hw_gj_in: tr("곤지암↔인천 간선", "Gonjiam↔Incheon linehaul", "สายหลัก กนจีอัม↔อินชอน"),
  hw_gj_bs: tr("곤지암↔부산신항 간선", "Gonjiam↔Busan New Port linehaul", "สายหลัก กนจีอัม↔ท่าเรือใหม่ปูซาน"),
  hw_gj_ap: tr("곤지암↔인천공항 간선", "Gonjiam↔Incheon Airport linehaul", "สายหลัก กนจีอัม↔สนามบินอินชอน"),
  hw_gj_dj: tr("곤지암↔대전 간선", "Gonjiam↔Daejeon linehaul", "สายหลัก กนจีอัม↔แทจอน"),
  town_gate: tr("누리마을 정문", "Nuri Village gate", "ประตูหมู่บ้านนูรี"),
  port_crane: tr("부산신항 안벽 크레인", "Busan New Port quay cranes", "เครนหน้าท่า ท่าเรือใหม่ปูซาน"),
  none: tr("운영 구간 밖", "Outside our network", "นอกเครือข่ายของเรา"),
};
export const LINK_POS = {
  hw_ic_gj: [217, 50],
  hw_gj_in: [-165, 48],
  hw_gj_bs: [180, 170],
  hw_gj_ap: [-560, 48],
  hw_gj_dj: [560, 48],
  town_gate: [-404, 150],
  port_crane: [255, 292],
};
export function incidentSpeedFactor(e) {
  return Math.max(0.2, Math.min(1, 1 - 0.27 * e));
}
export function linkOfLeg(e) {
  let t = e.path.pts;
  if (e.tag === "approach" || e.tag === "exit")
    return t.some((e) => Math.abs(e.x - 180) < 4) ? "hw_gj_bs" : null;
  if (e.tag !== "highway") return null;
  let n = t[0].x;
  let r = t[t.length - 1].x;
  let i = Math.min(n, r);
  let a = Math.max(n, r);
  return i > 0 && a > 300 && a < 400
    ? "hw_ic_gj"
    : i < -300 && i > -420 && a < 120
      ? "hw_gj_in"
      : i > 0 && a > 120 && a < 300
        ? "hw_gj_bs"
        : i < -600 && a < 120
          ? "hw_gj_ap"
          : i > 0 && a > 600
            ? "hw_gj_dj"
            : null;
}
export const INCIDENT_FEED = pick(
  [
    {
      text: "영동고속도로 이천IC 부근 화물차 추돌, 2개 차로 통제 중",
      source: "도로공사 교통정보",
      link: "hw_ic_gj",
      impact: 2,
      dur: 160,
    },
    {
      text: "이천IC~곤지암IC 양방향 전면 통제 (차량 화재)",
      source: "도로공사 교통정보",
      link: "hw_ic_gj",
      impact: 3,
      dur: 120,
    },
    {
      text: "곤지암IC 진출로 가벼운 정체",
      source: "내비 교통정보",
      link: "hw_ic_gj",
      impact: 1,
      dur: 140,
    },
    {
      text: "인천 방향 고속도로 도로 공사로 1개 차로 통제, 30분 지연 예상",
      source: "도로공사 교통정보",
      link: "hw_gj_in",
      impact: 2,
      dur: 180,
    },
    {
      text: "수도권 서부 인천 방향 사고 처리 완료, 정상 소통",
      source: "도로공사 교통정보",
      link: "hw_gj_in",
      impact: 0,
      dur: 0,
    },
    {
      text: "누리마을 정문 앞 상수도 공사로 차량 진입 불가",
      source: "관리사무소 공지",
      link: "town_gate",
      impact: 3,
      dur: 160,
    },
    {
      text: "누리마을 단지 입구 이삿짐 차량 때문에 서행",
      source: "배송 기사 메시지",
      link: "town_gate",
      impact: 1,
      dur: 120,
    },
    {
      text: "부산신항 강풍주의보 발령, 안벽 크레인 작업 속도 제한",
      source: "부산항만공사",
      link: "port_crane",
      impact: 2,
      dur: 200,
    },
    {
      text: "부산신항 순간풍속 25m/s, 크레인 작업 전면 중지",
      source: "부산항만공사",
      link: "port_crane",
      impact: 3,
      dur: 120,
    },
    {
      text: "부산 가는 남쪽 도로 폭우로 시야 불량, 전 차량 서행",
      source: "기상청 특보",
      link: "hw_gj_bs",
      impact: 2,
      dur: 180,
    },
    {
      text: "부산 방향 남쪽 도로 정체 해소, 정상 소통",
      source: "내비 교통정보",
      link: "hw_gj_bs",
      impact: 0,
      dur: 0,
    },
    {
      text: "인천공항 방향 영종대교 안개로 서행, 15분 지연",
      source: "도로공사 교통정보",
      link: "hw_gj_ap",
      impact: 1,
      dur: 160,
    },
    {
      text: "공항고속도로 공항 방향 화물차 고장으로 2개 차로 통제",
      source: "도로공사 교통정보",
      link: "hw_gj_ap",
      impact: 2,
      dur: 150,
    },
    {
      text: "중부고속도로 대전 방향 공사 구간 정체 40분",
      source: "도로공사 교통정보",
      link: "hw_gj_dj",
      impact: 2,
      dur: 180,
    },
    {
      text: "대전 방향 고속도로 사고 처리 완료, 정상 소통",
      source: "내비 교통정보",
      link: "hw_gj_dj",
      impact: 0,
      dur: 0,
    },
    {
      text: "서울 강남역 인근 집회로 일부 도로 통제",
      source: "경찰청 교통정보",
      link: "none",
      impact: 0,
      dur: 0,
    },
    {
      text: "제주공항 강풍으로 항공편 다수 결항",
      source: "기상청 특보",
      link: "none",
      impact: 0,
      dur: 0,
    },
  ],
  [
    {
      text: "Truck rear-end collision near Icheon IC on the Yeongdong Expressway, 2 lanes closed",
      source: "Expressway traffic info",
      link: "hw_ic_gj",
      impact: 2,
      dur: 160,
    },
    {
      text: "Icheon IC–Gonjiam IC fully closed in both directions (vehicle fire)",
      source: "Expressway traffic info",
      link: "hw_ic_gj",
      impact: 3,
      dur: 120,
    },
    {
      text: "Light congestion on the Gonjiam IC exit ramp",
      source: "Navigation traffic info",
      link: "hw_ic_gj",
      impact: 1,
      dur: 140,
    },
    {
      text: "Roadwork on the Incheon-bound expressway, 1 lane closed, 30 min delay expected",
      source: "Expressway traffic info",
      link: "hw_gj_in",
      impact: 2,
      dur: 180,
    },
    {
      text: "Crash cleared on the Incheon-bound road in the western capital area, traffic flowing normally",
      source: "Expressway traffic info",
      link: "hw_gj_in",
      impact: 0,
      dur: 0,
    },
    {
      text: "Water main work in front of the Nuri Village main gate, no vehicle entry",
      source: "Management office notice",
      link: "town_gate",
      impact: 3,
      dur: 160,
    },
    {
      text: "Slow traffic at the Nuri Village complex entrance due to a moving truck",
      source: "Delivery driver message",
      link: "town_gate",
      impact: 1,
      dur: 120,
    },
    {
      text: "Strong wind advisory at Busan New Port, quay crane speed restricted",
      source: "Busan Port Authority",
      link: "port_crane",
      impact: 2,
      dur: 200,
    },
    {
      text: "Gusts of 25 m/s at Busan New Port, all crane work stopped",
      source: "Busan Port Authority",
      link: "port_crane",
      impact: 3,
      dur: 120,
    },
    {
      text: "Heavy rain on the southern road to Busan, poor visibility, all vehicles slowing down",
      source: "KMA weather warning",
      link: "hw_gj_bs",
      impact: 2,
      dur: 180,
    },
    {
      text: "Busan-bound southern road congestion cleared, traffic flowing normally",
      source: "Navigation traffic info",
      link: "hw_gj_bs",
      impact: 0,
      dur: 0,
    },
    {
      text: "Fog on Yeongjong Bridge toward Incheon Airport, slow traffic, 15 min delay",
      source: "Expressway traffic info",
      link: "hw_gj_ap",
      impact: 1,
      dur: 160,
    },
    {
      text: "Broken-down truck on the Airport Expressway (airport-bound), 2 lanes closed",
      source: "Expressway traffic info",
      link: "hw_gj_ap",
      impact: 2,
      dur: 150,
    },
    {
      text: "Jungbu Expressway Daejeon-bound: 40 min of congestion in a work zone",
      source: "Expressway traffic info",
      link: "hw_gj_dj",
      impact: 2,
      dur: 180,
    },
    {
      text: "Crash cleared on the Daejeon-bound expressway, traffic flowing normally",
      source: "Navigation traffic info",
      link: "hw_gj_dj",
      impact: 0,
      dur: 0,
    },
    {
      text: "Some roads closed near Gangnam Station, Seoul, due to a rally",
      source: "Police traffic info",
      link: "none",
      impact: 0,
      dur: 0,
    },
    {
      text: "Many flights canceled at Jeju Airport due to strong winds",
      source: "KMA weather warning",
      link: "none",
      impact: 0,
      dur: 0,
    },
  ],
);
