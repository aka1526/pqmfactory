import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  RepeatWrapping,
  Shape,
  ShapeGeometry,
  SphereGeometry,
  Vector3,
} from "three";
import { Html } from "@/three/html";
import { FLOW_LINKS } from "@/lib/data/content";
import { SITES, SITE_ORDER } from "@/lib/data/sites";
import { pick, tr } from "@/lib/i18n";
import { siteAt } from "@/lib/labels/people";
import {
  ROUTE_BLUE,
  promiseLabel,
  selectionHeading,
  selectionPos,
  selectionSize,
  selectionStatus,
  siteActivity,
  storyStepLabel,
  vehicleStatus,
} from "@/lib/labels/status";
import { RETURN_STAGES } from "@/lib/sim/customer-service";
import { PORT_LAYOUT } from "@/lib/sim/port";
import { sim } from "@/lib/sim/world";
import { Marker } from "@/scene/vehicles/models";
import { useUi } from "@/store/ui-store";
import { glowTex } from "@/three/canvas-textures";
import { UNIT_BOX, UNIT_PLANE, getMapMat, torusGeo } from "@/three/materials";
import { everyNth } from "@/three/uv-helpers";
export function SelectBox({ size: e }: any) {
  let [t, n, r]: any = e;
  let i = 0.07;
  let a = Math.min(1.2, Math.min(t, r) * 0.3);
  let o = getMapMat(ROUTE_BLUE, 0.95);
  let s: any = [];
  for (let e of [-1, 1])
    for (let o of [-1, 1])
      for (let c of [0, 1]) {
        let l = (e * t) / 2;
        let u = (o * r) / 2;
        let d = c * n;
        s.push({
          p: [l - (e * a) / 2, d, u],
          s: [a, i, i],
        });
        s.push({
          p: [l, d, u - (o * a) / 2],
          s: [i, i, a],
        });
        s.push({
          p: [l, d + (c ? -a / 2 : a / 2), u],
          s: [i, a, i],
        });
      }
  return (
    <group>
      {s.map((e, t) => (
        <mesh geometry={UNIT_BOX} position={e.p} scale={e.s} material={o} renderOrder={5} key={t} />
      ))}
    </group>
  );
}
export function SelectionMarker() {
  let e = useUi((e) => e.selected);
  let t = useUi((e) => e.hovered);
  let r = useRef(null);
  let i = useRef(null);
  let a = useRef(null);
  let o = useMemo(() => {
    let e = getMapMat("#ffffff", 1, glowTex()).clone();
    e.blending = 2;
    return e;
  }, []);
  useFrame(() => {
    let n = r.current;
    if (n) {
      let t = e && e.kind !== "site" ? selectionPos(e) : null;
      n.visible = !!t;
      t && e && (n.position.set(t.x, t.y, t.z), (n.rotation.y = selectionHeading(e)));
    }
    let i = a.current;
    if (i) {
      let n = t && e && t.id === e.id && t.kind === e.kind;
      let r = t && !n && t.kind !== "site" && t.kind !== "sorter" ? selectionPos(t) : null;
      i.visible = !!r;
      r && t && (i.position.set(r.x, r.y, r.z), (i.rotation.y = selectionHeading(t)));
    }
  });
  let s = e ? selectionSize(e) : [1, 1, 1];
  let c = t ? selectionSize(t) : [1, 1, 1];
  return (
    <>
      <group ref={r} visible={false}>
        {e && e.kind !== "site" && (
          <>
            <SelectBox size={s} />
            <mesh ref={i} geometry={UNIT_PLANE} position={[0, 0.06, 0]} scale={[1, 1, 1]} renderOrder={2}>
              <primitive object={o} attach="material" />
            </mesh>
            <FollowRing size={s} target={i} />
          </>
        )}
      </group>
      <group ref={a} visible={false}>
        {t && <SelectBox size={c} />}
      </group>
    </>
  );
}
export function FollowRing({ size: e, target: t }: any) {
  useFrame(({ clock: n }: any) => {
    let r = t.current;
    if (!r) return;
    let i = 1 + Math.sin(n.elapsedTime * 3) * 0.05;
    r.scale.set(e[0] * 1.9 * i, 1, e[2] * 1.5 * i);
  });
  return null;
}
export function PillLabel() {
  let e = useUi((e) => e.selected);
  let t = useUi((e) => e.labels);
  useUi((e) => e.tick);
  let r = useRef(null);
  let [i, a]: any = useState(true);
  if (
    (useFrame(() => {
      if (!e || !r.current) return;
      let t = selectionPos(e);
      let n = selectionSize(e);
      t && r.current.position.set(t.x, t.y + n[1] + 0.9, t.z);
      let o = !!t;
      o !== i && a(o);
    }),
    !t || !e || e.kind === "site" || e.kind === "story")
  )
    return null;
  let { title: o, status: c, tone: l }: any = selectionStatus(e);
  return (
    <group ref={r}>
      {i && (
        <Html
          center
          zIndexRange={[20, 0]}
          style={{
            pointerEvents: "none",
          }}
        >
          <div className="pill-label">
            <span>{o}</span>
            {c && <span className={`pill-status tone-${l}`}>{c}</span>}
          </div>
        </Html>
      )}
    </group>
  );
}
export function buildLineGeo(e, t, n) {
  let r = t.length;
  let i = new Float32Array(Math.max(r, 2) * 2 * 3);
  let a: any = [];
  for (let e = 0; e < r; e++) {
    let o = t[Math.max(0, e - 1)];
    let s = t[Math.min(r - 1, e + 1)];
    let c = s.x - o.x;
    let l = s.z - o.z;
    let u = Math.hypot(c, l) || 1;
    c /= u;
    l /= u;
    let d = -l * n * 0.5;
    let f = c * n * 0.5;
    if ((i.set([t[e].x + d, 0.07, t[e].z + f, t[e].x - d, 0.07, t[e].z - f], e * 6), e < r - 1)) {
      let t = e * 2;
      a.push(t, t + 1, t + 2, t + 1, t + 3, t + 2);
    }
  }
  e.setAttribute("position", new BufferAttribute(i, 3));
  e.setIndex(a);
  e.computeBoundingSphere();
}
export function RouteLine() {
  let e = useUi((e) => e.selected);
  let t = useThree((e) => e.controls) as any;
  let r = useMemo(() => new BufferGeometry(), []);
  let i = useRef(null);
  let o = useRef(null);
  let s = useRef(null);
  let c = useRef(0);
  let l = useMemo(() => new CircleGeometry(0.32, 16).rotateX(-Math.PI / 2), []);
  let u = useMemo(
    () =>
      new MeshBasicMaterial({
        color: "#3D63FF",
        transparent: true,
        opacity: 0.5,
        side: 2,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  useFrame(({ clock: n }: any, a) => {
    let l = e?.kind === "vehicle" ? sim.vehicle(e.id) : null;
    let d = l?.visible && l.route && !l.route.done ? l.route : null;
    let f = useUi.getState().view === "network" || (t?.distance ?? 0) > 330;
    let p =
      !!d &&
      (l.phase === "enroute" ||
        l.phase === "inbound" ||
        l.phase === "docking" ||
        l.phase === "departing" ||
        (f && l.phase === "highway"));
    if (
      (i.current && (i.current.visible = p),
      o.current && (o.current.visible = p),
      s.current && (s.current.visible = p),
      p && d)
    ) {
      if (((c.current += a), c.current > 0.2)) {
        c.current = 0;
        let e = d.remainingPoints();
        let t: any = [];
        for (let n of e) {
          if (!f && Math.hypot(n.x - l.x, n.z - l.z) > 320) break;
          t.push(n);
        }
        let n = d.legs.slice(d.i).some((e) => sim.legFactor(l, e) < 0.999);
        if ((u.color.set(n ? "#E8453C" : "#3D63FF"), t.length >= 2)) {
          buildLineGeo(r, t, f ? 6 : 0.85);
          let e = t[t.length - 1];
          o.current?.position.set(e.x, 0.09, e.z);
          let n = s.current;
          if (n) {
            let e = new Object3D();
            let r = 0;
            let i = 0;
            for (let a = 1; a < t.length && r < n.instanceMatrix.count; a++) {
              let o = t[a - 1];
              let s = t[a];
              let c = Math.hypot(s.x - o.x, s.z - o.z);
              let l = i;
              for (; l < c && r < n.instanceMatrix.count;) {
                e.position.set(o.x + ((s.x - o.x) * l) / c, 0.1, o.z + ((s.z - o.z) * l) / c);
                e.updateMatrix();
                n.setMatrixAt(r++, e.matrix);
                l += 2.6;
              }
              i = l - c;
            }
            n.count = r;
            n.instanceMatrix.needsUpdate = true;
            everyNth(n);
          }
        }
      }
      if (o.current) {
        let e = 1 + ((n.elapsedTime * 0.8) % 1) * 0.6;
        o.current.scale.set(e, e, e);
      }
    }
  });
  return (
    <group>
      <mesh ref={i} geometry={r} material={u} renderOrder={3} visible={false} />
      <instancedMesh ref={s} args={[l, getMapMat("#FFFFFF", 0.95), 220]} renderOrder={4} visible={false} />
      <mesh
        ref={o}
        geometry={torusGeo(1.4, 0.12)}
        rotation={[-Math.PI / 2, 0, 0]}
        material={getMapMat("#3D63FF", 0.9)}
        visible={false}
      />
    </group>
  );
}
export function StoryArrows() {
  let e = useUi((e) => e.view);
  let t = useMemo(() => {
    let e = new Shape();
    e.moveTo(-0.6, -0.25);
    e.lineTo(0, 0.35);
    e.lineTo(0.6, -0.25);
    e.lineTo(0.6, 0.08);
    e.lineTo(0, 0.68);
    e.lineTo(-0.6, 0.08);
    e.closePath();
    return new ShapeGeometry(e).rotateX(-Math.PI / 2);
  }, []);
  let r = useMemo(() => {
    let e = new InstancedMesh(
      t,
      new MeshBasicMaterial({
        color: "#FF8A1F",
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
        toneMapped: false,
      }),
      240,
    );
    e.renderOrder = 4;
    e.frustumCulled = false;
    e.count = 0;
    return e;
  }, [t]);
  let i = useMemo(() => new Object3D(), []);
  useFrame(({ clock: t }: any) => {
    if (e !== "site") {
      r.count = 0;
      return;
    }
    let n = 1.7;
    let a = (t.elapsedTime * 2.2) % n;
    let o = 0;
    for (let e of sim.vehicles) {
      let t = e.route;
      if (!e.visible || !t || t.done || !t.leg.reverse) continue;
      let s = t.runPoints();
      let c = e.kind === "van" ? 2.4 : e.kind === "trailer" ? 8.5 : 5.2;
      let l = a;
      for (let e = 1; e < s.length && o < 240; e++) {
        let t = s[e - 1];
        let a = s[e];
        let u = Math.hypot(a.x - t.x, a.z - t.z);
        if (u < 1e-4) continue;
        let d = Math.atan2(a.x - t.x, a.z - t.z);
        for (; l < u && o < 240;) {
          c <= 0 &&
            (i.position.set(t.x + ((a.x - t.x) * l) / u, 0.09, t.z + ((a.z - t.z) * l) / u),
            i.rotation.set(0, d + Math.PI, 0),
            i.updateMatrix(),
            r.setMatrixAt(o++, i.matrix));
          l += n;
          c -= n;
        }
        l -= u;
      }
    }
    r.count = o;
    r.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={r} />;
}
export const CHIP_MAX = 12;
export const OFFSITE_PHASES = new Set(["highway", "offsite", "enroute", "restArea", "resting"]);
export const NO_POINTER = {
  pointerEvents: "none" as const,
};
export const CHIP_OFFSET = [15, 0];
export function chipStatus(e) {
  if (e.route && !e.route.done && e.route.leg.reverse && e.route.vel > 0.05)
    return {
      label: tr("후진 중", "Reversing", "กำลังถอยหลัง"),
      tone: "amber",
    };
  let t = vehicleStatus(e);
  let n = promiseLabel(e);
  return n && (n.tone === "amber" || n.tone === "red") && e.promise?.arrived === null
    ? {
        label: `${t.label} · ${n.label}`,
        tone: n.tone,
      }
    : t;
}
export function VehicleChips() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.view);
  let t = useUi((e) => e.site);
  let r = useUi((e) => e.selected);
  let i = useUi((e) => e.tour);
  let o = useUi((e) => e.labels);
  let c = useUi((e) => e.lens);
  let l = useThree((e) => e.controls) as any;
  let u = useRef([]);
  let d = useMemo(() => new Vector3(), []);
  let f: any = [];
  let p = l?.distance ?? 999;
  if (o && c !== "facilities" && e === "site" && p < 260) {
    let e = l?.getTarget ? l.getTarget(d) : d.set(0, 0, 0);
    f = sim.vehicles
      .filter(
        (e) =>
          e.visible &&
          !OFFSITE_PHASES.has(e.phase) &&
          (r?.kind !== "vehicle" || r.id !== e.id) &&
          siteAt(e.x, e.z) === t,
      )
      .map((t) => ({
        v: t,
        d: Math.hypot(t.x - e.x, t.z - e.z),
      }))
      .filter((e) => e.d < p * 0.9)
      .sort((e, t) => e.d - t.d)
      .slice(0, i === null ? CHIP_MAX : 6)
      .map((e) => e.v);
  }
  useFrame(() => {
    for (let e = 0; e < CHIP_MAX; e++) {
      let t = u.current[e];
      let n = f[e];
      t && ((t.visible = !!n), n && t.position.set(n.x, n.kind === "van" ? 3.6 : 5, n.z));
    }
  });
  return (
    <group>
      {Array.from(
        {
          length: CHIP_MAX,
        },
        (e, t) => {
          let n = f[t];
          let r = n ? chipStatus(n) : null;
          return (
            <group
              ref={(e) => {
                u.current[t] = e;
              }}
              key={t}
            >
              <Html center zIndexRange={CHIP_OFFSET} style={NO_POINTER}>
                <div className={`v-chip tone-${r?.tone ?? "gray"}`} style={n ? undefined : HIDDEN}>
                  <i />
                  <b>{n?.id}</b>
                  <span>{r?.label}</span>
                </div>
              </Html>
            </group>
          );
        },
      )}
    </group>
  );
}
export const HIDDEN = {
  display: "none",
};
export const BLOCK_LABELS = pick(
  ["A 블록 · 냉동", "B 블록", "C 블록", "D 블록 · 위험물"],
  ["Block A · Reefer", "Block B", "Block C", "Block D · Dangerous goods"],
  ["บล็อก A · ห้องเย็น", "บล็อก B", "บล็อก C", "บล็อก D · สินค้าอันตราย"],
);
export const BLOCK_CENTER_X =
  (PORT_LAYOUT.blockBays[0] + PORT_LAYOUT.blockBays[PORT_LAYOUT.blockBays.length - 1]) / 2;
export function PortChips() {
  useUi((e) => e.tick);
  let e = useUi((e) => e.site);
  let t = useUi((e) => e.view);
  if (!useUi((e) => e.labels) || t !== "site" || e !== "BS") return null;
  let n = sim.port.occupancy();
  return (
    <group>
      {PORT_LAYOUT.blocks.map((e, t) => {
        let r = Math.round(n[t] * 100);
        return (
          <group position={[e, 16, BLOCK_CENTER_X]} key={t}>
            <Html
              center
              zIndexRange={[14, 0]}
              style={{
                pointerEvents: "none",
              }}
            >
              <div className={`v-chip tone-${r >= 90 ? "red" : r >= 75 ? "amber" : "green"}`}>
                <i />
                <b>{BLOCK_LABELS[t]}</b>
                <span>
                  {r}%{r >= 90 ? tr(" · 포화 주의", " · Near full", " · ใกล้เต็ม") : ""}
                </span>
              </div>
            </Html>
          </group>
        );
      })}
    </group>
  );
}
export function SiteChips() {
  let e = useThree((e) => e.controls) as any;
  let [t, r]: any = useState(false);
  useUi((e) => e.tick);
  useFrame(() => {
    let n = (e?.distance ?? 0) > 330;
    n !== t && r(n);
  });
  return t ? (
    <group>
      {SITE_ORDER.map((e) => {
        let t = SITES[e];
        return (
          <group position={[t.center[0], 18, t.center[1]]} key={e}>
            <Html center zIndexRange={[15, 0]}>
              <button type="button" className="site-chip" onClick={() => useUi.getState().setSite(e)}>
                <span className="site-chip-code">{t.code}</span>
                <span className="site-chip-name">{t.name}</span>
                <span className="site-chip-sub">{siteActivity(e)}</span>
              </button>
            </Html>
          </group>
        );
      })}
    </group>
  ) : null;
}
export function JourneyTag({ id: e, color: t }: any) {
  let r = useRef(null);
  let i = useRef(null);
  let o = useThree((e) => e.controls) as any;
  useUi((e) => e.tick);
  let c = useUi((e) => e.selected);
  let l = useUi((e) => e.trackMode);
  let [u, d]: any = useState(false);
  useEffect(() => {
    let e = setTimeout(() => d(true), 400);
    return () => clearTimeout(e);
  }, []);
  useFrame(({ clock: t }: any) => {
    let n = sim.journeyPos(e);
    let a = r.current;
    if (!a) return;
    let s = o?.distance ?? 150;
    let c = Math.max(1, s / 90);
    a.position.set(n.x, n.y + 1.2 * c + Math.sin(t.elapsedTime * 3) * 0.2 * c, n.z);
    i.current && i.current.scale.setScalar(0.7 * c);
  });
  let f = c?.kind === "story" && c.id === e;
  if (e !== "story" && !f && l !== e) return null;
  let p: any;
  if (e === "story")
    p = tr(
      `택배 ${sim.story.no.slice(-4)} · ${storyStepLabel(sim.story.stage)}`,
      `Parcel ${sim.story.no.slice(-4)} · ${storyStepLabel(sim.story.stage)}`,
      `พัสดุ ${sim.story.no.slice(-4)} · ${storyStepLabel(sim.story.stage)}`,
    );
  else if (e === "ret") {
    let e = sim.cs.focus;
    if (!e) return null;
    p = tr(
      `반품 ${e.no} · ${RETURN_STAGES[e.stage].label}`,
      `Return ${e.no} · ${RETURN_STAGES[e.stage].label}`,
      `คืนสินค้า ${e.no} · ${RETURN_STAGES[e.stage].label}`,
    );
  } else {
    let t = e === "sea" ? sim.sea : sim.air;
    let n =
      t.status === "held"
        ? tr("탑재 보류", "Loading held", "ระงับการขนขึ้น")
        : t.steps[Math.max(0, t.stage)].label;
    p = `${e === "sea" ? tr("컨테이너", "Container", "ตู้คอนเทนเนอร์") : tr("항공", "Air", "ทางอากาศ")} ${t.no ? t.no.slice(-4) : `#${t.n}`} · ${n}`;
  }
  return (
    <group ref={r}>
      <group ref={i}>
        <Marker color={t} />
      </group>
      {u && (
        <Html
          center
          zIndexRange={[18, 0]}
          style={{
            pointerEvents: "none",
          }}
        >
          <div
            className={`story-tag ${f ? "is-active" : ""}`}
            style={{
              transform: "translateY(-40px)",
            }}
          >
            <span
              className="story-dot"
              style={{
                background: t,
              }}
            />
            {p}
          </div>
        </Html>
      )}
    </group>
  );
}
export function JourneyTags() {
  return (
    <>
      <JourneyTag id="story" color="#FF6B3D" />
      <JourneyTag id="sea" color="#2563EB" />
      <JourneyTag id="air" color="#5B5BD6" />
      <JourneyTag id="ret" color="#D97706" />
    </>
  );
}
export const KIND_COLORS = {
  wing: "#3D63FF",
  box: "#7A5CFF",
  van: "#16B3A8",
  reefer: "#2EC4E8",
  trailer: "#FF8A3D",
};
export function NetworkFlows() {
  let e = useThree((e) => e.controls) as any;
  let t = useMemo(() => {
    let e = new InstancedMesh(
      new SphereGeometry(1, 12, 8),
      new MeshBasicMaterial({
        color: "#ffffff",
        toneMapped: false,
      }),
      sim.vehicles.length,
    );
    let t = new Color();
    sim.vehicles.forEach((n, r) => e.setColorAt(r, t.set(KIND_COLORS[n.kind])));
    e.frustumCulled = false;
    return e;
  }, []);
  let r = useMemo(() => new Object3D(), []);
  let i = useRef(0);
  let o = useMemo(() => new Color(), []);
  useFrame((n, a) => {
    let s = e?.distance ?? 0;
    let c = s > 330;
    if (((t.visible = c), !c)) return;
    if (((i.current += a), i.current > 0.5)) {
      i.current = 0;
      let e = useUi.getState().beaconMode;
      sim.vehicles.forEach((n, r) => {
        if (e === "kind") t.setColorAt(r, o.set(KIND_COLORS[n.kind]));
        else {
          let e = sim.promises.status(n);
          t.setColorAt(
            r,
            o.set(
              !e || e.state.startsWith("done")
                ? "#A3ABBF"
                : e.state === "late"
                  ? "#E8453C"
                  : e.state === "risk"
                    ? "#F2A33A"
                    : "#22B07D",
            ),
          );
        }
      });
      t.instanceColor && (t.instanceColor.needsUpdate = true);
    }
    let l = s / 190;
    sim.vehicles.forEach((e, n) => {
      r.position.set(
        e.kind === "trailer" ? (e.x + e.trailer.x) / 2 : e.x,
        4 + l * 1.2,
        e.kind === "trailer" ? (e.z + e.trailer.z) / 2 : e.z,
      );
      r.scale.setScalar(e.visible ? l * 0.55 : 1e-4);
      r.updateMatrix();
      t.setMatrixAt(n, r.matrix);
    });
    t.instanceMatrix.needsUpdate = true;
  });
  return <primitive object={t} />;
}
export function arrowTex() {
  let e = document.createElement("canvas");
  e.width = 64;
  e.height = 16;
  let t = e.getContext("2d");
  t.fillStyle = "rgba(255,255,255,0.35)";
  t.fillRect(0, 0, 64, 16);
  t.fillStyle = "#ffffff";
  t.beginPath();
  t.moveTo(18, 2);
  t.lineTo(40, 8);
  t.lineTo(18, 14);
  t.closePath();
  t.fill();
  let n = new CanvasTexture(e);
  n.wrapS = n.wrapT = RepeatWrapping;
  return n;
}
export const LINK_BY_KEY = {
  icgj: "hw_ic_gj",
  gjin: "hw_gj_in",
  bsgj: "hw_gj_bs",
  intw: "town_gate",
  gjap: "hw_gj_ap",
  gjdj: "hw_gj_dj",
};
export const RED = new Color("#E8453C");
export function FlowLines() {
  let e = useThree((e) => e.controls) as any;
  let t = useRef(null);
  let r = useMemo(
    () =>
      FLOW_LINKS.map((e) => ({
        f: e,
        segs: e.pts.slice(0, -1).map((t, n) => {
          let r = e.pts[n + 1];
          let i = Math.hypot(r[0] - t[0], r[1] - t[1]);
          let a = arrowTex();
          a.repeat.set(i / 14, 1);
          return {
            p: t,
            q: r,
            len: i,
            m: new MeshBasicMaterial({
              map: a,
              color: e.color,
              transparent: true,
              opacity: 0.85,
              depthWrite: false,
              toneMapped: false,
            }),
            rot: Math.atan2(r[0] - t[0], r[1] - t[1]),
          };
        }),
        base: new Color(e.color),
        link: LINK_BY_KEY[e.key],
      })),
    [],
  );
  useFrame((n, i) => {
    let a = e?.distance ?? 0;
    t.current && (t.current.visible = a > 480);
    for (let e of r) {
      let t = e.link ? sim.linkFactor[e.link] : 1;
      for (let n of e.segs) {
        n.m.color.copy(e.base).lerp(RED, t < 0.99 ? 0.85 : 0);
        n.m.map && (n.m.map.offset.x -= i * 0.8 * t);
      }
    }
  });
  return (
    <group ref={t} visible={false}>
      {r.map(({ f: e, segs: t }: any) =>
        t.map((t, n) => (
          <mesh
            position={[(t.p[0] + t.q[0]) / 2, 0.6, (t.p[1] + t.q[1]) / 2]}
            rotation={[-Math.PI / 2, 0, t.rot - Math.PI / 2]}
            material={t.m}
            renderOrder={6}
            key={`${e.key}${n}`}
          >
            <planeGeometry args={[t.len + 3, 5]} />
          </mesh>
        )),
      )}
    </group>
  );
}
