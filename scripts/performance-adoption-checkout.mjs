import assert from 'node:assert/strict';
import {readFileSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {assertP1Checkout} from './p1-publication-review.mjs';
import {performanceReceiptPath,verifyFinalProjection,finalPaths} from './performance-adoption-provenance.mjs';
export function verifyPerformanceAdoption(root,env=process.env){
 assert.equal(env.GITHUB_ACTIONS,'true');assert.equal(env.RUNNER_OS,'Linux');assert.equal(env.ACADEMY_PERFORMANCE_ADOPTION,'YES');
 const source=realpathSync(env.ACADEMY_PERFORMANCE_SOURCE_ROOT);assert.notEqual(source,realpathSync(root));
 const head=assertP1Checkout(source,{expectedHead:env.GITHUB_SHA});
 assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set([...finalPaths,performanceReceiptPath])});
 const read=p=>readFileSync(join(root,p),'utf8'),receipt=JSON.parse(read(performanceReceiptPath));assert.equal(receipt.sourceCommit,head);
 const files=verifyFinalProjection(receipt,read);return {source,head,receipt,files};
}
