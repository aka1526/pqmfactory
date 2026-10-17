import { Color, Vector2, Vector3 } from "three";
export const ENV_UNIFORMS = {
  uSnow: {
    value: 0,
  },
  uWet: {
    value: 0,
  },
  uNight: {
    value: 0,
  },
};
export const CUT_UNIFORMS = {
  DJ: {
    value: 0,
  },
  GJ: {
    value: 0,
  },
  IC: {
    value: 0,
  },
  DJW: {
    value: 0,
  },
};
export function markCut(e, t) {
  e.userData.cut = t;
  e.userData.noSnow = false;
  return e;
}
export const ENV_LIGHT = {
  sunColor: new Color("#FFFDF8"),
  sunIntensity: 2.1,
  hemiSky: new Color("#FFFFFF"),
  hemiGround: new Color("#C3CCE6"),
  hemiIntensity: 1.55,
  ambient: 0.3,
  skyTop: new Color("#BFD3F5"),
  horizon: new Color("#E7EBF6"),
  sunGlow: 0,
  night: 0,
  fogMul: 1,
  sunDir: new Vector3(0.5, 0.7, 0.6).normalize(),
  rain: 0,
  snowfall: 0,
  petals: 0,
  leaves: 0,
};
export const ENV_VARYING = "varying vec3 vEnvW;\n";
export const ENV_VERT =
  "\n  {\n    vec4 ew = vec4(transformed, 1.0);\n    #ifdef USE_INSTANCING\n      ew = instanceMatrix * ew;\n    #endif\n    vEnvW = (modelMatrix * ew).xyz;\n  }\n";
export const ENV_FRAG_HEAD =
  "\nvarying vec3 vEnvW;\nuniform float uSnow;\nuniform float uWet;\nuniform float uNight;\nuniform float uSnowK;\nuniform vec2 uWinGrid;\nfloat envHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }\n#ifdef ENV_CUT\nuniform float uCut;\nfloat envNoise(vec2 p) {\n  vec2 i = floor(p);\n  vec2 f = fract(p);\n  vec2 u = f * f * (3.0 - 2.0 * f);\n  return mix(mix(envHash(i), envHash(i + vec2(1.0, 0.0)), u.x), mix(envHash(i + vec2(0.0, 1.0)), envHash(i + vec2(1.0, 1.0)), u.x), u.y);\n}\n#endif\n";
export const ENV_FRAG_BODY =
  "\n  #ifdef ENV_CUT\n  {\n    // 지붕 컷어웨이: 노이즈 무늬를 따라 녹아 사라지고, 녹는 가장자리는 파랗게 빛난다\n    float n = envNoise(vEnvW.xz * 0.09) * 0.7 + envNoise(vEnvW.xz * 0.37) * 0.3;\n    float edge = n - uCut * 1.08 + 0.04;\n    if (edge < 0.0) discard;\n    totalEmissiveRadiance += vec3(0.25, 0.5, 1.0) * (1.0 - smoothstep(0.0, 0.05, edge)) * step(0.001, uCut) * 1.6;\n  }\n  #endif\n  {\n    vec3 wN = normalize((vec4(normal, 0.0) * viewMatrix).xyz);\n    float up = smoothstep(0.45, 0.85, wN.y);\n    float s = clamp(uSnow * uSnowK * up, 0.0, 1.0);\n    // 눈은 얼룩지게 쌓인다\n    s *= 0.75 + 0.25 * envHash(floor(vEnvW.xz * 1.7));\n    float w = uWet * up * (1.0 - s) * step(0.001, uSnowK);\n    diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.32 * w), vec3(0.94, 0.96, 0.99), s);\n    roughnessFactor = mix(mix(roughnessFactor, 0.16, w), 0.92, s);\n    #ifdef ENV_WINDOW\n      float glass = smoothstep(0.06, 0.16, diffuseColor.b - diffuseColor.r);\n      #ifdef USE_MAP\n        vec2 cell = floor(vMapUv * uWinGrid) + floor(vEnvW.xz * 0.05);\n      #else\n        vec2 cell = floor(vEnvW.xz * 0.4 + vEnvW.y * 0.3);\n      #endif\n      float lit = step(0.38, envHash(cell));\n      // 해가 지면 조금씩, 밤이 깊으면 많이 켜진다\n      totalEmissiveRadiance += vec3(1.0, 0.78, 0.48) * glass * lit * uNight * uNight * 1.2;\n    #endif\n    #ifdef ENV_LAMP\n      totalEmissiveRadiance *= mix(0.35, 3.2, uNight);\n    #endif\n  }\n";
export function envFlags(e) {
  let t = e;
  return {
    kind: e.userData.night,
    snowK: t.transparent || e.userData.noSnow ? 0 : typeof e.userData.snow == "number" ? e.userData.snow : 1,
    cut: e.userData.cut,
  };
}
export function envOnBeforeCompile(e) {
  let { kind: t, snowK: n, cut: r }: any = envFlags(this);
  if ((!n && !t && !r) || e.vertexShader.includes("vEnvW")) return;
  r &&
    CUT_UNIFORMS[r] &&
    ((e.uniforms.uCut = CUT_UNIFORMS[r]),
    (e.defines = {
      ...e.defines,
      ENV_CUT: "",
    }));
  e.uniforms.uSnow = ENV_UNIFORMS.uSnow;
  e.uniforms.uWet = ENV_UNIFORMS.uWet;
  e.uniforms.uNight = ENV_UNIFORMS.uNight;
  e.uniforms.uSnowK = {
    value: n,
  };
  let i = this.userData.winGrid ?? [12.8, 19.7];
  e.uniforms.uWinGrid = {
    value: new Vector2(i[0], i[1]),
  };
  t === "window" &&
    (e.defines = {
      ...e.defines,
      ENV_WINDOW: "",
    });
  t === "lamp" &&
    (e.defines = {
      ...e.defines,
      ENV_LAMP: "",
    });
  e.vertexShader =
    ENV_VARYING +
    e.vertexShader.replace("#include <project_vertex>", `#include <project_vertex>\n${ENV_VERT}`);
  e.fragmentShader =
    ENV_FRAG_HEAD +
    e.fragmentShader.replace(
      "#include <emissivemap_fragment>",
      `#include <emissivemap_fragment>\n${ENV_FRAG_BODY}`,
    );
}
export function envCacheKey() {
  let { kind: e, snowK: t, cut: n }: any = envFlags(this);
  return `env2-${t ? "s" : ""}${e ?? ""}${n ? `-cut-${n}` : ""}`;
}
export function patchEnvMaterial(e) {
  e.isMeshStandardMaterial &&
    e.onBeforeCompile !== envOnBeforeCompile &&
    !e.userData.customShader &&
    ((e.onBeforeCompile = envOnBeforeCompile),
    (e.customProgramCacheKey = envCacheKey),
    (e.needsUpdate = true));
}
export function patchEnvTree(e) {
  e.traverse((e) => {
    let t = e;
    if (!t.isMesh) return;
    let n = Array.isArray(t.material) ? t.material : [t.material];
    for (let e of n) e && patchEnvMaterial(e);
  });
}
export function markWindows(e, t = "apt") {
  e.userData.night = "window";
  e.userData.winGrid = t === "office" ? [8, 3] : [12.8, 19.7];
  return e;
}
export function markLamp(e) {
  e.userData.night = "lamp";
  e.userData.noSnow = true;
  return e;
}
