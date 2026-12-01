import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("24.01.01 Native capability call count after navigation",{timeout:20000},async t=>{
const calls=[],native=command=>{calls.push(command);return {status:'ok'};};assert.deepEqual(solve({origin:'app://localhost',permission:true},{command:'camera'},native),{status:'ok'});for(const [origin,permission,command] of [['https://foreign.invalid',true,'camera'],['app://localhost',false,'camera'],['app://localhost',true,'unknown']])assert.deepEqual(solve({origin,permission},{command},native),{status:'denied'});assert.deepEqual(calls,['camera']);
});
