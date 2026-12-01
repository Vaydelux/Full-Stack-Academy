import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.03.04 Conflicting duplicate denial",{timeout:25000},async t=>{
const f=journalFixture(t);f.run(j=>{assert.equal(solve(j,'alpha','one',3),true);assert.equal(solve(j,'alpha','one',3),false);assert.throws(()=>solve(j,'alpha','one',4),assert.AssertionError);j.processNext();assert.equal(j.processNext(),null);assert.equal(j.total('alpha'),3);});
});
