---
name: td-networking
description: Design and debug co-op rooms, synchronization, latency, reconnect, ownership and split income.
---

# td networking

Read AGENTS.md, BUILD.md, current implementation and the local game-ai skill. Preserve Babylon.js, deterministic simulation, approved design and saves. Treat targets as hypotheses until tested.

## Workflow

Inspect actual transport, authority and protocol before editing; do not assume a server exists. Define versioned command envelopes, player IDs, sequence numbers, ticks, validation and authoritative ownership. Make purchase, upgrade, sale, transfer and reward processing atomic and idempotent; reject unauthorized actions. Use ordered commands, deterministic RNG and periodic state hashes where supported; resync from validated snapshots and replay only unacknowledged commands. Separate visual interpolation from simulation. Test two independent clients with latency, jitter, disconnect/reconnect, duplicate/out-of-order messages, host departure and incompatible versions. Verify shared lives, split income, tower ownership and round completion. Never expose credentials or trust client-submitted balances. Report measured latency and desync evidence; distinguish local loopback from internet testing.

## Completion gate

Record baseline, changes, reproducible checks, observed results and unresolved risks. Do not claim unavailable tests passed or deploy without authorization.

## References

- Local game-ai skill and TD-SKILLS.md.
- https://doc.babylonjs.com/
- https://gameprogrammingpatterns.com/
