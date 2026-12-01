/** Fresh full-scope evidence, bound to current integrated baseline; not adoption. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,existsSync,lstatSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {project64,allIds,allModules,extraSuites} from './persistence-64-candidate.mjs';
import {suites,sourceBinding} from './persistence-review-exercise.mjs';
import {assembleSuite} from './p4-wave14-receipts.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p));
const [dir,out,...rest]=process.argv.slice(2);assert.ok(dir&&out&&!rest.length);assert.equal(process.env.GITHUB_ACTIONS,'true');
const head=process.env.GITHUB_SHA;assert.match(head,/^[a-f0-9]{40}$/);
const f=project64(read,exists),plan=buildPersistencePlan(JSON.parse(read('data/curriculum.json')),read),hash=b=>createHash('sha256').update(b).digest('hex');
function bytes(...paths){const p=join(dir,...paths),s=lstatSync(p);assert.ok(s.isFile()&&!s.isSymbolicLink()&&s.size<=16*1024*1024);return readFileSync(p);}
function json(...paths){return JSON.parse(bytes(...paths));}
function candidate(name){const c=json(name,'candidate64.json');assert.equal(c.commit,head);assert.equal(c.baseline,426);assert.equal(c.target,490);assert.deepEqual(c.projection,f.projection);assert.deepEqual(c.records,f.records);assert.deepEqual(c.topics,allIds);assert.deepEqual(c.modules,allModules);assert.equal(c.publicationApproved,false);assert.equal(c.reviewOnly,true);}
const topics=[],browsers=[],supplemental=[];
for(const suite of extraSuites){
 const name='candidate64-suite-'+suite;candidate(name);
 const log=bytes(name,'candidate64-suite','execution.log').toString('utf8'),expected=assembleSuite(suite,log,plan),s=json(name,'candidate64-suite','suite.json');
 assert.equal(s.commit,head);assert.equal(s.suite,suite);assert.deepEqual(s.projection,f.projection);assert.deepEqual(s.topics,expected.topics);assert.equal(s.logSha256,expected.logSha256);assert.equal(s.runtimeQualified,false);assert.equal(s.publicationApproved,false);
 for(const id of suites[suite]){
  const t=json(name,'candidate64-suite',id+'.json'),e=expected.topics.find(t=>t.id===id);assert.equal(t.commit,head);assert.equal(t.id,id);assert.equal(t.suite,suite);assert.deepEqual(t.projection,f.projection);assert.equal(t.partialSuitePassed,true);assert.equal(t.fullAcceptanceApproved,false);assert.equal(t.publicationApproved,false);assert.equal(t.sourceDigest,sourceBinding(id).sourceDigest);assert.equal(t.logSha256,expected.logSha256);assert.deepEqual(t.sourceBindings,e.acceptanceBindings);assert.deepEqual(t.observedChecks,e.observedChecks);assert.deepEqual(t.remaining,e.remaining);assert.ok(t.remaining.length);topics.push({...t,receiptSha256:hash(bytes(name,'candidate64-suite',id+'.json'))});
 }
}
assert.deepEqual(topics.map(t=>t.id).sort(),[...allIds].sort());
for(const engine of ['chromium','firefox']){
 const name='candidate64-browser-'+engine;candidate(name);const b=json(name,'candidate64-browser.json');assert.equal(b.commit,head);assert.equal(b.browser,engine);assert.deepEqual(b.projection,f.projection);assert.deepEqual(b.topics.map(t=>t.id),allIds);assert.equal(b.reviewOnly,true);assert.equal(b.publicationApproved,false);
 for(const t of b.topics){assert.equal(t.viewports,3);assert.equal(t.quizIsolated,true);assert.equal(t.publicationApproved,false);}browsers.push({engine,topics:64,viewportChecks:192,receiptSha256:hash(bytes(name,'candidate64-browser.json'))});
}
const rows=(log,prefix)=>log.split(/\r?\n/).map(l=>l.replace(/^# /,'')).filter(l=>l.startsWith(prefix+' ')).map(l=>JSON.parse(l.slice(prefix.length+1)));
for(const [mode,ids] of Object.entries({schema:['13.01.01'],relations:['13.01.02'],'generation-config':['13.01.03','13.01.05'],seed:['13.01.07']})){
 const log=bytes('exact-setup-'+mode,'setup.log').toString('utf8'),rs=rows(log,'SETUP_PROJECT');assert.deepEqual(rs.map(r=>r.id).sort(),ids);
 for(const r of rs){assert.equal(r.sourceDigest,sourceBinding(r.id).sourceDigest);assert.equal(r.publicationApproved,false);assert.equal(r.fullAcceptanceApproved,false);assert.ok(r.checks.length&&r.remaining.length);supplemental.push({...r,kind:'exact-setup-project',logSha256:hash(log)});}
}
for(const id of allIds.filter(id=>id.startsWith('13.02.'))){
 const log=bytes('exact-learner-'+id,'learner.log').toString('utf8'),rs=rows(log,'LEARNER_RESULT');assert.equal(rs.length,1);
 const r=rs[0],binding=sourceBinding(id);assert.equal(r.id,id);assert.equal(r.learnerSha256,binding.assets['solution.ts']);assert.equal(r.positivePassed,true);assert.equal(r.negativePassed,true);assert.equal(r.publicationApproved,false);
 const summaries=log.split(/\r?\n/).filter(l=>l.startsWith('{"id":')).map(l=>JSON.parse(l)).filter(x=>x.id===id&&Object.hasOwn(x,'wrongRejected'));assert.equal(summaries.length,1);
 const s=summaries[0];assert.equal(s.wrongRejected,true);assert.equal(s.correctAccepted,true);assert.equal(s.learnerSha256,r.learnerSha256);assert.equal(s.publicationApproved,false);
 supplemental.push({id,kind:'editable-learner',sourceDigest:binding.sourceDigest,wrongRejected:true,correctAccepted:true,logSha256:hash(log)});
}
assert.equal(supplemental.length,13);
writeFileSync(out,JSON.stringify({commit:head,baseline:426,target:490,modules:allModules,projection:f.projection,topics:topics.sort((a,b)=>a.id.localeCompare(b.id)),browsers,supplemental,serviceSuites:extraSuites.length,viewportChecks:384,fullOfflineGatePassed:false,fullyAcceptedTopics:0,humanReview:false,publicationApproved:false,productionDeployed:false},null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({baseline:426,target:490,topics:64,supplementalTopics:13,viewportChecks:384,publicationApproved:false}));
