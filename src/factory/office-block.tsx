import { useEffect, useMemo, useState } from "react";
import { BoxGeometry, CanvasTexture, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from "three";

/** Storey height in metres; total building height is floors x FLOOR_H. */
export const FLOOR_H = 3.6;
const BAND_H = 0.55;
const SIGN_FONT = '"Pretendard Variable", Pretendard, "Noto Sans Thai Variable", system-ui, sans-serif';
const UNIT_BOX = new BoxGeometry(1, 1, 1);

let glassBase: CanvasTexture | null = null;
/** One curtain-wall panel: pale blue glass with a light mullion on each side. */
function glassTexture() {
  if (glassBase) return glassBase;
  const c = document.createElement("canvas");
  c.width = 64;
  c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createLinearGradient(0, 0, 0, 128);
  grad.addColorStop(0, "#C9D6F8");
  grad.addColorStop(1, "#9FB4EE");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 128);
  g.fillStyle = "rgba(255,255,255,0.75)";
  g.fillRect(0, 0, 3, 128);
  g.fillRect(61, 0, 3, 128);
  g.fillStyle = "rgba(255,255,255,0.18)";
  g.fillRect(14, 0, 10, 128);
  glassBase = new CanvasTexture(c);
  glassBase.colorSpace = SRGBColorSpace;
  return glassBase;
}

function glassMaterial(panels: number) {
  const tex = glassTexture().clone();
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.repeat.set(Math.max(1, panels), 1);
  tex.needsUpdate = true;
  return new MeshStandardMaterial({ map: tex, roughness: 0.25, metalness: 0.15 });
}

const plain = new Map<string, MeshStandardMaterial>();
const flat = (color: string) => {
  let m = plain.get(color);
  if (!m) {
    m = new MeshStandardMaterial({ color, roughness: 0.8 });
    plain.set(color, m);
  }
  return m;
};

/** White sign board with the building name, redrawn once the web fonts are ready. */
function signTexture(text: string, accent: string) {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#FFFFFF";
  g.fillRect(0, 0, 1024, 256);
  g.fillStyle = accent;
  g.fillRect(0, 232, 1024, 24);
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 120;
  do {
    g.font = `800 ${size}px ${SIGN_FONT}`;
    size -= 6;
  } while (g.measureText(text).width > 940 && size > 30);
  g.fillText(text, 512, 118);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Glass-fronted block with a white band per storey, a coloured flat roof and a rooftop name sign.
 * Local origin: centre of the footprint, on the ground.
 */
export function OfficeBlock({
  w,
  d,
  floors,
  roof,
  name,
}: {
  w: number;
  d: number;
  floors: number;
  roof: string;
  name: string;
}) {
  const h = floors * FLOOR_H;
  // Box face order: +x, -x, +y, -y, +z, -z. Side faces tile along the depth, front/back along the width.
  const glass = useMemo(() => {
    const side = glassMaterial(Math.round(d / 1.3));
    const front = glassMaterial(Math.round(w / 1.3));
    const cap = flat("#DCE3F2");
    return { list: [side, side, cap, cap, front, front], side, front };
  }, [w, d]);
  useEffect(
    () => () => {
      for (const m of [glass.side, glass.front]) {
        m.map?.dispose();
        m.dispose();
      }
    },
    [glass],
  );

  // Fonts load after first paint; bump this to redraw the sign with the right typeface.
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => {
    let alive = true;
    const bump = () => alive && setFontTick((t) => t + 1);
    Promise.all([
      document.fonts.load('800 48px "Pretendard Variable"', name),
      document.fonts.load('800 48px "Noto Sans Thai Variable"', name),
    ])
      .then(bump)
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [name]);

  const sign = useMemo(() => {
    const tex = signTexture(name, roof);
    const face = new MeshStandardMaterial({ map: tex, roughness: 0.6 });
    const edge = flat("#E9EDF5");
    return { list: [edge, edge, edge, edge, face, face], face, tex };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, roof, fontTick]);
  useEffect(
    () => () => {
      sign.tex.dispose();
      sign.face.dispose();
    },
    [sign],
  );

  const signW = Math.min(Math.max(4, w * 0.55), 14);
  const signH = signW / 4;
  const levels = Array.from({ length: floors }, (_, i) => i);
  return (
    <group>
      {levels.map((f) => (
        <group key={f} position-y={f * FLOOR_H}>
          {/* storey band, then the glazed part of the storey */}
          <mesh
            geometry={UNIT_BOX}
            material={flat("#F4F6FB")}
            scale={[w + 0.25, BAND_H, d + 0.25]}
            position-y={BAND_H / 2}
          />
          <mesh
            geometry={UNIT_BOX}
            material={glass.list}
            scale={[w, FLOOR_H - BAND_H, d]}
            position-y={BAND_H + (FLOOR_H - BAND_H) / 2}
          />
        </group>
      ))}
      <mesh
        geometry={UNIT_BOX}
        material={flat("#F4F6FB")}
        scale={[w + 0.25, 0.3, d + 0.25]}
        position-y={h + 0.15}
      />
      <mesh
        geometry={UNIT_BOX}
        material={flat(roof)}
        scale={[w + 0.7, 0.45, d + 0.7]}
        position-y={h + 0.52}
      />
      {/* rooftop sign near the front edge, readable from both sides */}
      <mesh
        geometry={UNIT_BOX}
        material={sign.list}
        scale={[signW, signH, 0.25]}
        position={[0, h + 0.75 + signH / 2 + 0.35, d / 2 - Math.min(1.2, d * 0.2)]}
      />
      {[-1, 1].map((sx) => (
        <mesh
          key={sx}
          geometry={UNIT_BOX}
          material={flat("#9AA4B8")}
          scale={[0.14, 0.4, 0.14]}
          position={[sx * signW * 0.35, h + 0.95, d / 2 - Math.min(1.2, d * 0.2)]}
        />
      ))}
    </group>
  );
}
