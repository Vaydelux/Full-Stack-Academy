/** Authenticate exact successful module receipts; qualify no new course credit. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,lstatSync} from 'node:fs';
import {join,posix} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {topicPlan,topicIds,topicModules} from './late-topic-exercises.mjs';
import {collectStaticDependencies} from './late-topic-static-dependencies.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p)),hash=b=>createHash('sha256').update(b).digest('hex'),[phase,out,...extra]=process.argv.slice(2),head=process.env.GITHUB_SHA;
assert.ok(['P5','P6','P7'].includes(phase)&&out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');assert.equal(process.env.GITHUB_REPOSITORY,'Vaydelux/Full-Stack-Academy');
const git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}).trim();assert.equal(git('rev-parse','HEAD'),head);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const {groups,baseline}=JSON.parse(read('scripts/learner-inventory-wave40.json')),phaseOf=m=>Number(m.slice(0,2))<=18?'P5':Number(m.slice(0,2))<=23?'P6':'P7',modules=topicModules.filter(m=>phaseOf(m)===phase).sort(),inventory=groups.flatMap(g=>g.items.map(i=>({...i,run:g.run,head:g.head,base:g.base})));
assert.deepEqual(inventory.map(i=>i.module).sort(),[...topicModules].sort());assert.equal(inventory.length,50);assert.equal(modules.length,{P5:15,P6:18,P7:17}[phase]);
const api='repos/Vaydelux/Full-Stack-Academy/actions',gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p)),topics=[],artifacts=[],assets=new Map();mkdirSync(out);
const runCache=new Map();
for(const i of inventory.filter(i=>phaseOf(i.module)===phase)){
 git('merge-base','--is-ancestor',i.head,head);
 if(!runCache.has(i.run)){
  let run=json(api+'/runs/'+i.run);assert.equal(run.head_sha,i.head);
  if(i.run===46539433297){const deadline=Date.now()+900000;while(run.status!=='completed'){assert.ok(Date.now()<deadline,'capstone run timed out');await new Promise(r=>setTimeout(r,15000));run=json(api+'/runs/'+i.run);assert.equal(run.head_sha,i.head);}assert.equal(run.conclusion,'success');}
  runCache.set(i.run,{jobs:json(api+'/runs/'+i.run+'/jobs?per_page=100').jobs,artifacts:json(api+'/runs/'+i.run+'/artifacts?per_page=100').artifacts});
 }
 const data=runCache.get(i.run),job=data.jobs.filter(j=>j.name==='learner ('+i.module+')');assert.equal(job.length,1);assert.equal(job[0].conclusion,'success');assert.equal(job[0].head_sha,i.head);
 const found=data.artifacts.filter(a=>a.name===i.name);assert.equal(found.length,1);const a=found[0];if(i.id!==undefined){assert.equal(a.id,i.id);assert.equal(a.digest,i.digest);}else assert.equal(i.run,46539433297);
 assert.equal(a.expired,false);assert.equal(a.workflow_run.id,i.run);assert.equal(a.workflow_run.head_sha,i.head);assert.match(a.digest,/^sha256:[a-f0-9]{64}$/);
 const zip=gh(api+'/artifacts/'+a.id+'/zip');assert.equal('sha256:'+hash(zip),a.digest);const archive=join(out,i.module+'.zip');writeFileSync(archive,zip,{flag:'wx'});assert.equal(execFileSync('unzip',['-Z1',archive],{encoding:'utf8'}).trim(),'learner.json');
 const receipt=JSON.parse(execFileSync('unzip',['-p',archive,'learner.json'],{maxBuffer:8*1024*1024}));assert.equal(receipt.commit,i.head);assert.equal(receipt.module,i.module);assert.equal(receipt.publicationApproved,false);assert.equal(receipt.fullAcceptanceApproved,false);assert.deepEqual(receipt.topics.map(t=>t.id),topicIds(i.module));
 for(const t of receipt.topics){
  const p=topicPlan(t.id);for(const [k,v] of Object.entries({source:p.source,title:p.title,manuscriptSha256:p.manuscriptSha256,sourceExerciseSha256:p.exerciseSha256,starterRejected:true,solutionPassed:true,editableLearnerContract:true,fullAcceptanceApproved:false,publicationApproved:false}))assert.equal(t[k],v,t.id+' '+k);
  assert.equal(t.observed.starter.exit,1);assert.equal(t.observed.solution.exit,0);for(const mode of ['starter','solution'])assert.match(t.observed[mode].logSha256,/^[a-f0-9]{64}$/);assert.ok(typeof t.remaining==='string'&&t.remaining.trim());
  const dir=i.base+'/'+t.id+'/',files=['starter.mjs','solution.mjs','acceptance.test.mjs','README.md'].map(n=>dir+n);assert.deepEqual(t.files.map(f=>f.path),files);
  assert.ok(t.dependencies.length>0);assert.equal(new Set(t.dependencies.map(f=>f.path)).size,t.dependencies.length);
  const required=collectStaticDependencies(files[2],files.slice(0,2),read);for(const path of required)assert.ok(t.dependencies.some(f=>f.path===path),'Missing static dependency '+path);
  for(const f of [...t.files,...t.dependencies]){assert.equal(posix.normalize(f.path),f.path);assert.ok(/^(examples\/|package-lock\.json$|\.github\/workflows\/late-topic-exercises\.yml$)/.test(f.path));assert.ok(!f.path.includes('\\')&&!f.path.startsWith('/'));const st=lstatSync(join(root,f.path));assert.ok(st.isFile()&&!st.isSymbolicLink());assert.equal(hash(read(f.path)),f.sha256,'Current source drift '+f.path);assert.ok(!assets.has(f.path)||assets.get(f.path)===f.sha256);assets.set(f.path,f.sha256);}
  topics.push({...t,module:i.module,artifactId:a.id,qualifiedSource:i.head,starter:files[0],acceptance:files[2],creditEnabled:false,humanReviewed:false});
 }
 artifacts.push({module:i.module,run:i.run,job:job[0].id,head:i.head,id:a.id,digest:a.digest,name:a.name});
}
topics.sort((a,b)=>a.id.localeCompare(b.id));assert.deepEqual(topics.map(t=>t.id),modules.flatMap(topicIds).sort());assert.equal(topics.length,{P5:119,P6:144,P7:136}[phase]);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
const report={schemaVersion:1,phase,commit:head,baseline,modules,topics,artifacts,assets:[...assets].sort(([a],[b])=>a.localeCompare(b)).map(([path,sha256])=>({path,sha256})),fullAcceptanceApproved:false,publicationApproved:false,creditEnabled:false,humanEditorialReviewed:false,humanAccessibilityReviewed:false,productionDeployed:false};
writeFileSync(join(out,'phase.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({phase,modules:modules.length,topics:topics.length,artifacts:artifacts.length,fullAcceptanceApproved:false}));
