# Workbench 2.0 Machine Shop

From prototypes/workbench run `python build.py export` for Workbench-Machine-Shop.html or `python build.py` for http://127.0.0.1:18766/. Uses Babylon and simulation code from the bundled NAS app in this checkout.

Choose Models to inspect 17 machines, three paths per tower and three Tier 6 concepts. Build base starts placement. Space toggles play, Z changes zoom and Escape cancels. Demo opens a staged wave. New run starts fresh.

Local visual prototype only. No account, multiplayer or save integration. Shared upgrade parts illustrate progression. Fusion previews and active ability controls are outside playable scope.

Open /test on the local server to generate wide.png, detail.png and check.txt. Expect 275 configurations, 17 placements and no errors. Each tower gets one first-path upgrade and 320 simulation steps. This smoke test does not measure balance, damage or frame rate.
