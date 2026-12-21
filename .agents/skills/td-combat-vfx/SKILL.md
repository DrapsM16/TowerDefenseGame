---
name: td-combat-vfx
description: Create readable projectile, impact, laser, status and ability effects without changing combat rules.
---

# td combat vfx

Read AGENTS.md, BUILD.md, current implementation and the local game-feel skill. Preserve Babylon.js, deterministic simulation, approved design and saves. Treat targets as hypotheses until tested.

## Workflow

Trace authoritative attack and hit events; give each resolved event a stable ID, tick, source, target and position. Render effects from these events without applying damage twice. Define anticipation, travel, contact, decay and cleanup; distinguish hit, miss, immunity, armor, slow and detection cues. Attach emitters to model sockets; use pooled Babylon particles, beams and meshes. Cap simultaneous effects and avoid obscuring enemies, tracks or UI. Provide reduced-motion and low-quality variants. Test dense rounds, pause/speed changes, replay and co-op; verify identical damage/state hashes and no lingering effects.

## Completion gate

Record baseline, changes, reproducible checks, observed results and unresolved risks. Do not claim unavailable tests passed or deploy without authorization.

## References

- Local game-feel skill and TD-SKILLS.md.
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/game-vfx/SKILL.md
- https://doc.babylonjs.com/
- https://gameprogrammingpatterns.com/
