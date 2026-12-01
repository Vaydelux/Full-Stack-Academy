import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleFor,appFor,Tasks,STORE,memory,rows,UnauthorizedException,NotFoundException} from '../nest.mjs';
import {withDatabase} from '../../p5-distributed-runtime/pg-live.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.03.05 Additive migration",{timeout:90000},async t=>{await withDatabase(async(p,_,s)=>{await rows(p,s);assert.equal(await solve(p,s),true);assert.equal((await p.query('SELECT count(*)::int n FROM '+s+".task_rows WHERE state='open'")).rows[0].n,2);});});
