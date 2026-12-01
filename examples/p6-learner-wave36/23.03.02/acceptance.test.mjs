import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.03.02 Eventual consistency after reopen",{timeout:25000},async t=>{
const f=journalFixture(t);f.run(j=>j.enqueue('alpha','one',2));assert.deepEqual(solve(f),{before:{total:0,pending:1},after:{total:2,pending:0}});
});
