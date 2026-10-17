"use client";

import dynamic from "next/dynamic";

// The control room talks to WebGL, localStorage and the DOM at module-evaluation time,
// so the whole app is loaded client-side only.
const NuriTrackApp = dynamic(() => import("@/nuritrack-app").then((m) => m.App), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center text-[13px] text-muted">
      Loading PQM…
    </div>
  ),
});

export default function Page() {
  return <NuriTrackApp />;
}
