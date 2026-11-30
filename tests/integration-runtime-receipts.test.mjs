import test from 'node:test';
import assert from 'node:assert/strict';
import {suites,buildReceipt} from '../scripts/integration-runtime-receipts.mjs';
const options={suite:'meili',commit:'a'.repeat(40),engine:'fixture engine',read:p=>Buffer.from(p)};
const log=ids=>ids.map(id=>'ACADEMY_INTEGRATION_PASS '+id).join('\n');
test('eight suites bind 15 distinct topics and 17 suite-topic results',()=>{
 const ids=Object.values(suites).flatMap(x=>x.ids);
 assert.equal(Object.keys(suites).length,8);assert.equal(ids.length,17);assert.equal(new Set(ids).size,15);
});
test('service receipts bind exact source and log without publication authority',()=>{
 const receipt=buildReceipt({...options,log:log(suites.meili.ids)});
 assert.equal(receipt.topics.length,2);assert.equal(receipt.publicationApproved,false);
 assert.ok(receipt.dependencies.some(d=>d.path.endsWith('/common.mjs')));
 assert.ok(receipt.topics.every(x=>x.runtimeQualified===false&&x.publicationApproved===false));
 assert.throws(()=>buildReceipt({...options,log:log([...suites.meili.ids,'18.03.06'])}));
 assert.throws(()=>buildReceipt({...options,log:log(['18.03.08','18.03.06'])}));
 assert.throws(()=>buildReceipt({...options,log:log(['18.03.06'])}));
});
test('npm candidate receipts require exact direct versions and clean strict audit',()=>{
 const counts={info:0,low:0,moderate:0,high:0,critical:0,total:0};
 const files={'package.json':{dependencies:{yjs:'13.6.28'}},'package-lock.json':{packages:{'':{dependencies:{yjs:'13.6.28'}},'node_modules/yjs':{version:'13.6.28'}}},'npm-audit.json':{auditReportVersion:2,metadata:{vulnerabilities:counts},vulnerabilities:{}}};
 const artifact=p=>Buffer.from(JSON.stringify(files[p]));
 const input={...options,suite:'yjs',log:log(suites.yjs.ids),artifact};
 assert.equal(buildReceipt(input).generated.length,3);
 files['package-lock.json'].packages['node_modules/yjs'].version='wrong';
 assert.throws(()=>buildReceipt(input));
 files['package-lock.json'].packages['node_modules/yjs'].version='13.6.28';
 files['npm-audit.json'].metadata.vulnerabilities.high=1;
 assert.throws(()=>buildReceipt(input));
});
