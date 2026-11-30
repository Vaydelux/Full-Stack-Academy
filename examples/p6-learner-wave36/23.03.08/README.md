# 23.03.08 — Crash/replay tenant isolation

Edit `starter.mjs` while retaining the exported `solve` interface. From the repository root with Node 24.11.1:

```bash
node --test examples/p6-learner-wave36/23.03.08/acceptance.test.mjs
``

Only trusted synthetic local code and fixtures. The default tests the learner's editable file, not the reference solution. Actual journal crash/replay and tenant effects; external broker/network partitions pending. Partial local acceptance is not human grading or publication approval.
