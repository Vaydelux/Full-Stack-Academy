import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.02.06 Atomic window counter",{timeout:30000},async t=>{
const f=await redisFixture(t),k=f.key('limit');const n=await Promise.all(Array.from({length:12},(_,i)=>solve(i%2?f.a:f.b,k)));assert.deepEqual(n.sort((a,b)=>a-b),Array.from({length:12},(_,i)=>i+1));assert.equal(n.filter(x=>x<=5).length,5);assert.ok(await f.a.pttl(k)>0);
});
