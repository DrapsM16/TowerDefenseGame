---
name: td-automated-qa
description: Build deterministic simulation tests, balance regression fixtures and browser end-to-end tests.
---

# td automated qa

Read AGENTS.md, BUILD.md, current implementation and the local web-game-playtest skill. Preserve Babylon.js, deterministic simulation, approved design and saves. Treat targets as hypotheses until tested.

## Workflow

Inspect package scripts and test architecture. Use fixed seeds and explicit command logs, isolate saves and avoid live accounts. Cover round 1–100 plus freeplay, difficulty, enemy properties, placement, targeting, crosspaths, Tier 5/6 uniqueness, hero XP, abilities, sell/refund, economy and co-op. Assert invariants: no negative cash, duplicate rewards, invalid upgrades, leaked entities or divergent state hashes across render rates. Use representative viable builds and adversarial cases; do not force wins by mutating state under test. Add focused regression tests before fixes. Run available typecheck, unit, build and browser tests; record exact commands and results, screenshots and console errors. Keep test dependencies outside production runtime. A green build is not gameplay proof.

## Completion gate

Record baseline, changes, reproducible checks, observed results and unresolved risks. Do not claim unavailable tests passed or deploy without authorization.

## References

- Local web-game-playtest skill and TD-SKILLS.md.
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/test-playable-web-games/SKILL.md
- https://doc.babylonjs.com/
- https://gameprogrammingpatterns.com/
