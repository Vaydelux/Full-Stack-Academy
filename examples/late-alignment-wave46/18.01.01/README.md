# 18.01.01 — Image screening and quarantine

Edit starter.mjs, then run node --test examples/late-alignment-wave46/18.01.01/acceptance.test.mjs from the repository root using Node 24.11.1. The reference solution is deliberately separate.

Original gap: Existing upload uses a PDF sample and status codes only; lacks declared MIME mismatch and quarantine visibility.

Remaining: Signature screening is not decoding or malware detection; actual storage/streaming and interrupted cleanup remain separate.
