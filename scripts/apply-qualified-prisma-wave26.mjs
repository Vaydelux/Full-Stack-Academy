/** Strict one-shot application of Wave 25 qualified Prisma artifact. */
import assert from 'node:assert/strict';
import {readFileSync,lstatSync,existsSync,mkdirSync,readdirSync,writeFileSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {prismaIds,prismaReceiptPath,finalPaths,validatePrismaReceipt,verifyPrismaProjection} from './prisma-adoption-provenance.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),source='c27d33849a12fbdf88a48d03927e2f2bacf944b5',run=46484090235,api='repos/Vaydelux/Full-Stack-Academy/actions',artifactName='prisma-adoption-442-'+source;
const [mode,dir,...extra]=process.argv.slice(2);assert.ok(['download','stage','verify'].includes(mode)&&dir&&!extra.length);
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024,timeout:120000}),sha=b=>createHash('sha256').update(b).digest('hex'),read=p=>readFileSync(join(root,p),'utf8'),paths=[...finalPaths,prismaReceiptPath].sort();
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');assert.equal(process.env.GITHUB_REF,'refs/heads/qualification/integration-wave-10');assert.equal(git('rev-parse','HEAD').trim(),process.env.GITHUB_SHA);git('merge-base','--is-ancestor',source,'HEAD');
const allowed=new Set(['scripts/apply-qualified-prisma-wave26.mjs','.github/workflows/apply-prisma-wave26.yml','scripts/prisma-advanced-wave26.sh','examples/p4-runtime/prisma/topic-data/advanced-project-wave26.mjs','.github/workflows/prisma-advanced-wave26.yml','scripts/late-reading-wave26.mjs','.github/workflows/late-reading-wave26.yml','docs/qualification-wave-26.md']);
for(const p of git('diff','--name-only',source,'HEAD').trim().split('\n').filter(Boolean))assert.ok(allowed.has(p),'Source changed outside independent wave 26 files: '+p);
function file(p){const f=join(dir,p),s=lstatSync(f);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=16*1024*1024);return readFileSync(f);}
if(mode==='download'){
 const gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p));
 let status;for(let i=0;i<180;i++){status=json(api+'/runs/'+run);assert.equal(status.head_sha,source);if(status.status==='completed')break;if(i===179)throw Error('Qualification still pending; no integration attempted');execFileSync('sleep',['30']);}
 assert.equal(status.conclusion,'success');const jobs=json(api+'/runs/'+run+'/jobs?per_page=100').jobs;assert.deepEqual(jobs.map(j=>j.name).sort(),['adopt','evidence','transport']);assert.ok(jobs.every(j=>j.conclusion==='success'&&j.head_sha===source));
 const a=json(api+'/runs/'+run+'/artifacts?per_page=100').artifacts.filter(a=>a.name===artifactName);assert.equal(a.length,1);const x=a[0];assert.equal(x.expired,false);assert.equal(x.workflow_run.head_sha,source);assert.equal(x.workflow_run.id,run);assert.match(x.digest,/^sha256:[a-f0-9]{64}$/);
 const zip=gh(api+'/artifacts/'+x.id+'/zip');assert.equal('sha256:'+sha(zip),x.digest);mkdirSync(dir);const archive=join(dir,'archive.zip');writeFileSync(archive,zip,{flag:'wx'});
 assert.deepEqual(execFileSync('unzip',['-Z1',archive],{encoding:'utf8'}).trim().split('\n').sort(),['batch-04.patch','browser-chromium.json','browser-firefox.json','receipt.json']);
 execFileSync('unzip',['-q',archive,'-d',dir]);writeFileSync(join(dir,'archive-identity.json'),JSON.stringify({source,run,artifactId:x.id,digest:x.digest},null,2)+'\n',{flag:'wx'});
}
const identity=JSON.parse(file('archive-identity.json'));assert.equal(identity.source,source);assert.equal(identity.run,run);assert.match(identity.digest,/^sha256:[a-f0-9]{64}$/);assert.ok(Number.isSafeInteger(identity.artifactId));assert.equal('sha256:'+sha(file('archive.zip')),identity.digest);
assert.deepEqual(readdirSync(dir).sort(),['archive-identity.json','archive.zip','batch-04.patch','browser-chromium.json','browser-firefox.json','receipt.json']);
// Ensure extracted files still exactly match the authenticated archive, even across jobs.
for(const p of ['batch-04.patch','browser-chromium.json','browser-firefox.json','receipt.json'])assert.deepEqual(file(p),execFileSync('unzip',['-p',join(dir,'archive.zip'),p],{maxBuffer:16*1024*1024}));
const patch=file('batch-04.patch'),r=JSON.parse(file('receipt.json'));assert.equal(r.sourceCommit,source);assert.ok(validatePrismaReceipt(r));assert.equal(r.patchSha256,sha(patch));assert.match(r.candidateCommit,/^[a-f0-9]{40}$/);assert.deepEqual(r.changedPaths,paths);for(const k of ['finalOfflineGatePassed','finalBrowserGatePassed','clientCanaryPassed'])assert.equal(r[k],true);assert.equal(r.publicationApproved,false);
assert.deepEqual(r.browserReceipts.map(b=>b.engine),['chromium','firefox']);for(const b of r.browserReceipts){const data=file('browser-'+b.engine+'.json'),row=JSON.parse(data);assert.equal(sha(data),b.sha256);assert.equal(row.commit,r.candidateCommit);assert.equal(row.browser,b.engine);assert.deepEqual(row.projection,r.finalProjection);assert.deepEqual(row.topics.map(t=>t.id),prismaIds);for(const t of row.topics){assert.equal(t.viewports,3);for(const k of ['completionPersisted','selfAssessed','hostedLabelVisible'])assert.equal(t[k],true);}}
const text=patch.toString('utf8'),actual=text.split('\n').filter(l=>l.startsWith('diff --git ')).map(l=>{const m=l.match(/^diff --git a\/([A-Za-z0-9._/-]+) b\/\1$/);assert.ok(m);return m[1];}).sort();assert.deepEqual(actual,paths);assert.ok(!/^(?:GIT binary patch|deleted file mode|new file mode (?!100644$)|old mode|new mode|rename from|rename to|copy from|copy to)/m.test(text));
if(mode==='download'){console.log(JSON.stringify({source,run,artifactId:identity.artifactId,files:paths.length,publicationApproved:false}));process.exit(0);}
if(mode==='stage'){assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,426);assert.ok(!existsSync(join(root,prismaReceiptPath)));git('apply','--check','--index',resolve(dir,'batch-04.patch'));git('apply','--index',resolve(dir,'batch-04.patch'));}
assert.deepEqual(git('diff','--cached','--name-only','-z').split('\0').filter(Boolean).sort(),paths);assert.equal(git('diff','--name-only'),'');assert.equal(git('ls-files','--others','--exclude-standard'),'');
const internal=JSON.parse(read(prismaReceiptPath)),{candidateCommit,patchSha256,changedPaths,finalOfflineGatePassed,finalBrowserGatePassed,clientCanaryPassed,browserReceipts,publicationApproved,...expected}=r;assert.deepEqual(internal,expected);verifyPrismaProjection(internal,read);assert.equal(JSON.parse(read('docs/checkpoint.json')).snapshot.publishedLessons,442);
console.log(JSON.stringify({mode,source,run,artifactId:identity.artifactId,files:paths.length,integratedCandidateLessons:442,humanReview:false,productionDeployed:false}));
