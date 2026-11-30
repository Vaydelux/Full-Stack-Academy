/** Authenticate all 19 passed module archives, and verify current bytes and topic identities. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,existsSync,lstatSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {topicPlan,topicIds} from './late-topic-exercises.mjs';
import {learnerReading} from './learner-reading-wave35.mjs';
import {parseReading} from './reading-edition.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),[out,...extra]=process.argv.slice(2),read=p=>readFileSync(join(root,p)),hash=b=>createHash('sha256').update(b).digest('hex');
assert.ok(out&&!extra.length);assert.equal(process.env.GITHUB_ACTIONS,'true');assert.equal(process.env.RUNNER_OS,'Linux');const head=process.env.GITHUB_SHA,git=(...a)=>execFileSync('git',a,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}).trim();assert.equal(git('rev-parse','HEAD'),head);
const {baseline,groups}=JSON.parse(read('scripts/learner-evidence-wave35.json')),api='repos/Vaydelux/Full-Stack-Academy/actions',gh=p=>execFileSync('gh',['api',p],{timeout:120000,maxBuffer:32*1024*1024}),json=p=>JSON.parse(gh(p)),topics=[],artifacts=[],assets=new Map(),catalog=JSON.parse(read('data/curriculum.json'));
assert.equal(groups.flatMap(g=>g.items).length,19);mkdirSync(out);
for(const g of groups){
 git('merge-base','--is-ancestor',g.head,head);const run=json(api+'/runs/'+g.run);assert.equal(run.head_sha,g.head);
 const jobs=json(api+'/runs/'+g.run+'/jobs?per_page=100').jobs;
 for(const [module,id,digest] of g.items){
  const j=jobs.filter(x=>x.name==='learner ('+module+')');assert.equal(j.length,1);assert.equal(j[0].conclusion,'success');assert.equal(j[0].head_sha,g.head);
  const name='wave'+g.wave+'-learner-'+module,a=json(api+'/artifacts/'+id);assert.equal(a.name,name);assert.equal(a.digest,'sha256:'+digest);assert.equal(a.expired,false);assert.equal(a.workflow_run.id,g.run);assert.equal(a.workflow_run.head_sha,g.head);
  const zip=gh(api+'/artifacts/'+id+'/zip');assert.equal(hash(zip),digest);const path=join(out,module+'.zip');writeFileSync(path,zip,{flag:'wx'});assert.equal(execFileSync('unzip',['-Z1',path],{encoding:'utf8'}).trim(),'learner.json');
  const receipt=JSON.parse(execFileSync('unzip',['-p',path,'learner.json'],{maxBuffer:4*1024*1024}));assert.equal(receipt.commit,g.head);assert.equal(receipt.module,module);assert.equal(receipt.publicationApproved,false);assert.equal(receipt.fullAcceptanceApproved,false);assert.deepEqual(receipt.topics.map(t=>t.id),topicIds(module));
  for(const t of receipt.topics){
   const p=topicPlan(t.id);assert.equal(t.source,p.source);assert.equal(t.manuscriptSha256,p.manuscriptSha256);assert.equal(t.sourceExerciseSha256,p.exerciseSha256);assert.equal(t.title,p.title);assert.equal(t.editableLearnerContract,true);assert.equal(t.starterRejected,true);assert.equal(t.solutionPassed,true);assert.equal(t.fullAcceptanceApproved,false);assert.equal(t.publicationApproved,false);assert.equal(t.observed.starter.exit,1);assert.equal(t.observed.solution.exit,0);assert.ok(t.remaining.length>0);for(const mode of ['starter','solution'])assert.match(t.observed[mode].logSha256,/^[a-f0-9]{64}$/);
   const dir=g.base+'/'+t.id,expected=['starter.mjs','solution.mjs','acceptance.test.mjs','README.md'].map(n=>dir+'/'+n);assert.deepEqual(t.files.map(f=>f.path),expected);assert.ok(t.dependencies.length);
   for(const f of [...t.files,...t.dependencies]){assert.ok(f.path.startsWith('examples/'));assert.ok(lstatSync(join(root,f.path)).isFile());assert.equal(hash(read(f.path)),f.sha256,'Learner dependency drift '+f.path);assert.ok(!assets.has(f.path)||assets.get(f.path)===f.sha256);assets.set(f.path,f.sha256);}
   const group=p.source.split('/')[1],practice=learnerReading(t.id,group);assert.equal(practice.starter,dir+'/starter.mjs');const blocks=parseReading(read(p.source).toString('utf8')),start=blocks.findIndex(b=>b.kind==='heading'&&/^knowledge check$/i.test(b.text)),end=blocks.findIndex((b,i)=>i>start&&b.kind==='heading');assert.ok(start>=0);
   const questions=blocks.slice(start+1,end<0?blocks.length:end).flatMap(b=>b.kind==='list'&&b.ordered?b.items:[]);assert.ok(questions.length>=2);
   topics.push({id:t.id,title:t.title,group,source:p.source,manuscriptSha256:p.manuscriptSha256,questions,learnerCommand:practice.learnerCommand,starter:practice.starter,observed:t.observed,remaining:t.remaining,artifactId:id,publicationApproved:false,creditEnabled:false});
  }
  artifacts.push({module,run:g.run,head:g.head,id,digest:'sha256:'+digest});
 }
}
topics.sort((a,b)=>a.id.localeCompare(b.id));assert.equal(topics.length,151);assert.equal(new Set(topics.map(t=>t.id)).size,151);const p5=catalog.lessons.filter(t=>/^(15|16|17|18)\./.test(t.id)&&t.id!=='15.02.04').map(t=>t.id).sort();assert.deepEqual(topics.filter(t=>/^(15|16|17|18)\./.test(t.id)).map(t=>t.id),p5);
const overlay=['scripts/learner-reading-wave35.mjs','scripts/learner-reading-wave35.d.mts','scripts/reading-practice.mjs','scripts/reading-practice.d.mts','scripts/run-p5-distributed-learner-local.sh','src/components/course/OpenResponsePractice.tsx','src/components/course/ReadingPracticePanel.tsx','src/components/course/ReadingEditionArticle.tsx','src/app/learn/[lessonId]/page.tsx'];
for(const p of overlay)assets.set(p,hash(read(p)));
const record={sourceCommit:head,baseline,integratedLessons:490,p5AdoptionTarget:609,p5LearnerContracts:119,p6LearnerContracts:32,topics,assets:[...assets].sort(([a],[b])=>a.localeCompare(b)).map(([path,sha256])=>({path,sha256})),artifacts,publicationApproved:false,creditEnabled:false,applicable:false,humanEditorialReviewed:false,humanAccessibilityReviewed:false,fullAcceptanceApproved:false};
writeFileSync(join(out,'learner-evidence.json'),JSON.stringify(record,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({topics:151,artifacts:19,p5:119,p6:32,publicationApproved:false}));
