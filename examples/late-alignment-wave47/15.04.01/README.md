# 15.04.01 — Trusted audit actor and safe fields

Edit starter.mjs and run node --test examples/late-alignment-wave47/15.04.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior test verifies an anchor, not event identity, denied outcomes or secret exclusion.

Remaining: SQLite append-only trigger is a local demonstration, not actual database privilege isolation.
