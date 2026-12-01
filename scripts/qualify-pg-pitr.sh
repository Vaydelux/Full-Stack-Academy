#!/usr/bin/env bash
# Disposable primary and isolated point-in-time recovery cluster. No host ports.
set -euo pipefail
[[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_OS:-}" == Linux ]]
cd "$(dirname "${BASH_SOURCE[0]}")/.."
[[ -z "${DOCKER_HOST:-}" && -z "${DOCKER_CONTEXT:-}" ]]
[[ "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" == unix://* ]]
test -z "$(git status --porcelain=v1 --untracked-files=all)"
head=$(git rev-parse HEAD)
suffix=$(node -e 'process.stdout.write(require("node:crypto").randomBytes(8).toString("hex"))')
primary=academy-pitr-primary-$suffix
restore=academy-pitr-restore-$suffix
volume=academy-pitr-data-$suffix
network=academy-pitr-network-$suffix
cleanup(){ status=$?; trap - EXIT; docker rm -f -v "$restore" "$primary" >/dev/null 2>&1 || true; docker volume rm "$volume" >/dev/null 2>&1 || true; docker network rm "$network" >/dev/null 2>&1 || true; exit "$status"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
docker network create --internal "$network" >/dev/null
docker volume create "$volume" >/dev/null
export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(node -e 'process.stdout.write(require("node:crypto").randomBytes(24).toString("hex"))')
docker run --rm -d --name "$primary" --network "$network" -e POSTGRES_PASSWORD -v "$volume:/evidence" postgres:17 >/dev/null
unset POSTGRES_PASSWORD
sql(){ docker exec -i "$1" psql -X -q -A -t -v ON_ERROR_STOP=1 -U postgres -d postgres; }
wait_ready(){ for ((i=0;i<90;i++)); do if docker exec "$1" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then return; fi; sleep 1; done; return 1; }
wait_ready "$primary"
docker exec "$primary" bash -ec 'mkdir -p /evidence/archive /evidence/base; chown -R postgres:postgres /evidence'
printf "ALTER SYSTEM SET archive_mode = 'on';\nALTER SYSTEM SET archive_command = 'test ! -f /evidence/archive/%%f && cp %%p /evidence/archive/%%f';\n" | sql "$primary"
# Primary must survive the restart; docker --rm would remove it. Restart not stop/start.
docker restart "$primary" >/dev/null
wait_ready "$primary"
test "$(printf 'SHOW archive_mode;\n' | sql "$primary")" = on
node scripts/pg-pitr-source.mjs --sql starter | sql "$primary" > "$RUNNER_TEMP/pitr-starter.txt"
node scripts/pg-pitr-source.mjs --sql solution | sql "$primary" > "$RUNNER_TEMP/pitr-solution.txt"
test "$(wc -l < "$RUNNER_TEMP/pitr-starter.txt")" -eq 2
test "$(wc -l < "$RUNNER_TEMP/pitr-solution.txt")" -eq 4
grep -q '^archive_command|' "$RUNNER_TEMP/pitr-solution.txt"
printf "CREATE TABLE public.academy_pitr_probe(id int PRIMARY KEY,title text NOT NULL); INSERT INTO public.academy_pitr_probe VALUES (1,'base');\n" | sql "$primary"
backup_started=$(date +%s%3N)
docker exec -u postgres "$primary" pg_basebackup -U postgres -D /evidence/base -X stream --no-password
backup_ms=$(( $(date +%s%3N) - backup_started ))
printf "INSERT INTO public.academy_pitr_probe VALUES (2,'recover me');\nSELECT pg_create_restore_point('academy_before_delete');\nDELETE FROM public.academy_pitr_probe;\n" | sql "$primary" >/dev/null
segment=$(printf 'SELECT pg_walfile_name(pg_current_wal_insert_lsn());\n' | sql "$primary")
[[ "$segment" =~ ^[A-F0-9]{24}$ ]]
printf 'SELECT pg_switch_wal();\n' | sql "$primary" >/dev/null
test "$(printf 'SELECT count(*) FROM public.academy_pitr_probe;\n' | sql "$primary")" = 0
ready=0
for ((i=0;i<90;i++)); do
 if docker exec "$primary" test -f "/evidence/archive/$segment" && [[ "$(printf 'SELECT archived_count>0 AND last_archived_wal IS NOT NULL FROM pg_stat_archiver;\n' | sql "$primary")" == t ]]; then ready=1; break; fi
 sleep 1
done
test "$ready" = 1
restore_started=$(date +%s%3N)
docker run -d --name "$restore" --network "$network" -v "$volume:/evidence:ro" postgres:17 bash -ec 'cp -a /evidence/base/. "$PGDATA/"; chown -R postgres:postgres "$PGDATA"; chmod 700 "$PGDATA"; rm -f "$PGDATA/postmaster.pid" "$PGDATA/standby.signal"; touch "$PGDATA/recovery.signal"; chown postgres:postgres "$PGDATA/recovery.signal"; exec gosu postgres postgres -c archive_mode=off -c "restore_command=cp /evidence/archive/%f %p" -c recovery_target_name=academy_before_delete -c recovery_target_action=promote' >/dev/null
wait_ready "$restore"
ready=0
for ((i=0;i<90;i++)); do
 if [[ "$(printf 'SELECT NOT pg_is_in_recovery();\n' | sql "$restore" 2>/dev/null || true)" == t ]]; then ready=1; break; fi
 sleep 1
done
test "$ready" = 1
test "$(printf 'SELECT id,title FROM public.academy_pitr_probe ORDER BY id;\n' | sql "$restore")" = $'1|base\n2|recover me'
test "$(printf 'SELECT count(*) FROM public.academy_pitr_probe;\n' | sql "$primary")" = 0
test "$(git rev-parse HEAD)" = "$head"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
export ACADEMY_PITR_BACKUP_MS="$backup_ms" ACADEMY_PITR_RESTORE_MS="$(( $(date +%s%3N) - restore_started ))" ACADEMY_PITR_WAL_SEGMENT="$segment"
node scripts/pg-pitr-source.mjs --receipt > "$RUNNER_TEMP/pg-pitr-receipt.json"
cat "$RUNNER_TEMP/pg-pitr-receipt.json"
