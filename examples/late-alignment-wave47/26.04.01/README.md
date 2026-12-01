# 26.04.01 — Tenant-scoped audit query and export revocation

Edit starter.mjs and run node --test examples/late-alignment-wave47/26.04.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior read-only audit projection omits tenant filters, cursor and export permission.

Remaining: Local SQL query model; API/browser and independently reviewed access policy separate.
