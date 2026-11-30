# 20.03.07 — Incident-ready release gate

Edit `starter.mjs`, retaining the exported `solve` interface. From the repository root with Node 24.11.1 on Linux:

```bash
node --test examples/p6-learner-wave37/20.03.07/acceptance.test.mjs
```

Use synthetic, authorized local fixtures only. The default tests the editable starter, not the reference answer. Decision model; incident drill and operator signoff pending. Partial local acceptance is not human grading or publication approval.
