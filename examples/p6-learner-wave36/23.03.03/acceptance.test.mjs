import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.03.03 Recover before-commit crash",{timeout:25000},async t=>{
const f=journalFixture(t);f.run(j=>j.enqueue('alpha','one',3));assert.deepEqual(solve(f),{afterCrash:{pending:1,total:0},final:3});assert.equal(f.run(j=>j.pending()),0);
});
