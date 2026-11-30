import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.01.08 Shared hot read expiry",{timeout:30000},async t=>{
const f=await redisFixture(t),c=solve(f.a,f.run,200);let n=0;assert.equal(await c.read('alpha','one',()=>++n),1);assert.equal(await f.cb.read('alpha','one',()=>99),1);assert.equal(await f.cb.read('beta','one',()=>99),99);const k=cacheKeys(f.run,'alpha','one')[1];assert.ok(await f.a.pttl(k)<=200);await expired(f.a,k);assert.equal(await c.read('alpha','one',()=>++n),2);
});
