# Wave 10 — actual integration expansion

Base: 71ef00440bfa2838f9ea62461f3a9cb002b3e9bd, Wave 09 draft PR #75. Wave 08 run family completed all 18 workflows successfully; Wave 09 run 46417285480 completed all seven jobs successfully. Both remain draft, unmerged, and not publication approvals.

Eight independent jobs target 15 distinct topics (17 suite-topic results because two search engines exercise the same two topics).

| Suite | Coverage | Boundary |
|---|---|---|
| Meilisearch | 18.03.06, .08 | Real tenant token, conflicting filter, denied write, delete visibility |
| Typesense | 18.03.06, .08 | Real scoped search key, conflicting filter, denied write, delete visibility |
| Mailpit | 17.02.03, 18.02.03, .08 | SMTP envelope and captured MIME content, process-local deduplication; not external delivery |
| S3-compatible storage | 18.01.03, .04, 25.04.05 | MinIO presigned PUT/GET, wrong object, expiry, method tamper and anonymous denial; not cloud IAM |
| LiveKit | 25.04.04 | Real server room API, limited participant/expired/invalid token denial; not WebRTC transport |
| Yjs | 17.03.04, .07 | Actual CRDT update convergence, duplicate replay and delta state recovery |
| React Email | 17.02.04, 18.02.02 | Actual React rendering, escaped untrusted input and text alternative |
| AI SDK | 25.02.01, .03 | Actual SDK generation, streaming and tool-input validation against a deterministic mock provider |

Container services are synthetic, disposable, bind only to numeric loopback, and use generated credentials. Candidate image tags are resolved to registry digests during execution. npm library jobs create a temporary candidate lock, validate manifest and direct integrity and audit it with high/critical fail-closed policy before install, disable lifecycle scripts, and retain the lock and audit; this is not yet a reviewed, checked-in dependency graph. No credentials, model calls, external email recipients, production endpoints, or deployments. Receipts bind exact commit, manuscript, fixtures, log and generated npm evidence. A passed suite provides supplemental topic evidence only, not a full learner lab, signed native build, human review or publication approval.

References: https://specs.meilisearch.dev/specifications/text/0089-tenant-tokens.html ; https://typesense.org/docs/28.0/api/api-keys.html ; https://mailpit.axllent.org/docs/api-v1/ ; https://docs.livekit.io/reference/other/roomservice-api/ ; https://docs.yjs.dev/api/document-updates ; https://ai-sdk.dev/docs/ai-sdk-core/testing.

Status: run 46418947270 passed Meilisearch, Mailpit, LiveKit, Yjs and React Email (5/8). Typesense did not publish 8108/tcp; use a disposable /data volume and default CORS setting, retain safe exit-state diagnostics. Docker Hub MinIO pull was denied; try the same historical release at quay.io/minio/minio, subject to registry availability. AI SDK candidate was stopped before installation by one high finding; resolve the highest stable v6 candidate and apply exactly the same strict audit and lock validation before executing. No waived findings, forced audit fix or assertion bypass. Remediation awaiting hosted results.

Wave 11 rerun 46420831279: six suites passed (including Typesense); MinIO Quay denied image access and AI audit identified Zod <4.6.6 (recommended 4.6.7). Wave 12 changes storage to the documented SeaweedFS 4.56 S3 fixture with generated credentials and keeps all existing presigned/anonymous-denial checks. AI pins Zod 4.6.7, already present in the root lock, with the same fail-closed audit. These changes require fresh hosted acceptance.
