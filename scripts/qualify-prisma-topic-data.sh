#!/usr/bin/env bash
set -euo pipefail
[[ "$(uname -s)" == Linux ]]
mode=""
if [[ $# -gt 0 ]]; then
 mode="$1"
 case "$mode" in
  --learner) [[ $# == 3 && "$2" =~ ^13\.02\.0[1-8]$ && -f "$3" && ! -L "$3" ]]; learner_id="$2"; learner_file=$(realpath "$3") ;;
  --setup-project) [[ $# == 2 && "${GITHUB_ACTIONS:-}" == true && "$2" =~ ^(schema|relations|generation-config|seed)$ ]]; setup_project="$2" ;;
  --learner-self-test) [[ $# == 2 && "$2" =~ ^13\.02\.0[1-8]$ && "${GITHUB_ACTIONS:-}" == true ]]; learner_id="$2" ;;
  *) exit 2 ;;
 esac
 if [[ "$mode" == --setup-project ]]; then export ACADEMY_TOPIC_SUITE=setup-project; else export ACADEMY_TOPIC_SUITE=data; fi
else
 [[ "${GITHUB_ACTIONS:-}" == true && "${RUNNER_OS:-}" == Linux ]]
fi
if [[ "${GITHUB_ACTIONS:-}" != true ]]; then
 [[ "$mode" == --learner && "${ACADEMY_PRISMA_LEARNER_LOCAL:-}" == YES ]]
fi
unset ACADEMY_PRISMA_LEARNER_ID ACADEMY_PRISMA_LEARNER_FILE ACADEMY_PRISMA_LEARNER_DISPOSABLE
# Nested node --test must launch a fresh coordinator, not inherit an outer worker.
unset NODE_TEST_CONTEXT
cd "$(dirname "${BASH_SOURCE[0]}")/.."
[[ -z "${DOCKER_HOST:-}" && -z "${DOCKER_CONTEXT:-}" ]]
[[ "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" == unix://* ]]
test -z "$(git status --porcelain=v1 --untracked-files=all)"
prefix=examples/p4-runtime/prisma
node -e 'if(process.version!=="v24.11.1")throw Error("Node 24.11.1 required")'
test "$(sha256sum "$prefix/package-lock.json" | cut -d' ' -f1)" = 6224c119f414d23df5ad20ccfe69df33b60022ba331006408e6b36eb4177ee7c
npm audit --prefix "$prefix" --audit-level=high
npm ci --prefix "$prefix" --no-audit --no-fund
secret(){ node -e 'process.stdout.write(require("node:crypto").randomBytes(24).toString("hex"))'; }
export POSTGRES_PASSWORD
POSTGRES_PASSWORD=$(secret)
owner_password=$(secret)
learner_password=$(secret)
port=$(node -e 'const s=require("node:net").createServer();s.listen(0,"127.0.0.1",()=>{process.stdout.write(String(s.address().port));s.close()})')
container=''
learner_tmp=''
cleanup(){ status=$?; trap - EXIT; if [[ -n "$container" ]]; then docker rm -fv "$container" >/dev/null || status=1; fi; if [[ -n "$learner_tmp" ]]; then rm -rf -- "$learner_tmp"; fi; exit "$status"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
container=$(docker run --rm -d --network host -e POSTGRES_PASSWORD postgres:17 -c listen_addresses=127.0.0.1 -c "port=$port")
unset POSTGRES_PASSWORD
ready=0
for ((i=0;i<60;i++)); do
 if docker exec "$container" pg_isready -h 127.0.0.1 -p "$port" -U postgres >/dev/null 2>&1; then ready=1;break;fi
 sleep 1
done
test "$ready" = 1
docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -v ON_ERROR_STOP=1 -U postgres -d postgres <<SQL
CREATE ROLE academy_prisma_owner LOGIN PASSWORD '$owner_password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE ROLE academy_prisma_learner LOGIN PASSWORD '$learner_password' NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS;
CREATE DATABASE academy_test_prisma OWNER academy_prisma_owner;
REVOKE ALL ON DATABASE academy_test_prisma FROM PUBLIC;
GRANT CONNECT ON DATABASE academy_test_prisma TO academy_prisma_learner;
SQL
export ACADEMY_PRISMA_ISOLATED=YES
export ACADEMY_PRISMA_URL="postgres://academy_prisma_owner:${owner_password}@127.0.0.1:${port}/academy_test_prisma"
unset owner_password
if [[ "${ACADEMY_TOPIC_SUITE:-data}" == role ]]; then
  node "$prefix/topic-data/restricted-role.mjs" --sql | docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -v ON_ERROR_STOP=1 -U postgres -d academy_test_prisma
  node "$prefix/topic-data/restricted-role.mjs" --receipt
  test -z "$(git status --porcelain=v1 --untracked-files=all)"
  exit 0
fi
if [[ "$mode" == --setup-project ]]; then
 docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -U postgres -d postgres <<'SQL'
CREATE DATABASE academy_test_prisma_shadow OWNER academy_prisma_owner;
REVOKE ALL ON DATABASE academy_test_prisma_shadow FROM PUBLIC;
SQL
 node --experimental-transform-types "$prefix/topic-data/setup-project.mjs" "$setup_project"
 test -z "$(git status --porcelain=v1 --untracked-files=all)"
 exit 0
fi
if [[ "${ACADEMY_TOPIC_SUITE:-data}" == migrations ]]; then
  docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -v ON_ERROR_STOP=1 -U postgres -d postgres <<SQL
CREATE DATABASE academy_test_prisma_shadow OWNER academy_prisma_owner;
CREATE DATABASE academy_test_prisma_deploy OWNER academy_prisma_owner;
REVOKE ALL ON DATABASE academy_test_prisma_shadow FROM PUBLIC;
REVOKE ALL ON DATABASE academy_test_prisma_deploy FROM PUBLIC;
SQL
  node --test "$prefix/topic-data/migration-workflow.test.mjs"
  test -z "$(git status --porcelain=v1 --untracked-files=all)"
  exit 0
fi
if [[ "${ACADEMY_TOPIC_SUITE:-data}" == setup ]]; then
 node --test "$prefix/topic-data/setup-schema.test.mjs"
 test -z "$(git status --porcelain=v1 --untracked-files=all)"
 exit 0
fi
if [[ "${ACADEMY_TOPIC_SUITE:-data}" == multi ]]; then
 export ACADEMY_MULTI_LEARNER_URL="postgres://academy_prisma_learner:${learner_password}@127.0.0.1:${port}/academy_test_prisma"
 unset learner_password
 node --test "$prefix/topic-data/multi-schema.test.mjs"
 test -z "$(git status --porcelain=v1 --untracked-files=all)"
 exit 0
fi
if [[ "${ACADEMY_TOPIC_SUITE:-data}" == history ]]; then
 (cd "$prefix"; node qualify.mjs; node --test topic-data/history.test.mjs)
 test -z "$(git status --porcelain=v1 --untracked-files=all)"
 exit 0
fi
(cd "$prefix"; node node_modules/prisma/build/index.js db push --config topic-data/prisma.config.ts; node node_modules/prisma/build/index.js generate --config topic-data/prisma.config.ts)
if [[ "${ACADEMY_TOPIC_SUITE:-data}" == advanced ]]; then
 ACADEMY_ADVANCED_STAGE=owner node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/advanced.test.mjs"
fi
docker exec -i "$container" psql -X -h /var/run/postgresql -p "$port" -v ON_ERROR_STOP=1 -U postgres -d academy_test_prisma <<SQL
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO academy_prisma_learner;
GRANT SELECT,INSERT,UPDATE,DELETE ON ALL TABLES IN SCHEMA public TO academy_prisma_learner;
GRANT USAGE ON SEQUENCE public."User_id_seq" TO academy_prisma_learner;
CREATE VIEW public.tasks AS SELECT id,title,"tenantId" AS tenant_id FROM public."Task";
GRANT SELECT ON public.tasks TO academy_prisma_learner;
SQL
export ACADEMY_PRISMA_URL="postgres://academy_prisma_learner:${learner_password}@127.0.0.1:${port}/academy_test_prisma"
unset learner_password
if [[ -n "$mode" ]]; then
 export ACADEMY_PRISMA_LEARNER_DISPOSABLE=YES
 export ACADEMY_PRISMA_LEARNER_ID="$learner_id"
 if [[ "$mode" == --learner ]]; then
  export ACADEMY_PRISMA_LEARNER_FILE="$learner_file"
  node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/acceptance.test.mjs"
 else
  learner_tmp=$(mktemp -d "$RUNNER_TEMP/prisma-learner.XXXXXXXX")
  node scripts/prisma-learner-fixtures.mjs "$learner_id" "$learner_tmp"
  export ACADEMY_PRISMA_LEARNER_FILE="$learner_tmp/wrong.ts"
  if node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/acceptance.test.mjs" > "$learner_tmp/wrong.log" 2>&1; then
   echo 'Wrong learner implementation unexpectedly passed' >&2; exit 1
  fi
  grep -F "not ok 1 - $learner_id" "$learner_tmp/wrong.log"
  grep -Eq "^# tests 1\r?$" "$learner_tmp/wrong.log"
  grep -Eq "^# fail 1\r?$" "$learner_tmp/wrong.log"
  grep -F "ERR_ASSERTION" "$learner_tmp/wrong.log"
  if grep -q 'LEARNER_RESULT ' "$learner_tmp/wrong.log"; then exit 1; fi
  export ACADEMY_PRISMA_LEARNER_FILE="$learner_tmp/correct.ts"
  node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/acceptance.test.mjs" | tee "$learner_tmp/correct.log"
  node scripts/prisma-learner-fixtures.mjs "$learner_id" "$learner_tmp" --verify
 fi
 test -z "$(git status --porcelain=v1 --untracked-files=all)"
 exit 0
fi
case "${ACADEMY_TOPIC_SUITE:-data}" in
 data) node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/acceptance.test.mjs" ;;
 isolation) node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/integration-isolation.test.mjs" ;;
 config) node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/setup-config.test.mjs" ;;
 boundaries) node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/setup-boundaries.test.mjs" ;;
 advanced) ACADEMY_ADVANCED_STAGE=learner node --experimental-transform-types --test --test-reporter=tap "$prefix/topic-data/advanced.test.mjs" ;;
 *) echo "Unknown topic suite" >&2; exit 1 ;;
esac
test -z "$(git status --porcelain=v1 --untracked-files=all)"
