import test from 'node:test';
import assert from 'node:assert/strict';
import {batchIds,batchModules,hasPublicationProvenance,receiptPath} from '../scripts/automated-release-provenance.mjs';
const meta={id:batchIds[0],reviewedAt:null,automatedQualifiedAt:'2026-11-28'};
const e={schemaVersion:1,policy:'automated-qualified-human-review-pending',qualificationDate:meta.automatedQualifiedAt,sourceCommit:'a'.repeat(40),baseline:338,target:410,modules:batchModules,lessonIds:batchIds,automatedRuntimePassed:true,humanEditorialReviewed:false,humanAccessibilityReviewed:false,productionDeployed:false,fixture:{files:463,sha256:'b'.repeat(64)},projection:{files:463,sha256:'c'.repeat(64)}};
const read=value=>p=>{assert.equal(p,receiptPath);return JSON.stringify(value);};
test('recognizes legacy reviewed and fixture dates without weakening automated evidence',()=>{
 assert.equal(hasPublicationProvenance({reviewedAt:'2026-11-25'},()=>assert.fail()),true);
 assert.equal(hasPublicationProvenance({reviewedAt:'2000-01-01'},()=>assert.fail()),true);
 assert.equal(hasPublicationProvenance({reviewedAt:'2026-02-30'},()=>assert.fail()),false);
 assert.equal(hasPublicationProvenance(meta,read(e)),true);
 assert.equal(hasPublicationProvenance(meta,()=>{throw Error('absent');}),false);
 for(const v of [{...e,lessonIds:batchIds.slice(1)},{...e,qualificationDate:'2026-11-27'},{...e,humanEditorialReviewed:true},{...e,automatedRuntimePassed:false}])assert.equal(hasPublicationProvenance(meta,read(v)),false);
 assert.equal(hasPublicationProvenance({...meta,id:'14.01.01'},read(e)),false);
 assert.equal(hasPublicationProvenance({...meta,reviewedAt:'2026-11-28'},read(e)),false);
});
