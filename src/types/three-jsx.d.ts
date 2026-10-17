import type { ThreeElements } from "@react-three/fiber";

declare module "react" {
  // React Three Fiber v9: make <mesh>, <group>, <planeGeometry> … known to the React 19 JSX namespace.
  namespace JSX {
    interface IntrinsicElements extends ThreeElements {}
  }
}
