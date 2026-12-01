import test from 'node:test';
import assert from 'node:assert/strict';
import {setTimeout as delay} from 'node:timers/promises';
import {redisFixture,expired,aclFixture,queueFixture,terminal,state} from '../fixture.mjs';
import {cacheKeys} from '../../cache.mjs';
import {withDatabase} from '../../pg-live.mjs';
import {consumeOnce} from '../../outbox.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');assert.equal(typeof solve,'function');
test("16.04.01 Atomic outbox intent",{timeout:30000},async t=>{
await withDatabase(async(pool,schema,s)=>{const balance=async()=> (await pool.query('SELECT balance FROM '+s+'.wallets WHERE id=1')).rows[0].balance,n=async()=> (await pool.query('SELECT count(*)::int n FROM '+s+'.outbox')).rows[0].n;await solve(pool,s,false);assert.equal(await balance(),10);assert.equal(await n(),0);await solve(pool,s,true);assert.equal(await balance(),9);assert.equal(await n(),1);});
});
