import type { Metadata } from "next";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
// Thai glyphs (Pretendard has none). Bundled from npm, so nothing is fetched from a CDN.
import "@fontsource-variable/noto-sans-thai";
import "./globals.css";

export const metadata: Metadata = {
  title: "PQM : Production Control Board",
  description:
    "3D logistics control room — hubs, terminals, port, airport and last-mile delivery in one simulated network.",
  icons: { icon: "/favicon.svg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // lang / data-theme / --tl are updated on the client by the app itself (language toggle, day-night, timeline bar).
  return (
    <html
      lang="ko"
      data-theme="day"
      style={{ "--tl": "0px" } as React.CSSProperties}
      suppressHydrationWarning
    >
      <body>
        <div id="root">{children}</div>
      </body>
    </html>
  );
}
