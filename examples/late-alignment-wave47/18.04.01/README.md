# 18.04.01 — Fixed provider destination and credential ownership

Edit starter.mjs and run node --test examples/late-alignment-wave47/18.04.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior scoped token test does not deny arbitrary destinations before transport.

Remaining: Fake transport; actual build secret scan, deadlines and network policy remain separate.
