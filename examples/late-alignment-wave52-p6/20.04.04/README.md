# 20.04.04 — DNS cache transition honors TTL

Use Node 24.11.1. Reproduce the starter failure with `ACADEMY_LEARNER_MODE=starter node --test examples/late-alignment-wave52-p6/20.04.04/acceptance.test.mjs`. Repair the observable behavior and compare the reference solution by running the same test without the flag. Explain remaining verification.

Controlled clock and synthetic DNS records; real DNS and CDN propagation remain.

Synthetic fixtures only; no publication or credit.
