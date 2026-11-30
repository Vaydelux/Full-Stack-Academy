import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.03 Worker concurrency",{timeout:30000},async t=>{
const f=await queueFixture(t);let active=0,peak=0;solve(f,async()=>{active++;peak=Math.max(peak,active);await delay(100);active--;return true;});const jobs=await Promise.all(Array.from({length:6},()=>f.q.add('synthetic',{})));await Promise.all(jobs.map(j=>terminal(f.q,j.id)));assert.equal(peak,2);assert.equal(active,0);
});
