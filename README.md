# DrapsLabs Defense

## Current game client · 0.8.3 co-op alpha

[Play online](https://defense.drapslabs.ca/) · [NAS client](current/nas-app/app/index.html)

The checked-in client is the compiled game served by the NAS. This version adds a compact boss bar beside the wave counter, highlights the tower linked to a hovered ability, and keeps a guest’s Sell confirmation valid across host updates.

Use this file with the matching 0.8.3 Python backend for accounts, cloud saves and co-op. This commit contains the client only. The live site is deployed separately and may run a different version.

## Earlier Vite project

The root development commands below build the earlier TypeScript version. They do not regenerate the current client.

Browser tower defense on a miniature print line. [Design and gates](BUILD.md) · [Workbench concept](docs/workbench.png) · [Progress](docs/progress.md)

Node 24. Run `npm ci`, then `npm run dev`. For production use `npm run build` and serve dist over HTTPS or localhost with `npm run preview`. Use `npm test`, `npm run lint` and `npm run typecheck`. With the development server running, set CHROME to your Chromium executable and run `npm run smoke`. Override URL for preview. Browser evidence goes to artifacts/.

## Play

Run `npm run standalone` for a self-contained **artifacts/DrapsLabs-Defense.html**. Open it in desktop Chromium with WebGL 2 enabled. No server needed. Keep the file at a stable path and export your save before moving it. File storage behavior varies by browser. For a hosted build use the production instructions above. Offline hosting requires one successful online load and service worker installation.

On the home floor the orange robot opens Play, the drafting console opens Blueprints, the pink dispenser opens Abilities and the service robot opens Settings. The camera stops drifting while pointing at a station. Enable reduced motion to keep the scene still. Resume returns to a saved run. The workshop theme starts after a click or keypress. Adjust Music in Settings.

Select Play and choose a map and wave difficulty. Glitch is the launch hero. Pick a machine in the right rail and click to place it. Orange pools support Polymer Submersibles. Hold Shift to snap. Escape cancels placement. Start waves with ▶ and use the multiplier for speed. Click a deployed tower to set targeting, purchase upgrades or sell. Selling returns 70% of the investment.

Choose your endpoint before placement. Easy ends at the XL on 40, Medium at the Industrial Benchy on 60, Hard at the Dreadnought on 80 and Final at the Motherprint on 100. Final starts with one life. Continue freeplay at victory to keep your machines. After 100, groups are seeded and health and speed scale.

Open Blueprints with B. Select a 3D portrait from the four categories. Opening Blueprints from a placed machine takes you straight to its paths. Use Towers to return to the full list. Hover or focus an upgrade to see its model, effects and stat changes. Click to pin a selection, then click Research or double-click a tile to purchase directly. Spend 100, 350, 1,250, 4,500 and 15,000 type XP to research successive tiers on a path. Research persists across matches. The end-of-wave pool is divided by time-weighted investment (60%) and contribution (40%), including support. Difficulty increases the pool and freeplay reduces it to a quarter. Sandbox grants no XP.

Pay grams on each machine to install upgrades using the path buttons or 1–3. Pick up to two paths, with only one past tier 2. Each specialization permits one tier 5 at a time. Active powers appear in the collapsing bottom-left tray during waves.

Each colour is a nested Benchy hull. Red is the core. Blue, green, yellow and purple peel in order. Carbon and nylon split into two purple boats. Composite, rainbow and high-infill boats contain multiple smaller prints. Clear and cloaked hulls require detection. LiDAR scans every two seconds and shares a four-second reveal. Glitch detects them from deployment.

## Overdrive roster

| Machine | Cost | Controls |
| --- | ---: | --- |
| Riveter | 150 g | Mark hulls for allies, accelerate sustained volleys or break plates |
| Laser Cutter | 300 g | Build focus, split beams or leave burning trails |
| Print Farm | 650 g | Drag the flag while selected or use Move rally flag. Choose a stance and targeting priority. |
| Polymer Submersible | 375 g | Select Patrol, Intercept, Anchor or Escort. Add waypoints inside the pool. Choose Anchor, then Set anchor and click a valid spot in the same pool. Submerge for sonar. |
| Extrusion Cannon | 325 g | Direct Feed near a pool. Tier 3 unlocks a stream, selectable materials or compressed shells. |
| Grappler | 425 g | Set an upstream drop or leave targeting automatic. Repeated grabs have diminishing reach. |
| LiDAR | 350 g | Choose detection, structural analysis or network buffs. |
| Filament Recycler | 550 g | Hover over or tap drops. Scrap Press rewards crowds, Material Lab boosts allies and Bulk Delivery rewards dense placement. |


Print Farm takes four times normal floor area. Bots retreat to repair and return to duty. Salvage scrap by hovering or tapping for two seconds of production credit. The five-second preparation window carries forward immediately when you start the next wave. Connect all three tier 5 Print Farms for Factory Override. Excess units melt down after ten more seconds.

Submersible paths focus on sonar, guided projectiles and thermal mines. Select a point in the same pool for each additional patrol stop. Cannons offer PLA, TPU and PETG, compound blends and specialist compounds. Choose the crosshair direction after activating Maximum Injection. Heavy Freight can grab Benchy XL and Goliath can also grab Industrial.

Click the CHILL switch to preview the area and current price. Confirm to slow enemies in the marked circle by 55% for 15 simulation seconds. The first activation costs 100 g and each subsequent rental adds 75 g. Pausing and planning between waves preserve the remaining time. Cancel or press Escape to leave without spending. Restarting resets the price. Version 2 Benchy and version 3 Chill Zone backups retain the match and all existing research when imported.

## Heroes and factory economy

Deploy Glitch for 650 g. Preview each of 20 firmware levels by selecting its portrait. Levels can be bought with in-match currency. Glitch gains levels naturally at milestones up to 85 completed waves after deployment. System Crash unlocks at level 3, Conveyor Override at 10 and Total System Takeover at 20. Each has a separate cooldown.

Hover over or tap the 3D filament curls. They launch in random directions 5.6–7.3 units from the Recycler. Each batch shows its total value. Once eight piles are out, additional output stacks until collected. Each unit pays 20 g. The 550 g Recycler produces one unit for the first three completed waves, then two. Investing at least two, four and five total tiers activates further growth after eight, fifteen and twenty-five production waves respectively. Upgrade paths add capacity, cycle speed and new bonus sources. Closed Loop multiplies standard output by four and recovers up to 120 g per wave from nearby shells. Material Lab adds up to eight timed drops per wave and its 60-second double-damage ability pays 2,000 g directly on the first two activations per wave. The damage boost lasts eight seconds. Supply Chain adds 43 drops per wave plus up to eight for neighbours and discounts nearby purchases by 20%. Bonuses are bounded per wave. The Spool Mill generates automatic cycle income with an increasing cycle limit and a round bonus.

In the Abilities tab, a Collection Chute covers Recyclers within 18 units and costs 50 Factory Credits. Two are included with each profile. The Chute displays collected grams above the machine and also salvages nearby robot scrap. Each placement consumes one item until the match ends. Unplaced inventory persists. Wins grant 50, 75, 100 or 125 credits depending on difficulty. Sandbox and freeplay grant no extra credits.

## Controls

Right-drag to pan and scroll to zoom. I enters inspection, left drag orbits, Escape returns. Gear opens profiles, audio, reduced motion, low graphics, backup and sandbox controls. The sandbox uses a disposable copy of the run. Leave via the gear menu. Saves are local and guest-specific. Clear browser data only after exporting a backup.

## Verification

Set CHROME to a Chromium executable and URL to the packaged HTML or local server. Run node on each browser script in tests. Run `node --import tsx tests/balance.ts` for six maps and four goals using one deterministic Glitch strategy.

## Scope

Six factory maps, four wave difficulties, eight standard machines with 120 upgrade steps, 20 Glitch levels and a Collection Chute. Version 8 saves retain legacy machine IDs for imported profiles, including retired towers that are already on the floor. New purchases and Blueprints are limited to the active roster. Existing LiDAR, Grappler and Glitch progress uses the new rules.

The animated workshop machines open Play, Blueprints, Abilities and Settings. Alpine Depot and Neon Harbor shorten the belt and restrict construction. Each map records a medal for each wave difficulty cleared.

## Workshop tower decisions

Each path retains its research, prices and crosspath limits. Tier 5 adds a button in the bottom-left tray. Cooldowns below are in game seconds.

| Machine | First path | Second path | Third path |
| --- | --- | --- | --- |
| Riveter | Paint the Line reveals and marks nearby hulls for 8s (45s) | Rapid Reload doubles feed speed for 6s (50s) | Plate Punch doubles damage against plated targets for 8s (60s) |
| Laser Cutter | Solar Flare gives full focus for 5s (60s) | Mirror Field adds eight targets for 7s (55s) | Flash Furnace doubles trail damage and radius for 6s (65s) |
| Filament Recycler | Scrap Press drops 20 g per nearby enemy, up to 200 g (60s) | Material Lab doubles nearby damage for 8s and pays 2,000 g on its first two uses per wave (60s) | Bulk Delivery drops 40 g per nearby allied tower, up to 240 g (75s) |

Scrap Press and Bulk Delivery require a valid nearby target. The Collection Chute handles their drops like normal filament. Select the Submersible hull to inspect it. To relocate it manually, choose Anchor, click Set anchor, then choose a clear location in the same pool. Other navigation modes still move automatically.
