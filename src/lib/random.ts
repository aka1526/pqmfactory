import { pick, tr } from "@/lib/i18n";
export function seededRandom(e) {
  let t = e >>> 0;
  return () => {
    t = (t + 1831565813) >>> 0;
    let e = t;
    e = Math.imul(e ^ (e >>> 15), e | 1);
    e ^= e + Math.imul(e ^ (e >>> 7), e | 61);
    return ((e ^ (e >>> 14)) >>> 0) / 4294967296;
  };
}
export const rng = seededRandom(20261004);
export const pickOne = (e, t = rng) => e[Math.floor(t() * e.length)];
export const randInt = (e, t, n = rng) => Math.floor(e + n() * (t - e + 1));
export function makePlate(e) {
  let t = randInt(1e3, 9999);
  if (e === "van") {
    let e = randInt(80, 89);
    return tr(`경기 ${e}배 ${t}`, `Gyeonggi ${e}-bae ${t}`, `คยองกี ${e}แพ ${t}`);
  }
  let n = randInt(90, 98);
  let r = pickOne(pick(["사", "아", "자"], ["sa", "a", "ja"]));
  return tr(`경기 ${n}${r} ${t}`, `Gyeonggi ${n}-${r} ${t}`, `คยองกี ${n}-${r} ${t}`);
}
export function makeParcelNo() {
  let e = () => String(randInt(1e3, 9999));
  return `${e()}-${e()}-${e()}`;
}
