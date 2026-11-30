import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.05 Graceful worker drain",{timeout:30000},async t=>{
const f=await queueFixture(t);let release,enter;const gate=new Promise(r=>release=r),ready=new Promise(r=>enter=r);const w=f.start(async()=>{enter();await gate;return true;});const j=await f.q.add('event',{});await ready;let closed=false;const closing=Promise.resolve(solve(w)).then(()=>closed=true);try{await delay(100);assert.equal(closed,false);}finally{release();await closing;}assert.equal(await (await terminal(f.q,j.id)).getState(),'completed');
});
