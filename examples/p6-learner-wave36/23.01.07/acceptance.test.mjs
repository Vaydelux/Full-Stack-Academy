import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.01.07 ADR completeness",{timeout:25000},async t=>{
const x={context:'scope',decision:'module',alternatives:'service',consequences:'coupling'};assert.equal(solve(x),true);for(const k of Object.keys(x))assert.equal(solve({...x,[k]:' '}),false);
});
