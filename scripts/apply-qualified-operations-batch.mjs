/** One-shot integration of a verified automated-qualified patch on the draft branch.
 * Does not merge, deploy, or grant human review. Only the exact approved artifact is accepted.
 */
import assert from 'node:assert/strict';
import {readFileSync,existsSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {operationsFinalPaths,operationsReceiptPath,operationsIds,validateOperationsAdoptionReceipt,verifyOperationsProjection} from './operations-adoption-provenance.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),source='3a07d8a4de5aa7a9033acb42cbb1490fb306e7aa',run=46474229054,artifactId=15404373377,archiveDigest='sha256:55fa48c7a2bdd6f3f642bc27128dc549bafbecef980f638b57e04e4c06d5ce84',patchDigest='c196de4b1a5224e9c967361a5d562e5ab1370ee8fb3bb7eacf7c045259de884b',projectionDigest='0ccb63923a8209354dd5167b5c464778541769b0d715b7548e3f446383ae80a4';
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:32*1024*1024}),sha=b=>createHash('sha256').update(b).digest('hex'),read=p=>readFileSync(join(root,p),'utf8'),paths=[...operationsFinalPaths,operationsReceiptPath].sort();
const [mode,dir,...rest]=process.argv.slice(2);assert.ok(['stage','verify'].includes(mode)&&dir&&!rest.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');assert.equal(process.env.GITHUB_REF,'refs/heads/qualification/integration-wave-10');assert.equal(git('rev-parse','HEAD').trim(),process.env.GITHUB_SHA);
git('merge-base','--is-ancestor',source,process.env.GITHUB_SHA);
const allowed=new Set(['.github/workflows/apply-operations-batch-wave22.yml','scripts/apply-qualified-operations-batch.mjs','docs/release-evidence/operations-adoption-artifact.json','docs/qualification-wave-22.md','examples/p4-runtime/prisma/topic-data/setup-project.mjs','examples/p4-runtime/prisma/topic-data/setup-command-result.mjs','tests/prisma-setup-command-result.test.mjs','.github/workflows/prisma-setup-wave21.yml','.github/workflows/academy-wave-12-review.yml']);
for(const p of git('diff','--name-only',source,'HEAD').trim().split('\n').filter(Boolean))assert.ok(allowed.has(p),'Unqualified change from artifact source: '+p);
const manifest=JSON.parse(read('docs/release-evidence/operations-adoption-artifact.json'));assert.equal(manifest.sourceCommit,source);assert.equal(manifest.run,run);assert.equal(manifest.artifactId,artifactId);assert.equal(manifest.archiveDigest,archiveDigest);assert.equal(manifest.patchSha256,patchDigest);assert.equal(manifest.finalProjectionSha256,projectionDigest);assert.equal(manifest.productionDeployed,false);assert.equal(manifest.humanReview,false);
const file=p=>{const full=join(dir,p),st=lstatSync(full);assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<1024*1024);return readFileSync(full);};
const patch=file('batch-03.patch'),r=JSON.parse(file('receipt.json'));assert.equal(sha(patch),patchDigest);assert.equal(r.patchSha256,patchDigest);assert.equal(r.sourceCommit,source);assert.equal(r.finalOfflineGatePassed,true);assert.equal(r.finalBrowserGatePassed,true);assert.equal(r.publicationApproved,false);assert.ok(validateOperationsAdoptionReceipt(r));assert.equal(r.finalProjection.sha256,projectionDigest);assert.deepEqual(r.changedPaths,paths);
assert.deepEqual(r.browserReceipts,manifest.browserReceipts);
for(const b of r.browserReceipts){const data=file('browser-'+b.engine+'.json'),row=JSON.parse(data);assert.equal(sha(data),b.sha256);assert.equal(row.commit,r.candidateCommit);assert.equal(r.candidateCommit,manifest.candidateCommit);assert.equal(row.browser,b.engine);assert.deepEqual(row.projection,r.finalProjection);assert.deepEqual(row.topics.map(t=>t.id),operationsIds);for(const t of row.topics){assert.equal(t.viewports,3);assert.equal(t.completionPersisted,true);assert.equal(t.selfAssessed,true);assert.equal(t.hostedLabelVisible,true);}}
const actual=patch.toString('utf8').split('\n').filter(l=>l.startsWith('diff --git ')).map(l=>{const m=l.match(/^diff --git a\/([A-Za-z0-9._/-]+) b\/\1$/);assert.ok(m,'Unexpected patch path');return m[1];}).sort();assert.deepEqual(actual,paths);
assert.ok(!/^(?:GIT binary patch|deleted file mode|new file mode (?!100644$)|old mode|new mode|rename from|rename to|copy from|copy to)/m.test(patch.toString('utf8')));
if(mode==='stage'){
 assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,418);assert.ok(!existsSync(join(root,operationsReceiptPath)));
 git('apply','--check','--index',resolve(dir,'batch-03.patch'));git('apply','--index',resolve(dir,'batch-03.patch'));
}
assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),paths);assert.equal(git('diff','--name-only'),'');assert.equal(git('ls-files','--others','--exclude-standard'),'');
const internal=JSON.parse(read(operationsReceiptPath)),{candidateCommit,patchSha256,changedPaths,finalOfflineGatePassed,finalBrowserGatePassed,browserReceipts,publicationApproved,...expected}=r;assert.deepEqual(internal,expected);verifyOperationsProjection(internal,read);
assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,426);
assert.equal(git('diff','--cached','--name-only','--','src/app/learn/[lessonId]/page.tsx','src/app/sitemap.ts'),'');
console.log(JSON.stringify({mode,source,run,artifactId,files:paths.length,integratedCandidateLessons:426,humanReview:false,productionDeployed:false}));
