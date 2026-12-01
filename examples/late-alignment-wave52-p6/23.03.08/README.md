# 23.03.08 — Reliable integration retains outbox until acknowledgment

Use Node 24.11.1. Reproduce the starter failure with `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave52-p6/23.03.08/acceptance.test.mjs`. Repair the observable behavior and compare the reference solution by running the same test without the flag. Explain remaining verification.

Actual SQLite durable outbox and loopback transport; distributed broker remains.

Synthetic fixtures only; no publication or credit.
