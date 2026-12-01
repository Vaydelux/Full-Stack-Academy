import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {execFileSync,execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFileSync,writeFileSync,readdirSync,mkdirSync,lstatSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
import {composeBatch} from './compose-persistence-batch.mjs';
import {verifySuiteLog,suites} from './persistence-review-exercise.mjs';
import {validatePgArtifact} from './pg-performance-evidence.mjs';

const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const digest=/^[a-f0-9]{64}$/;
const sha=/^[a-f0-9]{40}$/;
export function verifyIndex(index){
 assert.equal(index.schemaVersion,1);assert.match(index.sourceCommit,sha);assert.equal(index.publicationApproved,false);
 assert.equal(index.artifacts.length,22);
 const names=index.artifacts.map(x=>x.suite);
 assert.deepEqual([...names].sort(),[...Object.keys(suites),'pg-performance','pg-operations','pg-replication','pg-pitr'].sort());
 assert.equal(new Set(index.artifacts.map(x=>x.id)).size,22);
 for(const item of index.artifacts){assert.ok(Number.isSafeInteger(item.id)&&item.id>0&&Number.isSafeInteger(item.run)&&item.run>0);assert.match(item.name,/^[a-z0-9-]+$/);assert.ok(item.name.endsWith(index.sourceCommit));assert.match(item.file,/^[a-z0-9.-]+\.(?:log|json)$/);}
 return index;
}
export function verifyMetadata(index,item,run,artifact){
 assert.equal(run.id,item.run);assert.equal(run.head_sha,index.sourceCommit);assert.equal(run.status,'completed');assert.equal(run.conclusion,'success');assert.equal(run.repository.full_name,'Vaydelux/Full-Stack-Academy');
 assert.equal(artifact.id,item.id);assert.equal(artifact.name,item.name);assert.equal(artifact.expired,false);assert.equal(artifact.workflow_run.id,item.run);assert.equal(artifact.workflow_run.head_sha,index.sourceCommit);assert.ok(artifact.size_in_bytes>0&&artifact.size_in_bytes<=16*1024*1024);
}
export function assemblePackets({records,modules,evidence,sourceCommit,currentCommit}){
 assert.match(sourceCommit,sha);assert.match(currentCommit,sha);assert.equal(records.length,80);assert.equal(new Set(records.map(x=>x.id)).size,80);
 const byId=new Map(records.map(r=>[r.id,[]]));
 for(const row of evidence){assert.ok(byId.has(row.id),'Unknown evidence topic');assert.match(row.artifactSha256,digest);assert.equal(row.publicationApproved,false);assert.equal(row.runtimeQualified,false);assert.ok(row.remaining.length);assert.ok(!byId.get(row.id).some(x=>x.suite===row.suite&&x.kind===row.kind),'Duplicate evidence');byId.get(row.id).push(row);}
 assert.ok([...byId.values()].every(x=>x.length),'A topic lacks partial evidence');
 const packets=modules.map(module=>{
  const topics=records.filter(r=>r.id.startsWith(module.id+'.')).map(r=>({id:r.id,acceptanceSha256:r.acceptanceSha256,evidence:byId.get(r.id),obligations:r.runtime.map(kind=>({kind,acceptanceApproved:false})),review:{editorial:false,keyboard:false,screenReader:false,zoom200:false,contrast:false,responsive:false},publicationApproved:false}));
  assert.equal(topics.length,8);return {moduleId:module.id,sourceFingerprint:module.sourceFingerprint,sourceCommit,currentCommit,topics,publicationApproved:false,runtimeQualified:false};
 });
 assert.equal(packets.length,10);
 return {packets,summary:{sourceCommit,currentCommit,topics:80,modules:10,evidenceEntries:evidence.length,topicsWithPartialEvidence:80,fullyAcceptedTopics:0,publicationApproved:false}};
}
const self=fileURLToPath(import.meta.url);
if(process.argv[1]&&resolve(process.argv[1])===self){
 const [out,...extra]=process.argv.slice(2);assert.ok(out&&!extra.length&&process.env.GITHUB_ACTIONS==='true');
 const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8',maxBuffer:32*1024*1024}).trim();
 const index=verifyIndex(JSON.parse(read('docs/persistence-wave-08-artifact-index.json'))),head=git('rev-parse','HEAD');assert.equal(head,process.env.GITHUB_SHA);
 assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
 git('merge-base','--is-ancestor',index.sourceCommit,head);
 // New paths are allowed; any existing baseline path change invalidates historical evidence replay.
 assert.equal(git('diff','--name-only','--diff-filter=DMRTUXB',index.sourceCommit,head),'','Baseline files changed: requalify before replay');
 const catalog=JSON.parse(read('data/curriculum.json')),modules=buildPersistencePlan(catalog,read).modules,checkpoint=JSON.parse(read('docs/checkpoint.json'));
 const batch=composeBatch({catalog,modules,read,exists,publishedLessons:checkpoint.snapshot.publishedLessons});
 const get=(path)=>JSON.parse(execFileSync('gh',['api',path],{encoding:'utf8',timeout:30000,maxBuffer:4*1024*1024}));
 const api='repos/Vaydelux/Full-Stack-Academy/actions',runs=new Map();
 for(const item of index.artifacts)if(!runs.has(item.run))runs.set(item.run,get(api+'/runs/'+item.run));
 const inbox=join(out,'inputs');mkdirSync(inbox);
 const exec=promisify(execFile);
 for(let i=0;i<index.artifacts.length;i+=4)await Promise.all(index.artifacts.slice(i,i+4).map(async item=>{
  verifyMetadata(index,item,runs.get(item.run),get(api+'/artifacts/'+item.id));
  const dir=join(inbox,item.suite);mkdirSync(dir);
  await exec('gh',['run','download',String(item.run),'--repo','Vaydelux/Full-Stack-Academy','--name',item.name,'--dir',dir],{timeout:60000,maxBuffer:1024*1024});
 }));
 const find=(dir,name)=>{
  const matches=[];function walk(path){for(const entry of readdirSync(path,{withFileTypes:true})){const p=join(path,entry.name);assert.ok(!entry.isSymbolicLink());if(entry.isDirectory())walk(p);else if(entry.isFile()&&entry.name===name)matches.push(p);}}
  walk(dir);assert.equal(matches.length,1,'Missing or ambiguous '+name);assert.ok(lstatSync(matches[0]).size<=16*1024*1024);return readFileSync(matches[0]);
 };
 const results=[];
 const add=(item,id,kind,bytes,remaining)=>results.push({id,suite:item.suite,kind,run:item.run,artifactId:item.id,artifactSha256:hash(bytes),remaining,publicationApproved:false,runtimeQualified:false});
 for(const item of index.artifacts){
  const dir=join(inbox,item.suite),bytes=find(dir,item.file);
  if(Object.hasOwn(suites,item.suite)){
   const receipt=verifySuiteLog(item.suite,bytes.toString('utf8'));
   for(const row of receipt.topics)add(item,row.id,'partial-disposable-exercise',bytes,row.remaining);
  }else if(['pg-performance','pg-operations'].includes(item.suite)){
   const receipt=JSON.parse(bytes),courseModule=modules.find(m=>m.id===receipt.moduleId);
   assert.ok(courseModule);assert.equal(receipt.commit,index.sourceCommit);assert.equal(receipt.publicationApproved,false);assert.equal(receipt.runtimeQualified,false);
   assert.equal(receipt.artifacts.length,item.suite==='pg-performance'?8:5);
   for(const record of receipt.artifacts){
    const artifact=find(dir,'pg-review-'+record.name),topic=batch.records.find(r=>r.id===record.id);
    assert.ok(topic&&topic.runtime.includes(record.kind));assert.equal(hash(artifact),record.sha256);
    const raw=JSON.parse(artifact),projection=batch.modules.find(m=>m.id===courseModule.id);
    // The isolated module projection has its own fingerprint, not the combined overlay fingerprint.
    // Reconstruct using the original module projection function.
    const {projectPersistenceReview}=await import('./persistence-review-projection.mjs');
    const single=projectPersistenceReview(courseModule,catalog,read,exists);
    assert.equal(raw.projectionFingerprint,single.fingerprint);assert.equal(projection.sourceFingerprint,courseModule.fingerprint);
    validatePgArtifact(artifact,{commit:index.sourceCommit,moduleId:courseModule.id,sourceFingerprint:courseModule.fingerprint,projectionFingerprint:single.fingerprint,lessonId:topic.id,kind:record.kind,acceptanceSha256:topic.acceptanceSha256});
    add(item,topic.id,record.kind,artifact,['independent acceptance and human review']);
   }
   for(const row of receipt.supplemental??[]){
    const topic=courseModule.topics.find(t=>t.id===row.id);assert.ok(topic&&['12.05.05','12.05.06'].includes(row.id));assert.ok(row.checks.length&&row.remaining.length);
    const lab='drafts/postgresql/labs/'+topic.slug+'/';
    assert.equal(row.sourceDigest,hash(JSON.stringify([read('drafts/postgresql/lessons/'+row.id+'.mdx'),read(lab+'starter.sql'),read(lab+'solution.sql'),read(lab+'acceptance.md')])));
    add(item,row.id,'supplemental-operations',bytes,row.remaining);
   }
  }else{
   const row=JSON.parse(bytes);assert.equal(row.commit,index.sourceCommit);assert.equal(row.runtimeQualified,false);assert.equal(row.publicationApproved,false);assert.ok(row.checks.length&&row.remaining.length);
   if(item.suite==='pg-pitr'){assert.equal(row.id,'12.05.01');assert.equal(row.manuscriptSha256,hash(readFileSync(join(root,'drafts/postgresql/lessons/12.05.01.mdx'))));}
   else{assert.equal(row.id,'12.05.02');const lab='drafts/postgresql/labs/replica-observability/';assert.equal(row.sourceDigest,hash(JSON.stringify([read('drafts/postgresql/lessons/12.05.02.mdx'),read(lab+'starter.sql'),read(lab+'solution.sql'),read(lab+'acceptance.md')].map(s=>s.replaceAll('\r\n','\n')))));}
   add(item,row.id,item.suite,bytes,row.remaining);
  }
 }
 const compiled=assemblePackets({records:batch.records,modules:batch.modules,evidence:results,sourceCommit:index.sourceCommit,currentCommit:head});
 assert.equal(results.length,81);
 const packets=join(out,'packets');mkdirSync(packets);
 for(const packet of compiled.packets)writeFileSync(join(packets,packet.moduleId+'.json'),JSON.stringify(packet,null,2)+'\n',{flag:'wx'});
 writeFileSync(join(packets,'summary.json'),JSON.stringify(compiled.summary,null,2)+'\n',{flag:'wx'});
 assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
 console.log(JSON.stringify(compiled.summary));
}
