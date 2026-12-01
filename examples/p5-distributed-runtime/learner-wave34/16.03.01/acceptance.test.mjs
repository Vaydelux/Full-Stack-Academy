import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.01 Queue consumer",{timeout:30000},async t=>{
const f=await queueFixture(t),j=await f.q.add('synthetic',{value:7});assert.equal(await j.getState(),'waiting');f.start(solve);assert.equal((await terminal(f.q,j.id)).returnvalue,14);
});
