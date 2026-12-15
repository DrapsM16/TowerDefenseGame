# DrapsLabs Defense

Browser tower defense on a miniature print line. [Design and gates](BUILD.md) · [Workbench concept](docs/workbench.png) · [Progress](docs/progress.md)

Node 24. Run `npm ci`, then `npm run dev`. For production use `npm run build` and serve dist over HTTPS or localhost with `npm run preview`. Use `npm test`, `npm run lint` and `npm run typecheck`. With the development server running, set CHROME to your Chromium executable and run `npm run smoke`. Override URL for preview. Browser evidence goes to artifacts/.

## Play

Run `npm run standalone` for a self-contained **artifacts/DrapsLabs-Defense.html**. Open it in desktop Chromium with WebGL 2 enabled. No server needed. Keep the file at a stable path and export your save before moving it. File storage behavior varies by browser. For a hosted build use the production instructions above. Offline hosting requires one successful online load and service worker installation.

Pick a machine in the right rail, then click the mint floor. Hold Shift to snap, Escape to cancel. The first bend lets a single tower cover two stretches of belt. Press ▶ to start a wave, Ⅱ to pause and the multiplier to cycle speeds. Auto starts subsequent waves. The numbers on tower cards are in grams. Click a placed tower to target, upgrade or sell. Placing a machine during a wave takes 1.5 simulation seconds. Upgrades leave the old machine active. Cancellation refunds pending work. Selling returns 70% of invested grams.

Type XP unlocks blueprints across runs at 0, 25, 100, 260 and 550 XP. Pay grams per placement to install them. Pick up to two paths, with only one past tier 2. For PETG bring a Laser Cutter or a first path at tier 2. A Coolant Sprayer alone cannot handle drones. Absolute Zero and Material Lab get buttons near the bottom. Other capstones trigger automatically.

Right-drag to pan and scroll to zoom. I enters inspection, left drag orbits, Escape returns. Gear opens profiles, audio, reduced motion, low graphics, backup and sandbox controls. The sandbox uses a disposable copy of the run. Leave via the gear menu. Saves are local and guest-specific. Clear browser data only after exporting a backup.

## Verification

With preview running, set CHROME and URL as above. Run `npm run playtest` for an accelerated campaign, defeat/restart and a 50-tower stress scene. Run `npm run smoke` for browser controls, profile switching and offline recovery. The tests use fresh temporary profiles. See [test notes](docs/verification.md).

## Scope

One Easy map, four machines, 60 upgrades including 12 capstones, eight regular enemies and two bosses. All 3D geometry, interface icons and synthesized game audio are created in code. Visuals are a playable interpretation of the concept. The nozzle traces a procedural path and the tower grows in steps. No slicer or external model files are required. Game content is in src/waves.json, src/paths.ts, src/combat.ts and src/towers.ts. See BUILD.md for the expansion roadmap.
