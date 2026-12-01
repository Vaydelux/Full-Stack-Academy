import assert from 'node:assert/strict';import {readFileSync,writeFileSync,copyFileSync} from 'node:fs';import {createHash} from 'node:crypto';import {join} from 'node:path';
const [root,out,...extra]=process.argv.slice(2);assert.ok(['.','examples/p4-runtime/prisma'].includes(root)&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');const read=p=>JSON.parse(readFileSync(p)),hash=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const oldP=read(join(out,'original-package.json')),oldL=read(join(out,'original-package-lock.json')),p=read(join(root,'package.json')),l=read(join(root,'package-lock.json'));
assert.deepEqual({...p,overrides:undefined},{...oldP,overrides:undefined});assert.deepEqual(p.overrides,{...oldP.overrides,'cross-spawn':'7.1.0'});
// npm's package-lock-only pass can discard optional platform entries on Linux. Preserve the original graph byte-for-byte except the reviewed cross-spawn entries.
const oldKeys=Object.keys(oldL.packages),generatedKeys=Object.keys(l.packages);
const missing=oldKeys.filter(k=>!generatedKeys.includes(k)),added=generatedKeys.filter(k=>!oldKeys.includes(k));
assert.deepEqual(added,[],'unexpected new packages');
const platformOptional=['node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/core','node_modules/@tailwindcss/oxide-wasm32-wasi/node_modules/@emnapi/runtime'];
assert.ok(missing.every(k=>platformOptional.includes(k)),'unreviewed package removal '+missing.join(','));
const patches=oldKeys.filter(k=>k.endsWith('node_modules/cross-spawn'));
for(const k of patches){assert.equal(l.packages[k].version,'7.1.0');assert.deepEqual(l.packages[k].dependencies,oldL.packages[k].dependencies,'cross-spawn dependency ranges changed');}
const repaired={...oldL,packages:{...oldL.packages}};
for(const k of patches)repaired.packages[k]=l.packages[k];
writeFileSync(join(root,'package-lock.json'),JSON.stringify(repaired,null,2)+'\n');
Object.assign(l,repaired);
const newKeys=Object.keys(l.packages);assert.deepEqual(newKeys.sort(),oldKeys.sort(),'unexpected package graph changes');const changes=newKeys.filter(k=>JSON.stringify(oldL.packages[k])!==JSON.stringify(l.packages[k]));
assert.ok(changes.some(k=>k.endsWith('node_modules/cross-spawn')));assert.ok(changes.every(k=>k===''||k.endsWith('node_modules/cross-spawn')),'unrelated lock entries changed '+changes.join(','));
for(const k of newKeys.filter(k=>k.endsWith('node_modules/cross-spawn'))){assert.equal(l.packages[k].version,'7.1.0');assert.match(l.packages[k].integrity,/^sha512-/);}
for(const name of ['package.json','package-lock.json'])copyFileSync(join(root,name),join(out,name));
const delta={packageOverrides:p.overrides,lockEntries:Object.fromEntries(changes.map(k=>[k,l.packages[k]])),originalPackageSha256:hash(join(out,'original-package.json')),originalLockSha256:hash(join(out,'original-package-lock.json')),candidatePackageSha256:hash(join(out,'package.json')),candidateLockSha256:hash(join(out,'package-lock.json')),changedEntries:changes,advisory:'GHSA-ghv9-86vm-4v8m',publicationApproved:false};
writeFileSync(join(out,'candidate.json'),JSON.stringify(delta,null,2)+'\n');console.log('W52_LOCK_DELTA '+JSON.stringify(delta));
