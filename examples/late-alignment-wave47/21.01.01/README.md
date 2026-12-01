# 21.01.01 — Nested logging context and exception projection

Edit starter.mjs and run node --test examples/late-alignment-wave47/21.01.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior test omits nested exception context and emitted exception fields.

Remaining: Actual Pino instrumentation still requires separate evidence.
