import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.04 Explicit redrive",{timeout:30000},async t=>{
const f=await queueFixture(t);let healthy=false;const worker=f.start(async()=>{if(!healthy)throw Error('poison');return 'recovered';});const j=await f.q.add('event',{}, {attempts:1}),x=await terminal(f.q,j.id);assert.equal(await x.getState(),'failed');assert.equal(await solve(x,false),false);healthy=true;let observed;worker.on('completed',(job,result)=>{if(job.id===j.id)observed=result;});assert.equal(await solve(x,true),true);const deadline=Date.now()+12000;let recovered;while(Date.now()<deadline){const fresh=await f.q.getJob(j.id);if(observed==='recovered'&&fresh&&await fresh.getState()==='completed'&&fresh.returnvalue==='recovered'){recovered=fresh;break;}await delay(40);}assert.ok(recovered,'Redrive must execute and persist the recovered result');
});
