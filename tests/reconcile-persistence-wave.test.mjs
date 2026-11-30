import test from 'node:test';
import assert from 'node:assert/strict';
import {assemblePackets,verifyIndex,verifyMetadata} from '../scripts/reconcile-persistence-wave.mjs';
import {readFileSync} from 'node:fs';
const index=verifyIndex(JSON.parse(readFileSync(new URL('../docs/persistence-wave-08-artifact-index.json',import.meta.url),'utf8')));
test('known artifact index is complete and metadata rejects drift',()=>{
 const item=index.artifacts[0],run={id:item.run,head_sha:index.sourceCommit,status:'completed',conclusion:'success',repository:{full_name:'Vaydelux/Full-Stack-Academy'}},artifact={id:item.id,name:item.name,expired:false,workflow_run:{id:item.run,head_sha:index.sourceCommit},size_in_bytes:20};
 verifyMetadata(index,item,run,artifact);
 assert.throws(()=>verifyMetadata(index,item,{...run,conclusion:'failure'},artifact));
 assert.throws(()=>verifyMetadata(index,item,run,{...artifact,expired:true}));
 assert.throws(()=>verifyIndex({...index,artifacts:index.artifacts.slice(1)}));
});
test('80 topics require evidence and do not imply acceptance',()=>{
 const modules=Array.from({length:10},(_,i)=>({id:'module-'+i,sourceFingerprint:'a'.repeat(64)}));
 const records=modules.flatMap(m=>Array.from({length:8},(_,i)=>({id:m.id+'.'+i,acceptanceSha256:'a'.repeat(64),runtime:['manual']})));
 const evidence=records.map(r=>({id:r.id,suite:'fixture',kind:'partial',artifactSha256:'b'.repeat(64),remaining:['review'],publicationApproved:false,runtimeQualified:false}));
 const params={modules,records,evidence,sourceCommit:index.sourceCommit,currentCommit:'a'.repeat(40)};
 const result=assemblePackets(params);assert.equal(result.summary.topicsWithPartialEvidence,80);assert.equal(result.summary.fullyAcceptedTopics,0);
 assert.ok(result.packets.every(p=>p.topics.every(t=>t.obligations.every(o=>!o.acceptanceApproved))));
 assert.throws(()=>assemblePackets({...params,evidence:evidence.slice(1)}));
 assert.throws(()=>assemblePackets({...params,evidence:[...evidence,evidence[0]]}));
});
