import test from 'node:test';
import assert from 'node:assert/strict';
import {buildReceipts,suites} from '../scripts/specialized-runtime-receipts.mjs';
const options={suite:'search',commit:'a'.repeat(40),engine:'test engine',read:path=>Buffer.from(path)};
const markers=ids=>ids.map(id=>'ACADEMY_SPECIALIZED_PASS '+id).join('\n');
test('seven independent suites cover 15 distinct topic IDs',()=>{
 const ids=Object.values(suites).flatMap(x=>x.ids);
 assert.equal(Object.keys(suites).length,7);assert.equal(ids.length,15);assert.equal(new Set(ids).size,15);
});
test('receipts bind exact log, source files, manuscripts and remain partial',()=>{
 const log=markers(suites.search.ids),a=buildReceipts({...options,log}),b=buildReceipts({...options,log:log+'\nextra'});
 assert.equal(a.topics.length,3);assert.equal(a.publicationApproved,false);
 assert.notEqual(a.logSha256,b.logSha256);
 assert.equal(a.bindings.length,5);assert.ok(a.bindings.every(x=>/^[a-f0-9]{64}$/.test(x.sha256)));
 assert.ok(a.topics.every(t=>t.runtimeQualified===false&&t.publicationApproved===false&&t.remaining.length));
});
test('wrong, missing, duplicate, extra and reversed markers fail closed',()=>{
 const ids=suites.search.ids;
 for(const invalid of [[],ids.slice(1),[...ids,ids[0]],[...ids,'25.02.04'],[...ids].reverse()]) assert.throws(()=>buildReceipts({...options,log:markers(invalid)}));
 assert.throws(()=>buildReceipts({...options,log:markers(ids),commit:'main'}));
 assert.throws(()=>buildReceipts({...options,log:markers(ids),suite:'unknown'}));
});
