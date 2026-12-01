import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {validateObservation,loadContract} from './persistence-exact-runtime.mjs';
export const opsIds=Object.freeze(Array.from({length:8},(_,i)=>'12.05.0'+(i+1)));
export function validateOperations(id,r){
 assert.ok(opsIds.includes(id));assert.equal(r.id,id);assert.equal(r.publicationApproved,false);
 if(id==='12.05.01'||id==='12.05.02'){
  assert.equal(r.runtimeQualified,false);assert.ok(r.remaining.length&&r.checks.length>=5);assert.match(r.sourceDigest,/^[a-f0-9]{64}$/);
  const o=r.observations;assert.ok(o);
  if(id==='12.05.01'){for(const key of ['backupMs','restoreMs'])assert.ok(Number.isSafeInteger(o[key])&&o[key]>=0);assert.match(o.archivedSegment,/^[A-F0-9]{24}$/);assert.equal(o.recoveredRows,2);assert.equal(o.expectedRows,2);assert.equal(o.missingRowsAtRestorePoint,0);assert.equal(o.productionRpoRtoClaimed,false);}
  else {assert.ok(Number.isSafeInteger(o.catchupMs)&&o.catchupMs>=0&&Number.isSafeInteger(o.walBytes)&&o.walBytes>0);assert.match(o.targetLsn,/^[A-F0-9]+\/[A-F0-9]+$/);assert.equal(o.targetReplayed,true);assert.equal(o.standbyWriteDenied,true);assert.equal(o.productionFailoverClaimed,false);}
 }else{
  assert.equal(r.humanReview,false);validateObservation(id,r.result);assert.deepEqual(r.bindings.slice(0,5),loadContract(id).bindings);
  if(['12.05.07','12.05.08'].includes(id)){assert.equal(r.result.checksumEnforcedBeforeRestore,true);assert.equal(r.result.damagedRestoreCalls,0);assert.equal(r.result.validRestoreCalls,1);}
 }
 return r;
}
if(process.argv[1]?.endsWith('/operations-wave21-receipt.mjs')||process.argv[1]?.endsWith('scripts/operations-wave21-receipt.mjs')){
 const [id,out,...rest]=process.argv.slice(2);assert.ok(out&&!rest.length&&process.env.GITHUB_ACTIONS==='true');
 const temp=process.env.RUNNER_TEMP,filename=id==='12.05.01'?'pg-pitr-receipt.json':id==='12.05.02'?'pg-review-12.05.02-replication.json':'persistence-exact-'+id+'/receipt.json';
 const bytes=readFileSync(join(temp,filename)),r=validateOperations(id,JSON.parse(bytes)),head=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();assert.equal(head,process.env.GITHUB_SHA);assert.equal(r.commit,head);
 const sha=x=>createHash('sha256').update(x).digest('hex');
 const dependencies=execFileSync('git',['ls-files','drafts/postgresql','examples/postgresql-operations','scripts/persistence-exact-runtime.mjs','scripts/qualify-persistence-exact.sh','scripts/pg-backup-integrity.mjs','scripts/pg-pitr-source.mjs','scripts/pg-replication-source.mjs','scripts/qualify-pg-pitr.sh','scripts/qualify-pg-replication.sh','scripts/persistence-pooler-fixture.mjs','scripts/persistence-sql-runner.mjs','scripts/operations-wave21-receipt.mjs','examples/p5-distributed-runtime/package-lock.json'],{encoding:'utf8'}).trim().split('\n').sort().map(path=>({path,sha256:sha(readFileSync(path))}));
 writeFileSync(out,JSON.stringify({commit:head,id,receipt:r,receiptSha256:sha(bytes),dependencies,instructorPassed:true,manualLearnerReviewRequired:!['12.05.03','12.05.04'].includes(id),publicationApproved:false},null,2)+'\n',{flag:'wx'});
}
