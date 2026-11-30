import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.02.07 Shared kernel boundary",{timeout:25000},async t=>{
const x=[{from:'orders',to:'shared-id'},{from:'billing',to:'shared-id'}];assert.deepEqual(solve(x,x),[]);assert.equal(solve([{from:'orders',to:'billing-private'}],x).length,1);
});
