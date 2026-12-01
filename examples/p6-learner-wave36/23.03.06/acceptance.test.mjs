import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.03.06 Event schema boundary",{timeout:25000},async t=>{
const e={id:'one',tenant:'alpha',type:'task.changed',version:1};assert.deepEqual(solve(e),e);assert.throws(()=>solve({...e,version:2}));assert.throws(()=>solve({...e,secret:'synthetic'}));
});
