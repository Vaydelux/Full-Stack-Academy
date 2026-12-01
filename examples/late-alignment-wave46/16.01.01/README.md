# 16.01.01 — Derived cache freshness and scope

Edit starter.mjs, then run node --test examples/late-alignment-wave46/16.01.01/acceptance.test.mjs from the repository root using Node 24.11.1. The reference solution is deliberately separate.

Original gap: Existing shared cache test proves a hit but omits tenant separation and invalidation.

Remaining: This supplement is an in-memory model; real Redis failover, fallback capacity and workload remain separate.
