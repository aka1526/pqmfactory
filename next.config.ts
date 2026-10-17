import type { NextConfig } from "next";

// This app runs on machines without internet access. Turn off Next.js' anonymous telemetry
// (it would otherwise try to reach telemetry.nextjs.org from `next dev` / `next build`).
process.env.NEXT_TELEMETRY_DISABLED = "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // three.js and the R3F ecosystem ship ESM; transpile them so Next can bundle the examples/jsm imports.
  transpilePackages: ["three", "@react-three/fiber", "@react-three/drei", "camera-controls"],
};

export default nextConfig;
