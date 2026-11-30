#!/usr/bin/env bash
# Hosted, disposable synthetic services only. No exposed ports or external credentials.
set -euo pipefail
[[ $# == 1 && "$GITHUB_ACTIONS" == true && "$RUNNER_OS" == Linux ]]
cd "$(dirname "$0")/.."
suite=$1
fixture=examples/p7-specialized-runtime
test -z "$(git status --porcelain=v1 --untracked-files=all)"
head=$(git rev-parse HEAD)
[[ "$head" == "$GITHUB_SHA" ]]
out="$RUNNER_TEMP/specialized-$suite"
mkdir "$out"
case "$suite" in
 search|analytics) image=postgres:17 ;;
 vector) image=pgvector/pgvector:pg17-trixie ;;
 geo) image=postgis/postgis:17-3.5 ;;
 clickhouse) image=clickhouse/clickhouse-server:25.8 ;;
 hls|thumbnail) image='' ;;
 *) exit 2 ;;
esac
container=''
cleanup(){ code=$?; trap - EXIT; if [[ -n "$container" ]]; then docker rm -f -v "$container" >/dev/null || code=1; fi; exit "$code"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
if [[ -n "$image" ]]; then
 [[ -z "${DOCKER_HOST:-}" && -z "${DOCKER_CONTEXT:-}" ]]
 [[ "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" == unix://* ]]
 docker pull "$image"
 digest=$(docker image inspect "$image" --format '{{index .RepoDigests 0}}')
 [[ "$digest" =~ @sha256:[a-f0-9]{64}$ ]]
 printf '%s\n' "$digest" > "$out/engine.txt"
 if [[ "$suite" == clickhouse ]]; then
  container=$(docker create -i --network none --memory 2g --cpus 2 --entrypoint clickhouse "$digest" local --max_threads 2 --multiquery)
  timeout --signal=TERM --kill-after=10s 180s docker start -ai "$container" < "$fixture/clickhouse.sql" 2>&1 | tee "$out/execution.log"
  test "$(docker inspect --format '{{.State.ExitCode}}' "$container")" = 0
 else
  export POSTGRES_PASSWORD
  POSTGRES_PASSWORD=$(node -e 'process.stdout.write(require("node:crypto").randomBytes(24).toString("hex"))')
  container=$(docker run -d --network none -e POSTGRES_PASSWORD --memory 2g --cpus 2 "$digest")
  unset POSTGRES_PASSWORD
  ready=0
  for ((i=0;i<90;i++)); do
   if docker exec "$container" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1; then ready=1; break; fi
   sleep 1
  done
  test "$ready" = 1
  docker exec "$container" psql -X -At -U postgres -d postgres -c 'SHOW server_version' | grep -E '^17\.'
  timeout --signal=TERM --kill-after=10s 180s docker exec -i "$container" psql -X -v ON_ERROR_STOP=1 -U postgres -d postgres < "$fixture/$suite.sql" 2>&1 | tee "$out/execution.log"
 fi
else
 ffmpeg -version | sed -n '1p' > "$out/engine.txt"
 ffprobe -version | sed -n '1p' >> "$out/engine.txt"
 bash "$fixture/media.sh" "$suite" 2>&1 | tee "$out/execution.log"
fi
test "$(git rev-parse HEAD)" = "$head"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
node scripts/specialized-runtime-receipts.mjs "$suite" "$out"
