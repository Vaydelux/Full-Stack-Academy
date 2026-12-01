# 27.04.07 — Restored capstone tenant integrity

Run the failing starter with `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave50/27.04.07/acceptance.test.mjs` and repair its observable behavior. Run the reference solution with `node --test examples/late-alignment-wave50/27.04.07/acceptance.test.mjs`. Use Node 24.11.1. Inspect the assertions, reproduce the negative observation, and explain the trust or persistence boundary before comparing the solution.

Scope: Actual SQLite backup/restore and tenant composite foreign-key check; production backup drill remains.

Synthetic data only. No publication, external provider qualification, or course credit.
