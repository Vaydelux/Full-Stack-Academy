import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.02.04 Read-only ACL",{timeout:30000},async t=>{
const f=await redisFixture(t),k=f.key('allowed'),foreign=f.key('foreign');await f.a.set(k,'own');await f.a.set(foreign,'other');const c=await aclFixture(t,f.a,solve(k));assert.equal(await c.get(k),'own');await assert.rejects(c.get(foreign),/NOPERM/);await assert.rejects(c.set(k,'synthetic'),/NOPERM/);
});
