# Full-Stack Engineering Academy

A self-paced course project for learning modern full-stack engineering through guided lessons, examples, exercises and capstones.

## Course Version 1 — stable baseline

The course is complete for self-paced study under the documented definition of done. The tested snapshot is preserved on [release/course-v1](https://github.com/Vaydelux/Full-Stack-Academy/tree/release/course-v1) and at [commit 1e50198](https://github.com/Vaydelux/Full-Stack-Academy/tree/1e501986b5e0e360142937fce9c2102d1f08ccfb). See [release notes and maintenance scope](docs/course-release.md) for acceptance results, reproducible checkout instructions and the remaining limitations. Main is for maintenance; new features are not prerequisites for this edition.

## Start learning

Requires Node.js 24.11.1 (see the repository's toolchain configuration).

```sh
git clone https://github.com/Vaydelux/Full-Stack-Academy.git
cd Full-Stack-Academy
npm ci
npm run dev
```

Open http://localhost:3000/learn. Browse all 889 authored topics, across 28 tracks and 111 modules. Use guided lessons and local labs, or read the independent-study editions, try their supplementary exercises and mark topics studied. The dashboard separates guided completion from independent study; neither is a professional certification. Independent-study marks are stored on the current browser/device. Use the separate study backup in the dashboard to export them or merge marks from another device; guided progress and notes use the existing course-progress backup.

| Route | Purpose |
| --- | --- |
| /learn | Curriculum and topic search |
| /learn/dashboard | Personal progress, saved lessons and independent study |
| /learn/reading | Independent-study lessons |
| /learn/reading/supplements | 399 topic-specific practice exercises |
| /learn/projects | Local practice projects, workspace model and 40-topic applied capstone workbook |
| /learn/roadmap | Curriculum coverage |

## Development checks

```sh
npm test
npm run lint
npm run typecheck
npm run verify:content
npm run build
```

Use the lesson-specific commands for labs. Run examples only with synthetic data or dedicated disposable services; real external accounts, store submission, professional security audits and paid APIs are not prerequisites for studying the course.

## Definition of done for the course

- All authored topics are readable, searchable and navigable.
- Examples, exercises, solutions and explanations are available with honest environment requirements.
- Study progress works locally, and existing guided completion remains unchanged.
- Core tests, content checks, type checking, production build and learner-route smoke tests pass.

Historical qualification evidence is retained in the repository and GitHub Actions. It is optional advanced material, not an enterprise certification program. The course is integrated into main for self-paced study. It does not grant formal credit or professional certification.

The [course acceptance workflow](https://github.com/Vaydelux/Full-Stack-Academy/actions/workflows/course-learner-first.yml) records automated build, content, and learner smoke checks.

## Historical evidence

See the previous README preserved in [docs/legacy-qualification-readme.md](docs/legacy-qualification-readme.md) for the development history and detailed qualification checkpoints.
