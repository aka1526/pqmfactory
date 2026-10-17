import { useEffect, useMemo, useState } from "react";
import { BoxGeometry, CanvasTexture, MeshStandardMaterial, SRGBColorSpace } from "three";
import { propParts } from "@/factory/parts";
import { Parts } from "@/factory/props";

const UNIT_BOX = new BoxGeometry(1, 1, 1);
const WALL = "#8E2F23";
const GOLD = "#E8C766";
const FONT = '"Pretendard Variable", Pretendard, "Noto Sans Thai Variable", system-ui, sans-serif';

/** Company lettering in gold on the red-brown wall: crowned "P" emblem, Thai name, English name. */
function signTexture() {
  const c = document.createElement("canvas");
  c.width = 2048;
  c.height = 512;
  const g = c.getContext("2d")!;
  g.fillStyle = WALL;
  g.fillRect(0, 0, c.width, c.height);
  // faint panel joints, as on the real wall
  g.strokeStyle = "rgba(0,0,0,0.16)";
  g.lineWidth = 4;
  for (const x of [680, 1360]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, c.height);
    g.stroke();
  }
  g.fillStyle = GOLD;
  g.strokeStyle = GOLD;
  // emblem: a ring with a crowned P
  const ex = 250;
  const ey = 250;
  g.lineWidth = 9;
  g.beginPath();
  g.ellipse(ex, ey, 150, 120, 0, 0, Math.PI * 2);
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `900 170px ${FONT}`;
  g.fillText("P.", ex + 6, ey + 22);
  g.beginPath(); // small crown
  g.moveTo(ex - 52, ey - 70);
  g.lineTo(ex - 60, ey - 112);
  g.lineTo(ex - 28, ey - 90);
  g.lineTo(ex, ey - 122);
  g.lineTo(ex + 28, ey - 90);
  g.lineTo(ex + 60, ey - 112);
  g.lineTo(ex + 52, ey - 70);
  g.closePath();
  g.fill();
  // names
  g.textAlign = "left";
  g.font = `800 104px ${FONT}`;
  g.fillText("บริษัท พี ควอลิตี้ แมชชีน พาร์ท จำกัด", 460, 180);
  g.font = `800 82px ${FONT}`;
  g.fillText("P QUALITY MACHINE PARTS CO.,LTD", 460, 318);
  g.font = `600 44px ${FONT}`;
  g.globalAlpha = 0.9;
  g.fillText("CNC PRECISION MACHINING", 464, 412);
  g.globalAlpha = 1;
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Company sign wall at the entrance: P QUALITY MACHINE PARTS CO.,LTD, with planting in front.
 * The wall runs along x and is read from the +z side. Its length follows the item's width.
 */
export function CompanySign({ w, d }: { w: number; d: number }) {
  // redraw once the web fonts are in, so the Thai name uses the right typeface
  const [fontTick, setFontTick] = useState(0);
  useEffect(() => {
    let alive = true;
    Promise.all([
      document.fonts.load('800 48px "Noto Sans Thai Variable"', "บริษัท"),
      document.fonts.load('800 48px "Pretendard Variable"', "P QUALITY"),
    ])
      .then(() => alive && setFontTick((t) => t + 1))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  const mats = useMemo(() => {
    const tex = signTexture();
    const face = new MeshStandardMaterial({ map: tex, roughness: 0.75 });
    const side = new MeshStandardMaterial({ color: WALL, roughness: 0.8 });
    // box faces: +x, -x, +y, -y, +z (front, lettered), -z
    return { list: [side, side, side, side, face, side], face, tex, side };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [fontTick]);
  useEffect(
    () => () => {
      mats.tex.dispose();
      mats.face.dispose();
      mats.side.dispose();
    },
    [mats],
  );
  const base = useMemo(() => propParts("companysign", w, d), [w, d]);
  const h = Math.min(4, Math.max(2.4, w / 4));
  return (
    <group>
      <mesh
        geometry={UNIT_BOX}
        material={mats.list}
        scale={[w, h, 0.45]}
        position={[0, h / 2 + 0.25, -d / 2 + 0.3]}
      />
      <Parts parts={base} />
    </group>
  );
}
