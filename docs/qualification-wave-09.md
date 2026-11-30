# Wave 09 — specialized actual-runtime expansion

This stacked candidate is based on Wave 08 at `9e922fb7ae3f2e212d4b973f7c6e3ff6f2f8493f`. It intentionally does not move PR #74 while its 106-job run is active. Seven independent hosted jobs add supplemental actual-runtime evidence across five modules and 15 distinct topics.

| Suite | Topic IDs | Actual fixture |
|---|---|---|
| search | 18.03.01, .02, .05 | PostgreSQL generated tsvector, GIN/trigram, restricted role and update/delete consistency |
| analytics | 25.01.02, .03, .07 | PostgreSQL materialized view refresh, event uniqueness, integrity constraints |
| vector | 25.02.04 | pgvector HNSW, dimension rejection, tenant RLS and nearest candidates |
| geo | 25.03.01, .02, .03, .05, .06 | PostGIS geography, GiST, matched plans, antimeridian distance, validity and polygon covers |
| clickhouse | 25.01.05 | Actual ClickHouse local MergeTree engine, equivalent aggregates, two sort keys, duplicate counterexample |
| hls | 25.04.02 | Actual FFmpeg two renditions, segment inventory and decoded frame counts (missing segments may still yield decoder exit zero) |
| thumbnail | 25.04.08 | Actual FFmpeg PNG generation, staged output, retry and corrupt-input rejection |

Database containers have no host ports or production credentials. Images are resolved to actual registry digests at execution. FFmpeg jobs use only self-generated, fixed local media and bounded commands, not an untrusted-media sandbox. Each successful job emits a SHA-256-bound supplemental receipt with exact manuscript, fixture, runner, commit and log. Every receipt keeps runtimeQualified and publicationApproved false. No claims of full learner lab acceptance, real model provider, native device, adaptive playback, warehouse operations, production load, legal compliance or human review.

Local preliminary FFmpeg 7.1.5 experiment decoded both renditions, verified 96×54 PNG and corrupt-input rejection, and exposed a missing-segment success exit; frame counting detected 48→36 frames. The hosted candidate incorporates manifest completeness and frame count gates. Candidate status: not yet hosted-qualified. Run results must be checked on the exact candidate, then integrate the successful patch only after checking PR #74's head. No merge to main, deployment, or publication. Sources: https://github.com/pgvector/pgvector, https://github.com/postgis/docker-postgis, https://clickhouse.com/docs, https://ffmpeg.org/documentation.html.
