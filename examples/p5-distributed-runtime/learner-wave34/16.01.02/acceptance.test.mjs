import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.01.02 Redis expiry",{timeout:30000},async t=>{
const f=await redisFixture(t),k=f.key('value');await solve(f.a,k,'one');assert.equal(await f.b.type(k),'string');assert.ok(await f.a.pttl(k)>0);await expired(f.a,k);assert.equal(await f.b.pttl(k),-2);
});
