import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { spawnSync } from 'node:child_process';

const root=resolve(process.argv[2]??'baseline');
const mode=process.argv[3];
const read=p=>JSON.parse(readFileSync(join(root,p),'utf8'));
const catalog=read('docs/qualification-wave52-review-catalog.json').topics;
assert.equal(catalog.length,399);
assert.equal(new Set(catalog.map(row=>row.id)).size,399);
const local=catalog.filter(row=>row.environment==='local-node').sort((a,b)=>a.id.localeCompare(b.id));
const hosted=catalog.filter(row=>row.environment==='isolated-hosted');
assert.equal(local.length,299);
assert.equal(hosted.length,100);
for(const row of catalog){
 assert.match(row.id,/^\d{2}\.\d{2}\.\d{2}$/);
 assert.match(row.dir,/^examples\/[a-z0-9-]+\/\d{2}\.\d{2}\.\d{2}$/);
 assert.ok(row.dir.endsWith('/'+row.id),row.id);
}
if(mode==='audit'){
 const failures=[];
 for(const row of catalog){
  for(const name of ['README.md','starter.mjs','solution.mjs','acceptance.test.mjs']){
   const path=join(root,row.dir,name);
   try{assert.ok(statSync(path).isFile());assert.ok(readFileSync(path,'utf8').trim());}
   catch(error){failures.push({id:row.id,name,error:String(error)});}
  }
 }
 console.log('PILOT_INVENTORY '+JSON.stringify({topics:catalog.length,local:local.length,hosted:hosted.length,expectedFiles:catalog.length*4,failures}));
 assert.equal(failures.length,0,'Missing or empty exercise materials');
} else {
 assert.equal(mode,'run');
 const shard=Number(process.argv[4]), shards=Number(process.argv[5]);
 assert.ok(Number.isInteger(shard)&&Number.isInteger(shards)&&shards>0&&shard>=0&&shard<shards);
 assert.equal(process.version,'v24.11.1');
 const rows=local.filter((_,i)=>i%shards===shard);
 const results=[];
 function run(row,learnerMode){
  const env={...process.env,ACADEMY_LEARNER_MODE:learnerMode};
  const result=spawnSync(process.execPath,['--test',row.dir+'/acceptance.test.mjs'],{cwd:root,env,encoding:'utf8',timeout:60000,maxBuffer:2*1024*1024});
  const state=result.error?'execution-error':result.signal?'signal':result.status===0?'pass':'fail';
  return {state,code:result.status,signal:result.signal??null,...(result.error?{error:String(result.error)}:{}),...(state!=='pass'&&learnerMode==='solution'?{detail:(result.stdout+'\n'+result.stderr).slice(-2500)}:{})};
 }
 for(const row of rows){
  const solution=run(row,'solution'),starter=run(row,'starter');
  const result={id:row.id,solution,starter};
  results.push(result);
  console.log('PILOT_TOPIC '+JSON.stringify(result));
 }
 const summary={shard,shards,topics:rows.length,solutionPassed:results.filter(x=>x.solution.state==='pass').length,solutionFailed:results.filter(x=>x.solution.state!=='pass').length,starterPassed:results.filter(x=>x.starter.state==='pass').length,starterFailed:results.filter(x=>x.starter.state==='fail').length,starterExecutionErrors:results.filter(x=>!['pass','fail'].includes(x.starter.state)).length};
 console.log('PILOT_SHARD '+JSON.stringify(summary));
 // Starter failures are normal for unfinished exercises; a starter that passes
 // is an observation for editorial review, not a runtime failure.
 if(summary.solutionFailed||summary.starterExecutionErrors)process.exitCode=1;
}
