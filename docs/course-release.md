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
