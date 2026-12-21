---
name: td-map-editor
description: Build a private draft-based map authoring and validation tool for Babylon.js.
---

# td map editor

Read AGENTS.md, BUILD.md, current implementation and the local level-design skill. Preserve Babylon.js, deterministic simulation, approved design and saves. Treat targets as hypotheses until tested.

## Workflow

Inspect authoritative map schema and runtime builder. Derive a versioned editable document with stable IDs, path control points, buildable/liquid zones, blockers, props, spawn/exit and camera settings. Provide snap, selection, layer visibility, undo/redo, inspector and import/export. Validate path continuity, self-intersections where prohibited, placement overlap, bounds, liquid rules and schema versions. Preview through the same runtime adapters; isolate drafts from production and saves. Export proposals only; integrate reviewed data through normal tests and release process. Keep editor access private and validate imported data; never execute imported code or expose secrets. Test round-trip export, invalid drafts and recovery.

## Completion gate

Record baseline, changes, reproducible checks, observed results and unresolved risks. Do not claim unavailable tests passed or deploy without authorization.

## References

- Local level-design skill and TD-SKILLS.md.
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/build-game-map-editor/SKILL.md
- https://doc.babylonjs.com/
- https://gameprogrammingpatterns.com/
