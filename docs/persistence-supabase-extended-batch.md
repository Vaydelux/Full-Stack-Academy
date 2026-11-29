# Expanded Supabase local qualification

Previous Prisma migration replay and all five setup jobs passed; seven exact API topics passed. Add eight partial source-bound exercises, three independent local stacks (Auth, Realtime, server operations), keeping baseline and API separate.

- Auth: exact sign-up state matched to actual local confirmation configuration, wrong password, TOTP enrollment/challenge/verify/AAL2 and factor removal. Harness derives codes from synthetic enrollment secrets only and never logs them.
- Realtime: exact red/green policy with actual WebSocket join, scoped Broadcast/Presence, three synthetic identities, actual Postgres Changes filters and RLS. Public channel status observed rather than presumed.
- Server: exact privileged moderation excerpt using real Data API and synthetic actor, exact signed webhook with real PostgreSQL unique inbox, document intent with a real SQL adapter (not Prisma) and Storage signing/readback, bounded header check only (not full PDF scanner).
- 51 partial source-bound Prisma/Supabase exercises plus 15 PG evidence topics targeted. All publication blockers unchanged. No live services or deployment. Tests pending.
