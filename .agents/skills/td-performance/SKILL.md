---
name: td-performance
description: Profile and optimize Babylon.js simulation and rendering, especially dense late rounds and co-op FPS.
---

# td performance

Read AGENTS.md, BUILD.md, current implementation and the local performance-optimization skill. Preserve Babylon.js, deterministic simulation, approved design and saves. Treat targets as hypotheses until tested.

## Workflow

Capture identical seeded rounds 34, 60, 75, 100 and freeplay with device, resolution, quality, enemy count, p50/p95 frame time, draw calls, active meshes, triangles and memory. Separate simulation, network, DOM and GPU costs using browser profiles and Babylon instrumentation. Target 60 FPS desktop and 30 FPS mobile as provisional budgets, not verified results. Pool projectiles and effects, instance repeated geometry where compatible, reuse materials, reduce allocations, throttle noncritical HUD updates and cull decoration. Preserve fixed-step ticks, damage and targeting; never change simulation speed to hide rendering problems. Compare same-seed state hashes and frame-time distributions before/after; report hardware and limitations.

## Completion gate

Record baseline, changes, reproducible checks, observed results and unresolved risks. Do not claim unavailable tests passed or deploy without authorization.

## References

- Local performance-optimization skill and TD-SKILLS.md.
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/optimize-threejs-games/SKILL.md
- https://doc.babylonjs.com/
- https://gameprogrammingpatterns.com/
