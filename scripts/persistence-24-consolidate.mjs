import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {ids,modules} from './persistence-24-candidate.mjs';
const [dir,out,...rest]=process.argv.slice(2);assert.ok(dir&&out&&!rest.length&&process.env.GITHUB_ACTIONS==='true');
const folders=readdirSync(dir).sort(),head=process.env.GITHUB_SHA;
const names=[...ids.map(id=>'candidate24-runtime-'+id),...['chromium','firefox'].map(b=>'candidate24-browser-'+b)].sort();assert.deepEqual(folders,names);
let projection;const results=[];
for(const name of names){
 const sub=join(dir,name),isRuntime=name.startsWith('candidate24-runtime-');
 const candidate=JSON.parse(readFileSync(join(sub,'candidate24.json'),'utf8')),r=JSON.parse(readFileSync(join(sub,isRuntime?'candidate24-runtime.json':'candidate24-browser.json'),'utf8'));
 assert.equal(candidate.commit,head);assert.equal(candidate.target,434);assert.deepEqual(candidate.modules,modules);assert.deepEqual(candidate.topics,ids);assert.equal(candidate.humanReview,false);assert.equal(candidate.publicationApproved,false);
 assert.equal(candidate.projection.totalFiles,176);assert.equal(candidate.projection.files,175);assert.match(candidate.projection.sha256,/^[a-f0-9]{64}$/);
 projection??=candidate.projection;assert.deepEqual(candidate.projection,projection);assert.deepEqual(r.projection,projection);assert.equal(r.commit,head);assert.equal(r.publicationApproved,false);assert.equal(r.reviewOnly,true);
 if(isRuntime){assert.equal(r.id,name.slice('candidate24-runtime-'.length));assert.equal(r.instructorPassed,true);assert.deepEqual(r.sourceBindings,candidate.records.find(x=>x.id===r.id).sourceBindings);results.push({id:r.id,passed:true});}
 else{assert.equal(r.browser,name.slice('candidate24-browser-'.length));assert.deepEqual(r.topics.map(t=>t.id),ids);for(const t of r.topics){assert.equal(t.viewports,3);assert.equal(t.quizIsolated,true);assert.equal(t.publicationApproved,false);}}
}
assert.equal(results.length,24);
writeFileSync(out,JSON.stringify({commit:head,baseline:410,target:434,modules,topics:results,projection,instructorJobs:24,browserJobs:2,viewportChecks:144,fullOfflineGatePassed:false,humanReview:false,publicationApproved:false},null,2)+'\n',{flag:'wx'});
