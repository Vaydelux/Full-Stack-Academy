# 26.02.01 — Subscription state and exact cutoff

Edit starter.mjs, then run node --test examples/late-alignment-wave46/26.02.01/acceptance.test.mjs from the repository root using Node 24.11.1. The reference solution is deliberately separate.

Original gap: Existing ordered event test omits exact access cutoff and unknown/trial state policy.

Remaining: Synthetic policy explicitly denies trial until separately authorized; real provider signature and reconciliation remain unverified.
