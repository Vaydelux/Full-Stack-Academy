# 24.02.08 — Offline edits replay after restart

Run the failing starter with `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave50/24.02.08/acceptance.test.mjs` and repair its observable behavior. Run the reference solution with `node --test examples/late-alignment-wave50/24.02.08/acceptance.test.mjs`. Use Node 24.11.1. Inspect the assertions, reproduce the negative observation, and explain the trust or persistence boundary before comparing the solution.

Scope: Actual SQLite persistent pending edits and deduplication; device and remote conflict resolution remain.

Synthetic data only. No publication, external provider qualification, or course credit.
