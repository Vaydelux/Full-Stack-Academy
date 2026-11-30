import test from 'node:test';
import assert from 'node:assert/strict';
import {verifyPackets} from '../scripts/verify-persistence-review-packets.mjs';
const original='9e922fb7ae3f2e212d4b973f7c6e3ff6f2f8493f',historical='3649d4b7587858423f7e726ef814085916fa0a6a';
function fixture(){
 const h='a'.repeat(64),modules=Array.from({length:10},(_,i)=>({id:'module-'+i,sourceFingerprint:h}));
 const records=modules.flatMap(m=>Array.from({length:8},(_,i)=>({id:m.id+'.'+i,acceptanceSha256:h,runtime:['topic-specific-manual-runtime']})));
 const packets=modules.map(m=>({moduleId:m.id,sourceFingerprint:h,sourceCommit:original,currentCommit:historical,publicationApproved:false,runtimeQualified:false,topics:records.filter(r=>r.id.startsWith(m.id+'.')).map(r=>({id:r.id,acceptanceSha256:h,obligations:[{kind:r.runtime[0],acceptanceApproved:false}],review:{editorial:false,keyboard:false,screenReader:false,zoom200:false,contrast:false,responsive:false},publicationApproved:false,evidence:[{id:r.id,artifactSha256:h,runtimeQualified:false,publicationApproved:false,remaining:['review']}]}))}));
 packets[0].topics[0].evidence.push({...packets[0].topics[0].evidence[0]});
 return [{modules,records},packets,{sourceCommit:original,currentCommit:historical,topics:80,modules:10,evidenceEntries:81,topicsWithPartialEvidence:80,fullyAcceptedTopics:0,publicationApproved:false}];
}
test('80 topic packets require exact source binding and never grant acceptance',()=>{
 const args=fixture();assert.deepEqual(verifyPackets(...args),{topics:80,modules:10,evidenceEntries:81,fullyAcceptedTopics:0,publicationApproved:false});
 for(const mutate of [
  p=>p.pop(),p=>p[0].sourceFingerprint='b'.repeat(64),p=>p[0].topics[0].acceptanceSha256='b'.repeat(64),
  p=>p[0].topics[0].review.editorial=true,p=>p[0].topics[0].obligations[0].acceptanceApproved=true,
  p=>p[0].topics[0].evidence[0].runtimeQualified=true,p=>p[0].topics[0].evidence.pop(),
  p=>p[0].topics[0].id=p[0].topics[1].id
 ]){const input=fixture();mutate(input[1]);assert.throws(()=>verifyPackets(...input));}
});
