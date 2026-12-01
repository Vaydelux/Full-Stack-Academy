/** Learner-owned SQL only, on a newly provisioned disposable PostgreSQL container. */
import assert from 'node:assert/strict';
import {readFileSync,realpathSync,lstatSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {loadContract} from './persistence-exact-runtime.mjs';
import {connectionEnvironment,sqlInvocation,verifySqlResult} from './persistence-sql-runner.mjs';
export const learnerIds=Object.freeze(['12.04.02','12.04.03','12.04.04','12.04.06','12.05.03','12.05.04']);
export function validateLearnerSource(source){
 assert.ok(typeof source==='string'&&source.trim().length>0&&Buffer.byteLength(source)<=65536,'Nonempty SQL, at most 64 KiB');
 // Conservative: psql backslash commands can escape the database sandbox.
 // The six supported exercises do not need backslashes or NUL bytes.
 assert.ok(!/[\\\u0000]/.test(source),'psql meta-commands/backslashes are not supported');
 return source;
}
export function evaluateLearner(id,source,env=process.env,execute=spawnSync){
 assert.ok(learnerIds.includes(id),'Unsupported learner exercise');
 const c=loadContract(id);assert.equal(c.topic.qualificationKind,'sql-contract');
 const safe=connectionEnvironment(env.PG_TEST_URL,env.ACADEMY_ISOLATED_PG,env);
 assert.equal(safe.PGDATABASE,'academy_test_exact');assert.equal(safe.PGUSER,'academy_runtime');
 const invocation=sqlInvocation({id,fixture:c.fixture,source:validateLearnerSource(source),acceptance:c.contract},safe);
 const result=execute('psql',invocation.args,{env:safe,input:invocation.input,encoding:'utf8',timeout:15000,maxBuffer:256*1024,windowsHide:true});
 // Only a successful semantic assertion and completed rollback count.
 try{verifySqlResult(result,invocation,'solution');}
 catch{
  // Never print arbitrary SQL or psql error text (learner input can contain secrets).
  const errors=(result.stderr??'').split(/\r?\n/).filter(line=>line.startsWith('ERROR:'));
  const named=errors.some(line=>invocation.messages.some(msg=>line.replace(/^ERROR:\s+P0001:\s+/,'')===msg));
  const state=errors[0]?.match(/^ERROR:\s+([0-9A-Z]{5}):/)?.[1]??null;
  return {id,passed:false,category:result.error||result.signal?'process-error':named?'semantic-assertion':state?'sql-error':'incomplete-acceptance',sqlstate:state,publicationApproved:false};
 }
 return {id,passed:true,category:'semantic-contract',sourceSha256:createHash('sha256').update(source).digest('hex'),publicationApproved:false};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 const [id,mode,path,...rest]=process.argv.slice(2);assert.ok(!rest.length&&learnerIds.includes(id));assert.equal(process.env.ACADEMY_LEARNER_DISPOSABLE,'YES');
 if(mode==='--self-test'){
  assert.equal(path,undefined);assert.equal(process.env.GITHUB_ACTIONS,'true');const c=loadContract(id);
  const red=evaluateLearner(id,c.red),green=evaluateLearner(id,c.green),malformed=evaluateLearner(id,'SELECT FROM WHERE;');
  assert.equal(red.passed,false);assert.equal(red.category,'semantic-assertion');
  assert.equal(green.passed,true);assert.equal(malformed.passed,false);assert.equal(malformed.category,'sql-error');
  assert.throws(()=>evaluateLearner(id,'\\! echo forbidden'));
  console.log(JSON.stringify({id,red,green,malformed,metaCommandRejected:true,publicationApproved:false}));
 }else{
  assert.equal(mode,'--learner');assert.ok(path&&lstatSync(path).isFile()&&!lstatSync(path).isSymbolicLink());assert.ok(lstatSync(path).size<=65536);
  const result=evaluateLearner(id,readFileSync(realpathSync(path),'utf8'));console.log(JSON.stringify(result));if(!result.passed)process.exitCode=1;
 }
}
