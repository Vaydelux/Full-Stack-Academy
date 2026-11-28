# P1–P7 qualification consolidation — 2026-11-28

## Confirmed exact prior run evidence
| Run | Scope | Result |
|---|---|---|
| 46060265314 | Full disposable 410-lesson rehearsal, PostgreSQL runtime | Both jobs passed; 463-path fixture SHA-256 7626e62cabd2ea5d856909bbdf2f9d9c4f509f657f57412b58d9c0a4fde64ba6 |
| 46061288709 | Actual eight Prisma 13.02 lesson pairs | 8/8 passed, zero reported npm vulnerabilities |
| 46061374776 | PostgreSQL, Redis, BullMQ | All three service suites passed; zero reported npm vulnerabilities |
| 46061835218 | P5/P6/P7 source and supplemental runtime, isolated Docker | Four jobs passed, 399 candidate source contracts / 50 modules |
| 46062194783 | Authorization SQL, RLS, HTTP+DB, search, inbox SQL, live adapter | Six independent jobs passed: 14+14+50+15+16+11=120 checks |

The 17 exact additions from the persistence branch (19d5706..bef41fc) are integrated into this review branch without replacing any existing tracked file. Their workflow triggers remain on the isolated qualification branch for provenance and to avoid duplicating runs. No claim that the combined review head itself has rerun all gates.

## Publication blocker and correction
Run 46060870621 reached the 410-lesson fixture but failed at the post-transition RHF metadata audit because automated-qualified lessons deliberately have no human review date. Query contained the same historical truthy-date assumption. The separate 72-lesson release candidate branch was repaired at 96451e1: explicit provenance receipt checks, exact fixture reconstruction, final gate and browser acceptance retained. Run 46154440604 is the corrected release candidate. It must pass and export the artifact before adoption. Do not import its synthetic fixture date or fabricate a human attestation.

## Next
Inspect exact successful batch receipt, patch digest, path inventory and candidate commit before integration; keep production deployment frozen. 338 formally published, 551 additional authored manuscripts. Actual 410 target requires adopted qualified patch. Existing source/runtime evidence is not automatically individual topic acceptance. Devices, real providers, remaining topic contracts and human review remain unqualified.
