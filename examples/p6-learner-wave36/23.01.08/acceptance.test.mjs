import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.01.08 Approved dependency graph",{timeout:25000},async t=>{
const x=[{from:'ui',to:'api'},{from:'api',to:'domain'}];assert.equal(solve(x,x),true);assert.equal(solve([{from:'ui',to:'db'}],x),false);
});
