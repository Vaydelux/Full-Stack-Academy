import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.02.06 Tenant feature flag",{timeout:25000},async t=>{
const flags=new Map([['alpha',true],['gamma',false]]);assert.equal(solve({tenant:'alpha'},flags),true);assert.equal(solve({tenant:'beta'},flags),false);assert.equal(solve({tenant:'gamma'},flags),false);
});
