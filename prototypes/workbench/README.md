# Workbench visual prototype

From prototypes/workbench run `python build.py export` to generate Workbench-2.0.html. Open that file in a WebGL-capable browser. No backend or account is required. The generator extracts Babylon.js and the existing simulation from the bundled NAS client at this revision.

Run `python build.py` and visit http://127.0.0.1:18762/ for local preview. The /test page captures two canvas frames and runs a placement and wave smoke test. Results are written in this directory. The normal build omits these test calls.

Resume starts a staged wave 12. New run starts at wave 1. Keys 1–3 choose a tower. Space starts or pauses. Z zooms and dragging pans while zoomed. Escape cancels. Select a tower to upgrade. Research is unlocked for the demo.

Scope includes Workbench, three towers, procedural geometry and a painted conveyor surface. No production save writes, accounts, multiplayer, sound or menu overhaul.
