# 16.03.07 — Exhausted attempts

Edit `starter.mjs`, retaining its `solve` interface. Use Node 24 and the pinned dependencies in examples/p5-distributed-runtime. Start dedicated disposable loopback Redis/PostgreSQL instances as described by the existing runtime guard; never point at shared or production infrastructure. Run from the root:

```bash
node --test examples/p5-distributed-runtime/learner-wave34/16.03.07/acceptance.test.mjs
```

The default exercises the editable starter. Operator redrive monitoring pending. Passing is partial local learner evidence only, not production or human assessment approval.
