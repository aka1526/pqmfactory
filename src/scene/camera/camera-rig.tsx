import { CameraControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import CameraControlsImpl from "camera-controls";
import { useEffect, useRef } from "react";
import { MathUtils, Vector3 } from "three";
import { NETWORK_VIEW, SITES } from "@/lib/data/sites";
import { tr } from "@/lib/i18n";
import { selectionPos } from "@/lib/labels/status";
import { sim } from "@/lib/sim/world";
import { tickReplay, useUi } from "@/store/ui-store";
import { ENV_LIGHT } from "@/three/env-shader";
export const CAM_MIN_POLAR = 0.62;
export const CAM_MAX_POLAR = 0.9;
export const CAM_DIST = {
  site: 170,
  vehicle: 62,
  forklift: 44,
  pallet: 38,
  charger: 36,
  dock: 56,
  sorter: 78,
  crane: 120,
  story: 58,
  aircraft: 150,
  mover: 34,
  robot: 30,
  equip: 40,
};
export function siteCamTarget(e) {
  let t = SITES[e] ?? SITES.GJ;
  return {
    t: new Vector3(t.center[0], 0, t.center[1]),
    d: t.dist,
    az: t.azimuth ?? CAM_MIN_POLAR,
  };
}
export function orbitPos(e, t, n, r) {
  return new Vector3(
    e.x + t * Math.sin(r) * Math.sin(n),
    e.y + t * Math.cos(r),
    e.z + t * Math.sin(r) * Math.cos(n),
  );
}
export function InvalidateOnEnv() {
  let e = useThree((e) => e.gl) as any;
  let t = useThree((e) => e.scene) as any;
  let n = useThree((e) => e.controls) as any;
  useEffect(() => {}, [e, t, n]);
  return null;
}
export function SimTicker() {
  useFrame((e, t) => {
    if (useUi.getState().replay.on) {
      tickReplay(t);
      return;
    }
    let n = useUi.getState().speed;
    let r = Math.max(1, Math.ceil(n));
    let i = (Math.min(t, 0.05) * n) / r;
    for (let e = 0; e < r; e++) sim.step(i);
  }, -1);
  useEffect(() => {
    let e = sim.story.stage;
    let t = sim.story.n;
    let n = {
      sea: `${sim.sea.n}:${sim.sea.status}`,
      air: `${sim.air.n}:${sim.air.status}`,
    };
    let r = setInterval(() => {
      let r = useUi.getState();
      r.bump();
      let i = sim.story;
      let a = r.selected;
      let o = a?.kind === "story" ? a.id : null;
      if (o) {
        let e = sim.journeyPos(o).site;
        e !== r.site &&
          useUi.setState({
            site: e,
          });
      }
      i.n === t &&
        i.stage !== e &&
        i.stage === 7 &&
        (r.notify(
          tr(
            `택배 #${i.no} 배송 완료 · ${i.customer} 고객 문 앞에 도착했습니다`,
            `Parcel #${i.no} delivered · Arrived at ${i.customer}'s door`,
            `พัสดุ #${i.no} ส่งแล้ว · ถึงหน้าประตูของ ${i.customer}`,
          ),
        ),
        o === "story" && r.setSpeed(1));
      for (let e of ["sea", "air"]) {
        let t = sim[e];
        let i = `${t.n}:${t.status}`;
        i !== n[e] &&
          t.status !== "running" &&
          (e === "sea"
            ? r.notify(
                tr(
                  `해상 여정 #${t.n} · 컨테이너 ${t.no}가 곤지암 CY에 도착해 적출을 마쳤습니다`,
                  `Sea journey #${t.n} · Container ${t.no} reached Gonjiam CY and was devanned`,
                  `เส้นทางทะเล #${t.n} · ตู้ ${t.no} ถึง CY กนจีอัมและเปิดตู้แล้ว`,
                ),
              )
            : r.notify(
                t.status === "held"
                  ? tr(
                      `항공 여정 #${t.n} · ${t.no} 위험물 의심으로 탑재 보류 · 해상 운송 전환`,
                      `Air journey #${t.n} · ${t.no} held from loading (suspected dangerous goods) · Switched to sea freight`,
                      `เส้นทางอากาศ #${t.n} · ${t.no} ถูกระงับการขนขึ้น (สงสัยสินค้าอันตราย) · เปลี่ยนเป็นขนส่งทางเรือ`,
                    )
                  : tr(
                      `항공 여정 #${t.n} · ${t.no} 화물기가 ${sim.air.dest}(으)로 이륙했습니다`,
                      `Air journey #${t.n} · ${t.no} freighter took off for ${sim.air.dest}`,
                      `เส้นทางอากาศ #${t.n} · ${t.no} เครื่องบินขนส่งขึ้นบินไป${sim.air.dest}แล้ว`,
                    ),
              ),
          o === e && r.setSpeed(1));
        n[e] = i;
      }
      e = i.stage;
      t = i.n;
    }, 250);
    return () => clearInterval(r);
  }, []);
  return null;
}
export function CameraRig() {
  let e = useRef(null);
  let t = useUi((e) => e.cam);
  let r = useRef(false);
  useEffect(() => {
    let t = e.current;
    if (!t || r.current) return;
    r.current = true;
    let n = siteCamTarget("GJ");
    let i = orbitPos(n.t, n.d + 80, 0.37, 0.8);
    t.setLookAt(i.x, i.y, i.z, n.t.x, n.t.y, n.t.z, false);
    let a = orbitPos(n.t, n.d, CAM_MIN_POLAR, CAM_MAX_POLAR);
    requestAnimationFrame(() => t.setLookAt(a.x, a.y, a.z, n.t.x, n.t.y, n.t.z, true));
    let o = () => {
      let e = useUi.getState();
      e.setFollow(false);
      e.tour !== null && e.setTour(null);
    };
    t.addEventListener("controlstart", o);
    return () => t.removeEventListener("controlstart", o);
  }, []);
  useEffect(() => {
    let n = e.current;
    if (n && t) {
      if (t.cmd === "zoomIn") n.dolly(n.distance * 0.3, true);
      else if (t.cmd === "zoomOut") n.dolly(-n.distance * 0.45, true);
      else if (t.cmd === "rotL") n.rotate(Math.PI / 4, 0, true);
      else if (t.cmd === "rotR") n.rotate(-Math.PI / 4, 0, true);
      else if (t.cmd === "home" || t.cmd === "site") {
        let e = siteCamTarget(useUi.getState().site);
        n.moveTo(e.t.x, 0, e.t.z, true);
        n.dollyTo(e.d, true);
        n.rotateTo(e.az, CAM_MAX_POLAR, true);
      } else if (t.cmd === "zone" && t.x !== undefined && t.z !== undefined) {
        n.moveTo(t.x, 0, t.z, true);
        n.dollyTo(t.d ?? 80, true);
        let e = siteCamTarget(useUi.getState().site).az;
        n.rotateTo(e, CAM_MAX_POLAR, true);
      } else if (t.cmd === "network") {
        n.moveTo(NETWORK_VIEW.center[0], 0, NETWORK_VIEW.center[1], true);
        n.rotateTo(0.12, 0.72, true);
        n.dollyTo(NETWORK_VIEW.dist, true);
      } else if (t.cmd === "focus") {
        let e = useUi.getState().selected;
        if (!e) return;
        if (e.kind === "site") {
          let t = siteCamTarget(e.id);
          n.moveTo(t.t.x, 0, t.t.z, true);
          n.dollyTo(t.d, true);
          n.rotateTo(t.az, CAM_MAX_POLAR, true);
          return;
        }
        let t = selectionPos(e);
        if (!t) return;
        n.moveTo(t.x, 0, t.z, true);
        n.dollyTo(CAM_DIST[e.kind], true);
        let r = siteCamTarget(useUi.getState().site).az;
        let i = Math.abs(((((n.azimuthAngle - r) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2)) - Math.PI);
        i > 1.2 && n.rotateTo(r, CAM_MAX_POLAR, true);
        i = 0;
      }
    }
  }, [t]);
  useFrame(() => {
    let { follow: t, selected: n }: any = useUi.getState();
    let r = e.current;
    if (
      !r ||
      ((r.smoothTime = t ? 0.22 : 0.45),
      r.setFocalOffset(r.distance * 0.1, -r.distance * 0.04, 0, false),
      !t || !n)
    )
      return;
    let i = selectionPos(n);
    i && r.moveTo(i.x, 0, i.z, true);
  });
  return (
    <CameraControls
      ref={e}
      makeDefault
      smoothTime={0.45}
      minDistance={14}
      maxDistance={2300}
      minPolarAngle={0.25}
      maxPolarAngle={1.25}
      mouseButtons={{
        left: CameraControlsImpl.ACTION.TRUCK,
        middle: CameraControlsImpl.ACTION.DOLLY,
        right: CameraControlsImpl.ACTION.ROTATE,
        wheel: CameraControlsImpl.ACTION.DOLLY,
      }}
      touches={{
        one: CameraControlsImpl.ACTION.TOUCH_TRUCK,
        two: CameraControlsImpl.ACTION.TOUCH_DOLLY_ROTATE,
        three: CameraControlsImpl.ACTION.TOUCH_ROTATE,
      }}
      dollyToCursor
    />
  );
}
export function ShadowTuner() {
  let e = useThree((e) => e.controls) as any;
  let t = useThree((e) => e.scene) as any;
  let r = useThree((e) => e.gl) as any;
  let i = useThree((e) => e.camera) as any;
  useFrame(() => {
    if (!e) return;
    let n = e.distance;
    let a = MathUtils.clamp(n * 0.05, 0.5, 90);
    Math.abs(i.near - a) > a * 0.12 &&
      ((i.near = a), (i.far = Math.max(5e3, n * 4)), i.updateProjectionMatrix());
    let o = t.fog;
    o &&
      ((o.near = Math.max(280, n * 1.5) * ENV_LIGHT.fogMul),
      (o.far = Math.max(900, n * 3.2) * (0.4 + 0.6 * ENV_LIGHT.fogMul)));
    let s = n > 520;
    r.shadowMap.autoUpdate = !s;
    s || (r.shadowMap.needsUpdate = true);
  });
  return null;
}
export function GroundPlane() {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -0.01, 0]}
      onClick={(e) => {
        e.delta > 4 || useUi.getState().select(null);
      }}
    >
      <planeGeometry args={[3e3, 3e3]} />
      <meshBasicMaterial visible={false} />
    </mesh>
  );
}
