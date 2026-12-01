import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.03.08 Consent-gated dispatch",{timeout:30000},async t=>{
const f=await queueFixture(t),sent=[];f.start(j=>solve(j,sent));const a=await f.q.add('synthetic',{id:'one',consent:true},{jobId:'one'}),b=await f.q.add('synthetic',{id:'denied',consent:false});assert.equal(await (await terminal(f.q,a.id)).getState(),'completed');assert.equal(await (await terminal(f.q,b.id)).getState(),'failed');assert.deepEqual(sent,['one']);
});
