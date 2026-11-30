import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.02.07 Counter distribution",{timeout:30000},async t=>{
const f=await redisFixture(t),keys=Array.from({length:4},(_,i)=>f.key('shard'+i));await solve(f.a,keys,40);assert.deepEqual(await f.b.mget(...keys),['10','10','10','10']);
});
