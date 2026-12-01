# 26.01.01 — Verified assertion cutoff and replay denial

Edit starter.mjs and run node --test examples/late-alignment-wave47/26.01.01/acceptance.test.mjs from the repository root with Node 24.11.1. The solution is separate.

Original gap: Prior verified-flag mapping omits expiry, replay and session count.

Remaining: Claims already verified by a hypothetical trusted SAML library; no signature/IdP qualification.
