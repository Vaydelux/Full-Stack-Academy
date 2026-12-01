/** Combine immutable historical runtime artifacts with fresh browser receipts. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,lstatSync,existsSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {closedIds,closedModules,project24} from './persistence-24-candidate.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),head=process.env.GITHUB_SHA,source='879c8bd2db6b893f887b168155fba20ac5a937c3',run=46460774073;
assert.equal(process.env.GITHUB_ACTIONS,'true');
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024});
assert.equal(git('rev-parse','HEAD').trim(),head);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');git('merge-base','--is-ancestor',source,head);
const allowed=new Set(['.github/workflows/performance-adoption-wave19.yml','docs/qualification-wave-19.md','examples/postgresql-p3/scripts/verify-source.mjs','examples/postgresql-p3/tests/source.test.mjs','scripts/automated-release-provenance.mjs','scripts/performance-adoption-browser.mjs','scripts/performance-adoption-checkout.mjs','scripts/performance-adoption-provenance.mjs','scripts/performance-lab-runner.mjs','scripts/prepare-performance-adoption.mjs','scripts/qualify-p3-isolated.sh','scripts/rehearse-performance-release.mjs','tests/performance-adoption-provenance.test.mjs','.github/workflows/persistence-24-wave18.yml','.github/workflows/persistence-32-replay-wave19.yml','docs/persistence-32-wave19-artifacts.json','scripts/persistence-24-browser.mjs','scripts/performance-release-browser.mjs','scripts/persistence-32-reconcile.mjs']);
for(const p of git('diff','--name-only',source,head).trim().split('\n').filter(Boolean))assert.ok(allowed.has(p),'Unqualified dependency change '+p);
const current=project24(read,exists,true),index=JSON.parse(read('docs/persistence-32-wave19-artifacts.json'));
assert.equal(index.sourceCommit,source);assert.equal(index.run,run);assert.equal(index.publicationApproved,false);
const names=closedIds.map(id=>'candidate24-runtime-'+id).sort();assert.deepEqual(index.artifacts.map(a=>a.name).sort(),names);
const [fresh,out,...rest]=process.argv.slice(2);assert.ok(fresh&&out&&!rest.length);mkdirSync(out);
const gh=p=>JSON.parse(execFileSync('gh',['api',p],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024})),api='repos/Vaydelux/Full-Stack-Academy/actions';
const jobs=gh(api+'/runs/'+run+'/jobs?per_page=100').jobs;assert.equal(jobs.length,35);
const historical=gh(api+'/runs/'+run);assert.equal(historical.head_sha,source);assert.equal(historical.status,'completed');
const exec=promisify(execFile),results=[];
function validate(dir,name,commit){
 const files=readdirSync(dir).sort(),runtime=name.startsWith('candidate24-runtime-'),file=runtime?'candidate24-runtime.json':'candidate24-browser.json';
 assert.deepEqual(files,['candidate24.json',file].sort());for(const f of files){const st=lstatSync(join(dir,f));assert.ok(st.isFile()&&!st.isSymbolicLink()&&st.size<4*1024*1024);}
 const c=JSON.parse(readFileSync(join(dir,'candidate24.json'),'utf8')),r=JSON.parse(readFileSync(join(dir,file),'utf8'));
 assert.equal(c.commit,commit);assert.equal(c.baseline,410);assert.equal(c.target,442);assert.deepEqual(c.modules,closedModules);assert.deepEqual(c.topics,closedIds);assert.deepEqual(c.projection,current.projection);assert.deepEqual(c.records,current.records);assert.equal(c.humanReview,false);assert.equal(c.publicationApproved,false);
 assert.equal(r.commit,commit);assert.deepEqual(r.projection,current.projection);assert.equal(r.reviewOnly,true);assert.equal(r.publicationApproved,false);
 if(runtime){const id=name.slice('candidate24-runtime-'.length);assert.equal(r.id,id);assert.equal(r.instructorPassed,true);assert.deepEqual(r.sourceBindings,current.records.find(t=>t.id===id).sourceBindings);assert.equal(r.partialSetup,id.startsWith('13.01.'));if(r.partialSetup){assert.equal(r.setupEvidence.id,id);assert.equal(r.setupEvidence.scope,'partial-disposable-exercise');assert.ok(r.setupEvidence.remaining.length);}return {id,partialSetup:r.partialSetup,setupEvidence:r.setupEvidence,runtimeCommit:commit};}
 assert.equal(r.browser,name.slice('candidate24-browser-'.length));assert.deepEqual(r.topics.map(t=>t.id),closedIds);for(const t of r.topics){assert.equal(t.viewports,3);assert.equal(t.quizIsolated,true);assert.equal(t.publicationApproved,false);}return {engine:r.browser,commit,topics:r.topics.length,viewportChecks:96};
}
for(let i=0;i<index.artifacts.length;i+=4)await Promise.all(index.artifacts.slice(i,i+4).map(async a=>{
 const id=a.name.slice('candidate24-runtime-'.length),job=jobs.find(j=>j.name==='runtime ('+id+')');assert.equal(job?.conclusion,'success');assert.equal(job.head_sha,source);
 const meta=gh(api+'/artifacts/'+a.id);assert.equal(meta.name,a.name);assert.equal(meta.digest,a.digest);assert.equal(meta.expired,false);assert.equal(meta.workflow_run.id,run);assert.equal(meta.workflow_run.head_sha,source);
 const dir=join(out,a.name);mkdirSync(dir);await exec('gh',['run','download',String(run),'--repo','Vaydelux/Full-Stack-Academy','--name',a.name,'--dir',dir],{timeout:60000,maxBuffer:1024*1024});
 results.push({...validate(dir,a.name,source),artifactId:a.id,archiveDigest:a.digest});
}));
assert.deepEqual(results.map(t=>t.id).sort(),[...closedIds].sort());
assert.deepEqual(readdirSync(fresh).sort(),['candidate24-browser-chromium','candidate24-browser-firefox']);
const browsers=['chromium','firefox'].map(engine=>validate(join(fresh,'candidate24-browser-'+engine),'candidate24-browser-'+engine,head));
writeFileSync(join(out,'summary.json'),JSON.stringify({sourceCommit:source,currentCommit:head,baseline:410,target:442,modules:closedModules,topics:results.sort((a,b)=>a.id.localeCompare(b.id)),projection:current.projection,browsers,instructorJobs:32,browserJobs:2,viewportChecks:192,fullOfflineGatePassed:false,humanReview:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({topics:32,partialSetup:8,viewportChecks:192,publicationApproved:false}));
