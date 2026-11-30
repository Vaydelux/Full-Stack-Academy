# Wave 14 — guarded performance release rehearsal and wider P4 acceptance

Wave 13 at 0f39149ca1fa5064f635b1f7b2ef797a95a4c54f (run 46444310834) passed 10/12 jobs: all eight 12.04 topics plus 12.05.05 and 12.05.06. 12.05.07 and .08 reached restore ownership/content checks but failed target pgcrypto version comparison. The correction provisions the extension explicitly in both isolated databases, separately from the schema-only archive, checks version parity and validates actual restored SHA-256 content using that extension. This does not claim the archive itself restores extensions. Fresh results pending.

Wave 12 browser matrix 46442947178 passed all five jobs; integration run 46442947175 passed all eight. Native Android and Tauri passed; iOS rerun cancelled (earlier successful simulator build 46420831269). The 410 integrated inventory remains unchanged.
