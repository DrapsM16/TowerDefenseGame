# DrapsLabs Defense | Codex build prompt

Implement the browser vertical slice in this repository. Read AGENTS.md, this brief and [the approved gameplay frame](docs/workbench.png) before coding. Start at the first unfinished milestone. Complete each gate in order, fix failures and commit each passing increment. Continue without routine approvals. Preserve existing work. If blocked, record the exact failing check and next action. Never report a stub or a design target as playable.

## Player promise

Print a machine beside a conveyor, watch it catch a defective print, then decide whether to spend recovered filament on coverage, production or a specialization. Placement near two bends should reward planning. Printing during a rush costs time. Players should see what got through, why and how to counter it on the next attempt.

## Scope and defaults

Build one desktop-first Easy map, The Workbench, with 40 authored waves, eight regular enemies, two bosses, four starting machines, 60 upgrades and 12 distinct Tier 5 mechanics. Keep tuning values in editable data. Use provisional defaults of 200 lives, 750 g and effective prices of 150/300/200/450 g respectively. The illustration shows a mid-match example. Do not double-apply difficulty discounts.

Use Babylon.js, strict TypeScript, Vite, HTML/CSS, Web Audio and IndexedDB. Lock dependencies. Separate fixed-step simulation, content, Babylon rendering, interface, persistence and audio. Simulation accepts ordered commands and a seeded random source, never reads DOM, wall clock or Babylon objects. Use stable IDs, versioned saves and portable JSON data. Keep source art and original GLB exports separate. Future UE5 work can reuse data and assets but requires new engine code. No account, server or UE5 dependency.

## Milestones and gates

1. **Foundation.** Set up development, production build, lint, typecheck, unit and browser smoke scripts. Document commands and selected versions. Implement start, pause, restart, seeded fixed ticks and state hashes. Gate — fresh install builds, canvas resizes, repeated command logs at 30/60/120 render FPS produce identical state at the same tick. Restart leaves one loop.
2. **Workbench.** Model the approved scene in 3D. Use matte cartoon shading, restrained outlines, distinct silhouettes, subtle printed layers and asymmetrical workshop props around the edges. Keep the mint floor clear. Animate one continuous winding conveyor in travel direction from printer to shipping. Fit the entire route at roughly 20° off vertical, orthographic, with pan and zoom. Inspection pauses play, permits orbit and HUD hiding, then restores camera and prior pause state. Gate — compare full viewport screenshots at 1280×720 and 1920×1080 with the reference. Verify 30 legal non-overlapping starter placements and route visibility. Never use the mockup as a game background.
3. **HUD and placement.** Floating lives, grams and wave counters, narrow right rail with four portrait prices, compact industrial numerals, accessible pause/play/speed icons, no title during play. Play starts next wave or resumes. Provide 1×/2×/3×, preview and optional auto-start. Click portrait, move ghost, Shift snaps to grid, click to confirm, Escape cancels. Show footprint, range, alignment and invalid reasons. Gate — test overlap, belt, props, edge, HUD clicks and insufficient funds. Valid placement debits exactly once. Show selected tower stats, XP, targeting, upgrades and sell return.
4. **Printing.** Animate nozzle travel, traced extrusion, rising layers, exposed infill, assembled parts and calibration. Between waves finish without advancing combat or delaying the next wave. In combat base print takes 1.5 simulation seconds. Upgrade durations are 0.5, 0.75, 1, 1.5 and 3 seconds. New machines wait for completion. Upgrading machines retain old capabilities. Gate — run parallel builds, pause and fast-forward, cancel for exactly one refund of unfinished work, preserve existing tiers. Never grant both refund and sale on the same investment.
5. **Combat.** Implement layered prints that shed shells, and robots with armour and health. Use Calibration Cube, Spaghetti Blob, splitting Warped Benchy, impact-resistant TPU Crawler, Maintenance Bot, armoured Carbon Fibre Cube, transparent PETG and Courier Drone. Give the starting roster detection and anti-air options accessible before required, including on fresh saves. Target first, last, strongest, weakest, closest, fastest, armoured, boss or cluster with stable ties and fallback. Gate — test range boundaries, splits, resistance, repair limits, leaks, detection, air and reward attribution. Each entity resolves once.
6. **Economy and waves.** Author all 40 waves as data, with previews, recovery breaks, income, recycling, selling, victory, defeat and retry. Proposed bosses are a Jammed Extruder at 20 and Rogue Forklift at 40. Give each telegraphed phases. Gate — validate every spawn, preview and unlock dependency. Test a zero-life defeat, boss transitions and final victory after the last child resolves. No forced research grind for Easy.
7. **Upgrades.** Implement the table below, three five-tier paths per type. Allow any two paths until one reaches tier 3, then cap the secondary at 2. Lock the unused third path once two are invested. Show reasons, cost, effect and visible model changes. Active skills have cooldown indicators and manual controls. Gate — validate 60 upgrade entries and 12 distinct capstones, test all path permutations, reject 3-3-0 and 1-1-1, allow 5-2-0 and equivalents. Verify behavior, appearance and cooldowns in a developer sandbox with wave selection, spawning and free builds isolated from progression.
8. **Progress and recovery.** Guest profiles persist player XP and tower-type XP. Usage unlocks permanent blueprints, then grams buy upgrades per match. Credit damage, effective slowing, boosted damage, detection and income without requiring last hits or counting idle time. Show progression toward later machines. Save atomically between waves with profile isolation, settings, seed, commands or complete resumable state and earned rewards. Gate — reload matches uninterrupted play, retry cannot duplicate rewards, damaged saves recover safely. Test backup export/import and offline relaunch after caching.
9. **Audio and feedback.** Start audio after interaction. Layer workshop ambience, combat percussion and boss music. Use original or licensed audio with recorded provenance. Add placement clicks, motors, plastic breaks, robot clanks and ability cues. Gate — test independent music/effects/ambience/UI controls, mute persistence, reduced motion, simultaneous sound limits and no duplicated loops after restart.
10. **Playtest and tune.** Run real browser inputs through placement, upgrade, speed, leak, recovery, win, loss and restart. Capture before/input/after evidence with screenshots, matching simulation state, exceptions and failed requests. Complete Easy from a clean profile without cheats. Stress 30–50 towers and record hardware, resolution, frame times and bottlenecks against a 60 FPS target. Add quality options. Gate — production build and regression suite pass, critical failures fixed and replayed, known limits documented.

## Tower identity and proposed Tier 5 behavior

| Machine | Path one | Path two | Path three |
|---|---|---|---|
| Orange Riveter | Eagle Eye marks a weak point for allies | Overdrive opens extra heads during sustained fire | Demolition Engine turns broken armour into splash |
| Cyan Laser Cutter | Solar Core ramps on one target | Prism Array tracks split targets | Meltdown leaves damaging belt trails |
| Green Coolant Sprayer | Absolute Zero freezes eligible enemies on command | Flash Freeze chains shatters | Brittle Point permanently strips armour |
| Purple Filament Recycler | Closed Loop salvages nearby defeats | Material Laboratory activates temporary material buffs | Supply Chain discounts nearby printing |

Make each base role useful immediately. Design tiers 1–4 to teach their destination. Prevent discount loops, recursive rewards and infinite freezes. Document active versus passive choices. Tune unspecified numbers through playtests.

## After each milestone

Update docs/progress.md with commit context, tests run, results, evidence paths, limitations and next step. Keep the playable entry point and commands current in README. Use only the project guidance relevant to the task. Never run third-party helpers without review. Do not publish a deployment.

## Preserve for later

Player levels eventually unlock 16 more machines across four categories. Research opens material modifiers, print speed and optional automation from presets through visual IF/THEN rules. Tier 6 is deferred and requires all three distinct Tier 5 variants of one machine simultaneously placed. Keep this out of Phase 1.

Plan for an evolving interactive factory hub with shortcuts, map medals and difficulty unlocks, specialized surfaces, removable obstacles, authored waves through 100, seeded challenges and endless play. Later add levelled specialist workstations, Scrap cosmetics, mastery, optional cloud sync, leaderboards, replays, co-op and competitive modes. Keep permanent bonuses removable for fair challenges. Do not implement these services in the slice.
