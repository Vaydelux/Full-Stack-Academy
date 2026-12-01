# 16.04.07 — Outbox retains committed intent through queue outage

Use the isolated Wave 50 hosted setup. Compare the intentionally failing starter with the reference solution through the acceptance test; do not run these against real data, credentials or shared infrastructure.

Runtime: redis. Scope: Actual Redis stop/start and local SQLite outbox; crash-after-send and external queue guarantees remain.

No publication or course credit.
