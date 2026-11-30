import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleFor,appFor,Tasks,STORE,memory,rows,UnauthorizedException,NotFoundException} from '../nest.mjs';
import {withDatabase} from '../../p5-distributed-runtime/pg-live.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.03.07 DTO projection",{timeout:90000},async t=>{const req=await appFor(t,memory,solve);assert.deepEqual(await(await req('one','alpha')).json(),{id:'one',title:'own'});});
