import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("23.01.03 Same application command across adapters",{timeout:20000},async()=>{const calls=[],reserve=q=>{calls.push(q);return q<=3;},http=body=>solve(body,reserve),cli=arg=>solve({quantity:Number(arg)},reserve);assert.deepEqual(http({quantity:2}),{status:200});assert.deepEqual(cli('2'),{status:200});assert.deepEqual(http({quantity:4}),{status:409});assert.deepEqual(cli('4'),{status:409});assert.deepEqual(http({quantity:'2'}),{status:400});assert.deepEqual(calls,[2,2,4,4]);});
