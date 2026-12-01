#!/usr/bin/env bash
set -euo pipefail
[[ "$(uname -s)" == Linux && $# -ge 1 && $# -le 3 ]]
mode="${2:-}"
learner_file=''
case "$mode" in
 '') [[ $# == 1 ]] ;;
 --learner) [[ $# == 3 && "$1" =~ ^12\.(04\.0[2346]|05\.0[34])$ ]]; learner_file=$(realpath "$3"); [[ -f "$learner_file" && ! -L "$3" ]] ;;
 --self-test) [[ $# == 2 && "${GITHUB_ACTIONS:-}" == true && "$1" =~ ^12\.(04\.0[2346]|05\.0[34])$ ]] ;;
 *) exit 2 ;;
esac
if [[ "${GITHUB_ACTIONS:-}" != true ]]; then
 [[ "${ACADEMY_EXACT_LOCAL:-}" == YES && ( "$1" =~ ^12\.04\.0[1-8]$ || ( "$mode" == --learner && "$1" =~ ^12\.05\.0[34]$ ) ) ]]
 export RUNNER_TEMP
 RUNNER_TEMP=$(mktemp -d /tmp/academy-performance.XXXXXXXX)
 export GITHUB_SHA
 GITHUB_SHA=$(git -C "$(dirname "$0")/.." rev-parse HEAD)
 printf "Local disposable lab output: %s\n" "$RUNNER_TEMP"
else
 [[ "$RUNNER_OS" == Linux ]]
fi
cd "$(dirname "$0")/.."
id=$1
[[ "$id" =~ ^12\.(04\.0[1-8]|05\.0[3-8])$ ]]
[[ -z "${DOCKER_HOST:-}" && -z "${DOCKER_CONTEXT:-}" ]]
[[ "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" == unix://* ]]
test "$(git rev-parse HEAD)" = "$GITHUB_SHA"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
out="$RUNNER_TEMP/persistence-exact-$id"
mkdir "$out"
container=''
work=$(mktemp -d "$RUNNER_TEMP/academy-exact.XXXXXXXX")
cleanup(){ status=$?; trap - EXIT; if [[ -n "$container" ]]; then docker rm -fv "$container" >/dev/null || status=1; fi; rm -rf -- "$work"; exit "$status"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
secret(){ node -e 'process.stdout.write(require("node:crypto").randomBytes(24).toString("hex"))'; }
export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(secret)
password=$(secret)
if [[ "${GITHUB_ACTIONS:-}" == true ]]; then
 echo "::add-mask::$POSTGRES_PASSWORD"
 echo "::add-mask::$password"
fi
docker pull postgres:17
image=$(docker image inspect postgres:17 --format '{{index .RepoDigests 0}}')
[[ "$image" =~ @sha256:[a-f0-9]{64}$ ]]
printf '%s\n' "$image" > "$out/engine.txt"
container=$(docker run -d --memory 2g --cpus 2 --network host -e POSTGRES_PASSWORD "$image" -c listen_addresses=127.0.0.1 -c "port=$(node -e 'const s=require("net").createServer();s.listen(0,"127.0.0.1",()=>{process.stdout.write(String(s.address().port));s.close()})')" -c max_connections=40)
unset POSTGRES_PASSWORD
port=$(docker inspect --format '{{json .Config.Cmd}}' "$container" | node -e 'const a=JSON.parse(require("fs").readFileSync(0));const p=a.find(v=>v.startsWith("port="));if(!p)process.exit(1);console.log(p.slice(5))')
[[ "$port" =~ ^[0-9]+$ ]]
ready=0
for ((i=0;i<60;i++)); do
 if docker exec "$container" pg_isready -h 127.0.0.1 -p "$port" -U postgres >/dev/null 2>&1; then ready=1; break; fi
 sleep 1
done
test "$ready" = 1
docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -U postgres -d postgres -v ON_ERROR_STOP=1 <<SQL
CREATE ROLE academy_runtime LOGIN PASSWORD '$password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE DATABASE academy_test_exact;
CREATE DATABASE academy_test_restore;
REVOKE ALL ON DATABASE academy_test_exact FROM PUBLIC;
REVOKE ALL ON DATABASE academy_test_restore FROM PUBLIC;
GRANT CONNECT,TEMPORARY,CREATE ON DATABASE academy_test_exact TO academy_runtime;
GRANT CONNECT,TEMPORARY,CREATE ON DATABASE academy_test_restore TO academy_runtime;
SQL
docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -U postgres -d academy_test_exact -v ON_ERROR_STOP=1 <<'SQL'
GRANT CREATE ON SCHEMA public TO academy_runtime;
CREATE SCHEMA private_fixture;
CREATE TABLE private_fixture.secret(value text);
INSERT INTO private_fixture.secret VALUES('synthetic protected row');
REVOKE ALL ON SCHEMA private_fixture FROM PUBLIC;
CREATE SCHEMA app_fixture AUTHORIZATION academy_runtime;
CREATE TABLE app_fixture.tasks(id int PRIMARY KEY);
GRANT SELECT,INSERT ON app_fixture.tasks TO academy_runtime;
SQL
export ACADEMY_ISOLATED_PG=YES
export PG_TEST_URL="postgres://academy_runtime:$password@127.0.0.1:$port/academy_test_exact"
export PG_RESTORE_TEST_URL="postgres://academy_runtime:$password@127.0.0.1:$port/academy_test_restore"
unset password
export ACADEMY_EXACT_DIR="$work"
if [[ "$id" == 12.05.06 ]]; then
 npm ci --prefix examples/p5-distributed-runtime --ignore-scripts --no-audit --no-fund
 node scripts/persistence-pooler-fixture.mjs "$out"
fi
if [[ "$mode" == --learner || "$mode" == --self-test ]]; then
 export ACADEMY_LEARNER_DISPOSABLE=YES
 if [[ "$mode" == --learner ]]; then
  node scripts/persistence-learner-check.mjs "$id" "$mode" "$learner_file" | tee "$out/learner.log"
 else
  node scripts/persistence-learner-check.mjs "$id" "$mode" | tee "$out/learner.log"
 fi
else
 node scripts/persistence-exact-runtime.mjs "$id" "$out" | tee "$out/execution.log"
fi
test "$(git rev-parse HEAD)" = "$GITHUB_SHA"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
