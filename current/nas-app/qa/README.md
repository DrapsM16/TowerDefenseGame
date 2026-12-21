# 0.9.1 co-op regression checks

Run from current/nas-app with Node 22 and Python 3.10+. No player data required.

```
node qa/simulation.cjs
python -B -c "import sys,runpy;sys.path.insert(0,'app');runpy.run_path('qa/test_replay.py')"
```

The simulation extracts the bundled game code. Update its delimiters if the bundle changes. It checks legacy profile expansion, advances 11 maps × 4 targets through round 101 with extra lives and checks 1,088 legal stat combinations. The final 11 rows report cleared rounds capped at 40 for tower IDs 0, 1, 10, 18 and 19, using Final starting resources, unlocked research and one fixed upgrade order. These are opening probes, not victory or balance certification.

Guest commands with a request ID retain the last 256 receipts per player per match. Identical retries return the original sequence even after acknowledgment. Different payloads with the same ID conflict. Legacy clients and separate manual resubmissions after completion are outside this guarantee.

Two browser origins with separate sessions tested room creation, joining, starting, replay, mock snapshot delivery and rejoining with 60 ms added server delay. Full wallet settlement, host migration under loss and physical mobile performance remain unverified. The visual and Laser Cutter experiments were excluded. No deployment.
