# 23.04.04 — Durable duplicate effect

Edit `starter.mjs`, retaining the exported `solve` interface. From the repository root with Node 24.11.1 on Linux:

```bash
node --test examples/p6-learner-wave37/23.04.04/acceptance.test.mjs
```

Use synthetic, authorized local fixtures only. The default tests the editable starter, not the reference answer. Actual SQLite dedupe; actual NATS/Kafka pending. Partial local acceptance is not human grading or publication approval.
