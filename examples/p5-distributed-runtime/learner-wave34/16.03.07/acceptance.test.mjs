import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.07 Exhausted attempts",{timeout:30000},async t=>{
const f=await queueFixture(t);f.start(async()=>{throw Error('permanent failure');});const j=await solve(f.q),x=await terminal(f.q,j.id);assert.equal(await x.getState(),'failed');assert.equal(x.attemptsMade,2);assert.equal(await f.q.getFailedCount(),1);
});
