---
name: td-balance-lab
description: Analyze and tune DrapsLabs Defense tower prices, damage, targeting, wave difficulty, income, heroes, crosspaths, co-op and Tier 6 progression. Use for any gameplay balance or numerical progression request.
---

# DrapsLabs Defense — Balance Lab

Read AGENTS.md, BUILD.md, current authored data, tests and the existing tower-defense skill. Preserve Babylon.js and the deterministic fixed-step simulation. Do not treat notes or target specifications as implemented facts.

## Evidence-first workflow
1. Export or inspect actual tower, upgrade, enemy, wave, hero, economy and difficulty data. Build a versioned baseline; mark absent values explicitly.
2. Calculate effective DPS by damage class, attack interval, pierce, projectile lifetime, hit chance, status effects and track geometry. Count ability uptime, cooldown and co-op ownership. Show assumptions.
3. Compare effective cost to performance: damage per currency, time-to-afford, payback period for farms/recyclers, sell value, early-wave viability, scaling and counter coverage. Calculate deterministic examples for single-target, grouped, armoured, ghostprint/camo and boss threats.
4. Simulate or test representative waves: opening, 10, 20, 40, 60, 80, 100 and freeplay; include bad starts and lean economy. Identify a viable low-cost strategy and at least two distinct strong strategies, not just the theoretical maximum.
5. Detect dominated towers, compulsory upgrades, infinite cash loops, overlapping bonuses, impossible counters, runaway Tier 6 costs and cases where split co-op income makes normal progression unplayable.
6. Propose the smallest data-first adjustment, state old/new numbers and predicted effect, then run simulation and real playtest. Preserve saves and content IDs; migrate when necessary.
7. Report measured outcomes, failures and regression risk. Do not claim balance is proved by a green build.

## Benchmark boundaries
BTD6 is a reference for pacing, role clarity, rounds and choices, not a reason to copy names, art or unverified tables. If asked to match it numerically, research the exact version, difficulty multipliers, property immunities, crosspath rules and wave composition; document sourced comparisons and convert to an original machine-themed implementation.

## Acceptance
Reproducible seed, deterministic state hashes, data diff, test matrix, desktop/mobile/co-op evidence, and no unexplained negative currency or double rewards.

References:
- Existing local `tower-defense`, `game-feel`, `performance-optimization`, `web-game-playtest`.
- MengTo encounter workflow: https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/design-game-encounters/SKILL.md
