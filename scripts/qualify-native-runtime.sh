#!/usr/bin/env bash
set -euo pipefail
[[ $# == 1 && "$GITHUB_ACTIONS" == true ]]
cd "$(dirname "$0")/.."
root=$(pwd -P)
mode=$1
case "$mode" in android|ios|tauri-linux) ;; *) exit 2;; esac
head=$(git rev-parse HEAD)
[[ "$head" == "$GITHUB_SHA" ]]
test -z "$(git status --porcelain=v1 --untracked-files=all)"
out="$RUNNER_TEMP/native-$mode"
mkdir "$out"
work=$(mktemp -d "$RUNNER_TEMP/academy-native.XXXXXXXX")
trap 'rm -rf -- "$work"' EXIT
cp -R examples/p7-native-runtime/. "$work/"
cd "$work"
if [[ "$mode" == tauri-linux ]]; then
 [[ "$RUNNER_OS" == Linux ]]
 python3 make-icon.py
 cd tauri
 rustc --version > "$out/toolchain.txt"
 cargo --version >> "$out/toolchain.txt"
 cargo generate-lockfile
 cp Cargo.lock "$out/"
 cargo test --locked 2>&1 | tee "$out/rust-tests.log"
 cargo build --locked 2>&1 | tee "$out/rust-build.log"
 test -x target/debug/academy-native-fixture
 sha256sum target/debug/academy-native-fixture > "$out/binary.sha256"
 # The synthetic fixture must invoke a typed Rust command from the actual webview.
 set +e
 timeout --signal=TERM --kill-after=5s 30s xvfb-run -a target/debug/academy-native-fixture > "$out/smoke.log" 2>&1
 status=$?
 set -e
 [[ "$status" == 0 || "$status" == 124 ]]
 grep -qx 'ACADEMY_TAURI_BRIDGE_SMOKE' "$out/smoke.log"
 printf '%s\n' 'ACADEMY_NATIVE_PASS 24.03.01' 'ACADEMY_NATIVE_PASS 24.03.02' 'ACADEMY_NATIVE_PASS 24.03.08' > "$out/checks.log"
else
 if [[ "$mode" == android ]]; then [[ "$RUNNER_OS" == Linux ]]; else [[ "$RUNNER_OS" == macOS ]]; fi
 node --version > "$out/toolchain.txt"
 npm --version >> "$out/toolchain.txt"
 npm view @capacitor/core@8 version --json > "$out/versions.json"
 node --input-type=module - "$mode" "$out/versions.json" <<'JS'
import fs from 'node:fs';
import assert from 'node:assert/strict';
const [platform,file]=process.argv.slice(2),raw=JSON.parse(fs.readFileSync(file,'utf8'));
const version=(Array.isArray(raw)?raw:[raw]).filter(v=>/^8\.\d+\.\d+$/.test(v)).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).at(-1);
assert.ok(version);
fs.writeFileSync('package.json',JSON.stringify({name:'academy-native-fixture',version:'0.1.0',private:true,dependencies:{'@capacitor/core':version,'@capacitor/cli':version,['@capacitor/'+platform]:version}},null,2)+'\n');
JS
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
const r=validateRootAudit({status:Number(status),stdout:fs.readFileSync(out+'/npm-audit.json','utf8')});
assert.equal(r.metadata.vulnerabilities.high,0);assert.equal(r.metadata.vulnerabilities.critical,0);assert.equal(Number(status),0);
const pkg=JSON.parse(fs.readFileSync('package.json')),lock=JSON.parse(fs.readFileSync('package-lock.json'));
assert.ok(inspectLockManifest(pkg,lock).valid);
for(const [name,version] of Object.entries(pkg.dependencies))assert.equal(lock.packages['node_modules/'+name].version,version);
JS
 npm ci --ignore-scripts --no-audit --no-fund
 cmp package-lock.json "$out/package-lock.json"
 if [[ "$mode" == android ]]; then
  java -version 2>> "$out/toolchain.txt"
  ./node_modules/.bin/cap add android
  ./node_modules/.bin/cap sync android
  cd android
  ./gradlew --no-daemon :app:assembleDebug 2>&1 | tee "$out/build.log"
  apk=app/build/outputs/apk/debug/app-debug.apk
  test -s "$apk"
  unzip -p "$apk" assets/public/index.html | cmp - "$work/web/index.html"
  unzip -p "$apk" assets/public/app.js | cmp - "$work/web/app.js"
  apksigner_path=$(find "$ANDROID_HOME/build-tools" -name apksigner -type f | sort -V | tail -n 1)
  [[ -x "$apksigner_path" ]]
  "$apksigner_path" verify --verbose "$apk" > "$out/debug-signature.txt"
  cp "$apk" "$out/academy-debug.apk"
  sha256sum "$out/academy-debug.apk" > "$out/apk.sha256"
  printf '%s\n' 'ACADEMY_NATIVE_PASS 24.01.01' 'ACADEMY_NATIVE_PASS 24.01.02' 'ACADEMY_NATIVE_PASS 24.01.08' > "$out/checks.log"
 else
  xcodebuild -version >> "$out/toolchain.txt"
  ./node_modules/.bin/cap add ios --packagemanager SPM
  ./node_modules/.bin/cap sync ios
  xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Debug -sdk iphonesimulator -destination 'generic/platform=iOS Simulator' -derivedDataPath "$work/derived" CODE_SIGNING_ALLOWED=NO build 2>&1 | tee "$out/build.log"
  app="$work/derived/Build/Products/Debug-iphonesimulator/App.app"
  test -d "$app"
  cmp "$app/public/index.html" web/index.html
  cmp "$app/public/app.js" web/app.js
  ditto -c -k --keepParent "$app" "$out/academy-simulator.zip"
  shasum -a 256 "$out/academy-simulator.zip" > "$out/app.sha256"
  printf '%s\n' 'ACADEMY_NATIVE_PASS 24.01.01' 'ACADEMY_NATIVE_PASS 24.01.02' > "$out/checks.log"
 fi
fi
cd "$root"
test "$(git rev-parse HEAD)" = "$head"
test -z "$(git status --porcelain=v1 --untracked-files=all)"
node scripts/native-runtime-receipt.mjs "$mode" "$out"
