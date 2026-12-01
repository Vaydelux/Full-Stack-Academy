# Wave 50 specialized runtime candidate

23 distinct additional topics. No passed status until exact source-bound CI receipts are reconciled. All services and data are disposable.

| Topic | Runtime | Exercise | Boundary |
|---|---|---|---|
| 16.02.02 | redis | Recoverability-aware eviction under memory pressure | Real Redis policy and memory pressure on a disposable instance; no production sizing. |
| 16.02.04 | docker | Redis isolated network and restricted ACL | Actual disposable container with no published port and command-limited ACL; TLS/rotation separate. |
| 16.02.06 | redis | Shared atomic fixed-window admission | Actual Redis Lua increment and expiry across two clients; fixed-window boundary bursts remain. |
| 16.02.07 | redis | Measured hot-key load distribution | Actual Redis counter workload with logical buckets; no claim of cluster throughput. |
| 16.02.08 | redis | Redis stale-write generation fence | Actual Redis atomic Lua version check; cross-service ordering remains. |
| 16.04.04 | redis | Poison job quarantine and explicit redrive | Actual Redis hashes and lists; BullMQ scheduler and distributed worker recovery remain. |
| 16.04.07 | redis | Outbox retains committed intent through queue outage | Actual Redis stop/start and local SQLite outbox; crash-after-send and external queue guarantees remain. |
| 18.03.04 | pg | Tenant-bound search cursor and revision | Actual PostgreSQL ordered queries; external search engine cursor signing remains. |
| 18.03.05 | pg | Versioned index tombstone upsert | Actual PostgreSQL conditional upsert; external indexing delivery remains. |
| 18.03.08 | pg | Ranked tenant search with hidden-record exclusion | Actual PostgreSQL full-text ranking and stable page; external engine benchmark remains. |
| 19.03.06 | pg | Forced RLS with missing and foreign context | Actual non-superuser PostgreSQL row policy; Nest request context wiring remains. |
| 22.02.04 | pg | Bounded tenant join eliminates N plus one | Actual PostgreSQL query execution and query counter; production plan tuning remains. |
| 23.04.05 | pg | Partition skew and hot-tenant visibility | Actual PostgreSQL partition routing; no throughput or sharding claim. |
| 27.02.06 | pg | Tenant-safe API permission and DTO | Actual PostgreSQL lookup and status/DTO boundary; real Nest authentication remains. |
| 27.03.06 | pg | Bounded workspace full-text search | Actual PostgreSQL query and bounded tenant projection; provider indexing and API transport remain. |
| 27.03.04 | redis | Workspace cache tenant invalidation | Actual Redis scoped cache keys; database commit synchronization remains. |
| 25.03.06 | postgis | Tenant geofence boundary with ST_Covers | Actual PostGIS planar geometry and explicit boundary rule; location uncertainty and geography separate. |
| 20.01.02 | docker | Multi-stage image excludes build fixture | Actual Docker build and filesystem inspection; image signing and vulnerability scan remain. |
| 20.01.04 | docker | Volume recreation and read-only config | Actual disposable Docker volume and read-only bind mount; backup and host storage policy remain. |
| 20.01.05 | docker | Private network service reachability | Actual internal Docker network and Redis client access without host publication; orchestration and firewall policy remain. |
| 20.01.06 | docker | Non-root read-only container execution | Actual Docker uid and read-only filesystem check; application compatibility and seccomp remain. |
| 25.04.03 | ffmpeg | Bounded FFmpeg argument and input handling | Actual FFmpeg synthetic video fixture and bounded thumbnail output; sandboxing untrusted codecs remains. |
| 25.04.08 | ffmpeg | Deduplicated thumbnail job execution | Actual FFmpeg synthetic video plus local idempotent job tracking; distributed queue and crash recovery remain. |
