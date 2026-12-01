# 19.04.04 — Exclusive concurrent worker claim

Run `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave51/19.04.04/acceptance.test.mjs` with Node 24.11.1. Diagnose the assertion and repair the starter, then compare with `node --test examples/late-alignment-wave51/19.04.04/acceptance.test.mjs`. Explain positive and negative observations and the remaining boundary.

Actual exclusive filesystem create with competing async callers; database lease separate.

Synthetic fixtures only. No course credit or publication approval.
