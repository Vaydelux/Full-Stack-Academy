import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {verify24,closedIds} from './persistence-24-candidate.mjs';
import {nestedTestEnvironment} from './nested-test-environment.mjs';
import {suiteFor,verifySuiteLog} from './persistence-review-exercise.mjs';
const root=fileURLToPath(new URL('../',import.meta.url));
export function runCandidateTopic(id){
 assert.ok(closedIds.includes(id));const f=verify24(root);assert.ok(f.topics.includes(id));
 const setup=id.startsWith('13.01.');
 const args=setup?['scripts/qualify-prisma-topic-data.sh']:id==='12.05.01'?['scripts/qualify-pg-pitr.sh']:id==='12.05.02'?['scripts/qualify-pg-replication.sh']:id.startsWith('13.02')?['scripts/qualify-prisma-topic-data.sh','--learner-self-test',id]:['scripts/qualify-persistence-exact.sh',id];
 const env=nestedTestEnvironment();if(setup)env.ACADEMY_TOPIC_SUITE=suiteFor(id);
 const result=spawnSync('bash',args,{cwd:f.source,env,stdio:setup?'pipe':'inherit',encoding:'utf8',maxBuffer:16*1024*1024,timeout:840000});
 if(setup){process.stdout.write(result.stdout??'');process.stderr.write(result.stderr??'');}
 assert.ok(!result.error&&!result.signal);assert.equal(result.status,0,'Instructor acceptance failed '+id);
 const setupEvidence=setup?verifySuiteLog(suiteFor(id),result.stdout).topics.find(t=>t.id===id):null;if(setup)assert.ok(setupEvidence&&setupEvidence.remaining.length);
 verify24(root);
 writeFileSync(join(process.env.RUNNER_TEMP,'candidate24-runtime.json'),JSON.stringify({commit:f.head,id,projection:f.projection,sourceBindings:f.records.find(r=>r.id===id).sourceBindings,instructorPassed:true,...(f.closed?{partialSetup:setup,setupEvidence}:{}),reviewOnly:true,publicationApproved:false},null,2)+'\n',{flag:'wx'});
}
