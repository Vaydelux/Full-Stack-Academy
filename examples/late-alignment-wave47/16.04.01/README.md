# 16.04.01 — Atomic intent and relay failure recovery

Edit starter.mjs and run node --test examples/late-alignment-wave47/16.04.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior PostgreSQL test checks commit/abort but not failed publication and stable relay ID.

Remaining: SQLite local supplement; live queue relay/crash and PostgreSQL locking remain separate.
