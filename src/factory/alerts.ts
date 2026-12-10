import { useFactory } from "@/factory/store";
import type { RepairTicket } from "@/factory/faults";

/**
 * Voice announcements for breakdowns, spoken by the browser's own speech engine (Web Speech API),
 * so it works fully offline — no CDN, no audio files. Announcements are always spoken in English
 * (English voices are available in every browser), and every announcement spells out the machine
 * code (MC-014 and so on).
 */

/** Repeat the reminder for tickets nobody has accepted this often. */
const REMIND_MS = 60_000;

const EN_DIGITS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];

/** Machine name spelled out for speech: "MC-014" becomes "M C zero one four" (always English). */
export function speakableCode(name: string) {
  const code = name.trim();
  if (!code) return "";
  return [...code.toUpperCase()]
    .map((ch) => (/\d/.test(ch) ? EN_DIGITS[+ch] : ch === "-" ? "" : ch))
    .filter(Boolean)
    .join(" ");
}

// Voices load asynchronously in some browsers (and "voiceschanged" does not always fire),
// so keep the list fresh and re-check a couple of times after startup.
let voices: SpeechSynthesisVoice[] = [];
const refreshVoices = () => {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  voices = speechSynthesis.getVoices();
};
if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshVoices();
  speechSynthesis.addEventListener?.("voiceschanged", refreshVoices);
  setTimeout(refreshVoices, 500);
  setTimeout(refreshVoices, 2500);
  // Chrome refuses to speak (or stays paused) until the first user gesture: unlock once.
  const unlock = () => {
    const u = new SpeechSynthesisUtterance(" ");
    u.volume = 0;
    speechSynthesis.speak(u);
    speechSynthesis.resume();
  };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
}

const nameHints = ["english", "en-us", "en-gb"];

function pickVoice() {
  return (
    voices.find((v) => v.lang.toLowerCase().startsWith("en")) ??
    voices.find((v) => nameHints.some((h) => v.name.toLowerCase().includes(h))) ??
    null
  );
}

/** Whether the browser currently has an English voice for announcements. */
export function voiceAvailable() {
  return !!pickVoice();
}

function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  // saying things to a hidden tab is pointless; they are picked up on the next reminder instead
  if (document.visibilityState !== "visible") return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  const voice = pickVoice();
  if (voice) u.voice = voice;
  // Chrome can leave the engine paused; resume keeps announcements audible
  speechSynthesis.resume();
  speechSynthesis.speak(u);
}

const machineName = (machineId: string) =>
  useFactory.getState().items.find((i) => i.id === machineId)?.name ??
  machineId.replace(/^erp:/, "");

// last announcement time per machine, so reminders keep their 60 s rhythm
const lastSpoken = new Map<string, number>();

/**
 * Announce a fresh breakdown by machine code alone, for ERP machines that have no spot on the
 * saved layout yet. The spoken text is the same; reminders key off "erp:<code>".
 */
export function announceBreakdownCode(code: string, sound: boolean) {
  if (!sound) return;
  speak(`Attention. Machine ${speakableCode(code)} is down. Repair requested.`);
  lastSpoken.set(`erp:${code.replace(/\s+/g, "").toUpperCase()}`, Date.now());
}
let initialized = false;

/** Announce a fresh breakdown, naming the machine: "Machine MC-014 is down." */
export function announceBreakdown(machineId: string, sound: boolean) {
  if (!sound) return;
  const code = speakableCode(machineName(machineId));
  speak(`Attention. Machine ${code} is down. Repair requested.`);
  lastSpoken.set(machineId, Date.now());
}

/**
 * Remind about tickets still waiting for a technician, one reminder per machine per minute.
 * Tickets that already existed when the page loaded are not re-announced as new.
 */
export function remindUnaccepted(open: Record<string, RepairTicket>, now: number, sound: boolean) {
  if (!initialized) {
    initialized = true;
    for (const ticket of Object.values(open)) lastSpoken.set(ticket.machineId, now);
    return;
  }
  if (!sound) return;
  for (const ticket of Object.values(open)) {
    if (ticket.state !== "reported") continue;
    const last = lastSpoken.get(ticket.machineId);
    if (last !== undefined && now - last < REMIND_MS) continue;
    const code = speakableCode(machineName(ticket.machineId));
    speak(`Reminder. Machine ${code} is still waiting for a technician.`);
    lastSpoken.set(ticket.machineId, now);
  }
}
