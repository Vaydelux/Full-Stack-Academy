import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.02.08 Stale read correction",{timeout:30000},async t=>{
const f=await redisFixture(t);assert.equal(await f.ca.read('alpha','one',()=>1),1);assert.equal(await f.cb.read('alpha','one',()=>2),1);await solve(f.ca,'alpha','one');assert.equal(await f.cb.read('alpha','one',()=>2),2);
});
