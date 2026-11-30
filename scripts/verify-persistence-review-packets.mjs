/** Join historical evidence to the exact detached review candidate; never approve it. */
import assert from 'node:assert/strict';
import {readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {composeBatch} from './compose-persistence-batch.mjs';
import {buildPersistencePlan} from './persistence-release-plan.mjs';
const sha=x=>createHash('sha256').update(x).digest('hex');
const historical='3649d4b7587858423f7e726ef814085916fa0a6a',original='9e922fb7ae3f2e212d4b973f7c6e3ff6f2f8493f';
export function verifyPackets(batch,packets,summary){
 assert.equal(summary.sourceCommit,original);assert.equal(summary.currentCommit,historical);
 assert.equal(summary.topics,80);assert.equal(summary.modules,10);assert.equal(summary.evidenceEntries,81);
 assert.equal(summary.topicsWithPartialEvidence,80);assert.equal(summary.fullyAcceptedTopics,0);assert.equal(summary.publicationApproved,false);
 assert.deepEqual(packets.map(p=>p.moduleId).sort(),batch.modules.map(m=>m.id).sort());
 let count=0;const ids=new Set();
 for(const p of packets){
  const courseModule=batch.modules.find(m=>m.id===p.moduleId);assert.equal(p.sourceFingerprint,courseModule.sourceFingerprint);
  assert.equal(p.sourceCommit,original);assert.equal(p.currentCommit,historical);assert.equal(p.publicationApproved,false);assert.equal(p.runtimeQualified,false);
  const expected=batch.records.filter(r=>r.id.startsWith(p.moduleId+'.'));assert.deepEqual(p.topics.map(t=>t.id),expected.map(t=>t.id));
  for(const t of p.topics){
   assert.ok(!ids.has(t.id));ids.add(t.id);
   const r=expected.find(x=>x.id===t.id);assert.equal(t.acceptanceSha256,r.acceptanceSha256);assert.equal(t.publicationApproved,false);
   assert.deepEqual(t.obligations,r.runtime.map(kind=>({kind,acceptanceApproved:false})));
   assert.deepEqual(t.review,{editorial:false,keyboard:false,screenReader:false,zoom200:false,contrast:false,responsive:false});
   assert.ok(t.evidence.length>0);
   for(const e of t.evidence){assert.equal(e.id,t.id);assert.match(e.artifactSha256,/^[a-f0-9]{64}$/);assert.equal(e.runtimeQualified,false);assert.equal(e.publicationApproved,false);assert.ok(e.remaining.length);count++;}
  }
 }
 assert.equal(ids.size,80);assert.equal(count,81);
 return {topics:80,modules:10,evidenceEntries:81,fullyAcceptedTopics:0,publicationApproved:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [dir,out,...extra]=process.argv.slice(2);assert.ok(dir&&out&&!extra.length&&process.env.GITHUB_ACTIONS==='true');
 const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8'),exists=p=>existsSync(join(root,p)),git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
 const head=git('rev-parse','HEAD');assert.equal(head,process.env.GITHUB_SHA);assert.equal(git('status','--porcelain=v1','--untracked-files=all'),'');
 git('merge-base','--is-ancestor',historical,head);
 const catalog=JSON.parse(read('data/curriculum.json')),cp=JSON.parse(read('docs/checkpoint.json'));
 const batch=composeBatch({catalog,modules:buildPersistencePlan(catalog,read).modules,read,exists,publishedLessons:cp.snapshot.publishedLessons});
 const expectedNames=['summary.json',...batch.modules.map(m=>m.id+'.json')].sort();assert.deepEqual(readdirSync(dir).sort(),expectedNames);
 const packets=batch.modules.map(m=>JSON.parse(readFileSync(join(dir,m.id+'.json'),'utf8')));
 const verified=verifyPackets(batch,packets,JSON.parse(readFileSync(join(dir,'summary.json'),'utf8')));
 writeFileSync(out,JSON.stringify({commit:head,evidenceCommit:historical,sourceProjection:batch.projection,...verified,packets:expectedNames.map(name=>({name,sha256:sha(readFileSync(join(dir,name)))}))},null,2)+'\n',{flag:'wx'});
 console.log(JSON.stringify(verified));
}
