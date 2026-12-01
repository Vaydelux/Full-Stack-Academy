import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.01.04 Domain rule before persistence",{timeout:25000},async t=>{
let calls=0;const port={persist:n=>{calls++;return n;}};assert.equal(solve(3,port),3);assert.throws(()=>solve(-1,port),assert.AssertionError);assert.equal(calls,1);
});
