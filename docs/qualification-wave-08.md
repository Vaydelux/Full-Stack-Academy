# Wave 08 — integrated runtime and security qualification

This wave uses one reviewed source head and a shared explicit trigger (`docs/qualification-wave.json`) instead of unrelated incremental pushes. The manifest inventories 18 existing/new workflows and 106 expected independent jobs; hosted scheduler quotas may queue jobs. Existing isolated runners, read-only permissions and artifact collection remain in place. Only the dedicated review branch is targeted by this commit. No deployment, release adoption, human attestation or production credentials.

- P1/P2 and P3 integrated/browser and isolated PostgreSQL, performance/operations, replication and PITR.
- P4: Prisma setup/data/advanced/history/multi-schema, eight disposable Supabase suites, four source contract groups, combined overlay and acceptance ledger.
- P5: six database suites, distributed service gate; P5–P7 phase-wide and 50 partial topic exercise jobs.
- Security: root runtime/full audit and five independent workspace runtime/full audits (including the previously omitted Prisma lock). Root exception superseded by verified zero-finding report at 2e19c93; fresh audit pending.
- Receipt binding: recursively discovered literal relative static import/re-export paths, plus explicit fixture paths, for all 50 modules. This is lexical discovery, not a complete runtime dependency graph; dynamic paths, generated files, subprocesses and external packages are not inferred. Separate lock audits and exact checkout SHA remain essential.

Acceptance: inspect every workflow's exact source SHA and job result; retain artifacts and classify failures. Do not label partial receipts as full runtime qualification. Native signed builds/devices, external providers, legal compliance, production capacity, remaining full lab contracts and independent human acceptance are still outstanding. This manifest is a request, not a receipt; no new results exist until GitHub Actions completes.
