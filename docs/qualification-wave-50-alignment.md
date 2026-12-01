# Wave 50 supplemental acceptance candidate

34 distinct previously uncovered topics across P5–P7. The red/green matrix requires intentional assertion failure in the starter and success in the solution. Receipts must bind manuscript, exact commit and file digests before any catalog update. No new qualification is asserted by this document.

| Topic | Exercise | Remaining boundary |
|---|---|---|
| 16.01.04 | Tenant-local cache invalidation | Local Map and authoritative store; Redis invalidation and cross-process races remain. |
| 16.01.05 | Coalesced loader with generation fence | Controlled asynchronous local cache; distributed locking remains. |
| 16.01.06 | Validated tenant cache keys | Local cache-key construction; production authorization remains separate. |
| 16.01.07 | Hit ratio and loader observations | Local asynchronous counters; external metrics and Redis telemetry remain. |
| 16.01.08 | Hot read stale-fill race | Controlled local cache update race; multi-process Redis remains. |
| 16.03.04 | Bounded retry and terminal dead state | Deterministic job scheduler with logical time; BullMQ retry scheduling remains. |
| 16.03.05 | Durable due-job selection | Actual SQLite close/reopen and controlled timestamps; distributed clock and BullMQ remain. |
| 16.03.06 | Transactional job deduplication | Actual SQLite transaction and unique identity; external side effects still need idempotency. |
| 16.03.07 | Safe poison-job visibility | SQLite dead-letter metadata; no provider delivery or production observability. |
| 16.03.08 | Durable email dispatch state | SQLite local outbox and fake transport; provider delivery and real workers remain. |
| 17.01.04 | Tenant-bound event subscription | Actual loopback HTTP transport with synthetic authenticated session; hosted Realtime remains. |
| 17.01.07 | Deduplicated event replay | Local durable SQLite event identity; real broker ordering remains. |
| 18.02.06 | Mail idempotency conflict | SQLite unique send key and payload comparison; provider delivery is unverified. |
| 18.04.08 | Raw-byte signed webhook and replay protection | Actual HMAC and SQLite uniqueness with synthetic secret; real provider contract remains. |
| 19.03.04 | Rollback test database transaction | Actual SQLite transaction; Nest and PostgreSQL fixture integration remains. |
| 19.03.05 | Migration preserves existing records | Actual SQLite transactional migration; Prisma/PostgreSQL migration and deploy locks remain. |
| 20.03.04 | Readiness versus liveness probes | Actual loopback HTTP and injected dependency health; orchestrator routing remains. |
| 21.02.04 | Circuit breaker open and half-open | Deterministic clock and asynchronous failing dependency; real shared breaker telemetry remains. |
| 21.02.05 | Abort propagation and retry deadline | Actual AbortSignal with deterministic already-aborted case; network/provider timeout remains. |
| 21.02.06 | Bounded concurrent work admission | Actual concurrent promises with controlled release; distributed queue/backpressure remains. |
| 21.02.07 | Degradation does not bypass authorization | Actual loopback HTTP degraded optional dependency; live dependency outages remain. |
| 21.03.04 | Backup snapshot and restoration | Actual SQLite backup and restored database; offsite encryption, RPO/RTO and production recovery remain. |
| 22.02.05 | Conditional HTTP ETag and representation changes | Actual HTTP and content-derived ETag; shared-cache behavior remains. |
| 22.02.06 | Gzip content negotiation and round trip | Actual zlib compression; external proxy behavior and CPU benchmarks remain. |
| 23.03.04 | Atomic idempotent consumer effect | Actual SQLite atomic inbox and balance update; broker delivery guarantees remain. |
| 24.02.04 | Stable cursor for partial sync | Actual SQLite cursor ordering; remote synchronization transport remains. |
| 24.02.05 | Tombstones prevent stale resurrection | Actual SQLite revision guard; cross-device conflict semantics remain. |
| 24.02.08 | Offline edits replay after restart | Actual SQLite persistent pending edits and deduplication; device and remote conflict resolution remain. |
| 24.03.06 | Parameterized local SQLite storage | Actual SQLite file and persistence; Tauri plugin and encrypted storage remain. |
| 25.01.07 | Data-quality assertions over events | Actual SQLite event checks for nulls and duplicate IDs; warehouse dbt execution remains. |
| 26.02.05 | Usage metering idempotent aggregation | Actual SQLite meter events; provider billing and reconciliation remain. |
| 26.03.05 | Versioned authenticated encryption | Actual AES-GCM with synthetic keys and version lookup; KMS, custody and rotation policy remain. |
| 27.03.07 | Tenant-scoped append-only audit projection | Actual SQLite audit rows and restricted projection; tamper-evident external storage remains. |
| 27.04.07 | Restored capstone tenant integrity | Actual SQLite backup/restore and tenant composite foreign-key check; production backup drill remains. |
