# 16.03.01 — Order commit independent of receipt delivery

Edit starter.mjs and run node --test examples/late-alignment-wave47/16.03.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior BullMQ test doubles a value; no order state or pending receipt.

Remaining: Local SQLite transaction model only; actual broker/provider failure and recovery separate.
