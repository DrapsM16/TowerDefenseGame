# DrapsLabs Defense — curated Codex skills

Project-specific additions, December 2026. These supplement—not replace—the existing .agents/skills/ library.

| Request | Load |
| --- | --- |
| Pricing, DPS, economy, tower paths, hero power or difficulty | td-balance-lab + tower-defense |
| Tower/Benchy model, silhouette, upgrade visuals, props or GLB | td-model-design + game-visuals / create-game-assets |
| HUD/menu layout, visual hierarchy or appearance | td-ui-design + game-ui-ux |
| Usability, co-op flow, mobile interaction or player journey | td-ux-playtest + web-game-playtest |
| Wave/enemy/boss/map challenge design | td-wave-design + tower-defense |

## Sources and adaptation
These five skills are original project-specific workflows based on current design goals and general best practices. Studied open-source material: MengTo/Skills (MIT), notably design-game-encounters, build-hybrid-game-assets, character-turnaround-sheet, design-glass-game-hud, test-playable-web-games, no-ai-design-slop and design-first-ui-prompting. Links appear in each skill. These are not verbatim copies of upstream files; do not imply its Three.js examples or third-party scripts are installed.

Upstream: https://github.com/MengTo/Skills
Existing library: `.agents/skills/SOURCE.md` (gamedev-skills/awesome-gamedev-agent-skills, Apache-2.0).

## Project guardrails
- Read AGENTS.md and BUILD.md before project edits.
- Babylon.js, not Three.js; portable methods are adapted to current engine.
- Test simulated state and actual browser UX independently.
- Preserve existing work, assets and saves. Never modify production or deploy merely to test new skills.
- Skill files provide instructions; they do not prove runtime functionality or change ChatGPT's globally installed plugins.
