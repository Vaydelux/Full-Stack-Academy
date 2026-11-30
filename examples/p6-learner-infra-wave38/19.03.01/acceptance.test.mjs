import test from 'node:test';
import assert from 'node:assert/strict';
import {moduleFor,appFor,Tasks,STORE,memory,rows,UnauthorizedException,NotFoundException} from '../nest.mjs';
import {withDatabase} from '../../p5-distributed-runtime/pg-live.mjs';
const mode=process.env.ACADEMY_LEARNER_MODE??'starter';assert.ok(['starter','solution'].includes(mode));const {solve}=await import(mode==='starter'?'./starter.mjs':'./solution.mjs');
test("19.03.01 Nest injection",{timeout:90000},async t=>{const m=await moduleFor(memory,solve);try{assert.deepEqual(await m.get(Tasks).get('alpha','one'),{id:'one',title:'own'});assert.equal(m.get(STORE),memory);}finally{await m.close();}});
