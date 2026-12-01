import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("21.01.01 Nested logging context and exception projection",{timeout:20000},async t=>{
const rows=[],event={requestId:'abc',route:'/orders/:id',status:500,durationMs:4,context:{password:'secret-fixture',authorization:'Bearer hidden-fixture'},error:Error('raw-secret-fixture')};solve(event,x=>rows.push(JSON.stringify(x)));const value=JSON.parse(rows[0]);assert.deepEqual(value,{requestId:'abc',route:'/orders/:id',status:500,durationMs:4,severity:'error',errorCode:'request-failed'});assert.ok(!rows[0].includes('fixture'));solve({...event,error:null,status:200},x=>rows.push(JSON.stringify(x)));assert.equal(JSON.parse(rows[1]).severity,'info');
});
