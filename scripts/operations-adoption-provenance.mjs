/** Source-bound batch 03. The instructor runtime is not independent learner certification. */
import {createHash} from 'node:crypto';
import {projectionFingerprint} from './forms-query-projection-integrity.mjs';
export const operationsIds=Object.freeze(Array.from({length:8},(_,i)=>'12.05.0'+(i+1)));
export const operationsReceiptPath='docs/release-evidence/automated-batch-03.json';
export const operationsRuntimeCommit='d317bf438bfee21dc2935f37e3f4678a72e2ca63',operationsRuntimeRun=46472995195;
const hash=b=>createHash('sha256').update(b).digest('hex'),hex=s=>typeof s==='string'&&/^[a-f0-9]{64}$/.test(s),date=s=>typeof s==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
export const operationsPaths=id=>{
 const dir='labs/persistence-'+id.replaceAll('.','-')+'/';
 return ['src/content/lessons/'+id+'.mdx','src/content/lessons/'+id+'.meta.json',...['starter.sql','solution.sql','lab.json','solution.test.mjs',(['12.05.03','12.05.04'].includes(id)?'acceptance.sql':'acceptance.md')].map(n=>dir+n)].sort();
};
export const operationsFinalPaths=Object.freeze([...operationsIds.flatMap(operationsPaths),'package.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts','docs/checkpoint.json'].sort());
export function validateOperationsAdoptionReceipt(e){
 return e?.schemaVersion===1&&e.policy==='automated-qualified-human-review-pending'&&e.baseline===418&&e.target===426&&e.runtimeCommit===operationsRuntimeCommit&&e.runtimeRun===operationsRuntimeRun&&date(e.qualificationDate)&&e.qualificationDate>='2026-11-30'&&/^[a-f0-9]{40}$/.test(e.sourceCommit)&&JSON.stringify(e.lessonIds)===JSON.stringify(operationsIds)&&e.automatedRuntimePassed===true&&e.humanEditorialReviewed===false&&e.humanAccessibilityReviewed===false&&e.productionDeployed===false&&Array.isArray(e.artifacts)&&JSON.stringify(e.artifacts.map(a=>a.id))===JSON.stringify(operationsIds)&&new Set(e.artifacts.map(a=>a.artifactId)).size===8&&e.artifacts.every(a=>Number.isSafeInteger(a.artifactId)&&a.artifactId>0&&/^sha256:[a-f0-9]{64}$/.test(a.archiveDigest)&&hex(a.receiptSha256)&&a.manualLearnerReviewRequired===!['12.05.03','12.05.04'].includes(a.id))&&e.finalProjection?.files===60&&hex(e.finalProjection.sha256)&&Array.isArray(e.files)&&JSON.stringify(e.files.map(f=>f.path))===JSON.stringify(operationsFinalPaths)&&e.files.every(f=>hex(f.sha256));
}
export function hasOperationsAdoptionProvenance(meta,read){
 if(meta.reviewedAt!==null||!operationsIds.includes(meta.id))return false;
 try{const e=JSON.parse(read(operationsReceiptPath));return validateOperationsAdoptionReceipt(e)&&meta.automatedQualifiedAt===e.qualificationDate&&operationsPaths(meta.id).every(path=>hash(read(path))===e.files.find(f=>f.path===path)?.sha256);}
 catch{return false;}
}
export function verifyOperationsProjection(e,read){
 if(!validateOperationsAdoptionReceipt(e))throw Error('Invalid Operations adoption receipt');
 const files=new Map(e.files.map(f=>{const body=read(f.path);if(hash(body)!==f.sha256)throw Error('Operations source drift '+f.path);return [f.path,body];}));
 if(JSON.stringify(projectionFingerprint(files))!==JSON.stringify(e.finalProjection))throw Error('Operations projection drift');
 return files;
}
