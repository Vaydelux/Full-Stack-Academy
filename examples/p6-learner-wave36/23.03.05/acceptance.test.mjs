import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.03.05 Explicit compensation",{timeout:25000},async t=>{
const history=[],port={reserve:async()=>history.push('reserved'),charge:async()=>{throw Error('synthetic');},release:async()=>history.push('released')};assert.equal(await solve(port),false);assert.deepEqual(history,['reserved','released']);
});
