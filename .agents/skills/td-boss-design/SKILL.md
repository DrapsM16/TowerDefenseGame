---
name: td-boss-design
description: Design and test readable Benchy boss phases, counterplay, rewards and late-game scaling.
---

# td boss design

Read AGENTS.md, BUILD.md, current implementation and the local tower-defense skill. Preserve Babylon.js, deterministic simulation, approved design and saves. Treat targets as hypotheses until tested.

## Workflow

Confirm current approved boss rounds and properties. Specify each phase's HP, speed, shell transitions, triggers, immunities, telegraphs, duration and reward. Give players an achievable response using resources available before the round; avoid hidden unavoidable failure and compulsory single builds. Resolve phase transitions and rewards once in simulation, including simultaneous damage and co-op. Distinguish visuals from hitboxes and status effects. Test threshold crossing, burst damage, leaks, pause, fast-forward, retry and freeplay. Compare multiple viable strategies and document exact difficulty assumptions.

## Completion gate

Record baseline, changes, reproducible checks, observed results and unresolved risks. Do not claim unavailable tests passed or deploy without authorization.

## References

- Local tower-defense skill and TD-SKILLS.md.
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/game-bosses/SKILL.md
- https://doc.babylonjs.com/
- https://gameprogrammingpatterns.com/
