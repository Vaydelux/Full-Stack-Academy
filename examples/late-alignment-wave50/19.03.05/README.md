# 19.03.05 — Migration preserves existing records

Run the failing starter with `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave50/19.03.05/acceptance.test.mjs` and repair its observable behavior. Run the reference solution with `node --test examples/late-alignment-wave50/19.03.05/acceptance.test.mjs`. Use Node 24.11.1. Inspect the assertions, reproduce the negative observation, and explain the trust or persistence boundary before comparing the solution.

Scope: Actual SQLite transactional migration; Prisma/PostgreSQL migration and deploy locks remain.

Synthetic data only. No publication, external provider qualification, or course credit.
