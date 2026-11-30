import test from 'node:test';
import assert from 'node:assert/strict';
import {performanceIds,reviewMetaAllowed,verifyPerformanceReview} from '../scripts/performance-rehearsal-guard.mjs';
test('provisional metadata cannot become normal release provenance',()=>{
 const meta={id:performanceIds[0],reviewedAt:null},fixture={reviewOnly:true,publicationApproved:false};
 assert.equal(reviewMetaAllowed(meta,fixture),true);
 for(const f of [null,{}, {...fixture,publicationApproved:true}])assert.equal(reviewMetaAllowed(meta,f),false);
 assert.equal(reviewMetaAllowed({...meta,id:'12.05.01'},fixture),false);
 assert.equal(reviewMetaAllowed({...meta,reviewedAt:'2000-01-01'},fixture),false);
 assert.throws(()=>verifyPerformanceReview(process.cwd(),{}));
});
