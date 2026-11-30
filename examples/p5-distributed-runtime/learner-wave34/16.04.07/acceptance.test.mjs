import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.07 Durable dispatch marker",{timeout:30000},async t=>{
await withDatabase(async(p,schema,s)=>{await p.query('INSERT INTO '+s+'.outbox(tenant,event_id) VALUES($1,$2)',['alpha','one']);const read=async()=> (await p.query('SELECT dispatched FROM '+s+'.outbox')).rows[0].dispatched;await assert.rejects(solve(p,s,async()=>{throw Error('unavailable');}),/unavailable/);assert.equal(await read(),false);const f=await queueFixture(t);try{f.start(j=>consumeOnce(p,schema,j.data));let job;await solve(p,s,async()=>{job=await f.q.add('event',{tenant:'alpha',id:'one'},{jobId:'one'});});assert.equal(await read(),true);assert.equal((await terminal(f.q,job.id)).returnvalue,'applied');}finally{await f.close();}});
});
