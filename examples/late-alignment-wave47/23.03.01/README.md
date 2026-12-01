# 23.03.01 — Rejected command never emits success event

Edit starter.mjs and run node --test examples/late-alignment-wave47/23.03.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior journal test only processes a valid amount.

Remaining: Pure command handler; transactional event persistence and broker delivery separate.
