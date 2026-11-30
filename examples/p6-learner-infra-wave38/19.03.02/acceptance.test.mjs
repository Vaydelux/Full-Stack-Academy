import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleFor,appFor,Tasks,STORE,memory,rows,UnauthorizedException,NotFoundException} from '../nest.mjs';
import {withDatabase} from '../../p5-distributed-runtime/pg-live.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.03.02 Service denial",{timeout:90000},async t=>{assert.deepEqual(await solve(memory,'alpha','one'),{id:'one',title:'own'});await assert.rejects(solve(memory,null,'one'),UnauthorizedException);await assert.rejects(solve(memory,'beta','one'),NotFoundException);});
