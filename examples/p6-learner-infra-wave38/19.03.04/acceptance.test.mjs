import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleFor,appFor,Tasks,STORE,memory,rows,UnauthorizedException,NotFoundException} from '../nest.mjs';
import {withDatabase} from '../../p5-distributed-runtime/pg-live.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.03.04 Rollback transaction",{timeout:90000},async t=>{await withDatabase(async(p,_,s)=>{assert.equal(await solve(p,s),5);assert.equal((await p.query('SELECT balance FROM '+s+'.wallets WHERE id=1')).rows[0].balance,10);});});
