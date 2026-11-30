import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.04 Explicit redrive",{timeout:30000},async t=>{
const f=await queueFixture(t);let healthy=false;f.start(async()=>{if(!healthy)throw Error('poison');return 'recovered';});const j=await f.q.add('event',{}, {attempts:1}),x=await terminal(f.q,j.id);assert.equal(await x.getState(),'failed');assert.equal(await solve(x,false),false);healthy=true;assert.equal(await solve(x,true),true);const y=await state(f.q,j.id,'completed');assert.equal(y.returnvalue,'recovered');
});
