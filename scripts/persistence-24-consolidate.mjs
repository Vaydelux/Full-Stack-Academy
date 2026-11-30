import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {ids as baseIds,modules as baseModules,closedIds,closedModules} from './persistence-24-candidate.mjs';
const [dir,out,...rest]=process.argv.slice(2);assert.ok(dir&&out&&!rest.length&&process.env.GITHUB_ACTIONS==='true');
const folders=readdirSync(dir).sort(),head=process.env.GITHUB_SHA,closed=process.env.ACADEMY_PERSISTENCE_32==='YES',ids=closed?closedIds:baseIds,modules=closed?closedModules:baseModules,target=410+ids.length;
const names=[...ids.map(id=>'candidate24-runtime-'+id),...['chromium','firefox'].map(b=>'candidate24-browser-'+b)].sort();assert.deepEqual(folders,names);
let projection;const results=[];
for(const name of names){
 const sub=join(dir,name),isRuntime=name.startsWith('candidate24-runtime-');
 const candidate=JSON.parse(readFileSync(join(sub,'candidate24.json'),'utf8')),r=JSON.parse(readFileSync(join(sub,isRuntime?'candidate24-runtime.json':'candidate24-browser.json'),'utf8'));
 assert.equal(candidate.commit,head);assert.equal(candidate.target,target);assert.deepEqual(candidate.modules,modules);assert.deepEqual(candidate.topics,ids);assert.equal(candidate.humanReview,false);assert.equal(candidate.publicationApproved,false);
 assert.equal(candidate.projection.totalFiles,8+7*ids.length);assert.equal(candidate.projection.files,7+7*ids.length);assert.match(candidate.projection.sha256,/^[a-f0-9]{64}$/);
 projection??=candidate.projection;assert.deepEqual(candidate.projection,projection);assert.deepEqual(r.projection,projection);assert.equal(r.commit,head);assert.equal(r.publicationApproved,false);assert.equal(r.reviewOnly,true);
 if(isRuntime){assert.equal(r.id,name.slice('candidate24-runtime-'.length));assert.equal(r.instructorPassed,true);assert.deepEqual(r.sourceBindings,candidate.records.find(x=>x.id===r.id).sourceBindings);if(closed){assert.equal(r.partialSetup,r.id.startsWith('13.01.'));if(r.partialSetup){assert.equal(r.setupEvidence.id,r.id);assert.ok(r.setupEvidence.remaining.length);assert.equal(r.setupEvidence.scope,'partial-disposable-exercise');}}results.push({id:r.id,passed:true,...(closed?{partialSetup:r.partialSetup}:{} )});}
 else{assert.equal(r.browser,name.slice('candidate24-browser-'.length));assert.deepEqual(r.topics.map(t=>t.id),ids);for(const t of r.topics){assert.equal(t.viewports,3);assert.equal(t.quizIsolated,true);assert.equal(t.publicationApproved,false);}}
}
assert.equal(results.length,ids.length);
writeFileSync(out,JSON.stringify({commit:head,baseline:410,target,modules,topics:results,projection,instructorJobs:ids.length,browserJobs:2,viewportChecks:ids.length*6,fullOfflineGatePassed:false,humanReview:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});
