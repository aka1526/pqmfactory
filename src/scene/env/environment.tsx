import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  BufferAttribute,
  BufferGeometry,
  Color,
  MathUtils,
  Object3D,
  Points,
  PointsMaterial,
  ShaderMaterial,
  Vector3,
} from "three";
import { tr } from "@/lib/i18n";
import { sim } from "@/lib/sim/world";
import { useEnv } from "@/store/env-store";
import { useUi } from "@/store/ui-store";
import { ENV_LIGHT, ENV_UNIFORMS, patchEnvTree } from "@/three/env-shader";
export const SEASON_LABELS = {
  spring: tr("봄", "Spring", "ฤดูใบไม้ผลิ"),
  summer: tr("여름", "Summer", "ฤดูร้อน"),
  autumn: tr("가을", "Autumn", "ฤดูใบไม้ร่วง"),
  winter: tr("겨울", "Winter", "ฤดูหนาว"),
};
export const TIME_LABELS = {
  dawn: tr("새벽", "Dawn", "รุ่งเช้า"),
  day: tr("낮", "Day", "กลางวัน"),
  sunset: tr("석양", "Sunset", "พระอาทิตย์ตก"),
  night: tr("야간", "Night", "กลางคืน"),
};
export function seasonOf(e) {
  let t = e.getMonth() + 1;
  return t >= 3 && t <= 5 ? "spring" : t >= 6 && t <= 8 ? "summer" : t >= 9 && t <= 11 ? "autumn" : "winter";
}
export const DAYLIGHT = {
  spring: [6.2, 19],
  summer: [5.3, 19.8],
  autumn: [6.5, 18.2],
  winter: [7.4, 17.5],
};
export function timeOfDay(e, t) {
  let [n, r]: any = DAYLIGHT[t];
  return e >= n - 0.6 && e < n + 0.7
    ? "dawn"
    : e >= n + 0.7 && e < r - 0.8
      ? "day"
      : e >= r - 0.8 && e < r + 0.6
        ? "sunset"
        : "night";
}
export const HOUR_FOR_TIME = {
  day: () => 13,
  sunset: (e) => DAYLIGHT[e][1] - 0.15,
  night: () => 22.5,
};
export function secondsOfDay(e) {
  return e.getHours() * 3600 + e.getMinutes() * 60 + e.getSeconds();
}
export function resolveEnv(e, t, n) {
  let r = e.season === "auto" ? seasonOf(t) : e.season;
  let i = (((n / 3600) % 24) + 24) % 24;
  let a = e.time === "auto" ? i : HOUR_FOR_TIME[e.time](r);
  let o = e.time === "auto" ? timeOfDay(a, r) : e.time;
  let s = "clear";
  return {
    season: r,
    time: o,
    weather: s,
    hour: a,
  };
}
export function sunPosition(e, t) {
  let [n, r]: any = DAYLIGHT[t];
  let i = (e - n) / (r - n);
  let a = {
    spring: 0.95,
    summer: 1.2,
    autumn: 0.85,
    winter: 0.55,
  }[t];
  return {
    elevation: Math.sin(Math.PI * i) * a - (i < 0 || i > 1 ? 0.3 : 0),
    azimuth: Math.PI * Math.min(1, Math.max(0, i)),
  };
}
export const SKY_COLORS = {
  spring: ["#B9D2F6", "#ECEFF7"],
  summer: ["#9CC4F4", "#E3EDF9"],
  autumn: ["#AECBF2", "#EEEBE6"],
  winter: ["#CBD7EA", "#EEF1F6"],
};
export function envPalette(e) {
  let [t, n]: any = SKY_COLORS[e.season];
  return e.time === "day"
    ? {
        sunColor: e.season === "autumn" ? "#FFF2DE" : e.season === "winter" ? "#F2F5FF" : "#FFFDF6",
        sunIntensity: e.season === "summer" ? 2.35 : e.season === "winter" ? 1.75 : 2.1,
        hemiSky: "#FFFFFF",
        hemiGround: e.season === "autumn" ? "#D2C9C0" : "#C3CCE6",
        hemiIntensity: 1.55,
        ambient: 0.3,
        skyTop: t,
        horizon: n,
        sunGlow: 0.15,
        night: 0,
      }
    : e.time === "sunset"
      ? {
          sunColor: "#FFAE6E",
          sunIntensity: 2,
          hemiSky: "#FFE4CF",
          hemiGround: "#9C9BC0",
          hemiIntensity: 1.25,
          ambient: 0.26,
          skyTop: "#6A78BE",
          horizon: "#FFC08F",
          sunGlow: 1,
          night: 0.3,
        }
      : e.time === "dawn"
        ? {
            sunColor: "#FFC2A4",
            sunIntensity: 1.2,
            hemiSky: "#D8CCEB",
            hemiGround: "#8389AE",
            hemiIntensity: 0.95,
            ambient: 0.2,
            skyTop: "#7484C4",
            horizon: "#F5C6BA",
            sunGlow: 0.8,
            night: 0.45,
          }
        : {
            sunColor: "#A9BEFF",
            sunIntensity: 0.45,
            hemiSky: "#56679C",
            hemiGround: "#1E253D",
            hemiIntensity: 0.78,
            ambient: 0.14,
            skyTop: "#070E26",
            horizon: "#1D2A4E",
            sunGlow: 0,
            night: 1,
          };
}
export function lerpHex(e, t, n) {
  return "#" + new Color(e).lerp(new Color(t), n).getHexString();
}
export const tmpColor2 = new Color();
export function EnvTransition() {
  let e = useRef(envPalette(useEnv.getState().env));
  let i = useRef(null);
  let a = useRef(1);
  useFrame((n, o) => {
    if (((a.current += o), a.current > 0.4)) {
      a.current = 0;
      let n = new Date();
      let o = resolveEnv(useUi.getState().env, n, secondsOfDay(n));
      let s = i.current;
      (!s || s.season !== o.season || s.time !== o.time || s.weather !== o.weather) &&
        useEnv.setState({
          env: o,
        });
      i.current = o;
      sim.cold.ambient =
        {
          spring: 16,
          summer: 30,
          autumn: 14,
          winter: -2,
        }[o.season] +
        (o.time === "night" ? -5 : o.time === "day" ? 3 : 0) +
        1;
      sim.solar.season = o.season;
      sim.solar.weather = "clear";
      sim.solar.envHour = o.hour;
      e.current = envPalette(o);
      ENV_LIGHT.rain = 0;
      ENV_LIGHT.snowfall = 0;
      ENV_LIGHT.petals = +(o.season === "spring" && o.time !== "night");
      ENV_LIGHT.leaves = +(o.season === "autumn" && o.time !== "night");
      ENV_LIGHT.fogMul = 1;
      let { elevation: c, azimuth: l }: any = sunPosition(o.hour, o.season);
      let u = o.time === "night" ? 0.95 : Math.max(0.12, c);
      let d = o.time === "night" ? 2.3 : l;
      ENV_LIGHT.sunDir
        .set(Math.cos(d) * Math.cos(u), Math.sin(u), Math.sin(d) * Math.cos(u) * 0.8 + 0.25)
        .normalize();
    }
    let s = 1 - Math.exp(-o * 1.6);
    let c = e.current;
    ENV_LIGHT.sunColor.lerp(tmpColor2.set(c.sunColor), s);
    ENV_LIGHT.hemiSky.lerp(tmpColor2.set(c.hemiSky), s);
    ENV_LIGHT.hemiGround.lerp(tmpColor2.set(c.hemiGround), s);
    ENV_LIGHT.skyTop.lerp(tmpColor2.set(c.skyTop), s);
    ENV_LIGHT.horizon.lerp(tmpColor2.set(c.horizon), s);
    ENV_LIGHT.sunIntensity += (c.sunIntensity - ENV_LIGHT.sunIntensity) * s;
    ENV_LIGHT.hemiIntensity += (c.hemiIntensity - ENV_LIGHT.hemiIntensity) * s;
    ENV_LIGHT.ambient += (c.ambient - ENV_LIGHT.ambient) * s;
    ENV_LIGHT.sunGlow += (c.sunGlow - ENV_LIGHT.sunGlow) * s;
    ENV_LIGHT.night += (c.night - ENV_LIGHT.night) * s;
    ENV_UNIFORMS.uNight.value = ENV_LIGHT.night;
    ENV_UNIFORMS.uSnow.value *= 1 - s;
    ENV_UNIFORMS.uWet.value *= 1 - s;
  });
  return null;
}
export function FogTuner() {
  let e = useThree((e) => e.scene) as any;
  let t = useRef(10);
  useFrame((n, r) => {
    t.current += r;
    !(t.current < 1.5) && ((t.current = 0), patchEnvTree(e));
  });
  return null;
}
export function Lights() {
  let e = useRef(null);
  let t = useRef(null);
  let r = useRef(null);
  let i = useThree((e) => e.scene) as any;
  let o = useThree((e) => e.controls) as any;
  let s = useMemo(() => new Vector3(), []);
  let c = useMemo(() => ENV_LIGHT.sunDir.clone(), []);
  let l = useMemo(
    () => ({
      right: new Vector3(),
      up: new Vector3(),
      snapped: new Vector3(),
    }),
    [],
  );
  useEffect(() => {
    let t = e.current;
    if (t) {
      i.add(t.target);
      return () => {
        i.remove(t.target);
      };
    }
  }, [i]);
  useFrame(() => {
    let n = e.current;
    if (!n) return;
    o && o.getTarget(s);
    s.y = 0;
    c.angleTo(ENV_LIGHT.sunDir) > 0.009 && c.copy(ENV_LIGHT.sunDir);
    let a = 190 / 4096;
    l.right.crossVectors(Object3D.DEFAULT_UP, c).normalize();
    l.up.crossVectors(c, l.right).normalize();
    let u = s.dot(l.right);
    let d = s.dot(l.up);
    l.snapped
      .copy(s)
      .addScaledVector(l.right, Math.round(u / a) * a - u)
      .addScaledVector(l.up, Math.round(d / a) * a - d);
    n.position.copy(l.snapped).addScaledVector(c, 120);
    n.target.position.copy(l.snapped);
    n.target.updateMatrixWorld();
    n.color.copy(ENV_LIGHT.sunColor);
    n.intensity = ENV_LIGHT.sunIntensity;
    t.current &&
      (t.current.color.copy(ENV_LIGHT.hemiSky),
      t.current.groundColor.copy(ENV_LIGHT.hemiGround),
      (t.current.intensity = ENV_LIGHT.hemiIntensity));
    r.current && (r.current.intensity = ENV_LIGHT.ambient);
    i.background instanceof Color
      ? i.background.copy(ENV_LIGHT.horizon)
      : (i.background = ENV_LIGHT.horizon.clone());
    i.fog && i.fog.color.copy(ENV_LIGHT.horizon);
  });
  return (
    <>
      <hemisphereLight ref={t} args={["#FFFFFF", "#C3CCE6", 1.55]} />
      <ambientLight ref={r} intensity={0.3} />
      <directionalLight
        ref={e}
        castShadow
        intensity={2.1}
        color="#FFFDF8"
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-camera-near={10}
        shadow-camera-far={320}
        shadow-bias={-3e-4}
        shadow-normalBias={0.05}
      />
    </>
  );
}
export function Sky() {
  let e = useThree((e) => e.camera) as any;
  let t = useRef(null);
  let r = useMemo(
    () =>
      new ShaderMaterial({
        side: 1,
        depthWrite: false,
        fog: false,
        toneMapped: true,
        uniforms: {
          uTop: {
            value: new Color(),
          },
          uHorizon: {
            value: new Color(),
          },
          uSun: {
            value: new Vector3(),
          },
          uSunCol: {
            value: new Color(),
          },
          uGlow: {
            value: 0,
          },
        },
        vertexShader:
          "varying vec3 vDir; void main(){ vDir = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader:
          "\n      uniform vec3 uTop; uniform vec3 uHorizon; uniform vec3 uSun; uniform vec3 uSunCol; uniform float uGlow;\n      varying vec3 vDir;\n      void main(){\n        float h = clamp(vDir.y, 0.0, 1.0);\n        vec3 c = mix(uHorizon, uTop, pow(h, 0.5));\n        float d = max(dot(normalize(vDir), normalize(uSun)), 0.0);\n        c += uSunCol * (pow(d, 24.0) * 0.55 + pow(d, 4.0) * 0.18) * uGlow;\n        gl_FragColor = vec4(c, 1.0);\n        #include <tonemapping_fragment>\n        #include <colorspace_fragment>\n      }",
      }),
    [],
  );
  let i = useMemo(() => {
    let e = new Float32Array(2700);
    let t = Math.random;
    for (let n = 0; n < 900; n++) {
      let r = t() * Math.PI * 2;
      let i = 0.08 + t() * 0.92;
      let a = Math.sqrt(1 - i * i);
      e.set([Math.cos(r) * a * 3300, i * 3300, Math.sin(r) * a * 3300], n * 3);
    }
    let n = new BufferGeometry();
    n.setAttribute("position", new BufferAttribute(e, 3));
    let r = new PointsMaterial({
      color: "#FFFFFF",
      size: 2.2,
      sizeAttenuation: false,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      fog: false,
    });
    return new Points(n, r);
  }, []);
  useFrame(() => {
    t.current?.position.copy(e.position);
    r.uniforms.uTop.value.copy(ENV_LIGHT.skyTop);
    r.uniforms.uHorizon.value.copy(ENV_LIGHT.horizon);
    r.uniforms.uSun.value.copy(ENV_LIGHT.sunDir);
    r.uniforms.uSunCol.value.copy(ENV_LIGHT.sunColor);
    r.uniforms.uGlow.value = ENV_LIGHT.sunGlow;
    i.material.opacity = Math.max(0, ENV_LIGHT.night - 0.4) * 1.4;
  });
  return (
    <group ref={t}>
      <mesh material={r} renderOrder={-10} frustumCulled={false}>
        <sphereGeometry args={[3500, 32, 16]} />
      </mesh>
      <primitive object={i} renderOrder={-9} frustumCulled={false} />
    </group>
  );
}
export const SNOW_COUNT = 5e3;
export function useCameraAnchor() {
  let e = useThree((e) => e.controls) as any;
  let t = useMemo(() => new Vector3(), []);
  return () => {
    e && e.getTarget(t);
    let n = e?.distance ?? 150;
    return {
      center: t,
      size: MathUtils.clamp(n * 1.5, 150, 1500),
      height: MathUtils.clamp(n * 0.85, 70, 800),
      d: n,
    };
  };
}
export function Environment() {
  return (
    <>
      <EnvTransition />
      <FogTuner />
      <Lights />
      <Sky />
    </>
  );
}
