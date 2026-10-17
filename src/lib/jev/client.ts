import { LANG, tr } from "@/lib/i18n";
import { JEV } from "@/lib/jev/flag";
import { parsePeakText } from "@/lib/scenario/peak-plan";
import { STOP_ALIASES } from "@/lib/sim/address-fix";
import { COLD_MODES } from "@/lib/sim/cold-chain";
import { LINK_NAMES } from "@/lib/sim/incidents";
import { sim } from "@/lib/sim/world";
import { useUi } from "@/store/ui-store";
export const JEV_STATS = {
  calls: 0,
  failures: 0,
  lastMs: 0,
  avgMs: 0,
  lastError: "",
  tokens: 0,
};
export const JEV_ON_KEY = "nuritrack.jev.on";
export const JEV_KEY_KEY = "nuritrack.jev.key";
export const JEV_SRC_KEY = "nuritrack.jev.src";
export function lsGet(e) {
  try {
    return localStorage.getItem(e);
  } catch {
    return null;
  }
}
export function lsSet(e, t) {
  try {
    t === null ? localStorage.removeItem(e) : localStorage.setItem(e, t);
  } catch {}
}
export const jevState = {
  server: null,
  userKey: "",
};
export async function probeJevServer() {
  try {
    let e = new AbortController();
    let t = setTimeout(() => e.abort(), 4e3);
    let n = await fetch("/api/jev/status", {
      signal: e.signal,
      cache: "no-store",
    });
    clearTimeout(t);
    jevState.server = (n.ok ? await n.json() : null)?.ok === true;
  } catch {
    jevState.server = false;
  }
}
export function setJevOn(e) {
  JEV.on = e;
  e ? attachJev() : detachJev();
  useUi.getState().bump();
}
export async function initJev() {
  detachJev();
  jevState.userKey = lsGet(JEV_KEY_KEY) ?? "";
  lsSet(JEV_SRC_KEY, null);
  await probeJevServer();
  lsGet(JEV_ON_KEY) === "1" && jevState.server && jevState.userKey && setJevOn(true);
  useUi.getState().bump();
}
export async function turnJevOn() {
  jevState.server === null && (await probeJevServer());
  return jevState.server
    ? jevState.userKey
      ? (lsSet(JEV_ON_KEY, "1"),
        setJevOn(true),
        {
          ok: true,
        })
      : {
          ok: false,
          needKey: true,
          error: tr("Jev API 키가 필요합니다", "A Jev API key is required", "ต้องใช้คีย์ API ของ Jev"),
        }
    : {
        ok: false,
        error: tr(
          "이 배포에는 Jev 서버(/api/jev)가 없어 켤 수 없습니다. 개발 서버(npm run dev)나 미리보기(npm run preview)에서 쓸 수 있습니다",
          "This deployment has no Jev server (/api/jev), so Jev cannot be turned on. Use the dev server (npm run dev) or preview (npm run preview)",
          "การ deploy นี้ไม่มีเซิร์ฟเวอร์ Jev (/api/jev) จึงเปิด Jev ไม่ได้ ใช้ได้บน dev server (npm run dev) หรือ preview (npm run preview)",
        ),
      };
}
export function turnJevOff() {
  lsSet(JEV_ON_KEY, "0");
  setJevOn(false);
}
export async function saveJevKey(e) {
  let t = e.trim();
  if (t.length < 16 || t.length > 512 || /\s/.test(t))
    return {
      ok: false,
      error: tr("API 키 형식이 올바르지 않습니다", "Invalid API key format", "รูปแบบคีย์ API ไม่ถูกต้อง"),
    };
  if ((jevState.server === null && (await probeJevServer()), !jevState.server))
    return {
      ok: false,
      error: tr(
        "이 배포에는 Jev 서버(/api/jev)가 없어 키를 확인할 수 없습니다",
        "This deployment has no Jev server (/api/jev), so the key cannot be verified",
        "การ deploy นี้ไม่มีเซิร์ฟเวอร์ Jev (/api/jev) จึงตรวจสอบคีย์ไม่ได้",
      ),
    };
  try {
    let e = new AbortController();
    let n = setTimeout(() => e.abort(), 12e3);
    let r = await fetch("/api/jev/verify", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-jev-key": t,
        "x-lang": LANG,
      },
      body: "{}",
      signal: e.signal,
    });
    clearTimeout(n);
    let i = await r.json().catch(() => null);
    if (!r.ok)
      return {
        ok: false,
        error:
          i?.error ??
          tr(
            `확인 실패(HTTP ${r.status})`,
            `Verification failed (HTTP ${r.status})`,
            `ตรวจสอบไม่สำเร็จ (HTTP ${r.status})`,
          ),
      };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof Error && e.name === "AbortError"
          ? tr("확인 시간이 초과됐습니다", "Verification timed out", "การตรวจสอบหมดเวลา")
          : tr(
              "Jev 서버에 연결하지 못했습니다",
              "Could not reach the Jev server",
              "เชื่อมต่อเซิร์ฟเวอร์ Jev ไม่ได้",
            ),
    };
  }
  jevState.userKey = t;
  lsSet(JEV_KEY_KEY, t);
  lsSet(JEV_ON_KEY, "1");
  setJevOn(true);
  return {
    ok: true,
  };
}
export function clearJevKey() {
  jevState.userKey = "";
  lsSet(JEV_KEY_KEY, null);
  JEV.on ? turnJevOff() : useUi.getState().bump();
}
export async function jevPost(e, t, n = 1e4) {
  if (!JEV.on) return null;
  let r = new AbortController();
  let i = setTimeout(() => r.abort(), n);
  let a = performance.now();
  try {
    let n = {
      "content-type": "application/json",
      "x-lang": LANG,
    };
    jevState.userKey && (n["x-jev-key"] = jevState.userKey);
    let i = await fetch(e, {
      method: "POST",
      headers: n,
      body: JSON.stringify(t),
      signal: r.signal,
    });
    let o = await i.json();
    if (!i.ok) throw Error(o?.error ?? `HTTP ${i.status}`);
    let s = performance.now() - a;
    JEV_STATS.calls++;
    JEV_STATS.lastMs = s;
    JEV_STATS.avgMs = JEV_STATS.avgMs ? JEV_STATS.avgMs * 0.8 + s * 0.2 : s;
    typeof o?.tokens == "number" && (JEV_STATS.tokens += o.tokens);
    JEV_STATS.lastError = "";
    return o;
  } catch (e) {
    JEV_STATS.failures++;
    JEV_STATS.lastError = e instanceof Error ? e.message : String(e);
    return null;
  } finally {
    clearTimeout(i);
  }
}
export const memoCache = new Map();
export async function fetchMemos(e) {
  let t = [...new Set(e.filter((e) => e && !memoCache.has(e)))];
  t.length &&
    (
      await jevPost("/api/jev/memos", {
        memos: t,
      })
    )?.answers.forEach((e, n) => memoCache.set(t[n], e));
  return e.map((e) => (e ? (memoCache.get(e) ?? null) : null));
}
export async function resolveMemos(e) {
  let t = Object.entries(e.memos).filter(([, e]: any) => e.status === "pending");
  if (!t.length) return;
  let n = await fetchMemos(t.map(([, e]: any) => e.text));
  t.forEach(([, e]: any, t) => {
    e.plan = n[t];
    e.status = n[t] ? "ready" : "error";
  });
}
export async function resolveMemo(e) {
  if (!e.memo) {
    e.memoStatus = "none";
    return;
  }
  let [t]: any = await fetchMemos([e.memo]);
  sim.story === e && ((e.memoPlan = t), (e.memoStatus = t ? "ready" : "error"));
}
export const reportQueue: any = [];
export let reportTimer: any = null;
export function isUrgentReport(e) {
  return !!e && (e.stopWork > 0.6 || e.severity >= 2.5);
}
export function reportWeight(e) {
  if (!e.triage) return e.status === "pending" ? 1.5 : 0;
  let t = Math.max(0, sim.clock - e.time) / 3600;
  return e.triage.severity + (e.triage.stopWork > 0.6 ? 2 : 0) - t * 0.5;
}
export function queueReport(e) {
  reportQueue.push(e);
  reportTimer ||= setTimeout(flushReports, 350);
}
export async function flushReports() {
  reportTimer = null;
  let e = reportQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/reports", {
    reports: e.map((e) => e.text),
  });
  e.forEach((e, n) => {
    let r = t?.answers[n] ?? null;
    e.triage = r;
    e.status = r ? "ready" : "error";
    r &&
      isUrgentReport(r) &&
      useUi
        .getState()
        .notify(
          tr(
            `⚠ ${e.site} 현장 보고 · 즉시 조치 필요: ${e.text}`,
            `⚠ ${e.site} field report · Act now: ${e.text}`,
            `⚠ รายงานหน้างาน ${e.site} · ดำเนินการทันที: ${e.text}`,
          ),
        );
  });
  reportQueue.length && (reportTimer = setTimeout(flushReports, 200));
}
export const manifestQueue: any = [];
export let manifestTimer: any = null;
export const manifestCache = new Map();
export function queueManifest(e) {
  let t = e.manifest;
  if (!t) return;
  let n = `${t.declared}|${t.description}`;
  let r = manifestCache.get(n);
  if (r) {
    t.flags = r;
    t.status = "ready";
    return;
  }
  manifestQueue.push(e);
  manifestTimer ||= setTimeout(flushManifests, 120);
}
export async function flushManifests() {
  manifestTimer = null;
  let e = manifestQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/manifest", {
    items: e.map((e) => ({
      declared: e.manifest.declared,
      description: e.manifest.description,
    })),
  });
  e.forEach((e, n) => {
    let r = t?.answers[n] ?? null;
    let i = e.manifest;
    i.flags = r;
    i.status = r ? "ready" : "error";
    r && manifestCache.set(`${i.declared}|${i.description}`, r);
  });
  manifestQueue.length && (manifestTimer = setTimeout(flushManifests, 80));
}
export const addressQueue: any = [];
export let addressTimer: any = null;
export const addressCache = new Map();
export function queueAddress(e) {
  let t = e.reject;
  if (!t) return;
  let n = addressCache.get(`${t.label}|${t.item}`);
  if (n) {
    e.ai = n;
    e.aiStatus = "ready";
    return;
  }
  addressQueue.push(e);
  addressTimer ||= setTimeout(flushAddresses, 120);
}
export async function flushAddresses() {
  addressTimer = null;
  let e = addressQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/address", {
    items: e.map((e) => ({
      label: e.reject.label,
      item: e.reject.item,
    })),
  });
  e.forEach((e, n) => {
    let r = t?.answers[n] ?? null;
    e.ai = r;
    e.aiStatus = r ? "ready" : "error";
    r && addressCache.set(`${e.reject.label}|${e.reject.item}`, r);
  });
  addressQueue.length && (addressTimer = setTimeout(flushAddresses, 80));
}
export const airManifestQueue: any = [];
export let airManifestTimer: any = null;
export function queueAirManifest(e) {
  let t = manifestCache.get(`${e.declared}|${e.description}`);
  if (t) {
    sim.airport.resolve(e, t);
    return;
  }
  airManifestQueue.push(e);
  airManifestTimer ||= setTimeout(flushAirManifests, 150);
}
export async function flushAirManifests() {
  airManifestTimer = null;
  let e = airManifestQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/manifest", {
    items: e.map((e) => ({
      declared: e.declared,
      description: e.description,
    })),
  });
  e.forEach((e, n) => {
    let r = t?.answers[n] ?? null;
    r && manifestCache.set(`${e.declared}|${e.description}`, r);
    sim.airport.resolve(e, r);
  });
  airManifestQueue.length && (airManifestTimer = setTimeout(flushAirManifests, 100));
}
export async function readIncident(e) {
  let t = await jevPost("/api/jev/incident", {
    text: e.text,
  });
  sim.resolveIncident(e, t?.answer ?? null);
  e.state === "active" &&
    e.applied &&
    e.applied.impact >= 1.5 &&
    useUi.getState().notify(`⚠ ${LINK_NAMES[e.applied.link]} · ${e.decision}`);
  e.state === "confirm" &&
    useUi
      .getState()
      .notify(
        tr(
          `돌발 상황 확인 필요: ${e.text}`,
          `Incident needs review: ${e.text}`,
          `เหตุฉุกเฉินต้องตรวจสอบ: ${e.text}`,
        ),
      );
}
export const inquiryQueue: any = [];
export let inquiryTimer: any = null;
export function queueInquiry(e) {
  inquiryQueue.push(e);
  inquiryTimer ||= setTimeout(flushInquiries, 80);
}
export async function flushInquiries() {
  inquiryTimer = null;
  let e = inquiryQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/inquiry", {
    messages: e.map((e) => e.text),
  });
  e.forEach((e, n) => {
    sim.cs.resolveInquiry(e, t?.answers[n] ?? null);
    e.human &&
      e.intent === "complaint" &&
      useUi
        .getState()
        .notify(
          tr(
            `☎ 고객 민원 · 상담원 연결: “${e.text}”`,
            `☎ Customer complaint · Handed to an agent: “${e.text}”`,
            `☎ ข้อร้องเรียนลูกค้า · ส่งต่อเจ้าหน้าที่แล้ว: “${e.text}”`,
          ),
        );
  });
  inquiryQueue.length && (inquiryTimer = setTimeout(flushInquiries, 60));
}
export const returnQueue: any = [];
export let returnTimer: any = null;
export function queueReturn(e) {
  returnQueue.push(e);
  returnTimer ||= setTimeout(flushReturns, 100);
}
export async function flushReturns() {
  returnTimer = null;
  let e = returnQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/return", {
    texts: e.map((e) => e.text),
  });
  e.forEach((e, n) => sim.cs.resolveReturn(e, t?.answers[n] ?? null));
  returnQueue.length && (returnTimer = setTimeout(flushReturns, 80));
}
export async function readColdAlert(e) {
  let t = sim.cold.reefers.get(e.vehicle);
  let n = COLD_MODES[t?.mode ?? "frozen"];
  let r = await jevPost("/api/jev/cold", {
    items: [
      {
        message: e.text,
        mode: t?.mode ?? "frozen",
        setpoint: n.set,
        current: t?.temp ?? e.temp,
        limit: n.critical,
      },
    ],
  });
  sim.cold.resolve(e, r?.answers[0] ?? null);
  e.action === "recool" &&
    useUi
      .getState()
      .notify(
        tr(
          `❄ ${e.vehicle} 냉동기 이상 · ${e.note} → 도착 즉시 재냉각·검수`,
          `❄ ${e.vehicle} refrigeration fault · ${e.note} → Re-cool and inspect on arrival`,
          `❄ ${e.vehicle} ระบบทำความเย็นขัดข้อง · ${e.note} → ทำความเย็นใหม่และตรวจสินค้าเมื่อถึง`,
        ),
      );
}
export const hsQueue: any = [];
export let hsTimer: any = null;
export const hsCache = new Map();
export function queueHs(e) {
  let t = hsCache.get(`${e.declared}|${e.description}`);
  if (t) {
    sim.customs.resolve(e, t);
    return;
  }
  hsQueue.push(e);
  hsTimer ||= setTimeout(flushHs, 120);
}
export async function flushHs() {
  hsTimer = null;
  let e = hsQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/hs", {
    items: e.map((e) => ({
      declared: e.declared,
      description: e.description,
    })),
  });
  e.forEach((e, n) => {
    let r = t?.answers[n] ?? null;
    r && hsCache.set(`${e.declared}|${e.description}`, r);
    sim.customs.resolve(e, r);
  });
  hsQueue.length && (hsTimer = setTimeout(flushHs, 80));
}
export const addrFixQueue: any = [];
export let addrFixTimer: any = null;
export function queueAddrFix(e) {
  addrFixQueue.push(e);
  addrFixTimer ||= setTimeout(flushAddrFixes, 100);
}
export async function flushAddrFixes() {
  addrFixTimer = null;
  let e = addrFixQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/addrfix", {
    items: e.map((e) => ({
      label: e.label,
      candidates: e.candidates.map((e) => ({
        id: e.id,
        desc: STOP_ALIASES[e.id],
      })),
    })),
  });
  e.forEach((e, n) => sim.addr.resolve(e, t?.answers[n] ?? null));
  addrFixQueue.length && (addrFixTimer = setTimeout(flushAddrFixes, 80));
}
export async function readNotice(e) {
  let t = performance.now();
  let n = await jevPost("/api/jev/notice", {
    text: e,
  });
  return n
    ? {
        answer: n.answer,
        by: "jev",
        ms: performance.now() - t,
      }
    : {
        answer: parsePeakText(e),
        by: "rule",
        ms: 0,
      };
}
export const qcQueue: any = [];
export let qcTimer: any = null;
export function queueQc(e) {
  qcQueue.push(e);
  qcTimer ||= setTimeout(flushQc, 60);
}
export async function flushQc() {
  qcTimer = null;
  let e = qcQueue.splice(0, 8);
  if (!e.length) return;
  let t = await jevPost("/api/jev/qc", {
    notes: e.map((e) => e.note),
  });
  e.forEach((e, n) => sim.djwh.resolveQc(e, t?.answers[n] ?? null));
  qcQueue.length && (qcTimer = setTimeout(flushQc, 60));
}
export const driverQueue: any = [];
export let driverTimer: any = null;
export function queueDriverMsg(e) {
  driverQueue.push(e);
  driverTimer ||= setTimeout(flushDriverMsgs, 60);
}
export async function flushDriverMsgs() {
  driverTimer = null;
  let e = driverQueue.splice(0, 6);
  if (!e.length) return;
  let t = await jevPost("/api/jev/driver", {
    messages: e.map((e) => e.text),
  });
  e.forEach((e, n) => sim.driver.resolve(e, t?.answers[n] ?? null));
  driverQueue.length && (driverTimer = setTimeout(flushDriverMsgs, 60));
}
export async function readVesselNotice(e) {
  let t = await jevPost("/api/jev/vessel", {
    notices: [e.text],
  });
  sim.vessel.resolve(e, t?.answers[0] ?? null);
}
export function detachJev() {
  let e = (e: any) => {
    for (let t of Object.values<any>(e.memos)) t.status === "pending" && (t.status = "error");
  };
  sim.port.onManifest = (e) => {
    e.manifest && (e.manifest.status = "error");
  };
  sim.hub.onReject = null;
  sim.airport.onScreen = (e) => sim.airport.resolve(e, null);
  sim.onIncident = null;
  sim.onVanDepart = e;
  sim.onStory = (e) => {
    e.memoStatus === "pending" && (e.memoStatus = "error");
  };
  sim.onReport = (e) => {
    e.status === "pending" && (e.status = "error");
  };
  sim.cs.onInquiry = null;
  sim.cs.onReturn = null;
  sim.cold.onMessage = null;
  sim.customs.onDeclare = null;
  sim.addr.onCase = null;
  sim.djwh.onQc = null;
  for (let e of sim.djwh.pallets.values()) e.qc === "reading" && sim.djwh.resolveQc(e, null);
  sim.driver.onMessage = null;
  sim.vessel.onNotice = null;
  for (let e of sim.vessel.notices) e.status === "reading" && sim.vessel.resolve(e, null);
  for (let e of sim.driver.messages) e.status === "reading" && sim.driver.resolve(e, null);
  for (let e of sim.addr.list) e.status === "pending" && sim.addr.resolve(e, null);
  for (let e of sim.customs.list) e.status === "pending" && sim.customs.resolve(e, null);
  for (let e of sim.cold.messages) e.status === "pending" && sim.cold.resolve(e, null);
  for (let e of sim.cs.inquiries) e.status === "pending" && sim.cs.resolveInquiry(e, null);
  for (let e of sim.cs.returns) e.status === "pending" && sim.cs.resolveReturn(e, null);
  for (let t of sim.vehicles) e(t);
  sim.story.memoStatus === "pending" && (sim.story.memoStatus = "error");
  for (let e of sim.reports) e.status === "pending" && (e.status = "error");
  for (let e of [...sim.port.ship.flat(), ...sim.port.agvs.map((e) => e.box)])
    e?.manifest && sim.port.screen(e);
  for (let e of sim.airport.shipments) e.status === "pending" && !e.sent && sim.airport.screen(e);
}
export function attachJev() {
  sim.port.onManifest = (e) => queueManifest(e);
  for (let e of [...sim.port.ship.flat(), ...sim.port.agvs.map((e) => e.box)])
    e?.manifest && sim.port.screen(e);
  sim.hub.onReject = (e) => queueAddress(e);
  sim.airport.onScreen = (e) => queueAirManifest(e);
  for (let e of sim.airport.shipments) e.status === "pending" && !e.sent && sim.airport.screen(e);
  sim.onIncident = (e) => void readIncident(e);
  sim.incidents
    .filter((e) => e.state === "confirm" && e.status === "error" && !e.ai)
    .forEach((e) => {
      e.state = "reading";
      e.status = "pending";
      readIncident(e);
    });
  for (let e of sim.hub.parcels) e.scanned && e.reject && sim.hub.screen(e);
  sim.onVanDepart = (e) => void resolveMemos(e);
  sim.onStory = (e) => void resolveMemo(e);
  sim.onReport = (e) => queueReport(e);
  sim.cs.onInquiry = (e) => queueInquiry(e);
  sim.cs.onReturn = (e) => queueReturn(e);
  sim.cold.onMessage = (e) => void readColdAlert(e);
  sim.customs.onDeclare = (e) => queueHs(e);
  sim.addr.onCase = (e) => queueAddrFix(e);
  sim.djwh.onQc = (e) => queueQc(e);
  sim.driver.onMessage = (e) => queueDriverMsg(e);
  sim.vessel.onNotice = (e) => void readVesselNotice(e);
  for (let e of sim.vehicles) e.home === "IN" && resolveMemos(e);
  sim.story.memoStatus === "pending" && resolveMemo(sim.story);
  sim.reports.filter((e) => e.status === "pending").forEach(queueReport);
}
