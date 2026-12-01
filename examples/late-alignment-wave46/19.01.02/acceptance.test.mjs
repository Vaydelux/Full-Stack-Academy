import test from 'node:test';import assert from 'node:assert/strict';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
import {reserve} from '../../p6-quality/labs.mjs';
test("19.01.02 Boundary contract and rejected-path mutation",{timeout:20000},async t=>{
solve(reserve,assert);const mutant=(s,q)=>q>s?{ok:false,stock:s-q}:reserve(s,q);assert.throws(()=>solve(mutant,assert),assert.AssertionError);assert.throws(()=>solve((s,q)=>q===0?{ok:true,stock:s}:reserve(s,q),assert),assert.AssertionError);
});
