/** Bind successful Wave 15 evidence to unchanged learner sources. No release authority. */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync,readdirSync,lstatSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFileSync,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {createHash} from 'node:crypto';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {topicObligations} from './persistence-review-projection.mjs';
import {loadContract,validateObservation,supported} from './persistence-exact-runtime.mjs';
import {sourceBinding} from './persistence-review-exercise.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex'),source='55e3c4318b1c235774b0df45b5084127e5534ebd';
const allIds=Array.from({length:10},(_,i)=>i<2?'12.0'+(i+4):i<6?'13.0'+(i-1):'14.0'+(i-5)).flatMap(m=>Array.from({length:8},(_,i)=>m+'.0'+(i+1)));
export function validateIndex(index){
 assert.equal(index.schemaVersion,1);assert.equal(index.sourceCommit,source);assert.equal(index.publicationApproved,false);
 assert.deepEqual(index.artifacts.map(a=>a.key).sort(),[...supported,'12.05.01','12.05.02','p4'].sort());
 assert.equal(new Set(index.artifacts.map(a=>a.id)).size,17);
 for(const a of index.artifacts){assert.ok(Number.isSafeInteger(a.id)&&a.id>0);assert.match(a.digest,/^sha256:[0-9a-f]{64}$/);assert.ok(a.name.endsWith(source));assert.equal(a.run,a.key==='p4'?46449762440:['12.05.01','12.05.02'].includes(a.key)?46449762267:46449762222);}
 return index;
}
export function assembleHandoff(rows,plan){
 assert.deepEqual(rows.map(r=>r.id).sort(),[...allIds].sort());
 const modules=plan.modules.filter(m=>allIds.some(id=>id.startsWith(m.id+'.'))).map(m=>{
  const topics=m.topics.map(t=>{
   const r=rows.find(r=>r.id===t.id);assert.ok(r);assert.equal(r.publicationApproved,false);assert.match(r.receiptSha256,/^[0-9a-f]{64}$/);
   const obligations=topicObligations(t).runtime.map(kind=>({kind,acceptanceApproved:false}));
   return {id:t.id,sourceBindings:t.bindings,evidence:r,obligations,humanReview:false,publicationApproved:false};
  });assert.equal(topics.length,8);return {moduleId:m.id,sourceFingerprint:m.fingerprint,topics,publicationApproved:false};
 });
 assert.equal(modules.length,10);return {topics:80,modules,fullyAcceptedTopics:0,publicationApproved:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 assert.equal(process.env.GITHUB_ACTIONS,'true');
 const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:32*1024*1024}),head=git('rev-parse','HEAD').toString().trim();
 assert.equal(head,process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all').toString(),'');git('merge-base','--is-ancestor',source,head);
 // P4 aggregate was verified against all suite dependencies by its successful consolidation job.
 // Fail if any of those source trees or exact harnesses changed.
 const p4Paths=['drafts/p4','examples/p4-runtime','examples/p5-distributed-runtime','examples/p4-prisma-setup','examples/p4-prisma-data','examples/p4-prisma-advanced','examples/p4-prisma-supabase-integration','examples/p4-supabase-architecture','examples/p4-supabase-auth','examples/p4-supabase-rls','examples/p4-supabase-storage-realtime','scripts/qualify-prisma-topic-data.sh','scripts/qualify-supabase-local.sh','scripts/persistence-review-exercise.mjs','scripts/p4-wave14-receipts.mjs','scripts/p4-safe-diagnostic.mjs','scripts/configure-disposable-auth.py','.github/workflows/p4-wave14.yml'];
 assert.equal(git('diff','--name-only',source,head,'--',...p4Paths).toString(),'','P4 dependency drift');
 const [out,...rest]=process.argv.slice(2);assert.ok(out&&!rest.length);mkdirSync(out);
 const plan=buildPersistencePlan(JSON.parse(read('data/curriculum.json')),read),index=validateIndex(JSON.parse(read('docs/persistence-wave15-artifacts.json')));
 const gh=p=>JSON.parse(execFileSync('gh',['api',p],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024})),api='repos/Vaydelux/Full-Stack-Academy/actions';
 for(const id of new Set(index.artifacts.map(a=>a.run))){const r=gh(api+'/runs/'+id);assert.equal(r.head_sha,source);assert.equal(r.conclusion,'success');assert.equal(r.status,'completed');assert.equal(r.repository.full_name,'Vaydelux/Full-Stack-Academy');}
 const exec=promisify(execFile),rows=[];
 function find(dir,name){const matches=[];function walk(p){for(const e of readdirSync(p,{withFileTypes:true})){assert.ok(!e.isSymbolicLink());const f=join(p,e.name);if(e.isDirectory())walk(f);else if(e.isFile()&&e.name===name)matches.push(f);}}walk(dir);assert.equal(matches.length,1);assert.ok(lstatSync(matches[0]).size<=8*1024*1024);return readFileSync(matches[0]);}
 for(let i=0;i<index.artifacts.length;i+=4)await Promise.all(index.artifacts.slice(i,i+4).map(async a=>{
  const meta=gh(api+'/artifacts/'+a.id);assert.equal(meta.id,a.id);assert.equal(meta.name,a.name);assert.equal(meta.digest,a.digest);assert.equal(meta.expired,false);assert.equal(meta.workflow_run.id,a.run);assert.equal(meta.workflow_run.head_sha,source);
  const dir=join(out,a.key);mkdirSync(dir);await exec('gh',['run','download',String(a.run),'--repo','Vaydelux/Full-Stack-Academy','--name',a.name,'--dir',dir],{timeout:60000,maxBuffer:1024*1024});
  const filename=a.key==='p4'?'p4-wave14-modules.json':a.key==='12.05.01'?'pg-pitr-receipt.json':a.key==='12.05.02'?'pg-review-12.05.02-replication.json':'receipt.json';
  const bytes=find(dir,filename),r=JSON.parse(bytes);assert.equal(r.commit,source);assert.equal(r.publicationApproved,false);
  const common={run:a.run,artifactId:a.id,archiveDigest:a.digest,receiptSha256:hash(bytes),publicationApproved:false};
  if(a.key==='p4'){
   assert.equal(r.topics,64);assert.equal(r.fullyAcceptedTopics,0);assert.equal(r.modules.length,8);
   for(const m of r.modules){assert.equal(m.topics.length,8);for(const t of m.topics){
    const topic=plan.modules.flatMap(x=>x.topics).find(x=>x.id===t.id);assert.ok(topic);assert.equal(t.fullAcceptanceApproved,false);assert.deepEqual(t.acceptanceBindings,topic.bindings);assert.equal(t.sourceDigest,sourceBinding(t.id).sourceDigest);assert.ok(t.observedChecks.length>0&&t.remaining.length);
    rows.push({id:t.id,kind:'partial-p4-runtime',...common,checks:t.observedChecks,remaining:t.remaining});
   }}
  }else if(['12.05.01','12.05.02'].includes(a.key)){
   assert.equal(r.id,a.key);assert.equal(r.runtimeQualified,false);assert.ok(r.checks.length>=5&&r.remaining.length);
   const topic=plan.modules.flatMap(x=>x.topics).find(x=>x.id===a.key),base='drafts/postgresql/labs/'+topic.slug+'/';
   assert.equal(r.sourceDigest,hash(JSON.stringify(['drafts/postgresql/lessons/'+a.key+'.mdx',base+'starter.sql',base+'solution.sql',base+'acceptance.md'].map(p=>read(p).replaceAll('\r\n','\n')))));
   rows.push({id:a.key,kind:'physical-operator-drill',...common,checks:r.checks,remaining:r.remaining});
  }else{
   assert.equal(r.id,a.key);assert.equal(r.humanReview,false);validateObservation(a.key,r.result);assert.match(r.engine,/@sha256:[a-f0-9]{64}$/);
   assert.deepEqual(r.bindings.slice(0,5),loadContract(a.key).bindings);
   assert.equal(r.bindings.length,12);
   for(const b of r.bindings){assert.match(b.path,/^[a-zA-Z0-9_./-]+$/);assert.ok(!b.path.includes('..'));assert.equal(hash(git('show',source+':'+b.path)),b.sha256);}
   rows.push({id:a.key,kind:'exact-runtime-candidate',...common,checks:['instructor passed','starter deficiency observed'],remaining:['independent acceptance and review obligations']});
  }
 }));
 const result=assembleHandoff(rows,plan);writeFileSync(join(out,'handoff.json'),JSON.stringify({sourceCommit:source,currentCommit:head,...result},null,2)+'\n',{flag:'wx'});
 assert.equal(git('status','--porcelain=v1','--untracked-files=all').toString(),'');console.log(JSON.stringify({topics:80,modules:10,artifacts:17,publicationApproved:false,fullyAcceptedTopics:0}));
}
