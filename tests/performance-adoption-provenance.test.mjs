import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {performanceBatchIds,performanceReceiptPath,qualificationCommit,qualificationRun,qualificationDate,artifacts,finalPaths,topicPaths,validatePerformanceReceipt,hasPerformanceAdoptionProvenance,verifyFinalProjection} from '../scripts/performance-adoption-provenance.mjs';
import {projectionFingerprint} from '../scripts/forms-query-projection-integrity.mjs';
const hash=s=>createHash('sha256').update(s).digest('hex');
function fixture(){
 const files=new Map(finalPaths.map(p=>[p,'Synthetic test bytes for '+p]));
 const e={schemaVersion:1,policy:'automated-qualified-human-review-pending',sourceCommit:'a'.repeat(40),qualificationCommit,qualificationRun,qualificationDate,baseline:410,target:418,lessonIds:performanceBatchIds,artifacts,automatedRuntimePassed:true,humanEditorialReviewed:false,humanAccessibilityReviewed:false,productionDeployed:false,reviewProjection:{files:61,totalFiles:62,sha256:'a'.repeat(64),reviewRouteSha256:'b'.repeat(64)},finalProjection:projectionFingerprint(files),files:[...files].map(([path,body])=>({path,sha256:hash(body)}))};
 const read=p=>p===performanceReceiptPath?JSON.stringify(e):files.get(p);
 return {e,files,read};
}
test('batch-02 receipt requires exact observed scope and every topic byte',()=>{
 const {e,files,read}=fixture(),meta={id:performanceBatchIds[0],reviewedAt:null,automatedQualifiedAt:qualificationDate};
 assert.equal(validatePerformanceReceipt(e),true);assert.equal(hasPerformanceAdoptionProvenance(meta,read),true);
 assert.deepEqual(verifyFinalProjection(e,read),files);
 for(const patch of [{qualificationRun:1},{qualificationDate:'2000-01-01'},{humanEditorialReviewed:true},{humanAccessibilityReviewed:true},{productionDeployed:true},{automatedRuntimePassed:false},{files:e.files.slice(1)},{artifacts:[]},{lessonIds:e.lessonIds.slice(1)}])assert.equal(validatePerformanceReceipt({...e,...patch}),false);
 assert.equal(hasPerformanceAdoptionProvenance({...meta,id:'12.05.01'},read),false);
 assert.equal(hasPerformanceAdoptionProvenance({...meta,reviewedAt:qualificationDate},read),false);
 assert.equal(hasPerformanceAdoptionProvenance({...meta,automatedQualifiedAt:'2026-12-01'},read),false);
 const path=topicPaths(meta.id)[0];files.set(path,'Changed learner source');
 assert.equal(hasPerformanceAdoptionProvenance(meta,read),false);assert.throws(()=>verifyFinalProjection(e,read),/drift/);
});
test('unrelated future registry changes do not invalidate unchanged topic bytes',()=>{
 const {e,files,read}=fixture();files.set('package.json','Future module scripts');
 assert.equal(hasPerformanceAdoptionProvenance({id:performanceBatchIds[0],reviewedAt:null,automatedQualifiedAt:qualificationDate},read),true);
 assert.throws(()=>verifyFinalProjection(e,read),/drift/);
});
