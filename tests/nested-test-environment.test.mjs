import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {nestedTestEnvironment} from '../scripts/nested-test-environment.mjs';
test('nested positive and negative tests actually execute under outer node test worker',()=>{
 const env=nestedTestEnvironment();assert.equal(env.NODE_TEST_CONTEXT,undefined);
 const dir=mkdtempSync(join(tmpdir(),'academy-nested-'));
 try{
  for(const [name,passed] of [['negative',false],['positive',true]]){
   const file=join(dir,name+'.test.mjs');writeFileSync(file,"import test from 'node:test';import assert from 'node:assert/strict';test('"+name+"',()=>assert.equal("+passed+",true));");
   const r=spawnSync(process.execPath,['--test','--test-reporter=tap',file],{env,encoding:'utf8',timeout:10000});
   assert.ok(!r.error&&!r.signal);assert.equal(r.status,passed?0:1);
   assert.match(r.stdout,/^# tests 1\r?$/m);assert.match(r.stdout,passed?/^# pass 1\r?$/m:/^# fail 1\r?$/m);
   assert.ok(r.stdout.includes((passed?'ok':'not ok')+' 1 - '+name));
  }
 }finally{rmSync(dir,{recursive:true,force:true});}
});
test('sanitization preserves caller environment without mutating it',()=>{
 const raw={NODE_TEST_CONTEXT:'child-v8',PATH:'/test',ACADEMY_ISOLATED_PG:'YES'};
 assert.deepEqual(nestedTestEnvironment(raw),{PATH:'/test',ACADEMY_ISOLATED_PG:'YES'});assert.equal(raw.NODE_TEST_CONTEXT,'child-v8');
});
