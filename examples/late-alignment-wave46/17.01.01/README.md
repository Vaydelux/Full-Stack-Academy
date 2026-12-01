# 17.01.01 — Loopback SSE publication and disconnect

Edit starter.mjs, then run node --test examples/late-alignment-wave46/17.01.01/acceptance.test.mjs from the repository root using Node 24.11.1. The reference solution is deliberately separate.

Original gap: Existing exercise checks content type but not live event delivery or subscriber removal.

Remaining: The existing service is GET-only; a separate synthetic POST adapter is used. Proxy and actual browser behavior remain unqualified.
