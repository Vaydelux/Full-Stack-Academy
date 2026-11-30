import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.02 Durable consumer effect",{timeout:30000},async t=>{
await withDatabase(async(p,schema,s)=>{const f=await queueFixture(t);try{f.start(j=>solve(p,schema,j.data));const a=await f.q.add('event',{tenant:'alpha',id:'one'}),b=await f.q.add('event',{tenant:'alpha',id:'one'});const x=await Promise.all([terminal(f.q,a.id),terminal(f.q,b.id)]);assert.deepEqual(x.map(j=>j.returnvalue).sort(),['applied','duplicate']);assert.equal((await p.query('SELECT count(*)::int n FROM '+s+'.effects')).rows[0].n,1);}finally{await f.close();}});
});
