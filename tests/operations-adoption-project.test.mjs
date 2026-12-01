import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {projectOperations} from '../scripts/operations-adoption-project.mjs';
import {operationsIds,operationsFinalPaths,operationsReceiptPath,hasOperationsAdoptionProvenance,verifyOperationsProjection,validateOperationsAdoptionReceipt} from '../scripts/operations-adoption-provenance.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),exists=p=>existsSync(new URL(p,root));
test('deterministic 426 projection preserves all integrated performance files and requires exact receipts',()=>{
 const fixture={sourceCommit:'a'.repeat(40),qualificationDate:'2026-11-30',artifacts:operationsIds.map((id,i)=>({id,artifactId:i+1,archiveDigest:'sha256:'+'a'.repeat(64),receiptSha256:'b'.repeat(64),manualLearnerReviewRequired:!['12.05.03','12.05.04'].includes(id)}))};
 const p=projectOperations(read,exists,fixture),q=projectOperations(read,exists,fixture);
 assert.deepEqual(p.receipt,q.receipt);assert.deepEqual([...p.writes.keys()],operationsFinalPaths);assert.equal(p.writes.size,60);
 assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,418);
 assert.equal(JSON.parse(p.writes.get('docs/checkpoint.json')).snapshot.publishedLessons,426);
 const actual=path=>path===operationsReceiptPath?JSON.stringify(p.receipt):p.writes.get(path)??read(path);
 assert.equal(validateOperationsAdoptionReceipt(p.receipt),true);assert.deepEqual(verifyOperationsProjection(p.receipt,actual),p.writes);
 for(const id of operationsIds){
  const meta=JSON.parse(actual('src/content/lessons/'+id+'.meta.json'));assert.equal(meta.reviewedAt,null);assert.equal(meta.automatedQualifiedAt,fixture.qualificationDate);assert.ok(hasOperationsAdoptionProvenance(meta,actual));
  assert.match(actual('src/content/lessons/'+id+'.mdx'),/hosted=\{true\}/);
  assert.equal(JSON.parse(actual('labs/persistence-'+id.replaceAll('.','-')+'/lab.json')).runtime,'postgresql-17-operations-hosted');
  assert.equal(hasOperationsAdoptionProvenance(meta,path=>path===('src/content/lessons/'+id+'.mdx')?'drift':actual(path)),false);
 }
 assert.equal(validateOperationsAdoptionReceipt({...p.receipt,humanEditorialReviewed:true}),false);
 assert.equal(validateOperationsAdoptionReceipt({...p.receipt,artifacts:p.receipt.artifacts.slice(1)}),false);
 assert.throws(()=>projectOperations(read,exists,{...fixture,artifacts:[]}));
});
