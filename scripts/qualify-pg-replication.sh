#!/usr/bin/env bash
# Physical replication on an isolated disposable Docker network. No host ports.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_OS:-}" == Linux ]]
cd "$(dirname "${BASH_SOURCE[0]}")/.."
[[ -z "${DOCKER_HOST:-}" && -z "${DOCKER_CONTEXT:-}" ]]
[[ "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" == unix://* ]]
test -z "$(git status --porcelain=v1 --untracked-files=all)"
head=$(git rev-parse HEAD)
suffix=$(node -e 'process.stdout.write(require("node:crypto").randomBytes(8).toString("hex"))')
network=academy-repl-$suffix
primary=academy-primary-$suffix
standby=academy-standby-$suffix
cleanup(){
 status=$?
 trap - EXIT
 docker rm -f "$standby" "$primary" >/dev/null 2>&1 || true
 docker network rm "$network" >/dev/null 2>&1 || true
 exit "$status"
}
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
docker network create --internal "$network" >/dev/null
secret(){ node -e 'process.stdout.write(require("node:crypto").randomBytes(24).toString("hex"))'; }
export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(secret)
repl_password=$(secret)
docker run --rm -d --name "$primary" --network "$network" --network-alias primary -e POSTGRES_PASSWORD postgres:17 -c wal_level=replica -c max_wal_senders=4 -c wal_keep_size=64MB >/dev/null
unset POSTGRES_PASSWORD
wait_primary(){
 for ((i=0;i<90;i++)); do
  if docker exec "$primary" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then return; fi
  sleep 1
 done
 return 1
}
sql(){ docker exec -i "$1" psql -X -q -A -t -v ON_ERROR_STOP=1 -U postgres -d postgres; }
wait_primary
printf "CREATE ROLE academy_replica LOGIN REPLICATION PASSWORD '%s';\n" "$repl_password" | sql "$primary" >/dev/null
docker exec "$primary" bash -ec 'echo "host replication academy_replica all scram-sha-256" >> "$PGDATA/pg_hba.conf"'
printf 'SELECT pg_reload_conf();\n' | sql "$primary" >/dev/null
printf 'CREATE TABLE public.academy_repl_probe(id int PRIMARY KEY, title text NOT NULL); INSERT INTO public.academy_repl_probe VALUES (1, '\''initial'\'');\n' | sql "$primary"
export PGPASSWORD="$repl_password"
docker run -d --name "$standby" --network "$network" -e PGPASSWORD postgres:17 bash -ec 'chown postgres:postgres "$PGDATA"; chmod 700 "$PGDATA"; if [[ ! -f "$PGDATA/PG_VERSION" ]]; then gosu postgres pg_basebackup -h primary -U academy_replica -D "$PGDATA" -R -X stream --no-password; fi; exec gosu postgres postgres -c hot_standby=on' >/dev/null
unset PGPASSWORD repl_password
wait_replica(){
 for ((i=0;i<90;i++)); do
  if [[ "$(printf 'SELECT pg_is_in_recovery();\n' | sql "$standby" 2>/dev/null || true)" == t ]]; then return; fi
  sleep 1
 done
 return 1
}
wait_rows(){
 local expected="$1"
 for ((i=0;i<90;i++)); do
  if [[ "$(printf 'SELECT count(*) FROM public.academy_repl_probe;\n' | sql "$standby" 2>/dev/null || true)" == "$expected" ]]; then return; fi
  sleep 1
 done
 return 1
}
wait_replica
wait_rows 1
# Confirm actual sender/receiver, not merely server role labels.
test "$(printf 'SELECT pg_is_in_recovery();\n' | sql "$primary")" = f
test "$(printf "SELECT count(*) FROM pg_stat_replication WHERE state='streaming';\n" | sql "$primary")" = 1
test "$(printf "SELECT count(*) FROM pg_stat_wal_receiver WHERE status='streaming';\n" | sql "$standby")" = 1
node scripts/pg-replication-source.mjs --sql starter | sql "$primary" > "$RUNNER_TEMP/replication-primary-red.txt"
node scripts/pg-replication-source.mjs --sql solution | sql "$primary" > "$RUNNER_TEMP/replication-primary-green.txt"
node scripts/pg-replication-source.mjs --sql solution | sql "$standby" > "$RUNNER_TEMP/replication-standby-green.txt"
test "$(head -n 1 "$RUNNER_TEMP/replication-primary-red.txt")" = f
test "$(head -n 1 "$RUNNER_TEMP/replication-standby-green.txt")" = t
# Standby writes must fail; do not use a production database or perform promotion.
if printf "INSERT INTO public.academy_repl_probe VALUES (99,'denied');\n" | sql "$standby" > /dev/null 2>"$RUNNER_TEMP/replication-denial.txt"; then exit 1; fi
grep -qi 'read-only transaction' "$RUNNER_TEMP/replication-denial.txt"
printf "INSERT INTO public.academy_repl_probe VALUES (2,'streamed');\n" | sql "$primary"
wait_rows 2
# Simulate bounded transport interruption by stopping only this standby.
docker stop "$standby" >/dev/null
outage_started=$(date +%s%3N)
before_lsn=$(printf "SELECT pg_current_wal_lsn();\n" | sql "$primary")
printf "INSERT INTO public.academy_repl_probe VALUES (3,'during outage');\n" | sql "$primary"
after_lsn=$(printf "SELECT pg_current_wal_lsn();\n" | sql "$primary")
[[ "$before_lsn" =~ ^[A-F0-9]+/[A-F0-9]+$ && "$after_lsn" =~ ^[A-F0-9]+/[A-F0-9]+$ ]]
wal_bytes=$(printf "SELECT pg_wal_lsn_diff(\x27%s\x27,\x27%s\x27)::bigint;\n" "$after_lsn" "$before_lsn" | sql "$primary")
[[ "$wal_bytes" =~ ^[0-9]+$ && "$wal_bytes" -gt 0 ]]
docker start "$standby" >/dev/null
wait_replica
wait_rows 3
test "$(printf 'SELECT count(*) FROM public.academy_repl_probe WHERE id=99;\n' | sql "$standby")" = 0
test "$(printf "SELECT count(*) FROM pg_stat_wal_receiver WHERE status='streaming';\n" | sql "$standby")" = 1
test "$(printf "SELECT pg_last_wal_replay_lsn() IS NOT NULL;\n" | sql "$standby")" = t
test "$(git rev-parse HEAD)" = "$head"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
replayed=0
for ((i=0;i<90;i++)); do
 if [[ "$(printf "SELECT pg_last_wal_replay_lsn() >= '%s'::pg_lsn;\n" "$after_lsn" | sql "$standby")" == t ]]; then replayed=1; break; fi
 sleep 1
done
test "$replayed" = 1
export ACADEMY_REPL_OUTAGE_MS="$(( $(date +%s%3N) - outage_started ))" ACADEMY_REPL_WAL_BYTES="$wal_bytes" ACADEMY_REPL_REPLAY_TARGET="$after_lsn"
node scripts/pg-replication-source.mjs --receipt > "$RUNNER_TEMP/pg-review-12.05.02-replication.json"
cat "$RUNNER_TEMP/pg-review-12.05.02-replication.json"
