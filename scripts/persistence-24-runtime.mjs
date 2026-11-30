import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {verify24,ids} from './persistence-24-candidate.mjs';
import {nestedTestEnvironment} from './nested-test-environment.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export function runCandidateTopic(id){
 assert.ok(ids.includes(id));const f=verify24(root);
 const args=id==='12.05.01'?['scripts/qualify-pg-pitr.sh']:id==='12.05.02'?['scripts/qualify-pg-replication.sh']:id.startsWith('13.02')?['scripts/qualify-prisma-topic-data.sh','--learner-self-test',id]:['scripts/qualify-persistence-exact.sh',id];
 const result=spawnSync('bash',args,{cwd:f.source,env:nestedTestEnvironment(),stdio:'inherit',timeout:840000});
 assert.ok(!result.error&&!result.signal);assert.equal(result.status,0,'Instructor acceptance failed '+id);
 verify24(root);
 writeFileSync(join(process.env.RUNNER_TEMP,'candidate24-runtime.json'),JSON.stringify({commit:f.head,id,projection:f.projection,sourceBindings:f.records.find(r=>r.id===id).sourceBindings,instructorPassed:true,reviewOnly:true,publicationApproved:false},null,2)+'\n',{flag:'wx'});
}
