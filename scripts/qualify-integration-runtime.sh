#!/usr/bin/env bash
# Hosted fixtures only; never connect to production or user-provided endpoints.
set -euo pipefail
[[ $# == 1 && "$GITHUB_ACTIONS" == true && "$RUNNER_OS" == Linux ]]
cd "$(dirname "$0")/.."
suite=$1
root=$(pwd -P)
fixture="$root/examples/p7-integration-runtime"
out="$RUNNER_TEMP/integration-$suite"
mkdir "$out"
head=$(git rev-parse HEAD)
[[ "$head" == "$GITHUB_SHA" ]]
test -z "$(git status --porcelain=v1 --untracked-files=all)"
container=''
work=''
cleanup(){ status=$?; trap - EXIT; if [[ -n "$container" ]]; then docker rm -fv "$container" >/dev/null || status=1; fi; if [[ -n "$work" ]]; then rm -rf -- "$work"; fi; exit "$status"; }
trap cleanup EXIT
trap 'exit 130' INT
trap 'exit 143' TERM
case "$suite" in
 meili) image=getmeili/meilisearch:v1.15.0; port=7700; health=/health ;;
 typesense) image=typesense/typesense:28.0; port=8108; health=/health ;;
 mail) image=axllent/mailpit:v1.27.4; port=8025; health=/api/v1/messages ;;
 storage) image=minio/minio:RELEASE.2025-04-22T22-12-26Z; port=9000; health=/minio/health/live ;;
 livekit) image=livekit/livekit-server:v1.9.0; port=7880; health=/ ;;
 yjs|email|ai) image='' ;;
 *) exit 2 ;;
esac
if [[ -n "$image" ]]; then
 [[ -z "${DOCKER_HOST:-}" && -z "${DOCKER_CONTEXT:-}" ]]
 [[ "$(docker context inspect --format '{{.Endpoints.docker.Host}}')" == unix://* ]]
 docker pull "$image"
 digest=$(docker image inspect "$image" --format '{{index .RepoDigests 0}}')
 [[ "$digest" =~ @sha256:[a-f0-9]{64}$ ]]
 printf '%s\n' "$digest" > "$out/engine.txt"
 export ACADEMY_SECRET
 ACADEMY_SECRET=$(node -e 'process.stdout.write(require("node:crypto").randomBytes(32).toString("hex"))')
 echo "::add-mask::$ACADEMY_SECRET"
 opts=(--memory 2g --cpus 2 -p "127.0.0.1::$port")
 case "$suite" in
  meili) export MEILI_MASTER_KEY="$ACADEMY_SECRET" MEILI_NO_ANALYTICS=true; container=$(docker run -d "${opts[@]}" -e MEILI_MASTER_KEY -e MEILI_NO_ANALYTICS "$digest"); unset MEILI_MASTER_KEY ;;
  typesense) export TYPESENSE_API_KEY="$ACADEMY_SECRET"; container=$(docker run -d "${opts[@]}" -e TYPESENSE_API_KEY "$digest" --data-dir=/data --enable-cors=false); unset TYPESENSE_API_KEY ;;
  mail) container=$(docker run -d "${opts[@]}" -p '127.0.0.1::1025' "$digest"); export ACADEMY_SMTP_PORT; ACADEMY_SMTP_PORT=$(docker port "$container" 1025/tcp | sed -n 's/^127\.0\.0\.1://p'); [[ "$ACADEMY_SMTP_PORT" =~ ^[0-9]+$ ]] ;;
  storage) export MINIO_ROOT_USER=academy-fixture MINIO_ROOT_PASSWORD="$ACADEMY_SECRET"; container=$(docker run -d "${opts[@]}" -e MINIO_ROOT_USER -e MINIO_ROOT_PASSWORD "$digest" server /data); unset MINIO_ROOT_PASSWORD ;;
  livekit) export LIVEKIT_KEYS="academy-fixture: $ACADEMY_SECRET"; container=$(docker run -d "${opts[@]}" -e LIVEKIT_KEYS "$digest" --bind 0.0.0.0); unset LIVEKIT_KEYS ;;
 esac
 export ACADEMY_PORT
 ACADEMY_PORT=$(docker port "$container" "$port/tcp" | sed -n 's/^127\.0\.0\.1://p')
 [[ "$ACADEMY_PORT" =~ ^[0-9]+$ ]]
 ready=0
 for ((i=0;i<90;i++)); do
  if curl -fsS --noproxy '*' --max-time 2 "http://127.0.0.1:$ACADEMY_PORT$health" >/dev/null 2>&1; then ready=1; break; fi
  sleep 1
 done
 test "$ready" = 1
 case "$suite" in
  meili|typesense) timeout 180s node "$fixture/search.mjs" "$suite" ;;
  mail) timeout 90s python3 "$fixture/mail.py" ;;
  storage|livekit) timeout 120s node "$fixture/$suite.mjs" ;;
 esac 2>&1 | tee "$out/execution.log"
 unset ACADEMY_SECRET
 docker rm -fv "$container" >/dev/null
 container=''
else
 # Resolve an isolated candidate lock; no lifecycle scripts, no root dependency changes.
 work=$(mktemp -d "$RUNNER_TEMP/academy-integration.XXXXXXXX")
 cp "$fixture/$suite.mjs" "$work/run.mjs"
 cd "$work"
 case "$suite" in
  yjs) deps='{"yjs":"13.6.28"}' ;;
  email) deps='{"@react-email/render":"1.4.0","react":"19.2.7","react-dom":"19.2.7"}' ;;
  ai) deps='{"ai":"6.0.338","zod":"4.1.12"}' ;;
 esac
 printf '{"name":"academy-integration-fixture","version":"1.0.0","private":true,"type":"module","dependencies":%s}\n' "$deps" > package.json
 npm install --package-lock-only --ignore-scripts --no-audit --no-fund
 cp package.json package-lock.json "$out/"
 set +e
 npm audit --audit-level=high --json > "$out/npm-audit.json"
 audit_status=$?
 set -e
 node --input-type=module - "$root" "$out" "$audit_status" <<'JS'
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
const [root,out,status]=process.argv.slice(2);
const {validateRootAudit}=await import(pathToFileURL(root+'/scripts/root-audit-report.mjs').href);
const {inspectLockManifest}=await import(pathToFileURL(root+'/examples/nestjs-vertical/scripts/lock-integrity.mjs').href);
const result=validateRootAudit({status:Number(status),stdout:fs.readFileSync(out+'/npm-audit.json','utf8')});
assert.equal(result.metadata.vulnerabilities.high,0);
assert.equal(result.metadata.vulnerabilities.critical,0);
assert.equal(Number(status),0);
const manifest=JSON.parse(fs.readFileSync(out+'/package.json','utf8')),lock=JSON.parse(fs.readFileSync(out+'/package-lock.json','utf8'));
const inspection=inspectLockManifest(manifest,lock);
assert.ok(inspection.valid,inspection.issues.join('; '));
for(const [name,version] of Object.entries(manifest.dependencies))assert.equal(lock.packages['node_modules/'+name].version,version);
JS
 npm ci --ignore-scripts --no-audit --no-fund
 cmp package-lock.json "$out/package-lock.json"
 node --version > "$out/engine.txt"
 npm ls --depth=0 --json >> "$out/engine.txt"
 sha256sum package-lock.json >> "$out/engine.txt"
 timeout 120s node run.mjs 2>&1 | tee "$out/execution.log"
 cd "$root"
fi
test "$(git rev-parse HEAD)" = "$head"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
node scripts/integration-runtime-receipts.mjs "$suite" "$out"
