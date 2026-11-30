import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.05 Delayed job",{timeout:30000},async t=>{
const f=await queueFixture(t),at=Date.now(),j=await solve(f.q);assert.equal(await j.getState(),'delayed');f.start(async()=>Date.now());assert.ok((await terminal(f.q,j.id)).returnvalue-at>=300);
});
