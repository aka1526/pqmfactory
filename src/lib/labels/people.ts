import { pick, tr } from "@/lib/i18n";
import { sim } from "@/lib/sim/world";
import { AP_LAYOUT } from "@/lib/sites/airport-layout";
import { BS_LAYOUT } from "@/lib/sites/busan-layout";
import { DJ_LAYOUT } from "@/lib/sites/daejeon-layout";
import { GJ_SITE } from "@/lib/sites/gonjiam-layout";
import { IC_LAYOUT } from "@/lib/sites/icheon-layout";
import { IN_LAYOUT } from "@/lib/sites/incheon-layout";
export const PERSON_NAMES = pick(
  "김도윤.이서연.박지호.최하은.정민준.강예린.조현우.윤소율.장시우.임다은.한준서.오채원.서건우.신유나.권도현.황수아.송태민.안지유.홍재원.유하린.전민호.고은서.문지훈.배서윤.백승현.허지아.남궁현.노예준.하윤아.곽도영.성민지.차우진".split(
    ".",
  ),
  "Kim Do-yun.Lee Seo-yeon.Park Ji-ho.Choi Ha-eun.Jung Min-jun.Kang Ye-rin.Cho Hyeon-u.Yoon So-yul.Jang Si-u.Lim Da-eun.Han Jun-seo.Oh Chae-won.Seo Geon-u.Shin Yu-na.Kwon Do-hyeon.Hwang Su-a.Song Tae-min.Ahn Ji-yu.Hong Jae-won.Yoo Ha-rin.Jeon Min-ho.Ko Eun-seo.Moon Ji-hun.Bae Seo-yun.Baek Seung-hyeon.Heo Ji-a.Namgung Hyeon.Noh Ye-jun.Ha Yun-a.Kwak Do-yeong.Sung Min-ji.Cha U-jin".split(
    ".",
  ),
);
export function hashStr(e) {
  let t = 2166136261;
  for (let n = 0; n < e.length; n++) t = Math.imul(t ^ e.charCodeAt(n), 16777619);
  return t >>> 0;
}
export function siteAt(e, t) {
  let n = (n, r = 4) => e > n.x0 - r && e < n.x1 + r && t > n.z0 - r && t < n.z1 + r;
  return n(DJ_LAYOUT.site, 2)
    ? "DJ"
    : n(IC_LAYOUT.site)
      ? "IC"
      : n(GJ_SITE)
        ? "GJ"
        : n(IN_LAYOUT.site)
          ? "IN"
          : e > -575 && e < -360 && t > 52 && t < 275
            ? "TW"
            : n(BS_LAYOUT.site, 20)
              ? "BS"
              : n(AP_LAYOUT.site, 20)
                ? "AP"
                : null;
}
export const STAFF_ROLE_RE =
  /작업자|조업원|검수|보안|경비|래싱|피킹|도크|승무원|직원|집배원|배달|퀵|기사|\b(worker|inspector|security|guard|lashing|picker|dock|crew|clerk|staff|postal|mail|courier|rider|quick|driver|handler|agent|operator|sorter)\b/i;
export const isIdleLabel = (e) => e === "대기" || /^(idle|waiting|wait)$/i.test(e ?? "");
export function describePerson(e) {
  let t = siteAt(e.x, e.z);
  let n = hashStr(e.id);
  let r = STAFF_ROLE_RE.test(e.role);
  let i = PERSON_NAMES[n % PERSON_NAMES.length];
  let a = e.moving
    ? e.label || tr("이동 중", "Moving", "กำลังเคลื่อนที่")
    : e.pause > 0
      ? tr("잠시 멈춤", "Paused", "หยุดชั่วคราว")
      : r
        ? tr("작업 중", "Working", "กำลังทำงาน")
        : tr("쉬는 중", "Resting", "พักอยู่");
  let o = r ? (n % 3 == 0 ? "14:00 ~ 22:30" : "06:00 ~ 14:30") : "-";
  let s = t ? townAreaName(t, e) : tr("간선도로", "Highway", "ทางด่วน");
  let c = "-";
  let l = sim.djwh.people.find((t) => t.id === e.id);
  if (l) {
    i = l.name;
    a = l.doing;
    o = l.shift;
    s = l.zone;
    let e = sim.djwh.rate(l.done);
    c = e ? tr(`${e} 파렛트/시`, `${e} pallets/h`, `${e} พาเลท/ชม.`) : "-";
  }
  if (e.id.startsWith("pk-")) {
    let t = Number(e.id.slice(3)) - 1;
    let n = sim.robots.find((e) => e.state === "atStation" && e.station === t);
    a = n
      ? tr(`피킹 중 · ${podId(n.pod)}`, `Picking · ${podId(n.pod)}`, `หยิบสินค้า · ${podId(n.pod)}`)
      : tr("다음 포드 기다림", "Waiting for next pod", "รอพ็อดถัดไป");
    o = t % 2 ? "14:00 ~ 22:30" : "06:00 ~ 14:30";
    s = tr(`피킹 스테이션 ${t + 1}`, `Picking station ${t + 1}`, `สถานีหยิบ ${t + 1}`);
    let r = (sim.elapsed * 12) / 3600 + 4;
    c = tr(
      `${Math.round(sim.stationPicks[t] / r)} 개/시`,
      `${Math.round(sim.stationPicks[t] / r)} items/h`,
      `${Math.round(sim.stationPicks[t] / r)} ชิ้น/ชม.`,
    );
  }
  let u = /멈춤|쉬는|기다림|대기|paused|resting|waiting|idle|\bwait\b/i.test(a)
    ? "gray"
    : e.kind === "person"
      ? "green"
      : "blue";
  return {
    sel: {
      kind: "mover",
      id: e.id,
    },
    id: e.id,
    name: i,
    role: e.role,
    site: t,
    doing: a,
    shift: o,
    zone: s,
    rate: c,
    tone: u,
    kind: e.kind,
  };
}
export function townAreaName(e, t) {
  return e === "TW"
    ? t.z < 120
      ? tr("누리마을 입구·상가", "Nuri Village entrance · shops", "ทางเข้าหมู่บ้านนูรี · ร้านค้า")
      : t.x < -470
        ? tr("누리마을 단지 서쪽", "Nuri Village west blocks", "บล็อกฝั่งตะวันตกหมู่บ้านนูรี")
        : tr("누리마을 단지", "Nuri Village complex", "โครงการหมู่บ้านนูรี")
    : e === "GJ"
      ? t.z > 15
        ? tr("곤지암 야드", "Gonjiam yard", "ลานกนจีอัม")
        : tr("곤지암 허브", "Gonjiam hub", "ฮับกนจีอัม")
      : e === "IN"
        ? tr("인천 분류장", "Incheon sort area", "พื้นที่คัดแยกอินชอน")
        : e === "BS"
          ? t.z > 290
            ? tr("부산 안벽", "Busan quay", "หน้าท่าปูซาน")
            : tr("부산 게이트", "Busan gate", "ประตูปูซาน")
          : e === "AP"
            ? tr("인천공항 램프", "Incheon Airport ramp", "ลานจอดสนามบินอินชอน")
            : e === "IC"
              ? tr("이천 피킹", "Icheon picking", "พื้นที่หยิบอีชอน")
              : tr("대전 허브", "Daejeon hub", "ฮับแทจอน");
}
export function listPeople(e, t = false) {
  return sim.life.movers
    .filter((e) => e.kind === "person" || e.kind === "moto")
    .map(describePerson)
    .filter((n) => t || n.site === e);
}
export const podId = (e) => (e >= 0 ? `POD-${String(e + 1).padStart(3, "0")}` : "-");
export function podLocation(e) {
  let t = sim.pods[e];
  if (!t) return "-";
  let n = IC_LAYOUT.amr;
  let r = Math.round((t.hz - n.z0) / n.step);
  let i = Math.round((t.hx - n.x0) / n.step) + 1;
  return `${String.fromCharCode(65 + Math.max(0, Math.min(25, r)))}${i}`;
}
export const ROBOT_TASKS = {
  toPod: tr("포드 가지러 가는 중", "Going to pod", "กำลังไปรับพ็อด"),
  toStation: tr("피킹대로 포드 운반", "Carrying pod to station", "ขนพ็อดไปสถานี"),
  atStation: tr("피킹대에 포드 제시", "Presenting pod at station", "นำพ็อดเทียบสถานี"),
  return: tr("포드 제자리 반납", "Returning pod", "กำลังคืนพ็อด"),
  idle: tr("대기", "Idle", "ว่าง"),
};
export function listRobots(e, t = false) {
  let n: any = [];
  for (let e of sim.robots)
    n.push({
      sel: {
        kind: "robot",
        id: e.id,
      },
      id: e.id,
      title: e.id,
      sub: tr("상품→작업자 구동 로봇", "Goods-to-person robot", "หุ่นยนต์สินค้าสู่คน"),
      status: ROBOT_TASKS[e.state] ?? e.state,
      tone: e.state === "idle" ? "gray" : "blue",
      battery: e.battery,
      site: "IC",
    });
  for (let e of sim.djwh.equip)
    n.push({
      sel: {
        kind: "equip",
        id: e.id,
      },
      id: e.id,
      title: e.id,
      sub:
        e.kind === "reach"
          ? tr("리치트럭 · 10.5m", "Reach truck · 10.5m", "รีชทรัค · 10.5 ม.")
          : tr("카운터밸런스 2.5t", "Counterbalance 2.5t", "เคาน์เตอร์บาลานซ์ 2.5 ตัน"),
      status: e.task,
      tone: isIdleLabel(e.task) ? "gray" : "green",
      battery: e.battery,
      site: "DJ",
    });
  sim.port.agvs.forEach((e, t) => {
    n.push({
      sel: {
        kind: "crane",
        id: `agv-${t}`,
      },
      id: e.id,
      title: e.id,
      sub: tr("부산신항 무인 운반차", "Busan New Port AGV", "AGV ท่าเรือใหม่ปูซาน"),
      status: e.box ? tr("컨테이너 운반", "Carrying container", "กำลังขนตู้") : tr("대기", "Idle", "ว่าง"),
      tone: e.box ? "blue" : "gray",
      battery: null,
      site: "BS",
    });
  });
  for (let e of sim.life.movers) {
    if (e.kind !== "robot" && e.kind !== "drone") continue;
    let t = siteAt(e.x, e.z) ?? "TW";
    n.push({
      sel: {
        kind: "mover",
        id: e.id,
      },
      id: e.id,
      title:
        e.kind === "drone"
          ? tr(`드론 ${e.id.slice(2)}`, `Drone ${e.id.slice(2)}`, `โดรน ${e.id.slice(2)}`)
          : tr("배송 로봇", "Delivery robot", "หุ่นยนต์ส่งของ"),
      sub: e.role,
      status: e.moving
        ? e.label || tr("이동 중", "Moving", "กำลังเคลื่อนที่")
        : tr("정차", "Stopped", "หยุดอยู่"),
      tone: e.moving ? "blue" : "gray",
      battery: null,
      site: t,
    });
  }
  return n.filter((n) => t || n.site === e);
}
