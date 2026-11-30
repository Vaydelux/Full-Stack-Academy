#!/usr/bin/env bash
set -euo pipefail
[[ "$GITHUB_ACTIONS" == true && "$RUNNER_OS" == Linux && -z "${DOCKER_HOST:-}" && -z "${DOCKER_CONTEXT:-}" ]]
[[ "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" == unix://* ]]
cd "$(dirname "${BASH_SOURCE[0]}")/.."
test -z "$(git status --porcelain=v1 --untracked-files=all)"
prefix=examples/p4-runtime/prisma
test "$(sha256sum "$prefix/package-lock.json" | cut -d' ' -f1)" = 6224c119f414d23df5ad20ccfe69df33b60022ba331006408e6b36eb4177ee7c
npm audit --prefix "$prefix" --audit-level=high
npm ci --prefix "$prefix" --no-audit --no-fund
tmp=$(mktemp -d "$RUNNER_TEMP/prisma-transport.XXXXXXXX")
container=''
cleanup(){ status=$?; trap - EXIT; if [[ -n "$container" ]]; then docker rm -fv "$container" >/dev/null || status=1; fi; rm -rf "$tmp"; exit "$status"; }
trap cleanup EXIT
secret(){ node -e 'process.stdout.write(require("node:crypto").randomBytes(24).toString("hex"))'; }
export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(secret)
password=$(secret)
port=$(node -e 'const s=require("node:net").createServer();s.listen(0,"127.0.0.1",()=>{process.stdout.write(String(s.address().port));s.close()})')
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=localhost -addext 'subjectAltName=DNS:localhost,IP:127.0.0.1' -keyout "$tmp/server.key" -out "$tmp/server.crt" >/dev/null 2>&1
openssl req -x509 -newkey rsa:2048 -nodes -days 1 -subj /CN=untrusted -keyout "$tmp/wrong.key" -out "$tmp/wrong.crt" >/dev/null 2>&1
openssl x509 -in "$tmp/server.crt" -noout -checkhost localhost | grep -F 'does match certificate'
openssl x509 -in "$tmp/server.crt" -noout -checkip 127.0.0.1 | grep -F 'does match certificate'
container=$(docker run --rm -d --network host -e POSTGRES_PASSWORD postgres:17 -c listen_addresses=127.0.0.1 -c "port=$port")
unset POSTGRES_PASSWORD
ready=0
for ((i=0;i<60;i++)); do if docker exec "$container" pg_isready -h 127.0.0.1 -p "$port" -U postgres >/dev/null 2>&1; then ready=1;break;fi;sleep 1;done
test "$ready" = 1
docker cp "$tmp/server.crt" "$container:/tmp/academy-server.crt"
docker cp "$tmp/server.key" "$container:/tmp/academy-server.key"
docker exec -u root "$container" sh -c 'chown postgres:postgres /tmp/academy-server.*; chmod 600 /tmp/academy-server.key'
docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -U postgres -d postgres -v ON_ERROR_STOP=1 <<SQL
CREATE ROLE academy_prisma_learner LOGIN PASSWORD '$password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE DATABASE academy_test_prisma;
REVOKE ALL ON DATABASE academy_test_prisma FROM PUBLIC;
GRANT CONNECT ON DATABASE academy_test_prisma TO academy_prisma_learner;
ALTER SYSTEM SET ssl_cert_file='/tmp/academy-server.crt';
ALTER SYSTEM SET ssl_key_file='/tmp/academy-server.key';
ALTER SYSTEM SET ssl=on;
SELECT pg_reload_conf();
SQL
export ACADEMY_PRISMA_ISOLATED=YES
export ACADEMY_PRISMA_URL="postgres://academy_prisma_learner:$password@127.0.0.1:$port/academy_test_prisma"
unset password
(cd "$prefix"; node node_modules/prisma/build/index.js generate --config topic-data/prisma.config.ts)
node --experimental-transform-types scripts/prisma-transport-wave24.mjs "$tmp/server.crt" "$tmp/wrong.crt" "$RUNNER_TEMP/transport.json"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
