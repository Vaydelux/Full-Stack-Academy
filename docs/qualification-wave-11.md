# Wave 11 — integrated remediation, native qualification and persistence evidence

Wave 08 106/106 and Wave 09 7/7 passed. Wave 10 5/8 passed; Typesense startup, storage registry access and AI npm audit failed. The remediation retains strict gates, adds a Typesense disposable data volume, tries the historical MinIO release on Quay, and resolves a stable AI SDK v6 candidate before validating the strict audit. No findings waived.

Native qualification adds three independent hosted jobs: Capacitor Android debug build with APK signature and exact embedded web asset checks; Capacitor iOS simulator build with signing disabled and exact embedded web assets; Linux Tauri build, typed Rust tests and actual local webview bridge smoke under Xvfb. Native artifacts are synthetic, disposable, not release-signed. Generated npm locks and audits are retained; Rust lock is a candidate, not an adopted audited dependency graph. Android/iOS lifecycle, actual device installation, distribution signing, Windows/macOS Tauri packages and independent accessibility review remain outstanding. No production changes or publication approval.

References: https://capacitorjs.com/docs/getting-started/environment-setup ; https://capacitorjs.com/docs/ios/spm ; https://v2.tauri.app/start/prerequisites/ ; https://v2.tauri.app/security/capabilities/ .

All new results pending.
