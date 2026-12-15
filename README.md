# DrapsLabs Defense

Browser tower defense on a miniature print line. [Design and gates](BUILD.md) · [Workbench concept](docs/workbench.png) · [Progress](docs/progress.md)

Node 24. Run `npm ci`, then `npm run dev`. For production use `npm run build` and serve dist over HTTPS or localhost with `npm run preview`. Use `npm test`, `npm run lint` and `npm run typecheck`. With the development server running, set CHROME to your Chromium executable and run `npm run smoke`. Override URL for preview. Browser evidence goes to artifacts/.

## Play

Run `npm run standalone` for a self-contained **artifacts/DrapsLabs-Defense.html**. Open it in desktop Chromium with WebGL 2 enabled. No server needed. Keep the file at a stable path and export your save before moving it. File storage behavior varies by browser. For a hosted build use the production instructions above. Offline hosting requires one successful online load and service worker installation.

Pick a machine in the right rail, then click the mint floor. Hold Shift to snap, Escape to cancel. The first bend lets a single tower cover two stretches of belt. Press ▶ to start a wave, Ⅱ to pause and the multiplier to cycle speeds. Auto starts subsequent waves. The numbers on tower cards are in grams. Click a placed tower to target, upgrade or sell. Placing a machine during a wave takes 1.5 simulation seconds. Upgrades leave the old machine active. Cancellation refunds pending work. Selling returns 70% of invested grams.

Choose your endpoint before placement. Easy ends at the XL on 40, Medium at the Industrial Benchy on 60, Hard at the Dreadnought on 80 and Final at the Motherprint on 100. Final starts with one life. Continue freeplay at victory to keep your machines. After 100, groups are seeded and health and speed scale.

Open Blueprints with B. Hover or focus an upgrade to see its model, effects and stat changes. Click to pin a selection, then click Research or double-click a tile to purchase directly. Spend 100, 350, 1,250, 4,500 and 15,000 type XP to research successive tiers on a path. Research persists across matches. The end-of-wave pool is divided by time-weighted investment (60%) and contribution (40%), including support. Difficulty increases the pool and freeplay reduces it to a quarter. Sandbox grants no XP.

Pay grams on each machine to install upgrades using the path buttons or 1–3. Pick up to two paths, with only one past tier 2. Each specialization permits one tier 5 at a time. Absolute Zero and Material Lab have active buttons near the bottom.

Each colour is a nested Benchy hull. Red is the core. Blue, green, yellow and purple peel in order. Carbon and nylon split into two purple boats. Composite, rainbow and high-infill boats contain multiple smaller prints. Clear PETG needs a tier 2 first-path detector or a Recycler with Inspection Module. A shared scan lasts three seconds outside coverage. Permanent ID lasts through splits. Use Armour Breaker, heated lasers or Etching to crack plates. Coolant slows self-repair. The gear menu includes a separate shell sound slider.

The rail groups machines by role. Damage has Riveter and Laser Cutter. Control has Coolant Sprayer and Resin Jet. Support has LiDAR for detection and marking and Flux Coil for stripping plates. Economy has Filament Recycler and Spool Mill. Shop portraits and tier previews use the same 3D models as the battlefield.

Click CHILL on the left bend to slow enemies in the marked circle by 55% for 15 simulation seconds. The first activation costs 100 g and each subsequent rental adds 75 g. Pausing and planning between waves preserve the remaining time. Restarting resets the price. Version 2 Benchy backups retain the match and all existing research when imported.

Right-drag to pan and scroll to zoom. I enters inspection, left drag orbits, Escape returns. Gear opens profiles, audio, reduced motion, low graphics, backup and sandbox controls. The sandbox uses a disposable copy of the run. Leave via the gear menu. Saves are local and guest-specific. Clear browser data only after exporting a backup.

## Verification

With preview running, set CHROME and URL as above. Run `npm run playtest` for an accelerated campaign, defeat/restart and a 50-tower stress scene. Run `npm run smoke` for browser controls, profile switching and offline recovery. The tests use fresh temporary profiles. See [test notes](docs/verification.md).

## Scope

One factory map, four difficulties, eight machines, 120 upgrades including 24 capstones, ten standard hulls and four bosses. All 3D geometry, interface icons and synthesized game audio are created in code. Visuals are a playable interpretation of the concept. The nozzle traces a procedural path and the tower grows in steps. No slicer or external model files are required. Game content is in src/waves.json, src/paths.ts, src/combat.ts and src/towers.ts. See BUILD.md for the expansion roadmap.
