import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.01.04 Generation-safe invalidation",{timeout:30000},async t=>{
const f=await redisFixture(t);let release,enter,first=true;const gate=new Promise(r=>release=r),ready=new Promise(r=>enter=r);const p=f.ca.read('alpha','one',async()=>{if(first){first=false;enter();await gate;return 'old';}return 'new';});try{await ready;await solve(f.cb,'alpha','one');}finally{release();}assert.equal(await p,'new');
});
