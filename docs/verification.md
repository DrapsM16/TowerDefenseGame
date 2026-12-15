# Benchy campaign verification

- TypeScript, Biome, production and standalone builds passed. Vite flags a large Babylon bundle.
- All 18 simulation tests passed. A fresh one-life profile cleared rounds 1–100 under normal XP, placement and purchase rules and entered 101. Tests cover healing, splitting, scanning, plates, research, reserved capstones, bosses, deterministic generation and migration.
- Production preview passed the Chromium smoke test including profile switches, persistent audio and motion settings, placement and offline reload.
- The standalone HTML ran in Chromium at 960×540. The test checked 15 research cells, hovered Eagle Eye and researched and installed Long Reach. The accelerated match cleared Easy with 200 lives and 7,270 g, continued to 41 and restarted. An undefended run lost on round 8. No browser errors were reported.
- The sandbox stress check used 50 towers and software WebGL. The short sample included frame times up to 150 ms. Sustained late-game frame rates, audio quality, other browsers and the difficulty curve need human playtesting. The preview demonstrates individual upgrades with illustrative attacks.
