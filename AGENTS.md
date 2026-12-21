# DrapsLabs Defense

Start with BUILD.md and docs/workbench.png. Babylon.js is the chosen engine. Use the project-local .agents/skills/router/SKILL.md and its references/custom-engines.md for routing. For iteration use game-loop, for browser verification use web-game-playtest, and for art direction use game-visuals. Keep upstream examples separate from production code. Treat bundled scripts as optional third-party tools and inspect them before running. See .agents/skills/SOURCE.md for provenance.

For project-specific Codex workflows, consult .agents/skills/TD-SKILLS.md. Use td-balance-lab for numerical tuning, td-model-design for machines and enemies, td-ui-design for interface visuals, td-ux-playtest for player experience, and td-wave-design for encounters. Combine with existing skills rather than duplicating them. These instructions do not change the chosen engine or authorize deployment.

For additional specialist tasks use the routing table in TD-SKILLS.md (performance, networking, automated QA, mobile, art direction, VFX, environment, bosses, animation, progression, audio and map editor). Select only relevant skills; measure before optimizing and verify gameplay independently of rendering. Report unavailable tests explicitly.
