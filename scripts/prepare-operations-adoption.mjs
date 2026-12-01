/** Produce an applicable patch only after exact runtime evidence and strict fresh gates. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,realpathSync,lstatSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {assertP1Checkout} from './p1-publication-review.mjs';
import {projectOperations} from './operations-adoption-project.mjs';
import {operationsIds,operationsFinalPaths,operationsReceiptPath,operationsRuntimeCommit,operationsRuntimeRun,verifyOperationsProjection} from './operations-adoption-provenance.mjs';
import {validateOperations} from './operations-wave21-receipt.mjs';
const root=realpathSync(fileURLToPath(new URL('../',import.meta.url))),temp=realpathSync(process.env.RUNNER_TEMP),head=process.env.GITHUB_SHA,source=realpathSync(process.env.ACADEMY_OPERATIONS_SOURCE_ROOT);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.env.ACADEMY_OPERATIONS_ADOPTION,'YES');assert.notEqual(root,source);assertP1Checkout(source,{expectedHead:head});assertP1Checkout(root,{reviewOnly:true,expectedHead:head});
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:32*1024*1024}),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),hash=b=>createHash('sha256').update(b).digest('hex'),enc=x=>JSON.stringify(x,null,2)+'\n';
git('merge-base','--is-ancestor',operationsRuntimeCommit,head);
const index=JSON.parse(read('docs/operations-wave21-artifacts.json'));assert.equal(index.run,operationsRuntimeRun);assert.equal(index.sourceCommit,operationsRuntimeCommit);assert.equal(index.publicationApproved,false);assert.deepEqual(index.artifacts.map(a=>a.id),operationsIds);
const expected=git('ls-files','drafts/postgresql','examples/postgresql-operations','scripts/persistence-exact-runtime.mjs','scripts/qualify-persistence-exact.sh','scripts/pg-backup-integrity.mjs','scripts/pg-pitr-source.mjs','scripts/pg-replication-source.mjs','scripts/qualify-pg-pitr.sh','scripts/qualify-pg-replication.sh','scripts/persistence-pooler-fixture.mjs','scripts/persistence-sql-runner.mjs','scripts/operations-wave21-receipt.mjs','examples/p5-distributed-runtime/package-lock.json').trim().split('\n').sort();
const input=join(temp,'operations-adoption-input');
const artifacts=index.artifacts.map(a=>{
 const path=join(input,a.id,'receipt.json'),st=lstatSync(path);assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<=8*1024*1024);
 const bytes=readFileSync(path),r=JSON.parse(bytes);assert.equal(r.commit,operationsRuntimeCommit);assert.equal(r.id,a.id);assert.equal(r.instructorPassed,true);assert.equal(r.publicationApproved,false);assert.equal(r.receipt.commit,operationsRuntimeCommit);assert.equal(r.manualLearnerReviewRequired,!['12.05.03','12.05.04'].includes(a.id));validateOperations(a.id,r.receipt);
 assert.deepEqual(r.dependencies.map(d=>d.path),expected);for(const d of r.dependencies)assert.equal(hash(readFileSync(join(root,d.path))),d.sha256,'Runtime dependency drift '+d.path);
 const receiptText=['12.05.01','12.05.02'].includes(a.id)?JSON.stringify(r.receipt)+'\n':enc(r.receipt);assert.equal(hash(receiptText),r.receiptSha256);
 return {id:a.id,artifactId:a.artifactId,archiveDigest:a.archiveDigest,receiptSha256:hash(bytes),manualLearnerReviewRequired:r.manualLearnerReviewRequired};
});
const {writes,receipt}=projectOperations(read,exists,{sourceCommit:head,qualificationDate:index.qualificationDate,artifacts});
for(const [path,body] of writes){const file=join(root,path);mkdirSync(dirname(file),{recursive:true});writeFileSync(file,body);}
assert.ok(!exists(operationsReceiptPath));writeFileSync(join(root,operationsReceiptPath),enc(receipt),{flag:'wx'});
const paths=[...operationsFinalPaths,operationsReceiptPath].sort();assert.equal(paths.length,61);
assertP1Checkout(root,{reviewOnly:true,expectedHead:head,allowedChanges:new Set(paths)});verifyOperationsProjection(receipt,read);
git('add','--',...paths);assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),paths);
git('-c','user.name=Academy disposable qualification','-c','user.email=qualification@example.test','commit','-m','Detached Operations automated-qualified candidate');
const candidate=git('rev-parse','HEAD').trim();assert.equal(git('rev-parse','HEAD^').trim(),head);
const env={...process.env,GITHUB_SHA:candidate};const check=()=>{assertP1Checkout(root,{reviewOnly:true,expectedHead:candidate});verifyOperationsProjection(receipt,read);assertP1Checkout(source,{expectedHead:head});};check();
for(const script of ['verify:content','checkpoint:check','verify:offline']){execFileSync('npm',['run',script],{cwd:root,env,stdio:'inherit',timeout:3600000});check();}
const browserReceipts=[];
for(const engine of ['chromium','firefox']){
 execFileSync(process.execPath,['scripts/operations-adoption-browser.mjs',engine],{cwd:root,env,stdio:'inherit',timeout:600000});check();
 const bytes=readFileSync(join(temp,'operations-adoption-browser-'+engine+'.json')),b=JSON.parse(bytes);assert.equal(b.commit,candidate);assert.equal(b.browser,engine);assert.deepEqual(b.projection,receipt.finalProjection);assert.deepEqual(b.topics.map(t=>t.id),operationsIds);for(const t of b.topics){assert.equal(t.viewports,3);assert.equal(t.completionPersisted,true);assert.equal(t.hostedLabelVisible,true);assert.equal(t.selfAssessed,true);}browserReceipts.push({engine,sha256:hash(bytes)});
}
assert.deepEqual(git('diff','--name-only','-z',head,candidate).split('\0').filter(Boolean).sort(),paths);
const patch=git('diff','--binary','--no-ext-diff','--full-index',head,candidate),out=join(temp,'operations-adoption-output');assert.ok(patch.length);mkdirSync(out);
writeFileSync(join(out,'batch-03.patch'),patch,{flag:'wx'});writeFileSync(join(out,'receipt.json'),enc({...receipt,candidateCommit:candidate,patchSha256:hash(patch),changedPaths:paths,finalOfflineGatePassed:true,finalBrowserGatePassed:true,browserReceipts,publicationApproved:false}),{flag:'wx'});
for(const {engine} of browserReceipts)writeFileSync(join(out,'browser-'+engine+'.json'),readFileSync(join(temp,'operations-adoption-browser-'+engine+'.json')),{flag:'wx'});
console.log(JSON.stringify({status:'automated-qualified-operations-adoption-patch-exported',target:426,files:61,productionDeployed:false}));
