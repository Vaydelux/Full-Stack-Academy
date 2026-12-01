import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.02 Payload validation",{timeout:30000},async t=>{
const f=await queueFixture(t);f.start(solve);const a=await f.q.add('synthetic',{id:'ok'}),b=await f.q.add('synthetic',{id:4});assert.equal((await terminal(f.q,a.id)).returnvalue,'ok');const x=await terminal(f.q,b.id);assert.equal(await x.getState(),'failed');assert.match(x.failedReason,/invalid payload/);
});
