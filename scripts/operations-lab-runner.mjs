import assert from 'node:assert/strict';
import {readFileSync,mkdtempSync,rmSync,realpathSync} from 'node:fs';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync,execFileSync} from 'node:child_process';
import {operationsIds,hasOperationsAdoptionProvenance} from './operations-adoption-provenance.mjs';
import {nestedTestEnvironment} from './nested-test-environment.mjs';
const root=fileURLToPath(new URL('../',import.meta.url)),read=p=>readFileSync(join(root,p),'utf8');
export function runOperationsLab(id,env=process.env){
 assert.ok(operationsIds.includes(id));assert.equal(env.GITHUB_ACTIONS,'true','Operations instructor comparison requires dedicated Linux hosted runner');assert.equal(env.RUNNER_OS,'Linux');
 const head=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim();assert.equal(head,env.GITHUB_SHA);
 assert.equal(execFileSync('git',['status','--porcelain=v1','--untracked-files=all'],{cwd:root,encoding:'utf8'}),'','Clean source checkout required');
 assert.ok(hasOperationsAdoptionProvenance(JSON.parse(read('src/content/lessons/'+id+'.meta.json')),read));
 const temp=mkdtempSync(join(realpathSync(env.RUNNER_TEMP),'operations-lab-'));
 try{
  const args=id==='12.05.01'?['scripts/qualify-pg-pitr.sh']:id==='12.05.02'?['scripts/qualify-pg-replication.sh']:['scripts/qualify-persistence-exact.sh',id];
  const r=spawnSync('bash',args,{cwd:root,env:{...nestedTestEnvironment(env),RUNNER_TEMP:temp},stdio:'inherit',timeout:840000});
  assert.ok(!r.error&&!r.signal);assert.equal(r.status,0,'Operations instructor comparison failed '+id);
  const filename=id==='12.05.01'?'pg-pitr-receipt.json':id==='12.05.02'?'pg-review-12.05.02-replication.json':'persistence-exact-'+id+'/receipt.json';
  const receipt=JSON.parse(readFileSync(join(temp,filename),'utf8'));assert.equal(receipt.commit,head);assert.equal(receipt.id,id);assert.equal(receipt.publicationApproved,false);
 }finally{rmSync(temp,{recursive:true,force:true});}
}
