/** Recognize exact automated-qualified provenance without inventing human review. */
import {hasPerformanceAdoptionProvenance,performanceBatchIds} from './performance-adoption-provenance.mjs';
import {hasOperationsAdoptionProvenance,operationsIds} from './operations-adoption-provenance.mjs';
import {hasPrismaAdoptionProvenance,prismaIds} from './prisma-adoption-provenance.mjs';
import {hasRemainingProvenance,remainingIds} from './remaining-persistence-provenance-wave28.mjs';
export const batchModules=Object.freeze(['09.02','09.03','11.01','11.02','11.03','11.04','12.01','12.02','12.03']);
export const batchIds=Object.freeze(batchModules.flatMap(m=>Array.from({length:8},(_,i)=>m+'.0'+(i+1))));
export const receiptPath='docs/release-evidence/automated-batch-01.json';
const date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export function hasPublicationProvenance(meta,read){
 if(date(meta.reviewedAt))return meta.automatedQualifiedAt===undefined;
 if(performanceBatchIds.includes(meta.id))return hasPerformanceAdoptionProvenance(meta,read);
 if(operationsIds.includes(meta.id))return hasOperationsAdoptionProvenance(meta,read);
 if(prismaIds.includes(meta.id))return hasPrismaAdoptionProvenance(meta,read);
 if(remainingIds.includes(meta.id))return hasRemainingProvenance(meta,read);
 if(meta.reviewedAt!==null||!date(meta.automatedQualifiedAt)||meta.automatedQualifiedAt<='2000-01-01'||!batchIds.includes(meta.id))return false;
 try{
  const e=JSON.parse(read(receiptPath));
  return e.schemaVersion===1&&e.policy==='automated-qualified-human-review-pending'&&e.qualificationDate===meta.automatedQualifiedAt&&/^[a-f0-9]{40}$/.test(e.sourceCommit)&&e.baseline===338&&e.target===410&&JSON.stringify(e.modules)===JSON.stringify(batchModules)&&JSON.stringify(e.lessonIds)===JSON.stringify(batchIds)&&e.automatedRuntimePassed===true&&e.humanEditorialReviewed===false&&e.humanAccessibilityReviewed===false&&e.productionDeployed===false&&e.fixture?.files===463&&/^[a-f0-9]{64}$/.test(e.fixture.sha256)&&e.projection?.files===463&&/^[a-f0-9]{64}$/.test(e.projection.sha256);
 }catch{return false;}
}
