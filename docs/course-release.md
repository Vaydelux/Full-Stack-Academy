# Course Version 1 — release baseline

Recorded 2026-12-01. Course edition 1; application package version 1.2.0.

## Stable source

- Release branch: `release/course-v1`
- Tested source snapshot: [`1e501986b5e0e360142937fce9c2102d1f08ccfb`](https://github.com/Vaydelux/Full-Stack-Academy/tree/1e501986b5e0e360142937fce9c2102d1f08ccfb)
- Accepted candidate: `af87720fc94e414327b4a33c943dfa7e17e863e4`
- Integrated [PR #81](https://github.com/Vaydelux/Full-Stack-Academy/pull/81)
- [Acceptance run 46651205607](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46651205607)

The release branch starts at the tested merge commit. The exact commit SHA is the reproducible source identifier; a branch can move. A formal Git tag or GitHub Release has not been created.

## Included in the course

| Inventory | Count |
| --- | ---: |
| Authored topics | 889 |
| Tracks / modules | 28 / 111 |
| Guided lessons / independent-study lessons | 490 / 399 |
| Technical reference subjects / categories | 303 / 13 |
| Supplementary exercises / written assessment guides | 399 / 399 |
| Track-level applied practice briefs | 27 |
| Capstone build briefs / phases | 40 / 5 |

The local practice projects and synchronous, in-memory capstone workspace model are teaching examples, not a finished production application. Some advanced exercises require disposable external infrastructure. Their reading and design alternatives remain available.

## Verified release acceptance

All seven jobs passed: core tests, lint, typecheck, curriculum readiness, content validation and production build, Chromium, Firefox. The core and independent-study test executions reported 92 + 8 passing tests. Across the two browser jobs, HTTP route checks covered all 889 lesson routes, 28 track routes and 111 module anchors. Representative browser interaction checks used 390px and 1440px viewports; this does not mean every page underwent a manual visual or accessibility audit. The written-practice inventory test verified questions and assessment guidance for all 399 independent-study topics. Workbook inventory tests verified 40 capstone briefs and 27 track briefs. Post-merge comparison found zero file differences from the accepted candidate.

## Automated supplementary-exercise pilot

A one-time diagnostic checked the exact frozen release snapshot with Node.js 24.11.1. [Pilot run 46666469606](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46666469606) passed all nine jobs (eight execution shards and one inventory job). [Companion acceptance run 46666469518](https://github.com/Vaydelux/Full-Stack-Academy/actions/runs/46666469518) passed all seven jobs on the diagnostic PR. The diagnostic did not modify the release source.

| Check | Observed result |
| --- | --- |
| Supplementary exercise directories | 399/399 |
| Nonempty instruction, starter, solution and test files | 1,596/1,596 |
| Local exercise IDs matched against catalog | 299/299, exact match |
| Reference solution executions | 299/299 passed |
| Unfinished starter executions | 299/299 exited with status 1 |
| Unexpected starter execution errors (spawn errors or signals) | 0 |
| Hosted exercises | 100 inventoried; not executed in this pilot |

The 598 local test invocations covered all thirteen advanced tracks. Starter exit status establishes that the test command was not green on the unfinished source; it does not prove every failure was an assertion rather than another test-process error. No reference-solution failure or missing material was observed. These results are automated checks, not a human learner pilot, editorial review or hosted-service qualification. [Diagnostic PR #82](https://github.com/Vaydelux/Full-Stack-Academy/pull/82) is retained as evidence without merging its temporary workflow. No curriculum or application change is warranted by this run.

## Reproduce the tested snapshot

```sh
git clone https://github.com/Vaydelux/Full-Stack-Academy.git
cd Full-Stack-Academy
git checkout --detach 1e501986b5e0e360142937fce9c2102d1f08ccfb
npm ci
npm run dev
```

Use Node.js 24.11.1. Open http://localhost:3000/learn. To run the local workspace teaching example: `node --test tests/capstone-workspace-model.test.mjs`. See the README for other checks.

## Maintenance scope

Version 1 is complete for self-paced use under the course's existing definition of done. Freeze feature scope. Prioritize reproducible broken routes, incorrect explanations, inaccessible interactions, failing learner exercises, data loss and security defects. Keep substantive new features and new course tracks for a future edition; do not make external certification, provider credentials, paid services or a fully built production capstone prerequisites for course completion.

For a reported defect, capture the lesson or route, commit, expected behavior, actual behavior, environment and minimal reproduction (synthetic data only). Run relevant focused tests and the existing acceptance workflow before merging code fixes. Preserve the tested snapshot as a historical reference.

## Learner pilot (recommended, not yet performed)

Ask a learner to complete a foundation lesson and a guided exercise, find a reference, complete an independent-study exercise, mark it studied, export and restore a backup, then follow one capstone build brief. Include mobile and desktop if available. Record blockers and confusing instructions. A human editorial and accessibility review is recommended before broad public promotion; no such comprehensive review is claimed.

No public deployment, formal accreditation, external production audit or full human editorial review is claimed by this release baseline. The course is available from source.
