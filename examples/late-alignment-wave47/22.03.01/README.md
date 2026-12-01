# 22.03.01 — Public cache purge and private cart isolation

Edit starter.mjs and run node --test examples/late-alignment-wave47/22.03.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior proxy only returns public versions, no private cart or cache headers.

Remaining: Loopback proxy only, not CDN or browser cache provider.
