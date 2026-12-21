---
name: td-wave-design
description: Author and evaluate original DrapsLabs Defense waves, Benchy enemy classes, boss mechanics, lane pressure, track design, counters, difficulty progression and rewards. Use for gameplay design, round structure, enemy pacing and map challenge.
---

# DrapsLabs Defense — Game and Wave Design

Read existing waves, enemy properties, tower counters, maps, deterministic tests and `tower-defense`. Design a playable decision sequence, not only more enemies.

## Wave design loop
1. Establish current economy, available machines, placement geometry, path length, enemy properties and expected player knowledge.
2. Define the wave's teaching/challenge objective. Introduce one new pressure source at a time (speed, shell layers, armour, ghostprint, split, swarm, boss or modifier).
3. Explicitly list spawn timings, enemy groups, health/property interactions, bounty, leak damage and the intended counters. Preserve all authored enemy types and identity.
4. Model time-to-kill, travel time, pierce saturation and cash earned before the most demanding segment. Validate at least one achievable budget-constrained defense.
5. Test maps with different turn radius, tower space and liquid pools. Ensure map complexity changes strategy without creating unreachable targets or visually hidden routing.
6. Bosses (40/60/80/100, if still approved) need telegraphed phases, recognizable property changes, fair windows to respond and an explicit reward/progression contract. Freeplay must escalate without breaking integer safety or rendering stability.
7. Co-op should create coordination decisions, not an automatic double-strength advantage. Check split income, shared leaks and synchronization.
8. Use deterministic fixtures and measured replays for introductory, mid-game, boss and late-game samples. Report solvability and unexpectedly dominant builds.

## Guardrails
When referencing BTD6, separate verified numerical benchmarks from original DrapsLabs implementations; do not copy protected artwork, audio or presentation. Avoid making every upgrade a raw DPS modifier; encourage counterplay, support synergies, economy and placement tradeoffs.

Deliver a wave table, intent/counter column, predicted resource state, test seed and changes from baseline.

References:
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/design-game-encounters/SKILL.md
- Existing local `tower-defense`, `level-design`, `game-feel`.
