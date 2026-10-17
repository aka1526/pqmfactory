import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from "three";
import { CARRIERS } from "@/lib/data/content";
import { isEn, isTh, tr } from "@/lib/i18n";
export const FONT_STACK =
  '"Pretendard Variable", Pretendard, "Noto Sans Thai Variable", "Apple SD Gothic Neo", system-ui, sans-serif';
export const pendingFontTex: any = [];
export const texCache = new Map();
export function canvasTex(e, t, n, r, i: any = {}) {
  let a = texCache.get(e);
  if (a) return a;
  let o = document.createElement("canvas");
  o.width = t;
  o.height = n;
  r(o.getContext("2d"), t, n);
  let s = new CanvasTexture(o);
  s.colorSpace = i.linear ? "" : SRGBColorSpace;
  s.anisotropy = 8;
  i.repeat && ((s.wrapS = s.wrapT = RepeatWrapping), s.repeat.set(i.repeat[0], i.repeat[1]));
  pendingFontTex.push({
    tex: s,
    draw: r,
    canvas: o,
  });
  texCache.set(e, s);
  return s;
}
typeof document < "u" &&
  document.fonts &&
  Promise.all([
    document.fonts.load('800 48px "Pretendard Variable"'),
    document.fonts.load('600 48px "Pretendard Variable"'),
    // Thai sample text makes the browser fetch the Thai unicode-range subset before signs are redrawn
    ...(isTh ? [document.fonts.load('800 48px "Noto Sans Thai Variable"', "กขค")] : []),
  ])
    .then(() => document.fonts.ready)
    .then(() => {
      for (let e of pendingFontTex) {
        let t = e.canvas.getContext("2d");
        t.clearRect(0, 0, e.canvas.width, e.canvas.height);
        e.draw(t, e.canvas.width, e.canvas.height);
        e.tex.needsUpdate = true;
      }
    })
    .catch(() => {});
export const fontStr = (e, t) => `${e} ${t}px ${FONT_STACK}`;
export function fitFont(e, t, n, r, i) {
  let a = i;
  for (e.font = fontStr(r, a); e.measureText(t).width > n && a > 10;) {
    a -= 2;
    e.font = fontStr(r, a);
  }
  return a;
}
export function splitTwoLines(e, t, n, r) {
  let i = t.indexOf("\n");
  if (i >= 0) return [t.slice(0, i), t.slice(i + 1)];
  let a = t.split(" ");
  e.font = fontStr(n, r);
  let o: any = null;
  let s = 1 / 0;
  for (let t = 1; t < a.length; t++) {
    let n = a.slice(0, t).join(" ").replace(/\s*·$/, "");
    let r = a.slice(t).join(" ").replace(/^·\s*/, "");
    if (n.length <= 2 || r.length <= 2) continue;
    let i = Math.max(e.measureText(n).width, e.measureText(r).width);
    i < s && ((s = i), (o = [n, r]));
  }
  return o;
}
export function drawFitText(e, t, n, r, i, a, o, s = 0) {
  let c = t.replace(/\n/g, " ");
  let l = fitFont(e, c, i, a, o);
  if (isEn && s > 0 && l < o * 0.8) {
    let c = splitTwoLines(e, t, a, o);
    if (c) {
      let t = Math.min(o, Math.floor(s / 2.3));
      let u = Math.min(fitFont(e, c[0], i, a, t), fitFont(e, c[1], i, a, t));
      if (u > l * 1.1) {
        e.font = fontStr(a, u);
        let t = u * 0.56;
        e.fillText(c[0], n, r - t);
        e.fillText(c[1], n, r + t);
        return;
      }
    }
  }
  e.font = fontStr(a, l);
  e.fillText(c, n, r);
}
export function fitFontLines(e, t, n, r, i) {
  let a = Math.min(...t.map((t) => fitFont(e, t, n, r, i)));
  e.font = fontStr(r, a);
  return a;
}
export function roundRectPath(e, t, n, r, i, a) {
  e.beginPath();
  e.moveTo(t + a, n);
  e.arcTo(t + r, n, t + r, n + i, a);
  e.arcTo(t + r, n + i, t, n + i, a);
  e.arcTo(t, n + i, t, n, a);
  e.arcTo(t, n, t + r, n, a);
  e.closePath();
}
export function drawCarrierLogo(e, t, n, r, i, a?) {
  let o = CARRIERS[t];
  let s = a ?? o.color;
  if ((e.save(), e.translate(n, r), t === "nuri")) {
    let t = i / 2;
    let n = (e) => [Math.cos(e) * t, Math.sin(e) * t];
    let r = [n(-Math.PI / 2), n(-Math.PI / 6), [0, 0], n((-5 * Math.PI) / 6)];
    let c = [n((-5 * Math.PI) / 6), [0, 0], n(Math.PI / 2), n((5 * Math.PI) / 6)];
    let l = [[0, 0], n(-Math.PI / 6), n(Math.PI / 6), n(Math.PI / 2)];
    let u = (t, n) => {
      e.beginPath();
      t.forEach(([t, n]: any, r) => (r ? e.lineTo(t, n) : e.moveTo(t, n)));
      e.closePath();
      e.fillStyle = n;
      e.fill();
    };
    u(r, a ? s : "#6E8BFF");
    u(c, s);
    u(l, a ? s : o.dark);
    a &&
      ((e.strokeStyle = "rgba(0,0,0,0.18)"),
      (e.lineWidth = i * 0.03),
      [r, c, l].forEach((t) => {
        e.beginPath();
        t.forEach(([t, n]: any, r) => (r ? e.lineTo(t, n) : e.moveTo(t, n)));
        e.closePath();
        e.stroke();
      }));
  } else if (t === "baro") {
    e.fillStyle = s;
    for (let t = 0; t < 2; t++) {
      let n = t * i * 0.32 - i * 0.2;
      e.beginPath();
      e.moveTo(n - i * 0.18, -i * 0.42);
      e.lineTo(n + i * 0.22, 0);
      e.lineTo(n - i * 0.18, i * 0.42);
      e.lineTo(n - i * 0.02, i * 0.42);
      e.lineTo(n + i * 0.38, 0);
      e.lineTo(n - i * 0.02, -i * 0.42);
      e.closePath();
      e.fill();
    }
  } else if (t === "donghae") {
    e.fillStyle = s;
    e.beginPath();
    e.arc(0, 0, i * 0.46, 0, Math.PI * 2);
    e.fill();
    e.strokeStyle = "#ffffff";
    e.lineWidth = i * 0.08;
    for (let t = 0; t < 2; t++) {
      e.beginPath();
      let n = -i * 0.06 + t * i * 0.2;
      e.moveTo(-i * 0.32, n);
      e.bezierCurveTo(-i * 0.14, n - i * 0.16, i * 0, n + i * 0.14, i * 0.32, n - i * 0.04);
      e.stroke();
    }
  } else {
    e.fillStyle = s;
    roundRectPath(e, -i * 0.45, -i * 0.45, i * 0.9, i * 0.9, i * 0.16);
    e.fill();
    e.fillStyle = "#ffffff";
    e.beginPath();
    e.moveTo(-i * 0.06, i * 0.34);
    e.lineTo(i * 0.06, i * 0.34);
    e.lineTo(i * 0.03, -i * 0.34);
    e.lineTo(-i * 0.03, -i * 0.34);
    e.closePath();
    e.fill();
    e.fillRect(-i * 0.3, -i * 0.04, i * 0.6, i * 0.08);
  }
  e.restore();
}
export const CARRIER_EN = {
  nuri: "Nuri Logistics",
  baro: "Baro Express",
  donghae: "Donghae Transport",
  hangil: "Hangil Cargo",
  nuriair: "Nuri Air Cargo",
};
export function liveryTex(e, t) {
  let n = 1024;
  let r = t === "van" ? 600 : t === "wing" ? 300 : 340;
  return canvasTex(`livery-${e}-${t}`, n, r, (i) => {
    let a = CARRIERS[e];
    if (((i.fillStyle = t === "wing" ? "#F4F6FA" : "#FBFCFE"), i.fillRect(0, 0, n, r), t === "wing")) {
      i.strokeStyle = "rgba(120,130,150,0.18)";
      i.lineWidth = 2;
      for (let e = 0; e < n; e += 64) {
        i.beginPath();
        i.moveTo(e, 0);
        i.lineTo(e, r);
        i.stroke();
      }
    }
    i.fillStyle = a.color;
    i.beginPath();
    i.moveTo(0, r);
    i.lineTo(0, r * 0.78);
    i.bezierCurveTo(n * 0.35, r * 0.66, n * 0.65, r * 0.95, n, r * 0.7);
    i.lineTo(n, r);
    i.closePath();
    i.fill();
    i.fillStyle = a.dark;
    i.beginPath();
    i.moveTo(0, r);
    i.lineTo(0, r * 0.9);
    i.bezierCurveTo(n * 0.4, r * 0.82, n * 0.7, r * 1.02, n, r * 0.86);
    i.lineTo(n, r);
    i.closePath();
    i.fill();
    let o = t === "van" ? 150 : 120;
    let s = t === "van" ? 70 : 90;
    let c = t === "van" ? r * 0.36 : r * 0.4;
    drawCarrierLogo(i, e, s + o / 2, c, o);
    i.fillStyle = "#141A2E";
    i.textBaseline = "middle";
    let l =
      t === "van" && e === "nuri"
        ? tr("누리택배", "Nuri Parcel", "นูรี พาร์เซล")
        : tr(a.name, CARRIER_EN[e], a.name);
    let u = s + o + 34;
    drawFitText(i, l, u, c - (t === "van" ? 22 : 12), n - u - 24, 800, t === "van" ? 118 : 96);
    i.fillStyle = a.dark;
    drawFitText(
      i,
      t === "van"
        ? tr(
            "오늘 주문, 내일 도착 · 고객센터 1600-0000",
            "Order today, here tomorrow · 1600-0000",
            "สั่งวันนี้ ถึงพรุ่งนี้ · 1600-0000",
          )
        : tr(`${a.en} · 간선 운송`, "Nationwide linehaul freight", "ขนส่งสินค้าสายหลักทั่วประเทศ"),
      s + o + 38,
      c + (t === "van" ? 74 : 62),
      n - (s + o + 38) - 24,
      600,
      t === "van" ? 40 : 34,
    );
  });
}
export function rearTex(e = "#F4F6FA") {
  return canvasTex(`rear-${e}`, 256, 256, (t, n, r) => {
    t.fillStyle = e;
    t.fillRect(0, 0, n, r);
    t.strokeStyle = "rgba(70,80,100,0.35)";
    t.lineWidth = 4;
    t.strokeRect(6, 6, n - 12, r - 12);
    t.beginPath();
    t.moveTo(n / 2, 6);
    t.lineTo(n / 2, r - 6);
    t.stroke();
    t.fillStyle = "#8A93A6";
    for (let e of [n / 2 - 40, n / 2 + 28]) t.fillRect(e, 20, 12, r - 40);
    t.fillStyle = "#E2463C";
    t.fillRect(14, r - 30, 36, 16);
    t.fillRect(n - 50, r - 30, 36, 16);
  });
}
export function corrugatedTex(e = "#EEF1F8", t = "#D5DBE8") {
  return canvasTex(
    `corr-${e}-${t}`,
    256,
    64,
    (n, r, i) => {
      n.fillStyle = e;
      n.fillRect(0, 0, r, i);
      for (let e = 0; e < r; e += 16) {
        n.fillStyle = t;
        n.fillRect(e, 0, 3, i);
        n.fillStyle = "rgba(255,255,255,0.7)";
        n.fillRect(e + 4, 0, 2, i);
      }
    },
    {
      repeat: [1, 1],
    },
  );
}
export function roofTex(e = "#3A60EE") {
  return canvasTex(
    `roof-${e}`,
    512,
    512,
    (t, n, r) => {
      t.fillStyle = e;
      t.fillRect(0, 0, n, r);
      t.fillStyle = "rgba(255,255,255,0.10)";
      for (let e = 0; e < n; e += 24) t.fillRect(e, 0, 3, r);
      t.fillStyle = "rgba(0,0,0,0.06)";
      for (let e = 12; e < n; e += 24) t.fillRect(e, 0, 2, r);
    },
    {
      repeat: [1, 1],
    },
  );
}
export function shutterTex(e = "#DDE3EE") {
  return canvasTex(`shutter-${e}`, 128, 128, (t, n, r) => {
    t.fillStyle = e;
    t.fillRect(0, 0, n, r);
    for (let e = 0; e < r; e += 10) {
      t.fillStyle = "rgba(80,90,110,0.22)";
      t.fillRect(0, e, n, 2);
      t.fillStyle = "rgba(255,255,255,0.5)";
      t.fillRect(0, e + 3, n, 1);
    }
  });
}
export function labelTex(e, t = "#2F55E6", n = "#FFFFFF", r = 256, i = 96) {
  return canvasTex(`label-${e}-${t}-${n}-${r}x${i}`, r, i, (a) => {
    a.fillStyle = t;
    roundRectPath(a, 0, 0, r, i, 14);
    a.fill();
    a.fillStyle = n;
    a.textAlign = "center";
    a.textBaseline = "middle";
    drawFitText(a, e, r / 2, i / 2 + 3, r - 20, 800, i * 0.52, i);
  });
}
export function paintTex(e, t = "#FFFFFF", n = 256, r = 128) {
  return canvasTex(`paint-${e}-${t}`, n, r, (i) => {
    i.clearRect(0, 0, n, r);
    i.fillStyle = t;
    i.textAlign = "center";
    i.textBaseline = "middle";
    drawFitText(i, e, n / 2, r / 2 + 4, n - 12, 800, r * 0.62, r);
  });
}
export function signTex(e, t) {
  return canvasTex(`sign-${e}-${t}`, 1024, 256, (n, r, i) => {
    n.fillStyle = "#FFFFFF";
    roundRectPath(n, 0, 0, r, i, 26);
    n.fill();
    drawCarrierLogo(n, "nuri", 130, i / 2, 170);
    n.fillStyle = "#121933";
    n.textBaseline = "middle";
    drawFitText(n, e, 250, i / 2 - 28, r - 250 - 30, 800, 104);
    n.fillStyle = "#2F55E6";
    drawFitText(n, t, 254, i / 2 + 66, r - 254 - 30, 700, 54);
  });
}
export function roofLogoTex() {
  return canvasTex("roof-logo", 512, 512, (e, t, n) => {
    e.clearRect(0, 0, t, n);
    e.fillStyle = "rgba(255,255,255,0.92)";
    e.beginPath();
    e.arc(t / 2, n / 2, t * 0.46, 0, Math.PI * 2);
    e.fill();
    drawCarrierLogo(e, "nuri", t / 2, n / 2, t * 0.56);
  });
}
export function windowTex(e, t?) {
  return canvasTex(`win-${e}-${t ?? ""}`, 512, 512, (n, r, i) => {
    if (e === "office") {
      n.fillStyle = "#9DB2E8";
      n.fillRect(0, 0, r, i);
      let e = n.createLinearGradient(0, 0, r, i);
      e.addColorStop(0, "rgba(255,255,255,0.35)");
      e.addColorStop(1, "rgba(255,255,255,0)");
      n.fillStyle = e;
      n.fillRect(0, 0, r, i);
      n.fillStyle = "#F4F6FB";
      for (let e = 0; e < r; e += 64) n.fillRect(e, 0, 6, i);
      for (let e = 0; e < i; e += 170) n.fillRect(0, e, r, 22);
    } else {
      n.fillStyle = "#F6F7FB";
      n.fillRect(0, 0, r, i);
      n.fillStyle = "#E9ECF3";
      for (let e = 4; e < r; e += 120) n.fillRect(e, 0, 5, i);
      for (let e = 10; e < i; e += 26) {
        n.fillStyle = "#ECEFF5";
        n.fillRect(0, e + 19, r, 3);
        for (let t = 12; t < r; t += 40) {
          n.fillStyle = (t * 7 + e * 3) % 11 == 0 ? "#BFD0F5" : "#A9BBE4";
          n.fillRect(t, e, 26, 14);
          n.fillStyle = "#DDE3EE";
          n.fillRect(t + 12, e, 2, 14);
          n.fillStyle = "#E3E7F0";
          n.fillRect(t, e + 15, 26, 4);
          (t * 13 + e * 5) % 7 == 0 &&
            ((n.fillStyle = "#C9CED8"),
            n.fillRect(t + 27, e + 9, 9, 7),
            (n.fillStyle = "#9AA2B2"),
            n.fillRect(t + 29, e + 11, 5, 3));
        }
      }
      t &&
        ((n.fillStyle = "rgba(246,247,251,0.92)"),
        n.fillRect(r - 150, 18, 132, 70),
        (n.fillStyle = "#4A5878"),
        (n.textAlign = "center"),
        (n.textBaseline = "middle"),
        drawFitText(n, t, r - 84, 56, 124, 800, 58));
    }
  });
}
export function glowTex() {
  return canvasTex("glow", 256, 256, (e, t, n) => {
    let r = e.createRadialGradient(t / 2, n / 2, 0, t / 2, n / 2, t / 2);
    r.addColorStop(0, "rgba(70,110,255,0.55)");
    r.addColorStop(0.55, "rgba(70,110,255,0.22)");
    r.addColorStop(1, "rgba(70,110,255,0)");
    e.fillStyle = r;
    e.fillRect(0, 0, t, n);
  });
}
export function beltTex() {
  return canvasTex(
    "belt",
    128,
    32,
    (e, t, n) => {
      e.fillStyle = "#3B4252";
      e.fillRect(0, 0, t, n);
      for (let r = 0; r < t; r += 16) {
        e.fillStyle = "#525A6D";
        e.fillRect(r, 0, 5, n);
      }
    },
    {
      repeat: [40, 1],
    },
  );
}
export function loadTex(e) {
  return canvasTex(`load-${e}`, 256, 256, (t, n, r) => {
    if (e === "water") {
      t.fillStyle = "#7FA8F2";
      t.fillRect(0, 0, n, r);
      for (let e = 0; e < n; e += 32)
        for (let n = 0; n < r; n += 64) {
          t.fillStyle = "#5E8BE6";
          t.fillRect(e + 4, n + 6, 24, 54);
          t.fillStyle = "rgba(255,255,255,0.55)";
          t.fillRect(e + 8, n + 10, 5, 46);
        }
      t.fillStyle = "#F4F7FF";
      for (let e = 26; e < r; e += 64) t.fillRect(0, e, n, 12);
      t.fillStyle = "rgba(255,255,255,0.25)";
      t.fillRect(0, 0, n, r);
    } else if (e === "stretch") {
      t.fillStyle = "#D2A266";
      t.fillRect(0, 0, n, r);
      t.strokeStyle = "rgba(110,70,30,0.3)";
      t.lineWidth = 4;
      for (let e of [n / 2]) {
        t.beginPath();
        t.moveTo(e, 0);
        t.lineTo(e, r);
        t.stroke();
      }
      for (let e of [r / 3, (r * 2) / 3]) {
        t.beginPath();
        t.moveTo(0, e);
        t.lineTo(n, e);
        t.stroke();
      }
      t.fillStyle = "rgba(235,242,255,0.55)";
      t.fillRect(0, 0, n, r);
      t.strokeStyle = "rgba(255,255,255,0.75)";
      t.lineWidth = 3;
      for (let e = -n; e < r; e += 26) {
        t.beginPath();
        t.moveTo(0, e);
        t.lineTo(n, e + n * 0.35);
        t.stroke();
      }
    } else if (e === "wrapped") {
      t.fillStyle = "#F7F8FC";
      t.fillRect(0, 0, n, r);
      t.fillStyle = "#C9D6F5";
      for (let e = 0; e < r; e += 64) t.fillRect(0, e + 44, n, 8);
      t.fillStyle = "#2F55E6";
      t.font = fontStr(800, 30);
      t.textAlign = "center";
      for (let e = 30; e < r; e += 64) t.fillText("SOFT 30", n / 2, e);
    } else {
      t.fillStyle = e === "parcel" ? "#D9AE76" : "#D2A266";
      t.fillRect(0, 0, n, r);
      t.strokeStyle = "rgba(110,70,30,0.35)";
      t.lineWidth = 4;
      let i = e === "mixed" ? 2 : 3;
      for (let e = 1; e < 2; e++) {
        t.beginPath();
        t.moveTo((n / 2) * e, 0);
        t.lineTo((n / 2) * e, r);
        t.stroke();
      }
      for (let e = 1; e < i; e++) {
        t.beginPath();
        t.moveTo(0, (r / i) * e);
        t.lineTo(n, (r / i) * e);
        t.stroke();
      }
      t.fillStyle = "rgba(160,110,60,0.55)";
      for (let e = 0; e < 2; e++)
        for (let a = 0; a < i; a++) t.fillRect((n / 2) * e + n / 2 / 2 - 6, (r / i) * a + 4, 12, r / i - 8);
      t.fillStyle = "rgba(255,255,255,0.8)";
      for (let e = 0; e < 2; e++)
        for (let a = 0; a < i; a++) t.fillRect((n / 2) * e + 14, (r / i) * a + r / i - 30, 34, 18);
    }
  });
}
export function palletSideTex() {
  return canvasTex("pallet-side", 128, 32, (e, t, n) => {
    e.fillStyle = "#C59A69";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#5E4630";
    e.fillRect(16, 6, 38, n - 6);
    e.fillRect(74, 6, 38, n - 6);
  });
}
export function stripeTex(e = "#E8453C", t = "#FFFFFF") {
  return canvasTex(`stripe-${e}-${t}`, 256, 32, (n, r, i) => {
    for (let a = 0; a < r; a += 32) {
      n.fillStyle = (a / 32) % 2 ? e : t;
      n.fillRect(a, 0, 32, i);
    }
  });
}
export function containerTex(e, t) {
  return canvasTex(`cont-${e}-${t}`, 512, 256, (n, r, i) => {
    n.fillStyle = t;
    n.fillRect(0, 0, r, i);
    for (let e = 0; e < r; e += 28) {
      let t = n.createLinearGradient(e, 0, e + 28, 0);
      t.addColorStop(0, "rgba(0,0,0,0)");
      t.addColorStop(0.5, "rgba(0,0,0,0.12)");
      t.addColorStop(1, "rgba(255,255,255,0.06)");
      n.fillStyle = t;
      n.fillRect(e, 0, 28, i);
    }
    n.fillStyle = "rgba(255,255,255,0.92)";
    n.textBaseline = "middle";
    drawFitText(n, e, 30, i / 2, r - 60, 800, 54);
  });
}
export function meshTex(e = "#9EA8BB", t = 16) {
  return canvasTex(
    `mesh-${e}-${t}`,
    128,
    128,
    (n, r, i) => {
      n.clearRect(0, 0, r, i);
      n.strokeStyle = e;
      n.lineWidth = 3;
      for (let e = 0; e <= r; e += t) {
        n.beginPath();
        n.moveTo(e, 0);
        n.lineTo(e, i);
        n.stroke();
      }
      for (let e = 0; e <= i; e += t * 2) {
        n.beginPath();
        n.moveTo(0, e);
        n.lineTo(r, e);
        n.stroke();
      }
    },
    {
      repeat: [1, 1],
    },
  );
}
export function chargerScreenTex() {
  return canvasTex("charger-screen", 128, 96, (e, t, n) => {
    e.fillStyle = "#16203A";
    e.fillRect(0, 0, t, n);
    e.fillStyle = "#35D07F";
    e.font = fontStr(800, 30);
    e.textAlign = "center";
    e.fillText("⚡ 48V", t / 2, 40);
    e.fillRect(18, 60, t - 36, 12);
  });
}
export function reeferLiveryTex() {
  return canvasTex("livery-reefer", 1024, 360, (e, t, n) => {
    e.fillStyle = "#FBFCFE";
    e.fillRect(0, 0, t, n);
    let r = e.createLinearGradient(0, 0, t, 0);
    r.addColorStop(0, "#13A39A");
    r.addColorStop(1, "#2F55E6");
    e.fillStyle = r;
    e.fillRect(0, n * 0.74, t, n * 0.26);
    e.fillStyle = "#13A39A";
    e.beginPath();
    e.arc(150, n * 0.4, 70, 0, Math.PI * 2);
    e.fill();
    e.fillStyle = "#FFFFFF";
    e.font = fontStr(800, 70);
    e.textAlign = "center";
    e.textBaseline = "middle";
    e.fillText("❄", 150, n * 0.4 + 4);
    e.textAlign = "left";
    e.fillStyle = "#121933";
    drawFitText(
      e,
      tr("새벽팜 콜드체인", "Dawn Farm Cold Chain", "ดอว์นฟาร์ม โคลด์เชน"),
      250,
      n * 0.36,
      t - 250 - 30,
      800,
      92,
    );
    e.fillStyle = "#0C7A73";
    drawFitText(
      e,
      tr(
        "냉동 -18℃ · 냉장 0~5℃ 새벽배송",
        "Frozen -18℃ · Chilled 0–5℃ · Dawn delivery",
        "แช่แข็ง -18℃ · แช่เย็น 0–5℃ · ส่งเช้ามืด",
      ),
      254,
      n * 0.36 + 72,
      t - 254 - 30,
      600,
      36,
    );
  });
}
export function containerSideWhiteTex() {
  return canvasTex("cont-side-white2", 512, 128, (e, t, n) => {
    e.fillStyle = "#FFFFFF";
    e.fillRect(0, 0, t, n);
    let r = t / 16;
    for (let i = 0; i < t; i += r) {
      let t = e.createLinearGradient(i, 0, i + r, 0);
      t.addColorStop(0, "rgba(0,0,0,0.0)");
      t.addColorStop(0.5, "rgba(0,0,0,0.09)");
      t.addColorStop(1, "rgba(0,0,0,0.0)");
      e.fillStyle = t;
      e.fillRect(i, 0, r, n);
    }
    e.fillStyle = "rgba(0,0,0,0.2)";
    e.fillRect(0, 0, t, 5);
    e.fillRect(0, n - 5, t, 5);
  });
}
export function amrPodTex() {
  return canvasTex("amr-pod", 64, 128, (e, t, n) => {
    e.fillStyle = "#5E6472";
    e.fillRect(0, 0, t, n);
    let r = t / 3;
    let i = n / 6;
    for (let t = 0; t < 6; t++)
      for (let n = 0; n < 3; n++) {
        e.fillStyle = (t + n) % 3 == 0 ? "#F4F6FA" : (t + n) % 3 == 1 ? "#DDE2EA" : "#E9EDF3";
        e.fillRect(n * r + 2, t * i + 3, r - 4, i - 5);
        e.fillStyle = "#B5BDCB";
        e.fillRect(n * r + 2, t * i + i - 6, r - 4, 2);
        e.fillStyle = "#FFFFFF";
        e.fillRect(n * r + r / 2 - 5, t * i + 6, 10, 4);
      }
  });
}
export function solarTex() {
  return canvasTex(
    "solar",
    256,
    128,
    (e, t, n) => {
      e.fillStyle = "#1D2B57";
      e.fillRect(0, 0, t, n);
      e.strokeStyle = "rgba(140,170,255,0.35)";
      e.lineWidth = 2;
      for (let r = 0; r <= t; r += 32) {
        e.beginPath();
        e.moveTo(r, 0);
        e.lineTo(r, n);
        e.stroke();
      }
      for (let r = 0; r <= n; r += 32) {
        e.beginPath();
        e.moveTo(0, r);
        e.lineTo(t, r);
        e.stroke();
      }
    },
    {
      repeat: [1, 1],
    },
  );
}
export function buildAtlas(e, t = 2048) {
  let n = document.createElement("canvas");
  n.width = n.height = t;
  let r = n.getContext("2d");
  let i = new Map();
  let a = 0;
  let o = 0;
  let s = 0;
  for (let n of e) {
    if ((a + n.w > t && ((a = 0), (o += s + 2), (s = 0)), o + n.h > t)) throw Error(`atlas full at ${n.id}`);
    r.save();
    r.translate(a, o);
    r.beginPath();
    r.rect(0, 0, n.w, n.h);
    r.clip();
    n.draw(r, n.w, n.h);
    r.restore();
    i.set(n.id, [a / t, 1 - (o + n.h) / t, (a + n.w) / t, 1 - o / t]);
    a += n.w + 2;
    s = Math.max(s, n.h);
  }
  let c = new CanvasTexture(n);
  c.colorSpace = SRGBColorSpace;
  c.anisotropy = 8;
  return {
    tex: c,
    uv: (e) => {
      let t = i.get(e);
      if (!t) throw Error(`atlas: no cell ${e}`);
      return t;
    },
  };
}
export const fontStrAtlas = (e, t) => `${e} ${t}px ${FONT_STACK}`;
export function fitFontAtlas(e, t, n, r, i, a, o) {
  let s = o;
  for (e.font = fontStrAtlas(a, s); e.measureText(t).width > i && s > 10;) {
    s -= 2;
    e.font = fontStrAtlas(a, s);
  }
  e.fillText(t, n, r);
}
