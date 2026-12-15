# DrapsLabs Defense

Browser tower defense on a miniature print line. [Design and gates](BUILD.md) · [Workbench concept](docs/workbench.png) · [Progress](docs/progress.md)

Node 24. Run `npm ci`, then `npm run dev`. For production use `npm run build` and serve dist over HTTPS or localhost with `npm run preview`. Use `npm test`, `npm run lint` and `npm run typecheck`. With the development server running, set CHROME to your Chromium executable and run `npm run smoke`. Override URL for preview. Browser evidence goes to artifacts/.

## Play

Run `npm run standalone` for a self-contained **artifacts/DrapsLabs-Defense.html**. Open it in desktop Chromium with WebGL 2 enabled. No server needed. Keep the file at a stable path and export your save before moving it. File storage behavior varies by browser. For a hosted build use the production instructions above. Offline hosting requires one successful online load and service worker installation.

On the home floor the orange robot opens Play, the drafting console opens Blueprints, the pink dispenser opens Abilities and the service robot opens Settings. The camera stops drifting while pointing at a station. Enable reduced motion to keep the scene still. Resume returns to a saved run.

Select Play, choose Workbench, Meltworks, Switchyard, Core Foundry, Alpine Depot or Neon Harbor, then choose the difficulty and a hero. Resume returns to the saved match. Pick a machine in the right rail and click the factory floor. The orange channels have a steel rim. Fit the full base of a Melt Pump or Signal Hub inside the liquid. The belt has a minimum centreline bend radius of three map units. The Melt Pump needs a pool. The Signal Hub also works on land and grants clear and cloak detection and at least double plate damage to nearby attackers. Hold Shift to snap, Escape to cancel. The first bend lets a single tower cover two stretches of belt. Press ▶ to start a wave, Ⅱ to pause and the multiplier to cycle speeds. Auto starts subsequent waves. The numbers on tower cards are in grams. Click a placed tower to target, upgrade or sell. Placing a machine during a wave takes 1.5 simulation seconds. Upgrades leave the old machine active. Cancellation refunds pending work. Selling returns 70% of invested grams.

Choose your endpoint before placement. Easy ends at the XL on 40, Medium at the Industrial Benchy on 60, Hard at the Dreadnought on 80 and Final at the Motherprint on 100. Final starts with one life. Continue freeplay at victory to keep your machines. After 100, groups are seeded and health and speed scale.

Open Blueprints with B. Select a 3D portrait from the four categories. Opening Blueprints from a placed machine takes you straight to its paths. Use Towers to return to the full list. Hover or focus an upgrade to see its model, effects and stat changes. Click to pin a selection, then click Research or double-click a tile to purchase directly. Spend 100, 350, 1,250, 4,500 and 15,000 type XP to research successive tiers on a path. Research persists across matches. The end-of-wave pool is divided by time-weighted investment (60%) and contribution (40%), including support. Difficulty increases the pool and freeplay reduces it to a quarter. Sandbox grants no XP.

Pay grams on each machine to install upgrades using the path buttons or 1–3. Pick up to two paths, with only one past tier 2. Each specialization permits one tier 5 at a time. Absolute Zero and Material Lab have active buttons near the bottom.

Each colour is a nested Benchy hull. Red is the core. Blue, green, yellow and purple peel in order. Carbon and nylon split into two purple boats. Composite, rainbow and high-infill boats contain multiple smaller prints. Clear PETG needs a tier 2 first-path detector or a Recycler with Inspection Module. A shared scan lasts three seconds outside coverage. Permanent ID lasts through splits. Use Armour Breaker, heated lasers or Etching to crack plates. Coolant slows self-repair. The gear menu includes a separate shell sound slider.

The rail groups machines by role. Damage includes the Riveter, Laser Cutter, Melt Pump and Sonic Press. Control includes the Coolant Sprayer, Resin Jet and Grappler. Support includes LiDAR, Flux Coil and Signal Hub. Economy has Filament Recycler and Spool Mill. Shop portraits and tier previews use the same 3D models as the battlefield.

Place a Grappler (350 g), choose Set drop point and click an earlier belt tile inside the range circle. The default pulls boats back 12 units plus 2 per reach tier. Each eligible hull can be moved only once. The third path can grab Benchy XL at tier 4 and Industrial at tier 5. Larger bosses remain immune. Put a Sonic Press (425 g) near the landing spot. Its burst doubles damage against slowed, frozen or marked hulls. Shatter Press raises the multiplier to four.

Click the CHILL switch to preview the area and current price. Confirm to slow enemies in the marked circle by 55% for 15 simulation seconds. The first activation costs 100 g and each subsequent rental adds 75 g. Pausing and planning between waves preserve the remaining time. Cancel or press Escape to leave without spending. Restarting resets the price. Version 2 Benchy and version 3 Chill Zone backups retain the match and all existing research when imported.

## Heroes and factory economy

Deploy one 300 g hero per match. Click the deployed hero to compare the current model and stats with the next level. Select any level from 1–10 for a preview. Forge specializes in armour, Glitch reveals hidden hulls and Tundra slows groups. One level is earned every four completed waves after deployment. At level 3, use the hero special from the lower-left tray every 30 simulation seconds. Absolute Zero and Material Lab appear alongside it when unlocked. Click the lightning toggle to collapse the row into a ready count or expand it again. All hero levels reset between matches.

Hover over or tap the 3D filament curls. They launch in random directions 5.6–7.3 units from the Recycler. Each batch shows its total value. Once eight piles are out, additional output stacks until collected. Each unit pays 20 g. The 550 g Recycler produces one unit for the first three completed waves, then two. Investing at least two, four and five total tiers activates further growth after eight, fifteen and twenty-five production waves respectively. Upgrade paths add capacity, cycle speed and new bonus sources. Closed Loop multiplies standard output by four and recovers up to 120 g per wave from nearby shells. Material Lab adds up to eight timed drops per wave and its 60-second double-damage ability pays 2,000 g directly on the first two activations per wave. The damage boost lasts eight seconds. Supply Chain adds 43 drops per wave plus up to eight for neighbours and discounts nearby purchases by 20%. Bonuses are bounded per wave. The Spool Mill generates automatic cycle income with an increasing cycle limit and a round bonus.

In the Abilities tab, a Collection Chute covers Recyclers within 18 units and costs 50 Factory Credits. Two are included with each profile. A 75-credit Frost Vent slows passing hulls within 14 units. Each placement consumes one item until the match ends. Unplaced inventory persists. Wins grant 50, 75, 100 or 125 credits depending on difficulty. Sandbox and freeplay grant no extra credits.

## Controls

Right-drag to pan and scroll to zoom. I enters inspection, left drag orbits, Escape returns. Gear opens profiles, audio, reduced motion, low graphics, backup and sandbox controls. The sandbox uses a disposable copy of the run. Leave via the gear menu. Saves are local and guest-specific. Clear browser data only after exporting a backup.

## Verification

With preview running, set CHROME and URL as above. Run `npm run playtest` for an accelerated campaign, defeat/restart and a 50-tower stress scene. Run `npm run smoke` for browser controls, profile switching and offline recovery. The tests use fresh temporary profiles. See [test notes](docs/verification.md).

## Scope

Six factory maps, four difficulties, three heroes, two consumable abilities, twelve machines, 180 upgrades including 36 capstones, ten standard hulls and four bosses. All 3D geometry, interface icons and synthesized game audio are created in code. Visuals are a playable interpretation of the concept. The nozzle traces a procedural path and the tower grows in steps. No slicer or external model files are required. Game content is in src/waves.json, src/paths.ts, src/combat.ts and src/towers.ts. See BUILD.md for the expansion roadmap.

The animated workshop machines open Play, Blueprints, Abilities and Settings. The two-column machine catalog groups towers by role. Alpine Depot and Neon Harbor shorten the belt and restrict construction. Each map records a medal for each wave difficulty cleared. Both the Recycler and Spool Mill need twice the normal base diameter, or four times the floor area.
