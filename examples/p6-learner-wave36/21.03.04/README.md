# 21.03.04 — Read-only restore verification

Edit `starter.mjs` while retaining the exported `solve` interface. From the repository root with Node 24.11.1:

```bash
node --test examples/p6-learner-wave36/21.03.04/acceptance.test.mjs
``

Only trusted synthetic local code and fixtures. The default tests the learner's editable file, not the reference solution. Real isolated SQLite backup/restore; offsite and WAL recovery pending. Partial local acceptance is not human grading or publication approval.
