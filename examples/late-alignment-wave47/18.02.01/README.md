# 18.02.01 — Suppressed promotions never invoke delivery

Edit starter.mjs and run node --test examples/late-alignment-wave47/18.02.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior outbox test does not count provider calls.

Remaining: Synthetic delivery callback; no email sent or legal compliance claim.
