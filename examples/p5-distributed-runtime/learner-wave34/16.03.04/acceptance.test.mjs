import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.04 Retry backoff",{timeout:30000},async t=>{
const f=await queueFixture(t),times=[];f.start(async j=>{times.push(Date.now());if(j.attemptsMade===0)throw Error('transient');return 'ok';});const j=await solve(f.q),x=await terminal(f.q,j.id);assert.equal(await x.getState(),'completed');assert.equal(x.attemptsMade,2);assert.ok(times[1]-times[0]>=150);
});
