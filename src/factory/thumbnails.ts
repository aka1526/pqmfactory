import {
  Box3,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshStandardMaterial,
  OrthographicCamera,
  Scene,
  Sphere,
  Vector3,
  WebGLRenderer,
  type Object3D,
} from "three";
import {
  isMachineKind,
  MACHINE_KINDS,
  STRUCTURE_KINDS,
  STRUCTURES,
  type ItemKind,
  type StructureKind,
} from "@/factory/catalog";
import { machineGeometry } from "@/factory/machine-geometry";
import { buildGroup, previewParts, propParts } from "@/factory/parts";

const SIZE = 144; // rendered at 2x the 72 px shown, so it stays sharp on dense screens
let cache: Record<string, string> | null = null;

function modelFor(kind: ItemKind): Object3D {
  if (isMachineKind(kind))
    return new Mesh(
      machineGeometry(kind),
      new MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.15 }),
    );
  const spec = STRUCTURES[kind as StructureKind];
  if (kind === "companysign") return buildGroup(previewParts(kind as StructureKind));
  if (spec.group === "site") {
    // long items are shortened so the thumbnail shows their detail rather than a thin strip
    const w =
      kind === "road" ? 14 : kind === "fence" ? 7.5 : kind === "shelf" ? 4 : kind === "shelfMulti" ? 5 : kind === "workpieceShelf" ? 4 : kind === "walkway" ? 6 : spec.w;
    return buildGroup(propParts(kind as StructureKind, w, spec.d));
  }
  return buildGroup(previewParts(kind as StructureKind));
}

/**
 * Small preview image for every catalog item, rendered once from the real 3D models with a
 * throw-away offscreen WebGL context. Returns data URLs keyed by item kind.
 */
export function catalogThumbnails(): Record<string, string> {
  if (cache) return cache;
  const out: Record<string, string> = {};
  let renderer: WebGLRenderer | null = null;
  try {
    renderer = new WebGLRenderer({ alpha: true, antialias: true, preserveDrawingBuffer: true });
    renderer.setSize(SIZE, SIZE, false);
    renderer.setClearColor(0x000000, 0);
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0.1, 1000);
    const dir = new Vector3(1, 0.85, 1).normalize();
    const box = new Box3();
    const sphere = new Sphere();
    for (const kind of [...STRUCTURE_KINDS, ...MACHINE_KINDS] as ItemKind[]) {
      const scene = new Scene();
      scene.add(new HemisphereLight("#FFFFFF", "#C3CCE6", 1.6));
      const sun = new DirectionalLight("#FFFDF8", 1.7);
      sun.position.set(4, 8, 6);
      scene.add(sun);
      const model = modelFor(kind);
      scene.add(model);
      box.setFromObject(model).getBoundingSphere(sphere);
      const r = sphere.radius * 1.02;
      camera.left = camera.bottom = -r;
      camera.right = camera.top = r;
      camera.position.copy(sphere.center).addScaledVector(dir, r * 10);
      camera.far = r * 30;
      camera.lookAt(sphere.center);
      camera.updateProjectionMatrix();
      renderer.render(scene, camera);
      out[kind] = renderer.domElement.toDataURL("image/png");
    }
  } catch {
    // no WebGL for a second context: the palette falls back to colour swatches
  } finally {
    renderer?.dispose();
    renderer?.forceContextLoss();
  }
  cache = out;
  return out;
}
