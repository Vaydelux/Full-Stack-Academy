import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');

test("25.02.02 Fixed synthetic answer rubric",{timeout:20000},async t=>{
const cases=Array.from({length:20},(_,i)=>({expected:i<15?'answer-'+i:'uncertain',answer:i<15?'answer-'+i:'confident-guess'}));assert.equal(solve(cases),15);assert.equal(solve(cases.map(x=>({...x,answer:x.expected}))),20);
});
