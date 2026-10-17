import { tr } from "@/lib/i18n";
import { SHIPS } from "@/lib/sim/port";
export const DOCK_SLOT_SEC = 3600;
export const DockScheduleSim = class {
  sim: any;
  rows = new Map();
  refs: any;
  acc = 0;
  constructor(e) {
    this.sim = e;
    let t = e;
    let n = (e, t, n) =>
      n.map((r, i) => ({
        key: `${e}:${t}${i}`,
        label: r.id,
        site: e,
        res: () => n[i],
      }));
    this.refs = [
      ...n("GJ", "bay", t.bays),
      ...n("GJ", "dock", t.docks),
      ...n("IC", "bay", t.icBays),
      ...n("IC", "reefer", t.icReefers),
      ...n("IN", "dock", t.inDocks),
      ...n("DJ", "dock", t.djDocks),
      ...n("DJ", "yard", t.djYard),
      ...n("AP", "dock", t.apDocks),
    ];
    for (let e of this.refs)
      this.rows.set(e.key, {
        key: e.key,
        label: e.label,
        slots: [],
      });
  }
  present(e, t) {
    return (
      e.site === t &&
      e.visible &&
      !["highway", "enroute", "departing", "offsite", "restArea", "resting", "gate"].includes(e.phase)
    );
  }
  work(e) {
    return e.phase === "unloading"
      ? "unloading"
      : e.phase === "loading" || e.phase === "closing"
        ? "loading"
        : e.phase === "waiting" || e.phase === "yard"
          ? "waiting"
          : e.phase === "docking" || e.phase === "inbound"
            ? "docking"
            : "other";
  }
  step(e) {
    if (((this.acc += e), this.acc < 0.5)) return;
    this.acc = 0;
    let t = this.sim.clock;
    for (let e of this.refs) {
      let n = this.rows.get(e.key);
      let r = e.res().vehicle;
      let i = r ? this.sim.vehicle(r) : null;
      let a = n.slots[n.slots.length - 1];
      let o = a && a.end === null ? a : null;
      let s = i && this.present(i, e.site) ? i : null;
      for (
        o && (!s || o.vehicle !== s.id || o.work !== this.work(s)) && (o.end = t),
          s &&
            (!o || o.end !== null) &&
            n.slots.push({
              vehicle: s.id,
              start: t,
              end: null,
              work: this.work(s),
            });
        n.slots.length && n.slots[0].end !== null && n.slots[0].end < t - DOCK_SLOT_SEC;
      )
        n.slots.shift();
    }
  }
  of(e) {
    if (e === "BS") return this.berthRows();
    let t = this.refs.filter((t) => t.site === e).map((e) => this.rows.get(e.key));
    let n: any = [];
    for (let t of this.refs.filter((t) => t.site === e)) {
      let r = t.res().vehicle;
      let i = r ? this.sim.vehicle(r) : null;
      if (!i || this.present(i, e)) continue;
      let a = this.sim.promises.status(i);
      a &&
        i.promise?.dest === e &&
        !a.state.startsWith("done") &&
        n.push({
          key: t.key,
          vehicle: i.id,
          eta: a.eta,
        });
    }
    return {
      rows: t,
      planned: n,
    };
  }
  berthRows() {
    let e = this.sim.port.berth;
    let t = e.history
      .filter((e) => e.phase !== "away")
      .map((e) => ({
        vehicle: SHIPS[e.vessel].name,
        start: e.start,
        end: e.end,
        work: e.phase === "working" ? "loading" : "docking",
      }));
    let n: any = [];
    if (e.phase === "departing" || e.phase === "away") {
      let t =
        (e.phase === "departing"
          ? (70 - e.offset) / 3 + 12 + e.extraAway
          : Math.max(0, 12 + e.extraAway - e.t)) +
        70 / 3;
      n.push({
        key: "BS:berth",
        vehicle: SHIPS[(e.vessel + (e.skip ? 2 : 1)) % SHIPS.length].name,
        eta: this.sim.clock + t * 12,
      });
    }
    return {
      rows: [
        {
          key: "BS:berth",
          label: tr("선석 1", "Berth 1", "ท่าเทียบ 1"),
          slots: t,
        },
      ],
      planned: n,
    };
  }
};
