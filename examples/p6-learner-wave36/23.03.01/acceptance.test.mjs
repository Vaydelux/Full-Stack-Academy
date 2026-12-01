import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.03.01 Durable command versus effect",{timeout:25000},async t=>{
const f=journalFixture(t);f.run(j=>{assert.equal(solve(j,'alpha','one',4),true);assert.equal(j.total('alpha'),0);assert.equal(j.pending(),1);assert.equal(j.processNext().amount,4);assert.equal(j.total('alpha'),4);});
});
