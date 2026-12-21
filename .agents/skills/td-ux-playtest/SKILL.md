---
name: td-ux-playtest
description: Evaluate and improve DrapsLabs Defense player experience, onboarding, gameplay readability, tower placement, upgrades, multiplayer lobby, progression, settings and mobile accessibility with real task-based tests.
---

# DrapsLabs Defense — UX Playtest

Use `game-ui-ux`, `web-game-playtest` and the actual running game. UI appearance alone is not UX proof.

## Player journey
Exercise: first launch → map/difficulty → solo or co-op lobby → tower selection → placement → wave start → target/upgrade → ability → mid-game pause/settings → loss/restart or win/results → return and resume/save where supported.

## Examine friction
- Can a first-time player predict where a Benchy goes, which machines counter its properties and whether an upgrade is affordable?
- Can users distinguish selection from placement, anchored liquid-tower repositioning from dragging, and errors from inactive states?
- Are tower costs, ranges, role groupings, cooldown rings and damage/pop counters observable without opening several unrelated menus?
- Does co-op clearly identify tower ownership, split earnings, transfer currency, room state and connection failures? Test two clients and latency/reconnect without pretending a local one-client test proves multiplayer.
- Can touch users place a tower without obscuring the target, pan/zoom intentionally and access all modal controls?

## Test protocol
1. Write a short task and expected state transition for each critical flow.
2. Use reproducible saves and seeds; test keyboard/mouse and touch viewport variants.
3. Record input → visible response → resulting simulation state, screenshots and console failures. Capture recovery from mistakes.
4. Prioritize fixes by severity, frequency and player impact; separate discoverability issues from gameplay balance.
5. Implement narrow fixes, then repeat original scenarios and one neighbouring regression scenario.

## Acceptance
A complete tested session, first-time-user friction findings, no trapped focus/hidden critical buttons, readable status at gameplay zoom, saved evidence and a list of unresolved issues.

References:
- https://github.com/MengTo/Skills/blob/main/agent-skills/game-development/test-playable-web-games/SKILL.md
- Existing local `game-ui-ux`, `web-game-playtest`, `input-systems`.
