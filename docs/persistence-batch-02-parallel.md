# Persistence batch 02 parallel qualification

Previous advanced four-topic partial runtime run 46258849248 passed. P1 run 46258849250 failed at published RHF browser lab: Cannot find module vite. Root cause: nested React npm ci ran after verify:offline, which now executes published browser-backed labs. Move locked nested installation before the offline gate; no test skipped.

Run PostgreSQL 12.04–12.05 supplemental runtime and rehearsal, Prisma 13.02 exact eight-topic acceptance, and disposable Supabase runtime on independent runners against the same PR head. These are evidence collection, not complete topic acceptance for all 80 topics. Existing branch-specific Supabase workflow is retargeted to the active PR branch; no production credentials or deployment. Remaining advanced Prisma migration, multi-schema, telemetry and drift topics need exact acceptance; Supabase and PostgreSQL manual obligations remain. Publication count remains 410.
