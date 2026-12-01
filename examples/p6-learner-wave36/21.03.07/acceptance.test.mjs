import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("21.03.07 Capacity ceiling",{timeout:25000},async t=>{
const x={rps:120,perInstance:50,headroom:.2,maxInstances:4};assert.deepEqual(solve(x),{required:3,feasible:true});assert.equal(solve({...x,rps:500}).feasible,false);
});
