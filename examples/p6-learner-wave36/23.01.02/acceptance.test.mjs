import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {dbFixture,httpFixture} from '../../p6-runtime/topic-local-fixture.mjs';
import {journalFixture} from '../fixture.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("23.01.02 Injected dependency failure",{timeout:25000},async t=>{
assert.equal(await solve({get:async id=>id==='one'?42:null},'one'),42);assert.equal(await solve({get:async()=>null},'other'),null);await assert.rejects(solve({get:async()=>{throw Error('unavailable');}},'one'),/unavailable/);
});
