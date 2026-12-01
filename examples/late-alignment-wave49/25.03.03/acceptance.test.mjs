import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("25.03.03 Bounding square versus exact planar radius",{timeout:20000},async()=>{const p=[{id:'inside',x:1,y:1},{id:'boundary',x:3,y:4},{id:'corner',x:5,y:5},{id:'outside',x:6,y:0}];assert.deepEqual(solve(p,5),['inside','boundary']);});
