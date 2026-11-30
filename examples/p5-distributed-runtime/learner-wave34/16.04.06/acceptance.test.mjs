import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.06 Shared worker load",{timeout:30000},async t=>{
const f=await queueFixture(t),seen=new Set();solve(f,async(j,label)=>{seen.add(label);await delay(100);return label;});const jobs=await Promise.all(Array.from({length:8},()=>f.q.add('event',{})));await Promise.all(jobs.map(j=>terminal(f.q,j.id)));assert.equal(seen.size,2);
});
