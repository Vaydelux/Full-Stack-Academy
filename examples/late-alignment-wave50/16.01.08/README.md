# 16.01.08 — Hot read stale-fill race

Run the failing starter with `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave50/16.01.08/acceptance.test.mjs` and repair its observable behavior. Run the reference solution with `node --test examples/late-alignment-wave50/16.01.08/acceptance.test.mjs`. Use Node 24.11.1. Inspect the assertions, reproduce the negative observation, and explain the trust or persistence boundary before comparing the solution.

Scope: Controlled local cache update race; multi-process Redis remains.

Synthetic data only. No publication, external provider qualification, or course credit.
