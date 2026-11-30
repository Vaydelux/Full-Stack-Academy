# 20.04.06 — Idempotent desired state reconciliation

Edit `starter.mjs`, retaining the exported `solve` interface. From the repository root with Node 24.11.1 on Linux:

```bash
node --test examples/p6-learner-wave37/20.04.06/acceptance.test.mjs
```

Use synthetic, authorized local fixtures only. The default tests the editable starter, not the reference answer. Diff model; actual OpenTofu sandbox pending. Partial local acceptance is not human grading or publication approval.
