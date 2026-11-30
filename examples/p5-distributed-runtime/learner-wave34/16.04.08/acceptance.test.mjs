import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.08 Transactional webhook replay",{timeout:30000},async t=>{
await withDatabase(async(p,schema,s)=>{const f=await queueFixture(t);try{f.start(j=>solve(p,schema,j));const j=await f.q.add('event',{tenant:'alpha',id:'one'},{attempts:2,backoff:{type:'fixed',delay:50}}),x=await terminal(f.q,j.id);assert.equal(await x.getState(),'completed');assert.equal(x.attemptsMade,2);for(const table of ['receipts','effects'])assert.equal((await p.query('SELECT count(*)::int n FROM '+s+'.'+table)).rows[0].n,1);}finally{await f.close();}});
});
