---
name: td-ui-design
description: Design and implement the DrapsLabs Defense game HUD, tower cards, upgrades, lobbies, settings and end-of-game results. Use for visual interface layout, typography, hierarchy, tokens, animation and responsive controls.
---

# DrapsLabs Defense — UI Design System

Read the current screens, components, gameplay screenshots and `game-ui-ux`. Respect the existing industrial/machine brand and Babylon.js viewport. Do not force a generic glass dashboard over gameplay.

## Design sequence
1. Identify the player's primary task and information priority for the specific screen. Define one clear focal action; draw a rough information hierarchy before adding effects.
2. Use a compact token system: typography roles, icon size, spacing scale, contrast pairs, borders, shadows, highlights, animation duration and consistent disabled/hover/selected states. Save tokens in the project's existing style system, not duplicate theme CSS.
3. In-game HUD: lives, filament currency, wave progress and speed/pause stay instantly scannable. Tower picker shows role and cost; selection inspector shows current stats, targeting, upgrade paths, next price and exact change. Ability buttons need cooldown/readiness state.
4. Preserve the maximum usable placement area. Prefer edge-anchored responsive panels that avoid the pointer/touch target, and keep the playfield visible when buying/upgrading.
5. Show price affordability, damage/ability properties, ghostprint detection, targeting limitations and ownership honestly. Keep numbers consistent with simulation data.
6. Use machine-informed motion sparingly: pressed states, gear/rivet feedback, focus transitions, contextual 3D model previews. Provide reduced-motion behavior and clear keyboard focus.
7. Inspect 1920×1080, 1280×720, 1024×600 and narrow touch screens in real browser captures. Check overlay collisions, modal clipping, tap sizes, contrast, long labels and gameplay underneath.
8. Audit for generic AI patterns: unnecessary glass, neon gradients, repeated cards, weak grouping, excessive corner ornaments and incoherent type. Do not remove deliberate industrial styling.

## Acceptance
Screenshot comparison at same viewport, tested button/focus navigation, visible affordability and action feedback, responsive legibility, no unintended camera/input blocking.

References:
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/design-glass-game-hud/SKILL.md
- https://github.com/MengTo/Skills/blob/main/agent-skills/ui/no-ai-design-slop/SKILL.md
- https://github.com/MengTo/Skills/blob/main/agent-skills/ui/design-first-ui-prompting/SKILL.md
