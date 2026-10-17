import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import { MeshStandardMaterial } from "three";
import { tr } from "@/lib/i18n";
import { canvasTex, labelTex } from "@/three/canvas-textures";
import { Box, Cyl, RBox, UNIT_PLANE, cylGeo, getMat, sphereGeo } from "@/three/materials";
import { PAL } from "@/three/palette";
import { DecalPlane } from "@/three/town-atlas";
export const SEA_UNIFORMS = {
  uSeaT: {
    value: 0,
  },
};
export function Sea({ x0: e, x1: t, z0: r, z1: i }: any) {
  let a = useMemo(() => {
    let n = canvasTex(
      "sea",
      256,
      256,
      (e, t, n) => {
        e.fillStyle = "#9DB8EE";
        e.fillRect(0, 0, t, n);
        e.strokeStyle = "rgba(255,255,255,0.13)";
        e.lineWidth = 4;
        for (let r = 8; r < n; r += 22) {
          e.beginPath();
          for (let n = 0; n <= t; n += 8) e.lineTo(n, r + Math.sin((n + r) * 0.08) * 3);
          e.stroke();
        }
      },
      {
        repeat: [(t - e) / 40, (i - r) / 40],
      },
    );
    let a = new MeshStandardMaterial({
      map: n,
      roughness: 0.5,
      metalness: 0,
    });
    a.userData.noSnow = true;
    a.userData.customShader = true;
    a.onBeforeCompile = (e) => {
      e.uniforms.uSeaT = SEA_UNIFORMS.uSeaT;
      e.vertexShader = e.vertexShader
        .replace("#include <common>", "#include <common>\nvarying vec3 vSeaW;")
        .replace(
          "#include <worldpos_vertex>",
          "#include <worldpos_vertex>\nvSeaW = (modelMatrix * vec4(transformed, 1.0)).xyz;",
        );
      e.fragmentShader = e.fragmentShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying vec3 vSeaW;\nuniform float uSeaT;\nfloat seaHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }\nfloat seaNoise(vec2 p) {\n  vec2 i = floor(p); vec2 f = fract(p); f = f * f * (3.0 - 2.0 * f);\n  return mix(mix(seaHash(i), seaHash(i + vec2(1.0, 0.0)), f.x), mix(seaHash(i + vec2(0.0, 1.0)), seaHash(i + vec2(1.0, 1.0)), f.x), f.y);\n}",
        )
        .replace(
          "#include <map_fragment>",
          "#include <map_fragment>\n{\n  vec2 q = vSeaW.xz * 0.11 + vec2(uSeaT * 0.05, uSeaT * 0.02);\n  float n = seaNoise(q) * 0.65 + seaNoise(q * 2.7 - vec2(uSeaT * 0.08, 0.0)) * 0.35;\n  float foam = smoothstep(0.74, 0.8, n);\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.97, 0.98, 1.0), foam * 0.75);\n}",
        );
    };
    a.customProgramCacheKey = () => "sea-foam";
    return a;
  }, [e, t, r, i]);
  useFrame((e, t) => {
    SEA_UNIFORMS.uSeaT.value += t;
  });
  return (
    <mesh
      geometry={UNIT_PLANE}
      scale={[t - e, 1, i - r]}
      position={[(e + t) / 2, 0.05, (r + i) / 2]}
      material={a}
      receiveShadow
      userData={{
        noMerge: true,
      }}
    />
  );
}
export function AgvCarrier({ children: e }: any) {
  return (
    <group>
      <RBox s={[2.9, 0.75, 13]} rad={0.15} p={[0, 0.62, 0]} c="#F3B414" />
      <Box s={[2.95, 0.12, 13.05]} p={[0, 1.02, 0]} c="#3A4152" />
      {[6.45, -6.45].map((e) => (
        <Box
          s={[2.6, 0.32, 0.12]}
          p={[0, 0.62, e]}
          m={getMat("#5B7CFF", {
            emissive: "#3E63FF",
            emissiveIntensity: 1.1,
          })}
          cast={false}
          key={e}
        />
      ))}
      {[4.8, 1.6, -1.6, -4.8].flatMap((e) =>
        [1.35, -1.35].map((t) => (
          <mesh
            geometry={cylGeo(0.36, 0.36, 0.32, 14)}
            rotation={[0, 0, Math.PI / 2]}
            position={[t, 0.36, e]}
            material={getMat(PAL.tire)}
            castShadow
            key={`${t}${e}`}
          />
        )),
      )}
      <Box s={[0.5, 0.18, 0.18]} p={[0, 1.05, 6.6]} c="#16203A" cast={false} />
      <group position={[0, 1.08, 0]}>{e}</group>
    </group>
  );
}
export function ArmgCrane({ trolleyRef: e, spreaderRef: t, cableRef: n, boxRef: r }: any) {
  let i = "#E9EDF4";
  return (
    <group>
      {[-6, 6].flatMap((e) =>
        [-9, 9].map((t) => <Box s={[0.9, 20, 0.9]} p={[t, 10, e]} c={i} key={`${t}${e}`} />),
      )}
      {[-6, 6].map((e) => (
        <Box s={[19.2, 1.2, 1.1]} p={[0, 20, e]} c={PAL.brand} key={e} />
      ))}
      {[-9, 9].map((e) => (
        <Box s={[1.1, 1, 13]} p={[e, 19.8, 0]} c={i} key={e} />
      ))}
      {[-9, 9].map((e) => (
        <Box s={[1.4, 0.8, 14]} p={[e, 0.4, 0]} c="#3A4152" key={`b${e}`} />
      ))}
      <Box s={[2.6, 2.2, 3]} p={[-7.6, 21.6, 4]} c={i} />
      <group
        ref={e}
        position={[0, 20.9, 0]}
        userData={{
          dynamic: true,
        }}
      >
        <Box s={[3, 0.9, 13]} c="#3A4152" />
        <group
          ref={n}
          userData={{
            dynamic: true,
          }}
        >
          {[-0.9, 0.9].map((e) => (
            <Box s={[0.06, 1, 0.06]} p={[e, -0.5, 0]} c="#2E3442" cast={false} key={e} />
          ))}
        </group>
        <group
          ref={t}
          position={[0, -10, 0]}
          userData={{
            dynamic: true,
          }}
        >
          <Box s={[2.6, 0.35, 12.4]} c="#F2B92B" />
          <group
            ref={r}
            position={[0, -1.5, 0]}
            userData={{
              noMerge: true,
            }}
          />
        </group>
      </group>
    </group>
  );
}
export function TerminalTractor({ color: e = "#C44A4A" }: any) {
  return (
    <group>
      <RBox s={[4.6, 2.2, 13]} rad={0.6} p={[0, 0.4, 0]} c={e} />
      <Box s={[4.7, 0.5, 13.1]} p={[0, 1.3, 0]} c="#2E3442" />
      <Box s={[3.2, 2.6, 4.2]} p={[0, 2.9, 1.2]} c="#F4F6FB" />
      <Box s={[3.22, 0.8, 4.22]} p={[0, 3.4, 1.2]} c={PAL.glass} cast={false} />
      <Cyl rt={0.35} h={2.4} p={[0, 4.6, -0.6]} c="#2E3442" />
      <Box s={[4.8, 0.6, 0.6]} p={[0, 1.3, 6.6]} c="#2E3442" />
    </group>
  );
}
export function XrayScanner({ beamRef: e }: any) {
  return (
    <group>
      {[-4.2, 4.2].map((e) => (
        <Box s={[3.4, 7, 1.4]} p={[0, 3.5, e]} c="#F4F6FB" key={e} />
      ))}
      <Box s={[3.6, 1.6, 10]} p={[0, 7.6, 0]} c="#F4F6FB" />
      <Box s={[3.65, 0.4, 10.05]} p={[0, 6.9, 0]} c="#E2463C" />
      <DecalPlane
        tex={labelTex(
          tr("세관 X-ray 검색기", "Customs X-ray Scanner", "เครื่องเอกซเรย์ศุลกากร"),
          "#E2463C",
          "#FFFFFF",
          480,
          96,
        )}
        w={4.6}
        h={0.92}
        p={[1.82, 7.7, 0]}
        r={[0, Math.PI / 2, 0]}
      />
      <group
        ref={e}
        userData={{
          noMerge: true,
        }}
        visible={false}
      >
        <mesh position={[0, 3.6, 0]}>
          <boxGeometry args={[0.15, 6.6, 7.6]} />
          <meshBasicMaterial color="#FF5A4E" transparent opacity={0.45} toneMapped={false} />
        </mesh>
      </group>
      <Box s={[2.2, 2.6, 2.6]} p={[0, 1.3, 7.6]} c="#E9EDF4" />
    </group>
  );
}
export function PortGate({ width: e = 14 }: any) {
  return (
    <group>
      {[-e / 2, e / 2].map((e) => (
        <Box s={[0.5, 6.4, 0.5]} p={[e, 3.2, 0]} c="#9AA4B8" key={e} />
      ))}
      <Box s={[e + 0.6, 0.7, 0.8]} p={[0, 6.4, 0]} c={PAL.brand} />
      {[-4.5, -1.5, 1.5, 4.5].map((e) => (
        <group position={[e, 5.8, 0.5]} key={e}>
          <Box s={[0.4, 0.3, 0.6]} c="#2E3442" />
          <mesh
            userData={{
              noMerge: true,
            }}
            position={[0, -0.05, 0.31]}
            geometry={sphereGeo(0.08, 8, 6)}
            material={getMat("#35D07F", {
              emissive: "#35D07F",
              emissiveIntensity: 1,
            })}
          />
        </group>
      ))}
      <DecalPlane
        tex={labelTex(
          tr("자동 게이트 · OCR", "Auto Gate · OCR", "ประตูอัตโนมัติ · OCR"),
          "#1E3BB3",
          "#FFFFFF",
          480,
          96,
        )}
        w={4.2}
        h={0.84}
        p={[0, 6.4, 0.42]}
      />
    </group>
  );
}
export function QuayWall({ length: e = 130 }: any) {
  return (
    <group>
      {Array.from(
        {
          length: Math.floor(e / 13) + 1,
        },
        (t, n) => -e / 2 + n * 13,
      ).map((e) => (
        <group position={[0, 0, e]} key={e}>
          <Box s={[0.3, 9, 0.3]} p={[0, 4.5, 0]} c="#9AA4B8" />
          <Box s={[1.4, 0.2, 0.4]} p={[0, 9, 0]} c="#9AA4B8" />
          {[2.2, 4.8, 7.4].map((e) => (
            <mesh
              userData={{
                noMerge: true,
              }}
              position={[0.2, e, 0]}
              geometry={sphereGeo(0.09, 8, 6)}
              material={getMat("#35D07F", {
                emissive: "#35D07F",
                emissiveIntensity: 1.1,
              })}
              key={e}
            />
          ))}
        </group>
      ))}
      <Box s={[0.2, 0.2, e]} p={[0.1, 8.6, 0]} c="#3A4152" cast={false} />
    </group>
  );
}
export function ControlTower() {
  return (
    <group>
      <Box s={[7, 22, 7]} p={[0, 11, 0]} c="#EEF1F6" />
      <Box s={[10, 4.2, 10]} p={[0, 24, 0]} c={PAL.glass} />
      <Box s={[10.6, 0.6, 10.6]} p={[0, 26.4, 0]} c={PAL.brand} />
      <Box s={[10.6, 0.5, 10.6]} p={[0, 21.7, 0]} c="#F4F6FB" />
      <Cyl rt={0.12} h={5} p={[2, 29, 2]} c="#9AA4B8" />
      <DecalPlane
        tex={labelTex(
          tr("BS-04 관제탑", "BS-04 Control Tower", "BS-04 หอควบคุม"),
          "#FFFFFF",
          "#1E3BB3",
          360,
          96,
        )}
        w={4.4}
        h={1.17}
        p={[0, 18, 3.52]}
      />
    </group>
  );
}
