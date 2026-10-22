import { useEffect, useMemo, useState } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

/** Matches the LINE n signs in scene.tsx: board 2.6 m tall on an 8 m pole, white lettering. */
const POLE_H = 8;

function faceTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 512;
  c.height = 192;
  const g = c.getContext("2d")!;
  g.clearRect(0, 0, c.width, c.height);
  const label = text.trim() || "AREA";
  g.fillStyle = "#FFFFFF";
  g.textAlign = "center";
  g.textBaseline = "middle";
  let size = 108;
  const font = (s: number) => `700 ${s}px Arial, "Noto Sans Thai Variable", Helvetica, sans-serif`;
  g.font = font(size);
  while (g.measureText(label).width > c.width - 32 && size > 28) {
    size -= 8;
    g.font = font(size);
  }
  g.fillText(label, c.width / 2, c.height / 2 + 4);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Area sign in the style of the production-line signs: a slim pole rises from a blue floor ring
 * up to a blue board carrying the area name in white. The name follows the item's editable name.
 */
export function AreaSign({ w, name }: { w: number; name?: string }) {
  // redraw once the Thai web font is in, so Thai area names use the right typeface
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => {
    let alive = true;
    document.fonts.load('700 48px "Noto Sans Thai Variable"', "พื้นที่")
      .then(() => alive && setFontTick((t) => t + 1))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const tex = useMemo(() => faceTexture(name ?? ""), [fontTick, name]);
  useEffect(
    () => () => {
      tex.dispose();
    },
    [tex],
  );
  return (
    <group>
      <mesh position-y={POLE_H / 2}>
        <cylinderGeometry args={[0.09, 0.09, POLE_H, 8]} />
        <meshStandardMaterial color="#8A94A8" roughness={0.7} />
      </mesh>
      {/* floor marker showing where the area is; not clickable so drags reach the pick box */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.09} raycast={() => null}>
        <ringGeometry args={[1.5, 2, 40]} />
        <meshBasicMaterial color="#2F55E6" transparent opacity={0.5} depthWrite={false} />
      </mesh>
      {/* the board itself, with the name painted onto it so the text turns with the sign */}
      <group position-y={POLE_H + 1.3}>
        <mesh>
          <boxGeometry args={[w, 2.6, 0.3]} />
          <meshStandardMaterial color="#2F55E6" roughness={0.55} />
        </mesh>
        <mesh position-z={0.16} raycast={() => null}>
          <planeGeometry args={[Math.max(2, w - 0.4), 2.3]} />
          <meshBasicMaterial map={tex} transparent toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}
