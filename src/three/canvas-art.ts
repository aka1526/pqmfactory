import { RepeatWrapping } from "three";
import { pick, tr } from "@/lib/i18n";
import { FONT_STACK, canvasTex, drawFitText, fitFontLines } from "@/three/canvas-textures";
export function drawLines(e, t, n, r, i, a, o) {
  fitFontLines(e, t, i, a, o);
  t.forEach((t, i) => e.fillText(t, n, r[i]));
}
export function drawScaled(e, t, n, r, i) {
  e.save();
  e.translate(t, n);
  e.scale(r, r);
  e.fillStyle = i;
  e.beginPath();
  e.moveTo(-60, 0);
  e.quadraticCurveTo(-50, -10, 40, -8);
  e.quadraticCurveTo(64, -4, 66, 0);
  e.quadraticCurveTo(64, 4, 40, 8);
  e.quadraticCurveTo(-50, 10, -60, 0);
  e.fill();
  e.beginPath();
  e.moveTo(4, -6);
  e.lineTo(-22, -46);
  e.lineTo(-10, -46);
  e.lineTo(26, -6);
  e.fill();
  e.beginPath();
  e.moveTo(4, 6);
  e.lineTo(-22, 46);
  e.lineTo(-10, 46);
  e.lineTo(26, 6);
  e.fill();
  e.beginPath();
  e.moveTo(-50, -2);
  e.lineTo(-62, -22);
  e.lineTo(-54, -22);
  e.lineTo(-40, -2);
  e.fill();
  e.restore();
}
export const AD_PAINTERS = {
  dawn: (e, t, n) => {
    let r = e.createLinearGradient(0, 0, t, n);
    r.addColorStop(0, "#2F55E6");
    r.addColorStop(1, "#1E3BB3");
    e.fillStyle = r;
    e.fillRect(0, 0, t, n);
    e.fillStyle = "rgba(255,255,255,0.12)";
    e.beginPath();
    e.arc(t * 0.82, n * 0.5, 170, 0, Math.PI * 2);
    e.fill();
    e.fillStyle = "#FFD25E";
    e.beginPath();
    e.arc(t * 0.82, n * 0.5, 92, Math.PI, 0);
    e.fill();
    e.fillStyle = "#FFFFFF";
    drawFitText(
      e,
      tr("누리마켓 새벽배송", "Nuri Market Dawn Delivery", "นูรีมาร์เก็ต ส่งเช้ามืด"),
      60,
      120,
      600,
      800,
      52,
    );
    drawLines(
      e,
      pick(
        ["밤 11시 주문,", "아침 7시 문 앞"],
        ["Order by 11 pm,", "doorstep by 7 am"],
        ["สั่งก่อน 5 ทุ่ม", "ถึงหน้าประตู 7 โมงเช้า"],
      ),
      60,
      [236, 340],
      600,
      900,
      92,
    );
  },
  air: (e, t, n) => {
    let r = e.createLinearGradient(0, 0, 0, n);
    r.addColorStop(0, "#7CC3EA");
    r.addColorStop(1, "#D9EEF9");
    e.fillStyle = r;
    e.fillRect(0, 0, t, n);
    drawScaled(e, t * 0.74, n * 0.42, 2.6, "#FFFFFF");
    e.fillStyle = "#0B4F8A";
    drawFitText(e, tr("누리항공 카고", "Nuri Air Cargo", "นูรี แอร์คาร์โก"), 56, 110, 600, 800, 46);
    drawFitText(e, tr("인천에서 세계로", "To the world", "สู่ทั่วโลก"), 56, 222, 600, 900, 84);
    drawFitText(
      e,
      tr("해외 특송 48시간", "Overseas express 48 h", "ด่วนต่างประเทศ 48 ชม."),
      56,
      320,
      600,
      700,
      54,
    );
    e.fillStyle = "#E2463C";
    e.fillRect(56, 356, 120, 10);
  },
  tv: (e, t, n) => {
    e.fillStyle = "#0D1020";
    e.fillRect(0, 0, t, n);
    let r = e.createLinearGradient(t * 0.5, 0, t, n);
    r.addColorStop(0, "#7A3CFF");
    r.addColorStop(1, "#FF5E8A");
    e.fillStyle = r;
    e.fillRect(t * 0.55, 70, t * 0.38, n - 140);
    e.fillStyle = "#FFFFFF";
    drawFitText(e, tr("한빛전자", "Hanbit Electronics", "ฮันบิท อิเล็กทรอนิกส์"), 60, 110, 480, 700, 40);
    drawLines(
      e,
      pick(["더 얇게,", "더 선명하게"], ["Thinner,", "sharper"], ["บางกว่า", "คมชัดกว่า"]),
      60,
      [230, 332],
      480,
      900,
      88,
    );
    e.fillStyle = "#B7BEDA";
    drawFitText(e, tr("OLED evo 시리즈", "OLED evo series", "ซีรีส์ OLED evo"), 64, 386, 480, 600, 30);
  },
  milk: (e, t, n) => {
    e.fillStyle = "#E9F6E4";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#2E8B57";
    e.beginPath();
    e.moveTo(0, n * 0.78);
    for (let r = 0; r <= t; r += 32) e.lineTo(r, n * 0.78 - Math.sin(r / 130) * 26);
    e.lineTo(t, n);
    e.lineTo(0, n);
    e.fill();
    e.fillStyle = "#FFFFFF";
    e.strokeStyle = "#2E8B57";
    e.lineWidth = 6;
    e.beginPath();
    e.roundRect(t * 0.74, 60, 150, 250, 18);
    e.fill();
    e.stroke();
    e.fillStyle = "#2E8B57";
    e.textAlign = pick("start", "center");
    drawFitText(e, tr("우유", "MILK", "นม"), pick(t * 0.74 + 34, t * 0.74 + 75), 200, 130, 900, 40);
    e.textAlign = "start";
    drawFitText(e, tr("초록목장", "Chorok Farm", "โชรกฟาร์ม"), 60, 110, 680, 800, 46);
    drawLines(
      e,
      pick(["아침을 깨우는", "1등급 원유"], ["Wake up to", "Grade A milk"], ["ปลุกยามเช้าด้วย", "นมเกรด A"]),
      60,
      [220, 318],
      680,
      900,
      86,
    );
  },
  app: (e, t, n) => {
    e.fillStyle = "#FFFFFF";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#FF6B3D";
    e.fillRect(0, 0, 18, n);
    e.fillStyle = "#1A1F2B";
    drawFitText(e, tr("누리택배 앱", "Nuri Parcel app", "แอปนูรี พาร์เซล"), 60, 104, 740, 800, 44);
    drawFitText(
      e,
      tr("내 택배 지금 어디?", "Where's my parcel?", "พัสดุของฉันอยู่ไหน?"),
      60,
      214,
      740,
      900,
      84,
    );
    e.fillStyle = "#2F55E6";
    drawFitText(
      e,
      tr("실시간 위치 · 도착 알림", "Live location · Arrival alerts", "ตำแหน่งสด · แจ้งเตือนเมื่อถึง"),
      60,
      310,
      740,
      700,
      48,
    );
    e.fillStyle = "#1A1F2B";
    e.beginPath();
    e.roundRect(t * 0.8, 50, 150, 310, 22);
    e.fill();
    e.fillStyle = "#EEF1F8";
    e.beginPath();
    e.roundRect(t * 0.8 + 12, 72, 126, 266, 12);
    e.fill();
    e.fillStyle = "#FF6B3D";
    e.beginPath();
    e.arc(t * 0.8 + 75, 190, 18, 0, Math.PI * 2);
    e.fill();
  },
  travel: (e, t, n) => {
    let r = e.createLinearGradient(0, 0, 0, n);
    r.addColorStop(0, "#FFB27E");
    r.addColorStop(1, "#F06A4A");
    e.fillStyle = r;
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#7B2E2A";
    e.beginPath();
    e.moveTo(t * 0.5, n);
    e.lineTo(t * 0.68, n * 0.35);
    e.lineTo(t * 0.78, n * 0.55);
    e.lineTo(t * 0.88, n * 0.25);
    e.lineTo(t, n * 0.6);
    e.lineTo(t, n);
    e.fill();
    e.fillStyle = "#FFFFFF";
    drawFitText(
      e,
      tr("강원 사계절 여행", "Gangwon, all four seasons", "คังวอน ครบสี่ฤดู"),
      60,
      110,
      760,
      800,
      46,
    );
    drawLines(
      e,
      pick(["주말엔,", "강원도"], ["Weekends,", "in Gangwon"], ["สุดสัปดาห์นี้", "ไปคังวอน"]),
      60,
      [228, 336],
      500,
      900,
      92,
    );
  },
  sale: (e, t, n) => {
    e.fillStyle = "#FFD84D";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#1A1F2B";
    drawFitText(
      e,
      tr("누리마켓 빅세일", "Nuri Market Big Sale", "นูรีมาร์เก็ต บิ๊กเซล"),
      60,
      112,
      900,
      800,
      48,
    );
    drawFitText(e, tr("최대 70%", "Up to 70%", "สูงสุด 70%"), 52, 290, 900, 900, 150);
    drawFitText(
      e,
      tr("오늘 주문 · 내일 도착", "Order today · Arrives tomorrow", "สั่งวันนี้ · ถึงพรุ่งนี้"),
      62,
      372,
      900,
      700,
      40,
    );
  },
};
export const AD_KEYS = Object.keys(AD_PAINTERS);
export function adTex(e) {
  return canvasTex(`ad-${e}`, 1024, 427, (t, n, r) => {
    t.textBaseline = "alphabetic";
    AD_PAINTERS[e](t, n, r);
  });
}
export function tiledTex2(e, t, n) {
  let r = e.clone();
  r.wrapS = r.wrapT = RepeatWrapping;
  r.repeat.set(t, n);
  r.needsUpdate = true;
  return r;
}
export const fontStr2 = (e, t) => `${e} ${t}px ${FONT_STACK}`;
export function lockerTex() {
  return canvasTex("locker", 512, 340, (e, t, n) => {
    e.fillStyle = "#2F55E6";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#FFFFFF";
    e.font = fontStr2(800, 30);
    e.fillText(tr("누리 무인택배함", "Nuri Parcel Locker", "ตู้รับพัสดุนูรี"), 18, 36);
    for (let t = 0; t < 6; t++)
      for (let n = 0; n < 5; n++)
        (t === 2 && n < 3) ||
          ((e.fillStyle = (t + n) % 4 == 0 ? "#DCE6FF" : "#EEF2FC"),
          e.fillRect(14 + t * 82, 54 + n * 56, 76, 50),
          (e.fillStyle = "#8FA2D9"),
          e.fillRect(14 + t * 82 + 62, 54 + n * 56 + 20, 6, 12));
    e.fillStyle = "#16203A";
    e.fillRect(178, 54, 76, 160);
    e.fillStyle = "#35D07F";
    e.fillRect(188, 70, 56, 36);
  });
}
export function rollersTex() {
  return canvasTex(
    "rollers",
    64,
    64,
    (e, t, n) => {
      e.fillStyle = "#7C8597";
      e.fillRect(0, 0, t, n);
      for (let r = 0; r < n; r += 8) {
        e.fillStyle = "#B8C0CF";
        e.fillRect(0, r, t, 5);
      }
    },
    {
      repeat: [1, 8],
    },
  );
}
export function wheelSorterTex() {
  return canvasTex(
    "wheel-sorter",
    128,
    64,
    (e, t, n) => {
      e.fillStyle = "#3B4252";
      e.fillRect(0, 0, t, n);
      for (let r = 4; r < t; r += 12)
        for (let t = 6; t < n; t += 14) {
          e.fillStyle = "#7CD1A0";
          e.beginPath();
          e.ellipse(r + 3, t + 3, 3, 5, 0.6, 0, Math.PI * 2);
          e.fill();
        }
    },
    {
      repeat: [12, 1],
    },
  );
}
