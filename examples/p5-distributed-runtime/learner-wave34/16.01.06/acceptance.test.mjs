import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.01.06 Tenant-qualified key",{timeout:30000},async t=>{
const f=await redisFixture(t),a=solve(f.run,'alpha','one'),b=solve(f.run,'beta','one');assert.notDeepEqual(a,b);assert.throws(()=>solve(f.run,'alpha:beta','one'));await f.a.set(a[1],'A');await f.b.set(b[1],'B');assert.equal(await f.a.get(a[1]),'A');assert.equal(await f.a.get(b[1]),'B');
});
