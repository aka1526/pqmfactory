"use client";

import dynamic from "next/dynamic";

// The editor needs WebGL and localStorage, so it is loaded in the browser only.
const FactoryApp = dynamic(() => import("@/factory/factory-app").then((m) => m.FactoryApp), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-[13px] text-muted">
      Loading factory…
    </div>
  ),
});

export default function FactoryPage() {
  return <FactoryApp />;
}
