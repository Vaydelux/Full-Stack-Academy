# 18.02.06 — Mail idempotency conflict

Run the failing starter with `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave50/18.02.06/acceptance.test.mjs` and repair its observable behavior. Run the reference solution with `node --test examples/late-alignment-wave50/18.02.06/acceptance.test.mjs`. Use Node 24.11.1. Inspect the assertions, reproduce the negative observation, and explain the trust or persistence boundary before comparing the solution.

Scope: SQLite unique send key and payload comparison; provider delivery is unverified.

Synthetic data only. No publication, external provider qualification, or course credit.
