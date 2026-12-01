# Late topic exercise batch 07 — final 152-topic map

## Scope

Added topic-specific exercise files for the final 19 unmapped P5–P7 modules. The late-phase inventory now has 399 nonhistorical topic IDs mapped to 50 independent module jobs; historical published identity lesson 15.02.04 remains excluded from duplicate qualification.

| Module | Topic coverage | Exercise focus |
|---|---:|---|
| 17.02 | 8 | Durable notifications, preferences, provider adapters, fan-out, quiet hours and delivery retries |
| 17.03 | 8 | Optimistic edits, version conflicts, presence leases, merge behavior, ACLs and offline replay |
| 18.03 | 8 | FTS5, trigram postings, relevance, tenant filters, index synchronization and search analytics |
| 19.02 | 8 | React 19 rendering, Testing Library, user-event, loopback fetch, validation, DOM regression and keyboard behavior |
| 19.04 | 8 | Bounded HTTP load, p95, SQLite workload, worker concurrency, fault injection, security and SLO checks |
| 21.03 | 8 | Incident records, runbooks, log retention, SQLite backup/restore, RPO/RTO and capacity planning |
| 24.01 | 8 | Capacitor bridge boundaries, lifecycle, permissions, token encryption and native release gate |
| 24.03 | 8 | Tauri command permissions, DTO validation, path traversal, Ed25519 updates and local persistence |
| 24.04 | 8 | Mobile touch geometry, consent, background policy, deep links, accessibility and offline queue |
| 25.01 | 8 | OLTP/OLAP, SQL aggregation, event idempotency, warehouse schema and data quality |
| 25.02 | 8 | AI adapter contracts, budgets, tool allowlists, vector math, chunking, evaluation and citations |
| 25.03 | 8 | Coordinate validation, indexed bounding boxes, distance, geofences and privacy precision |
| 25.04 | 8 | Private media files, HLS manifest checks, process argument isolation, signed capabilities, moderation and worker leases |
| 26.03 | 8 | Data inventory, consent, export/delete, encryption, residency and retention review |
| 27.01 | 8 | Requirements, ADR, information architecture, design tokens, SEO, auth boundary and browser accessibility |
| 27.02 | 8 | API contracts, module boundaries, relational constraints, repository scope, synthetic JWT verification and HTTP integration |
| 27.03 | 8 | CRUD pagination, bounded uploads, queue idempotency, cache invalidation, SSE, FTS and append-only audit |
| 27.04 | 8 | Environment validation, CI gates, release/rollback, safe logs, topology, performance and backup/restore |
| 27.05 | 8 | Security findings, fault recovery, architecture tradeoffs, API documentation, cost, portfolio and final assessment |
| **Total** | **152** | **19 modules** |

## Evidence boundaries

- The earlier 247 topic-specific receipts passed all 31 module jobs at exact head 201558e.
- All 399 mapped topics, including the final 152, passed the bounded partial exercise matrix on exact source commit `d15e8736e1fb0f03a98523270180501dc32ffdf3`: [run 46327508858](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46327508858), 50/50 jobs and 50 matching unexpired evidence artifacts at inspection. The verifier requires a successful TAP result and exact topic inventory, validates plan fields, and preserves `runtimeQualified: false` and `publicationApproved: false`.
- [Run 46327508777](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46327508777) passed both integrated P1 and independent P2 runtime jobs on the same exact source commit, with both evidence artifacts uploaded.
- [Phase-wide run 46327116715](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46327116715) passed 4/4 on `be666fe`; the only intervening source change was a test variable rename to satisfy lint. [PITR/reading practice](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46326616357) and [strict root audit](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46326616384) passed on `2e19c93`. Do not relabel those earlier runs as exact-head evidence.
- Artifact metadata and job outcomes were inspected; individual archived log contents were not independently downloaded and replayed. Evidence is for the tested commits, not the later documentation-only reconciliation.
- The React test suite installs pinned React 19, Testing Library, user-event and jsdom into a temporary runner directory; it does not claim Vitest or MSW qualification.
- Chromium tests are browser-emulated checks, not native Android/iOS device acceptance.
- SQLite FTS, coordinate bounding-box queries and synthetic vectors are not PostgreSQL FTS/PostGIS/pgvector.
- Capacitor/Tauri models and artifact gates do not build or sign native packages.
- AI, ClickHouse, Meilisearch, Typesense, LiveKit, FFmpeg, cloud deployment and external compliance remain unqualified.
- Every new topic receipt includes SHA-256 digests for its exercise file and imported local fixtures/models.
- All manuscripts remain draft-unverified; no human review, publication approval, merge or deployment is implied.
