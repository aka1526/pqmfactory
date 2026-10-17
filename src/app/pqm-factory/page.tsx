"use client";

import dynamic from "next/dynamic";

// The monitor needs WebGL and localStorage, so it is loaded in the browser only.
const PqmApp = dynamic(() => import("@/factory/pqm-app").then((m) => m.PqmApp), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-[13px] text-muted">
      Loading PQM factory…
    </div>
  ),
});

export default function PqmFactoryPage() {
  return <PqmApp />;
}
