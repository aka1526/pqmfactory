import { useFrame, useThree } from "@react-three/fiber";
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { createRoot, type Root } from "react-dom/client";
import { Vector3, type Camera, type Group, type Object3D } from "three";

/**
 * DOM label anchored to a point in the 3D scene.
 *
 * A small replacement for drei's <Html> covering only what this app uses (screen-space labels with
 * `center`, `zIndexRange` and `style`). drei's version unmounts its React root synchronously inside
 * an effect cleanup, which React 19 reports as "Attempted to synchronously unmount a root while React
 * was already rendering" whenever a label disappears. Here the unmount is deferred to a macrotask.
 */
type HtmlProps = {
  children?: ReactNode;
  /** Centre the content on the anchor point instead of hanging it from its top-left corner. */
  center?: boolean;
  /** [near, far] z-index range; closer labels get the higher value. */
  zIndexRange?: [number, number] | number[];
  style?: CSSProperties;
  className?: string;
};

const objectPos = new Vector3();
const cameraPos = new Vector3();
const cameraDir = new Vector3();

function screenPosition(obj: Object3D, camera: Camera, width: number, height: number): [number, number] {
  objectPos.setFromMatrixPosition(obj.matrixWorld).project(camera);
  return [objectPos.x * (width / 2) + width / 2, -(objectPos.y * (height / 2)) + height / 2];
}

function isBehindCamera(obj: Object3D, camera: Camera) {
  objectPos.setFromMatrixPosition(obj.matrixWorld);
  cameraPos.setFromMatrixPosition(camera.matrixWorld);
  camera.getWorldDirection(cameraDir);
  return objectPos.sub(cameraPos).angleTo(cameraDir) > Math.PI / 2;
}

function zIndexFor(obj: Object3D, camera: any, range: number[]) {
  if (!camera.isPerspectiveCamera && !camera.isOrthographicCamera) return undefined;
  objectPos.setFromMatrixPosition(obj.matrixWorld);
  cameraPos.setFromMatrixPosition(camera.matrixWorld);
  const dist = objectPos.distanceTo(cameraPos);
  const a = (range[1] - range[0]) / (camera.far - camera.near);
  const b = range[1] - a * camera.far;
  return Math.round(a * dist + b);
}

export function Html({ children, center = false, zIndexRange = [16777271, 0], style, className }: HtmlProps) {
  const group = useRef<Group>(null);
  const host = useRef<HTMLDivElement | null>(null);
  const root = useRef<Root | null>(null);
  const last = useRef<[number, number, number | undefined, boolean]>([NaN, NaN, undefined, true]);
  const gl = useThree((s) => s.gl);
  const camera = useThree((s) => s.camera);
  const scene = useThree((s) => s.scene);
  const size = useThree((s) => s.size);

  // Create the host element and its React root; tear both down when the label goes away.
  useLayoutEffect(() => {
    const parent = gl.domElement.parentNode as HTMLElement | null;
    if (!parent || !group.current) return;
    const el = document.createElement("div");
    scene.updateMatrixWorld();
    const [x, y] = screenPosition(group.current, camera, size.width, size.height);
    el.style.cssText = `position:absolute;top:0;left:0;transform:translate3d(${x}px,${y}px,0);transform-origin:0 0;`;
    parent.appendChild(el);
    const r = createRoot(el);
    host.current = el;
    root.current = r;
    last.current = [NaN, NaN, undefined, true];
    return () => {
      host.current = null;
      root.current = null;
      el.remove();
      // Never unmount synchronously: React may still be rendering the tree that removed this label.
      setTimeout(() => r.unmount(), 0);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene]);

  // Push the latest children into the label's own root after every render.
  useLayoutEffect(() => {
    root.current?.render(
      <div
        className={className}
        style={{ position: "absolute", transform: center ? "translate3d(-50%,-50%,0)" : "none", ...style }}
      >
        {children}
      </div>,
    );
  });

  useFrame(() => {
    const el = host.current;
    const obj = group.current;
    if (!el || !obj) return;
    camera.updateMatrixWorld();
    obj.updateWorldMatrix(true, false);
    const [x, y] = screenPosition(obj, camera, size.width, size.height);
    const visible = !isBehindCamera(obj, camera);
    const z = zIndexFor(obj, camera, zIndexRange);
    const prev = last.current;
    if (
      Math.abs(prev[0] - x) < 0.001 &&
      Math.abs(prev[1] - y) < 0.001 &&
      prev[2] === z &&
      prev[3] === visible
    )
      return;
    if (prev[3] !== visible) el.style.display = visible ? "block" : "none";
    if (z !== undefined) el.style.zIndex = `${z}`;
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    last.current = [x, y, z, visible];
  });

  return <group ref={group} />;
}
