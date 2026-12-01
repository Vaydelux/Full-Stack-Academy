# Capstone workspace: local teaching model

This dependency-free JavaScript model connects the capstone workbook's API policy, optimistic concurrency, audit and notification exercises. It runs in memory with synthetic identities. It is not a complete web application, actual authentication provider, database transaction, distributed queue or production security implementation.

From the repository root with the Academy Node toolchain:

```sh
node --test tests/capstone-workspace-model.test.mjs
```

Read `workspace.mjs`, then reproduce the tests. Alice is an Alpha editor, Avery an Alpha viewer and Bob a Beta editor. The harness directly supplies trusted synthetic actor identities; never expose that interface to untrusted network callers.

## Worked sequence
1. Create an Alpha task with Alice. Read it as Alice and Avery; attempt to read it as Bob.
2. Update its status with expected version 1; retry with expected version 1 and inspect the conflict.
3. Simulate failed delivery of the resulting event, then replay it twice. Observe the pending event, one logical delivery and the duplicate outcome.
4. Inspect the audit list and confirm denied requests did not appear as successful mutations.

## Extend it
Add a bounded cursor list and an explicit assignment policy. Write a negative test first, then implement the behavior. For the real capstone, replace the model's synthetic identity, in-memory state and simulated consumer with separately tested adapters. Do not infer database atomicity or durable delivery from these synchronous model tests.
