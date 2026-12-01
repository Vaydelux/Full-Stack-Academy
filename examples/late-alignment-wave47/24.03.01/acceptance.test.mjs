import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("24.03.01 Narrow desktop command and argument validation",{timeout:20000},async t=>{
const calls=[],read=id=>{calls.push(id);return {id,title:'fixture',privateField:'hidden'};};assert.deepEqual(solve({window:'main'},{command:'readDocument',id:'one'},read),{status:200,body:{id:'one',title:'fixture'}});for(const [window,command,id] of [['preview','readDocument','one'],['main','unknown','one'],['main','readDocument','../other']])assert.deepEqual(solve({window},{command,id},read),{status:403});assert.deepEqual(calls,['one']);
});
