import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.06 Job deduplication",{timeout:30000},async t=>{
const f=await queueFixture(t);let calls=0;const a=await solve(f.q,'same'),b=await solve(f.q,'same');assert.equal(a.id,b.id);assert.equal(await f.q.getWaitingCount(),1);f.start(async()=>++calls);await terminal(f.q,a.id);await solve(f.q,'same');assert.equal(await f.q.getWaitingCount(),0);assert.equal(calls,1);
});
