import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.01.05 Single-flight",{timeout:30000},async t=>{
const f=await redisFixture(t);let n=0;assert.deepEqual(await solve(async()=>{n++;await delay(20);return 'ok';},10),Array(10).fill('ok'));assert.equal(n,1);assert.equal(await f.a.ping(),'PONG');
});
