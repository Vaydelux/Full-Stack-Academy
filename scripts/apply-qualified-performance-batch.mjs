/** One-shot integration of a verified automated-qualified patch on the draft branch.
 * Does not merge, deploy, or grant human review. Only the exact approved artifact is accepted.
 */
import assert from 'node:assert/strict';
import {readFileSync,existsSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {finalPaths,performanceReceiptPath,performanceBatchIds,validatePerformanceReceipt,verifyFinalProjection} from './performance-adoption-provenance.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),source='f96cfcb51c1a4124e8f2c3251deb19aacbe38a81',run=46462172466,artifactId=15398992751,archiveDigest='sha256:f919d9a83653ea762a08250ae3629862c2053e7e49993e3dfeca6921a6cc2bb6',patchDigest='d03a3260f1dcd1329339183df3d34a0dce86df63824c42174f13acb7aadcf9ee',projectionDigest='41beda4d672d52eb14d9e2e659c509307e837b1eb25b76f038c5b07491c84bdc';
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',timeout:120000,maxBuffer:32*1024*1024}),sha=b=>createHash('sha256').update(b).digest('hex'),read=p=>readFileSync(join(root,p),'utf8'),paths=[...finalPaths,performanceReceiptPath].sort();
const [mode,dir,...rest]=process.argv.slice(2);assert.ok(['stage','verify'].includes(mode)&&dir&&!rest.length);
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');assert.equal(process.env.GITHUB_REF,'refs/heads/qualification/integration-wave-10');assert.equal(git('rev-parse','HEAD').trim(),process.env.GITHUB_SHA);
git('merge-base','--is-ancestor',source,process.env.GITHUB_SHA);
const allowed=new Set(['.github/workflows/persistence-80-wave20.yml','docs/qualification-wave-20.md','scripts/persistence-80-browser.mjs','scripts/persistence-80-candidate.mjs','scripts/persistence-80-consolidate.mjs','scripts/persistence-80-suite.mjs','tests/persistence-80-candidate.test.mjs','.github/workflows/apply-performance-batch-wave20.yml','scripts/apply-qualified-performance-batch.mjs','docs/release-evidence/performance-adoption-artifact.json']);
for(const p of git('diff','--name-only',source,'HEAD').trim().split('\n').filter(Boolean))assert.ok(allowed.has(p),'Unqualified change from artifact source: '+p);
const manifest=JSON.parse(read('docs/release-evidence/performance-adoption-artifact.json'));assert.equal(manifest.sourceCommit,source);assert.equal(manifest.run,run);assert.equal(manifest.artifactId,artifactId);assert.equal(manifest.archiveDigest,archiveDigest);assert.equal(manifest.patchSha256,patchDigest);assert.equal(manifest.finalProjectionSha256,projectionDigest);assert.equal(manifest.productionDeployed,false);assert.equal(manifest.humanReview,false);
const file=p=>{const full=join(dir,p),st=lstatSync(full);assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<1024*1024);return readFileSync(full);};
const patch=file('batch-02.patch'),r=JSON.parse(file('receipt.json'));assert.equal(sha(patch),patchDigest);assert.equal(r.patchSha256,patchDigest);assert.equal(r.sourceCommit,source);assert.equal(r.finalOfflineGatePassed,true);assert.equal(r.finalBrowserGatePassed,true);assert.equal(r.publicationApproved,false);assert.ok(validatePerformanceReceipt(r));assert.equal(r.finalProjection.sha256,projectionDigest);assert.deepEqual(r.changedPaths,paths);
assert.deepEqual(r.browserReceipts,manifest.browserReceipts);
for(const b of r.browserReceipts){const data=file('browser-'+b.engine+'.json'),row=JSON.parse(data);assert.equal(sha(data),b.sha256);assert.equal(row.commit,source);assert.equal(row.browser,b.engine);assert.deepEqual(row.projection,r.finalProjection);assert.deepEqual(row.topics.map(t=>t.id),performanceBatchIds);for(const t of row.topics){assert.equal(t.viewports,3);assert.equal(t.completionPersisted,true);assert.equal(t.selfAssessed,true);}}
const actual=patch.toString('utf8').split('\n').filter(l=>l.startsWith('diff --git ')).map(l=>{const m=l.match(/^diff --git a\/([A-Za-z0-9._/-]+) b\/\1$/);assert.ok(m,'Unexpected patch path');return m[1];}).sort();assert.deepEqual(actual,paths);
assert.ok(!/^(?:GIT binary patch|deleted file mode|new file mode (?!100644$)|old mode|new mode|rename from|rename to|copy from|copy to)/m.test(patch.toString('utf8')));
if(mode==='stage'){
 assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,410);assert.ok(!existsSync(join(root,performanceReceiptPath)));
 git('apply','--check','--index',resolve(dir,'batch-02.patch'));git('apply','--index',resolve(dir,'batch-02.patch'));
}
assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),paths);assert.equal(git('diff','--name-only'),'');assert.equal(git('ls-files','--others','--exclude-standard'),'');
const internal=JSON.parse(read(performanceReceiptPath)),{patchSha256,changedPaths,finalOfflineGatePassed,finalBrowserGatePassed,browserReceipts,publicationApproved,...expected}=r;assert.deepEqual(internal,expected);verifyFinalProjection(internal,read);
assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,418);
assert.equal(git('diff','--cached','--name-only','--','src/app/learn/[lessonId]/page.tsx','src/app/sitemap.ts'),'');
console.log(JSON.stringify({mode,source,run,artifactId,files:paths.length,integratedCandidateLessons:418,humanReview:false,productionDeployed:false}));
