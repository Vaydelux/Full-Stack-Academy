/** Exact observed batch-02 evidence; human review is explicitly not asserted. */
import {createHash} from 'node:crypto';
import {projectionFingerprint} from './forms-query-projection-integrity.mjs';
export const performanceBatchIds=Object.freeze(Array.from({length:8},(_,i)=>'12.04.0'+(i+1)));
export const performanceReceiptPath='docs/release-evidence/automated-batch-02.json';
export const qualificationCommit='47a9034645fc14e37dff20190be42d3e9b399559',qualificationRun=46459266011,qualificationDate='2026-11-30';
export const artifacts=Object.freeze([
 {engine:'chromium',id:15396474424,digest:'sha256:e31628f33032875b6b45ba40eb263d8af776981af6e3a44a1d0c8d80cf7b7b35'},
 {engine:'firefox',id:15397529006,digest:'sha256:0c00e46ca046ccef96d91dd9a4649bb751f54478555cd238902e7e0805583105'},
 {engine:'offline',id:15398686397,digest:'sha256:71e23905cca29bae3c45c44fadf58bf979deb11f8cc9cf61daabd59e100e3767'}
].map(Object.freeze));
const sha=x=>createHash('sha256').update(x).digest('hex');
export const topicPaths=id=>{
 const dir='labs/persistence-'+id.replaceAll('.','-')+'/';
 return ['src/content/lessons/'+id+'.mdx','src/content/lessons/'+id+'.meta.json',...['starter.sql','solution.sql','lab.json','solution.test.mjs',([2,3,4,6].includes(Number(id.at(-1)))?'acceptance.sql':'acceptance.md')].map(n=>dir+n)].sort();
};
export const finalPaths=Object.freeze([...performanceBatchIds.flatMap(topicPaths),'package.json','src/content/lesson-registry.tsx','src/lib/academy/published.ts','docs/checkpoint.json'].sort());
export function validatePerformanceReceipt(e){
 return e?.schemaVersion===1&&e.policy==='automated-qualified-human-review-pending'&&e.qualificationDate===qualificationDate&&e.qualificationCommit===qualificationCommit&&e.qualificationRun===qualificationRun&&/^[a-f0-9]{40}$/.test(e.sourceCommit)&&e.baseline===410&&e.target===418&&JSON.stringify(e.lessonIds)===JSON.stringify(performanceBatchIds)&&JSON.stringify(e.artifacts)===JSON.stringify(artifacts)&&e.automatedRuntimePassed===true&&e.humanEditorialReviewed===false&&e.humanAccessibilityReviewed===false&&e.productionDeployed===false&&e.reviewProjection?.files===61&&e.reviewProjection?.totalFiles===62&&/^[a-f0-9]{64}$/.test(e.reviewProjection.sha256)&&/^[a-f0-9]{64}$/.test(e.reviewProjection.reviewRouteSha256)&&e.finalProjection?.files===60&&/^[a-f0-9]{64}$/.test(e.finalProjection.sha256)&&Array.isArray(e.files)&&JSON.stringify(e.files.map(f=>f.path))===JSON.stringify(finalPaths)&&e.files.every(f=>/^[a-f0-9]{64}$/.test(f.sha256));
}
export function hasPerformanceAdoptionProvenance(meta,read){
 if(meta.reviewedAt!==null||meta.automatedQualifiedAt!==qualificationDate||!performanceBatchIds.includes(meta.id))return false;
 try{
  const e=JSON.parse(read(performanceReceiptPath));if(!validatePerformanceReceipt(e))return false;
  const paths=topicPaths(meta.id);
  return paths.every(path=>sha(read(path))===e.files.find(f=>f.path===path)?.sha256);
 }catch{return false;}
}
export function verifyFinalProjection(e,read){
 if(!validatePerformanceReceipt(e))throw Error('Invalid performance release receipt');
 const files=new Map(e.files.map(f=>{const body=read(f.path);if(sha(body)!==f.sha256)throw Error('Performance adoption source drift '+f.path);return [f.path,body];}));
 const projection=projectionFingerprint(files);if(JSON.stringify(projection)!==JSON.stringify(e.finalProjection))throw Error('Performance adoption projection drift');
 return files;
}
