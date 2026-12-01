import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.03 Queue status projection",{timeout:30000},async t=>{
const f=await queueFixture(t),j=await f.q.add('event',{});assert.equal(await solve(j),'queued');let release,enter;const gate=new Promise(r=>release=r),ready=new Promise(r=>enter=r);f.start(async()=>{enter();await gate;return true;});try{await ready;assert.equal(await solve(j),'running');}finally{release();}assert.equal(await solve(await terminal(f.q,j.id)),'done');
});
