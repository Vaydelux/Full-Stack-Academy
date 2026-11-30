/** Consolidate exact historical 32-topic receipt plus new grouped suites and browser checks. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,lstatSync,existsSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {project80,allIds,allModules,extraIds,extraSuites} from './persistence-80-candidate.mjs';
import {closedIds,closedModules} from './persistence-24-candidate.mjs';
import {suites,sourceBinding} from './persistence-review-exercise.mjs';
import {assembleSuite} from './p4-wave14-receipts.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),head=process.env.GITHUB_SHA,previous='59997126aa76b097908bbd9f588bd103d08e4c6a',runtimeCommit='879c8bd2db6b893f887b168155fba20ac5a937c3',priorRun=46461995770,artifactId=15399801867,archiveDigest='sha256:cc1ff7fa8e91e67b0bef500aec0cc2525bacd2990856b368671cc12b5f1d32ab';
const hash=b=>createHash('sha256').update(b).digest('hex'),git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}),gh=p=>JSON.parse(execFileSync('gh',['api',p],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024})),api='repos/Vaydelux/Full-Stack-Academy/actions';
assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(git('rev-parse','HEAD').trim(),head);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');git('merge-base','--is-ancestor',previous,head);
const allowed=new Set(['.github/workflows/performance-adoption-wave19.yml','docs/qualification-wave-19.md','scripts/performance-adoption-browser.mjs','scripts/performance-adoption-provenance.mjs','scripts/prepare-performance-adoption.mjs','scripts/persistence-80-candidate.mjs','scripts/persistence-80-suite.mjs','scripts/persistence-80-browser.mjs','scripts/persistence-80-consolidate.mjs','tests/persistence-80-candidate.test.mjs','docs/qualification-wave-20.md','.github/workflows/persistence-80-wave20.yml']);
for(const p of git('diff','--name-only',previous,head).trim().split('\n').filter(Boolean))assert.ok(allowed.has(p),'Prior runtime dependency change '+p);
const [dir,out,...rest]=process.argv.slice(2);assert.ok(dir&&out&&!rest.length);const current=project80(read,exists),plan=buildPersistencePlan(JSON.parse(read('data/curriculum.json')),read);
const r=gh(api+'/runs/'+priorRun),jobs=gh(api+'/runs/'+priorRun+'/jobs?per_page=100').jobs;assert.equal(r.head_sha,previous);assert.equal(r.conclusion,'success');assert.equal(jobs.length,3);assert.ok(jobs.every(j=>j.conclusion==='success'));
const meta=gh(api+'/artifacts/'+artifactId);assert.equal(meta.name,'persistence-32-reconciled-'+previous);assert.equal(meta.digest,archiveDigest);assert.equal(meta.expired,false);assert.equal(meta.workflow_run.head_sha,previous);assert.equal(meta.workflow_run.id,priorRun);
const priorDir=join(process.env.RUNNER_TEMP,'candidate80-prior');mkdirSync(priorDir);execFileSync('gh',['run','download',String(priorRun),'--repo','Vaydelux/Full-Stack-Academy','--name',meta.name,'--dir',priorDir],{stdio:'inherit',timeout:60000});
function bytes(path){const s=lstatSync(path);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=16*1024*1024);return readFileSync(path);}
function json(path){return JSON.parse(bytes(path));}
const priorBytes=bytes(join(priorDir,'summary.json')),prior=JSON.parse(priorBytes);assert.equal(prior.sourceCommit,runtimeCommit);assert.equal(prior.currentCommit,previous);assert.equal(prior.target,442);assert.deepEqual(prior.modules,closedModules);assert.deepEqual(prior.projection,current.priorProjection);assert.equal(prior.publicationApproved,false);assert.equal(prior.fullOfflineGatePassed,false);assert.deepEqual(prior.topics.map(t=>t.id).sort(),[...closedIds].sort());
for(const t of prior.topics){assert.equal(t.runtimeCommit,runtimeCommit);assert.equal(t.partialSetup,t.id.startsWith('13.01.'));assert.ok(t.artifactId&&/^sha256:[a-f0-9]{64}$/.test(t.archiveDigest));if(t.partialSetup)assert.ok(t.setupEvidence.remaining.length);}
const names=[...extraSuites.map(s=>'candidate80-suite-'+s),...['chromium','firefox'].map(e=>'candidate80-browser-'+e)].sort();assert.deepEqual(readdirSync(dir).sort(),names);
const topics=prior.topics.map(t=>({...t,evidenceScope:t.partialSetup?'partial-setup':'previous-wrapper',publicationApproved:false})),browsers=[];
for(const name of names){
 const sub=join(dir,name),c=json(join(sub,'candidate80.json'));assert.equal(c.commit,head);assert.equal(c.target,490);assert.deepEqual(c.modules,allModules);assert.deepEqual(c.topics,allIds);assert.deepEqual(c.records,current.records);assert.deepEqual(c.projection,current.projection);assert.deepEqual(c.priorProjection,current.priorProjection);assert.equal(c.publicationApproved,false);assert.equal(c.humanReview,false);assert.equal(c.reviewOnly,true);
 if(name.startsWith('candidate80-browser-')){
  const b=json(join(sub,'candidate80-browser.json'));assert.equal(b.commit,head);assert.equal(b.browser,name.slice('candidate80-browser-'.length));assert.deepEqual(b.projection,current.projection);assert.deepEqual(b.topics.map(t=>t.id),allIds);assert.equal(b.reviewOnly,true);assert.equal(b.publicationApproved,false);for(const t of b.topics){assert.equal(t.viewports,3);assert.equal(t.quizIsolated,true);assert.equal(t.publicationApproved,false);}browsers.push({engine:b.browser,topics:80,viewportChecks:240,receiptSha256:hash(bytes(join(sub,'candidate80-browser.json')))});continue;
 }
 const suite=name.slice('candidate80-suite-'.length),suiteDir=join(sub,'candidate80-suite'),log=bytes(join(suiteDir,'execution.log')).toString('utf8'),s=json(join(suiteDir,'suite.json')),expected=assembleSuite(suite,log,plan);
 assert.equal(s.commit,head);assert.deepEqual(s.projection,current.projection);assert.deepEqual(s.topics,expected.topics);assert.equal(s.logSha256,expected.logSha256);assert.equal(s.suite,suite);assert.equal(s.publicationApproved,false);assert.equal(s.runtimeQualified,false);
 const selected=suites[suite].filter(id=>extraIds.includes(id)).sort();assert.deepEqual(readdirSync(suiteDir).sort(),['execution.log','suite.json',...selected.map(id=>id+'.json')].sort());
 for(const id of selected){
  const t=json(join(suiteDir,id+'.json')),e=expected.topics.find(t=>t.id===id);assert.equal(t.commit,head);assert.equal(t.id,id);assert.equal(t.suite,suite);assert.deepEqual(t.projection,current.projection);assert.equal(t.partialSuitePassed,true);assert.equal(t.fullAcceptanceApproved,false);assert.equal(t.publicationApproved,false);assert.equal(t.sourceDigest,sourceBinding(id).sourceDigest);assert.equal(t.logSha256,expected.logSha256);assert.deepEqual(t.sourceBindings,e.acceptanceBindings);assert.deepEqual(t.observedChecks,e.observedChecks);assert.deepEqual(t.remaining,e.remaining);assert.ok(t.remaining.length);
  topics.push({id,evidenceScope:'partial-suite',suite,sourceDigest:t.sourceDigest,sourceBindings:t.sourceBindings,observedChecks:t.observedChecks,remaining:t.remaining,receiptSha256:hash(bytes(join(suiteDir,id+'.json'))),publicationApproved:false});
 }
}
assert.deepEqual(topics.map(t=>t.id).sort(),[...allIds].sort());assert.equal(browsers.length,2);
writeFileSync(out,JSON.stringify({commit:head,baseline:410,target:490,modules:allModules,projection:current.projection,priorEvidence:{run:priorRun,artifactId,archiveDigest,receiptSha256:hash(priorBytes)},topics:topics.sort((a,b)=>a.id.localeCompare(b.id)),browsers,priorRuntimeWrappers:32,newPartialWrappers:48,serviceSuites:extraSuites.length,viewportChecks:480,fullOfflineGatePassed:false,humanReview:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({target:490,topics:80,partialSuiteWrappers:48,viewportChecks:480,publicationApproved:false}));
