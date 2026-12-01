/** Export only after exact successful historical receipts and fresh strict final gates. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,realpathSync,existsSync,mkdirSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {projectionFingerprint} from './forms-query-projection-integrity.mjs';
import {assertP1Checkout} from './p1-publication-review.mjs';
import {performanceBatchIds as ids,performanceReceiptPath,qualificationCommit,qualificationRun,qualificationDate,artifacts,finalPaths,validatePerformanceReceipt} from './performance-adoption-provenance.mjs';
import {verifyPerformanceAdoption} from './performance-adoption-checkout.mjs';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url))),temp=realpathSync(process.env.RUNNER_TEMP),source=realpathSync(process.env.ACADEMY_PERFORMANCE_SOURCE_ROOT),head=process.env.GITHUB_SHA;
const read=p=>readFileSync(join(root,p),'utf8'),readSource=p=>readFileSync(join(source,p),'utf8'),json=p=>JSON.parse(read(p)),hash=b=>createHash('sha256').update(b).digest('hex'),enc=x=>JSON.stringify(x,null,2)+'\n';
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.ACADEMY_PERFORMANCE_ADOPTION,'YES');assert.equal(process.env.ACADEMY_PERFORMANCE_OFFLINE,undefined);
assertP1Checkout(source,{expectedHead:head});git('merge-base','--is-ancestor',qualificationCommit,head);
const prepared=JSON.parse(readFileSync(join(temp,'performance-prepared-projection.json'),'utf8'));assert.equal(prepared.commit,head);assert.equal(prepared.fullOfflineGatePassed,false);assert.deepEqual(prepared.topics,ids);
const route='src/app/learn/[lessonId]/page.tsx',sitemap='src/app/sitemap.ts',reviewPaths=[...finalPaths,route,sitemap];
assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set(reviewPaths)});
const original=new Map(reviewPaths.filter(p=>p!==route).map(p=>[p,read(p)]));assert.deepEqual({...projectionFingerprint(original),reviewRouteSha256:hash(read(route)),totalFiles:62},prepared.projection);
for(const a of artifacts){
 const dir=join(temp,'adoption-evidence',a.engine),r=JSON.parse(readFileSync(join(dir,'performance-release-rehearsal.json'),'utf8'));
 assert.equal(r.commit,qualificationCommit);assert.deepEqual(r.topics,ids);assert.deepEqual(r.receipts,prepared.receipts);assert.deepEqual(r.projection,prepared.projection);
 assert.equal(r.reviewOnly,true);assert.equal(r.publicationApproved,false);assert.equal(r.humanReview,false);assert.equal(r.fullOfflineGatePassed,a.engine==='offline');
 if(a.engine==='offline'){
  const d=JSON.parse(readFileSync(join(dir,'performance-offline-diagnostics.json'),'utf8'));assert.equal(d.commit,qualificationCommit);assert.equal(d.allPassed,true);assert.equal(d.checks.length,82);assert.ok(d.checks.every(c=>c.passed===true));assert.deepEqual(d.failed,[]);
 }
}
// Transform only the verified performance projection. Return the original production SEO/credit route.
writeFileSync(join(root,route),readSource(route));writeFileSync(join(root,sitemap),readSource(sitemap));
for(const id of ids){
 const metaPath='src/content/lessons/'+id+'.meta.json',articlePath='src/content/lessons/'+id+'.mdx',meta=json(metaPath);
 assert.equal(meta.reviewedAt,null);assert.equal(meta.automatedQualifiedAt,undefined);meta.automatedQualifiedAt=qualificationDate;writeFileSync(join(root,metaPath),enc(meta));
 let body=read(articlePath);
 body=body.replace('**Detached release rehearsal only. No publication or course credit is granted.**','**Automated-qualified instructor exercise. Independent human editorial and accessibility review remains pending.**');
 body=body.replace('**NOT PUBLISHED — detached release-shape rehearsal.**','**Local instructor acceptance; not independent learner grading.**');
 assert.doesNotMatch(body,/NOT PUBLISHED|detached release rehearsal|detached release-shape rehearsal/i);
 writeFileSync(join(root,articlePath),body);
}
const cp=json('docs/checkpoint.json');assert.equal(cp.status,'LOCAL-REVIEW-FIXTURE-DO-NOT-COMMIT');assert.equal(cp.snapshot.publishedLessons,418);
cp.status='automated-qualified-release-candidate';cp.development={...cp.development,state:'automated-qualified-performance-batch',note:'Eight PostgreSQL Performance topics passed instructor and automated browser/offline qualification. Human editorial and accessibility review remains pending. Not deployed.'};cp.nextMilestone='Review the exact 418-lesson candidate and continue Operations and Prisma Setup.';cp.updatedAt=qualificationDate;
writeFileSync(join(root,'docs/checkpoint.json'),enc(cp));
const files=new Map(finalPaths.map(p=>[p,read(p)])),receipt={schemaVersion:1,policy:'automated-qualified-human-review-pending',sourceCommit:head,qualificationCommit,qualificationRun,qualificationDate,baseline:410,target:418,lessonIds:ids,artifacts,automatedRuntimePassed:true,humanEditorialReviewed:false,humanAccessibilityReviewed:false,productionDeployed:false,reviewProjection:prepared.projection,finalProjection:projectionFingerprint(files),files:[...files].map(([path,body])=>({path,sha256:hash(body)}))};
assert.ok(validatePerformanceReceipt(receipt));assert.ok(!existsSync(join(root,performanceReceiptPath)));mkdirSync(dirname(join(root,performanceReceiptPath)),{recursive:true});writeFileSync(join(root,performanceReceiptPath),enc(receipt),{flag:'wx'});
const check=()=>verifyPerformanceAdoption(root);
check();
for(const script of ['verify:content','checkpoint:check','verify:offline']){execFileSync('npm',['run',script],{cwd:root,stdio:'inherit',timeout:3600000});check();}
const browserReceipts=[];
for(const engine of ['chromium','firefox']){
 execFileSync(process.execPath,['scripts/performance-adoption-browser.mjs',engine],{cwd:root,stdio:'inherit',timeout:600000});check();
 const bytes=readFileSync(join(temp,'performance-adoption-browser-'+engine+'.json')),b=JSON.parse(bytes);
 assert.equal(b.commit,head);assert.equal(b.browser,engine);assert.deepEqual(b.projection,receipt.finalProjection);assert.deepEqual(b.topics.map(t=>t.id),ids);
 for(const t of b.topics){assert.equal(t.viewports,3);assert.equal(t.completionPersisted,true);assert.equal(t.selfAssessed,true);}
 browserReceipts.push({engine,sha256:hash(bytes)});
}
const paths=[...finalPaths,performanceReceiptPath].sort();assert.equal(paths.length,61);
git('add','--',...paths);assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),paths);
const patch=git('diff','--cached','--binary','--no-ext-diff','--full-index');assert.ok(patch.length>0);
const out=join(temp,'performance-adoption-output');mkdirSync(out);
writeFileSync(join(out,'batch-02.patch'),patch,{flag:'wx'});
writeFileSync(join(out,'receipt.json'),enc({...receipt,patchSha256:hash(patch),changedPaths:paths,finalOfflineGatePassed:true,finalBrowserGatePassed:true,browserReceipts,publicationApproved:false}),{flag:'wx'});
for(const engine of ['chromium','firefox'])writeFileSync(join(out,'browser-'+engine+'.json'),readFileSync(join(temp,'performance-adoption-browser-'+engine+'.json')),{flag:'wx'});
console.log(JSON.stringify({status:'automated-qualified-adoption-patch-exported',target:418,files:61,productionDeployed:false}));
