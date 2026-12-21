# DrapsLabs Defense — curated Codex skills

Project-specific additions, December 2026. These supplement—not replace—the existing .agents/skills/ library.

| Request | Load |
| --- | --- |
| Pricing, DPS, economy, tower paths, hero power or difficulty | td-balance-lab + tower-defense |
| Tower/Benchy model, silhouette, upgrade visuals, props or GLB | td-model-design + game-visuals / create-game-assets |
| HUD/menu layout, visual hierarchy or appearance | td-ui-design + game-ui-ux |
| Usability, co-op flow, mobile interaction or player journey | td-ux-playtest + web-game-playtest |
| Wave/enemy/boss/map challenge design | td-wave-design + tower-defense |

| Profile and optimize Babylon.js simulation and rendering, especially dense late rounds and co-op FPS. | td-performance + performance-optimization |
| Design and debug co-op rooms, synchronization, latency, reconnect, ownership and split income. | td-networking + game-ai |
| Build deterministic simulation tests, balance regression fixtures and browser end-to-end tests. | td-automated-qa + web-game-playtest |
| Optimize touch interaction, mobile layouts, adaptive quality and browser lifecycle. | td-mobile + input-systems |
| Maintain a coherent original factory-themed visual identity across maps, towers, enemies and menus. | td-art-direction + game-visuals |
| Create readable projectile, impact, laser, status and ability effects without changing combat rules. | td-combat-vfx + game-feel |
| Design factory maps, track geometry, placement space, liquid areas, props and lighting. | td-environment + level-design |
| Design and test readable Benchy boss phases, counterplay, rewards and late-game scaling. | td-boss-design + tower-defense |
| Improve mechanical tower movement, construction, recoil, UI response and game feedback. | td-animation-feel + game-feel |
| Design research XP, hero leveling, achievements, contracts and Tier 6 progression. | td-progression + game-docs |
| Design tower-specific audio, impacts, alerts, music transitions and browser sound performance. | td-audio + audio-design |
| Build a private draft-based map authoring and validation tool for Babylon.js. | td-map-editor + level-design |

## Sources and adaptation
These seventeen skills are original project-specific workflows based on current design goals and general best practices. Studied open-source material: MengTo/Skills (MIT), notably design-game-encounters, build-hybrid-game-assets, character-turnaround-sheet, design-glass-game-hud, test-playable-web-games, no-ai-design-slop and design-first-ui-prompting. Links appear in each skill. These are not verbatim copies of upstream files; do not imply its Three.js examples or third-party scripts are installed.

Upstream: https://github.com/MengTo/Skills
Existing library: `.agents/skills/SOURCE.md` (gamedev-skills/awesome-gamedev-agent-skills, Apache-2.0).

## Project guardrails
- Read AGENTS.md and BUILD.md before project edits.
- Babylon.js, not Three.js; portable methods are adapted to current engine.
- Test simulated state and actual browser UX independently.
- Preserve existing work, assets and saves. Never modify production or deploy merely to test new skills.
- Skill files provide instructions; they do not prove runtime functionality or change ChatGPT's globally installed plugins.

## Specialist routing
Load only relevant skills. Performance and QA own evidence gates; art direction owns visual consistency; networking owns co-op authority; balance and progression own numerical changes. Additional workflows adapt portable techniques from MengTo game VFX, bosses, optimization, mobile, audio, map editor and realism skills; no external scripts installed.
