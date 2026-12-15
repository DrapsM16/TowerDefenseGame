# Benchy campaign verification

- TypeScript, Biome, production and standalone builds passed. Vite flags a large Babylon bundle.
- All 18 simulation tests passed. A fresh one-life profile cleared rounds 1–100 under normal XP, placement and purchase rules and entered 101. Tests cover healing, splitting, scanning, plates, research, reserved capstones, bosses, deterministic generation and migration.
- Production preview passed the Chromium smoke test including profile switches, persistent audio and motion settings, placement and offline reload.
- The standalone HTML ran in Chromium at 960×540. The test checked 15 research cells, hovered Eagle Eye and researched and installed Long Reach. The accelerated match cleared Easy with 200 lives and 7,270 g, continued to 41 and restarted. An undefended run lost on round 8. No browser errors were reported.
- The sandbox stress check used 50 towers and software WebGL. The short sample included frame times up to 150 ms. Sustained late-game frame rates, audio quality, other browsers and the difficulty curve need human playtesting. The preview demonstrates individual upgrades with illustrative attacks.

## Chill Zone update

All 21 simulation tests passed, including the 100-round regression, all cross-path orders on eight machines, four new effects, prior save migration and rental timing. Chromium checked eight loaded shop portraits, 15 research previews, pinning, double-click purchase, stable dialog bounds, defeat and activating the zone. The 50-machine sandbox sample now includes all eight models. Software WebGL showed occasional long frames. The test does not establish sustained performance on a gaming GPU.

## Foundry release

29 tests cover four belts, land and liquid placement, shared detection and armour boosts, hero progression, payout isolation, v2 and v3 migration, 150 upgrade steps, bounded Recycler production, synthesis and a fresh 100-round clear. The factory browser test runs a Medium Meltworks match, reloads a hero, manually collects a stack and verifies a Chute at the same location in sandbox. Custom sound signatures were tested numerically, not evaluated for listening comfort.

### Economy comparison

Run `node --import tsx tests/balance.ts` with each of the environment variables below separately. Each configuration runs four factories × four difficulties × three heroes. The script ranks sites by belt coverage, upgrades regular defences and buys additional lasers. It uses new research profiles, no sandbox benefits and no consumables. The last two columns average all twelve Final runs including losses.

| Strategy | Clears / 48 | Recycler gross (g) | Deployed machines incl. hero |
| --- | ---: | ---: | ---: |
| Recycler before Hub | 44 | 27,142 | 41.25 |
| HUB_FIRST=1 | 46 | 24,612 | 39.92 |
| EDGE_FARM=1 | 47 | 25,907 | 41.00 |
| NO_FARM=1 | 48 | 0 | 32.92 |

All seven losses occurred on wave 100. Early farm investment bought more late machines but sometimes took a prime site from the best damage dealer. These are deterministic strategy comparisons. They cannot predict human win rates. Test the difficulty curve with new players, especially the spike at 100. All timings use game ticks. Fast forward shortens wall time.

For an unupgraded Recycler the first three waves pay 60 g combined. Waves 4 through 16 pay another 520 g, reaching 580 g against 550 g invested. A mature 5-0-2 Recycler makes 1,200 g per wave before a maximum of 120 g from shell recovery. The ceiling applies per machine and the fifth tier is unique per path.

## Tier 5 Recycler comparison

Run SAVE_FARM=1 FARM_PATH=0 node --import tsx tests/balance.ts and repeat with 1 and 2. From wave 42 the script defers extra lasers until buying tier five. It collects every wave and activates the Lab whenever available. The last two columns give final tiers and the first wave starting with tier five. Each path reached tier five in all 24 runs targeting 80 or 100 and none targeting 40 or 60.

| Path | Wins / 48 | First tier five | Mean collected including abilities in 100-wave attempts |
|---|---:|---:|---:|
| 502 | 44 | 60–77 | 59,023 g |
| 250 | 46 | 54–72 | 61,155 g |
| 205 | 44 | 59–69 | 62,185 g |

Gross income excludes purchases and discounts. Late failure is possible even with money left because the script caps placements. These averages assume perfect collection and activation.

## Arcade update

Run npm test for 33 checks including claw travel, save recovery in flight, press combos, scatter, collection accounting and version 4 migration. The v5 save adds tower types 10 and 11. Heroes retain IDs 12–14 and ability fixtures still serialize as kinds 0 and 1.

The standard tests/balance.ts strategy with the adjusted ranges cleared 42 of 48 simulations (12/12 each on Easy, Medium and Hard, 6/12 on Final). This strategy does not buy either new machine. Dedicated tests exercise their interaction. For browser coverage run tests/arcade.mjs with CHROME and URL set like the factory test. It uses the Core Foundry route, previews Tundra, sets a Grappler landing point, places a Press and a Recycler and collects individual curls.

## Workshop update

The standard balance script cleared 58 of 72 map, wave and hero combinations, including every Easy and Medium run. This compares one automated strategy across maps. It does not establish that every Final challenge is beatable.

Run npm test, npm run lint, npm run build and npm run standalone. With CHROME set to a Chromium executable and URL pointing to the standalone build, run the scripts in tests with Node (studio.mjs, full.mjs, factory.mjs, arcade.mjs, locations.mjs). The locations test advances an Easy run to its completion boundary to check medal persistence and stages upgraded towers to check tray controls.

## Overdrive

All 48 unit tests passed. Chromium exercised linked Print Farms, Factory Override, material selection, Direct Feed and diving in the standalone build. A v7 mid-wave save retained medal and XP data through migration and round-trip. The scripted strategy cleared all 24 combinations without leaks. This suggests further late-wave tuning is warranted.
