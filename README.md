# PQM : Production Control Board (Next.js port)

3D production/logistics control room: hubs, terminals, port, airport, rail and last-mile delivery in
one simulated network. Ported from a static Vite build to **Next.js 15 / React 19 /
TypeScript / Tailwind v4 / Zustand / three.js + React Three Fiber**.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
npm run typecheck
```

- `src/app` — App Router entry; the control room is loaded client-side only.
- `src/nuritrack-app.tsx` — root component (3D scene + HUD).
- `src/store` — Zustand stores (`useUi`, `useEnv`).
- `src/lib` — simulation engines, site layouts, bilingual content, label helpers, Jev client.
- `src/three`, `src/scene` — materials/textures and R3F scene components per site.
- `src/ui` — HUD panels.

## Pages

- `/` — control room. It opens focused on the PQM factory, with PLAN / OUTPUT / NG cards, the factory
  details card and the CNC monitor. The logistics simulation still runs in the surrounding world.
- `/pqm-factory` — the PQM factory on its own (read-only 3D map, the same cards and monitor, no logistics).
- `/factory` — PQM factory layout editor (`src/factory/`). The default plant is an estimate of the real
  site taken from a satellite roof image and the machine installation plan: an L-shaped single-storey
  building of roughly 110 × 95 m, eleven production zones, QC / Technician / Part Control rooms,
  Maintenance Shop, Store Finish Good, the separate Building 1, Building 2 and canteen, and 321 CNC machines in eight families. Zone sizes, machine
  types and counts per zone are estimates (see `ZONES` in `src/factory/store.ts`) and are meant to be
  corrected. The catalog (left panel, with a small preview rendered from each 3D model) also offers
  site objects: asphalt road, tree, security guard post, car, forklift, stairs, chain-link fence,
  storage shelf, CNC bar feeder and green dashed walkway, plus people (male and
  female workers, mechanic, technician, supervisor) and office furniture (computer desk, work desk,
  photocopier). People are animated: placed figures pace back and forth and look around, the office
  worker at a desk types, and the operators at running machines shift along the machine and work with
  both arms, each on its own rhythm. Each production line also has a supervisor (white helmet, hi-vis
  vest, folder in hand, megaphone in the other) who walks the line end to end, steps up to every
  machine to check it — alternating between writing on the folder and announcing through the
  megaphone — and makes an announcement in the aisle at each end of the line. The "Motion" button in the header turns this on and off. Offices and buildings are glazed blocks whose number of floors and rooftop sign text
  are set per building. Buildings, rooms and machines can be added, dragged, rotated (R), resized, renamed and
  deleted (Delete); undo/redo with Ctrl+Z / Ctrl+Y. Day and night shift head counts (175 / 57 by default)
  decide which machines show a green "running" lamp. The layout saves to `localStorage`
  (`nuritrack.factory.v3`) and can be exported/imported as JSON.

The factory also appears inside the control-room world (`src/scene/factory/factory-site.tsx`): the
saved layout is drawn read-only on its own plot north of the Gonjiam hub (`FACTORY_PLOT` in
`src/scene/world/terrain-data.ts`). The page flies there on open and a `CNC-01` row in the site picker
returns to it. On the factory pages the `3D / Floor plan` switch locks the camera to a top-down plan
view; in 3D, drag with the left mouse button to turn the view and with the right button to move it.

Clicking a CNC machine (in the control-room world or in the editor) shows its daily production:
machine code, job name, operator, item code, Plan, OK, NG, DIFF and cycle time. These figures are
**simulated** in `src/factory/production.tsx` (`productionOf`): stable per machine and advancing with
the shift clock. Replace that function with real data when a production system is connected.

Plant structure: machines are coded `MC-001` to `MC-321`. PRODUCTION PLANT 1 (lower hall) holds
Lines 1-2 and PRODUCTION PLANT 2 (upper hall) holds Lines 3-6; the zone-to-line mapping is in `ZONES`
(`src/factory/store.ts`) and each machine's line can be changed in the editor. The room strip between
the halls is Office, QC, Technician, Test Room (8 x 4 m), Part Control, Office. The company sign wall
(P QUALITY MACHINE PARTS CO.,LTD) is a catalog item. New built-in items are merged into a saved layout
by `upgradeLayout` without discarding the user's edits.

Breakdowns are **simulated** too (`src/factory/faults.ts`): machines fail at random, raise a repair
ticket, show a warning sign on the map and get a crew of 2-4 maintenance technicians until repaired.
New breakdowns and tickets nobody has accepted are announced by voice (`src/factory/alerts.ts`) — the
browser's own speech engine (Web Speech API), fully offline, in the selected UI language, spelling out
the machine code; tickets waiting for a technician get a reminder every minute. Toggle it with the
"Voice alerts" switch in the tracking panel (the switch warns when no Thai voice is installed).
The CNC monitor (`src/ui/cnc-monitor.tsx`) lists machines grouped and filterable by LINE 1-6, the ones
needing attention, and the repair tickets. The details card, tracking panel and monitor fold away, and
the map toolbar can be dragged by its grip (double-click the grip to put it back).

## Languages

The UI is available in English and Thai (EN / TH buttons in the header; Korean source strings remain in
the code but are no longer selectable; the choice is saved
in `localStorage` under `nuritrack.lang` and the page reloads).

- `src/lib/i18n.ts` holds the language core. Text is written inline as `tr(korean, english, thai)`;
  Thai is optional and falls back to English.
- Simulated free-text feeds (customer inquiries, driver messages, field reports, incident news, sample
  addresses) are still English in Thai mode, because the rule-based parsers match Korean/English keywords.
- Typed commands and searches are matched against Korean/English keywords only.
- Thai glyphs come from `@fontsource-variable/noto-sans-thai`, bundled locally (no CDN).

Design notes: `docs/superpowers/specs/2026-10-13-nextjs-conversion-design.md`.
The old static build is kept in `demohtml/` only for reference.
